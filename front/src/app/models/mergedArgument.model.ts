import { Argument } from './argument.model';
import { Comment } from './comment.model';

/** Argument issu de la fusion + ids des commentaires qu'il regroupe (REGROUP), tel que renvoyé par GET /debates/{id}/arguments. */
export type MergedArgument = Argument & {
  publicationIds: Comment['publicationId'][],
};

/** Forme JSON de MergedArgument : la date arrive sous forme de chaîne ISO. */
export type SerializedMergedArgument = Omit<MergedArgument, 'mergedAt'> & {
  mergedAt: string,
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isMergedArgument(value: unknown): value is SerializedMergedArgument {
  return (
    typeof value === 'object' &&
    value !== null &&
    'argumentId' in value &&
    isNonEmptyString(value.argumentId) &&
    'argumentText' in value &&
    isNonEmptyString(value.argumentText) &&
    'mergedAt' in value &&
    typeof value.mergedAt === 'string' &&
    !Number.isNaN(Date.parse(value.mergedAt)) &&
    'sharedRelevanceScore' in value &&
    typeof value.sharedRelevanceScore === 'number' &&
    Number.isFinite(value.sharedRelevanceScore) &&
    'publicationIds' in value &&
    Array.isArray(value.publicationIds) &&
    value.publicationIds.length >= 2 &&
    value.publicationIds.every((id: unknown) => typeof id === 'string') &&
    new Set<unknown>(value.publicationIds).size === value.publicationIds.length
  );
}

/** Vérifie qu'une réponse reçue (non typée) est bien une liste d'arguments fusionnés sérialisés. */
export function isMergedArgumentList(value: unknown): value is SerializedMergedArgument[] {
  return Array.isArray(value) && value.every(isMergedArgument);
}

/** Convertit la forme JSON en MergedArgument (date ISO -> Date). */
export function toMergedArgument(raw: SerializedMergedArgument): MergedArgument {
  return { ...raw, mergedAt: new Date(raw.mergedAt) };
}
