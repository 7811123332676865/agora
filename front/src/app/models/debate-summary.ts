/** Réponse brute de l'IA : le Markdown de la synthèse. */
export type Summary = {
  summary: string;
};

/** Vérifie qu'une réponse reçue (non typée) a bien la forme { summary: string }. */
export function isSummary(value: unknown): value is Summary {
  return (
    typeof value === 'object' &&
    value !== null &&
    'summary' in value &&
    typeof value.summary === 'string'
  );
}

/** Les types ci-dessous servent uniquement à l'affichage de la synthèse une fois passée par le parser */
export type Stance = 'FOR' | 'AGAINST';

export type SummaryArgument = {
  stance: Stance;
  title: string;
  text: string;
  contributionCount: number;
};

export type DebateSummary = {
  /** Date de génération, ISO AAAA-MM-JJ (recopiée par l'IA depuis le message du back). */
  generatedAt: string;
  summary: string;
  consensus: string;
  arguments: SummaryArgument[];
};

export type OpinionShare = {
  forCount: number;
  againstCount: number;
  forPercent: number;
  againstPercent: number;
};
