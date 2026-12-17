import { Comment } from "./comment.model";
import { MergedArgument } from "./mergedArgument.model";

/**
 * Nœud du fil de discussion, à n'importe quelle profondeur.
 * key : clé stable pour @for track, préfixée "c:<publicationId>" (commentaire) ou "a:<argumentId>" (argument).
 * depth : 0 pour une réponse directe au débat.
 * comments (argument) : commentaires fusionnés (affichés dans la pop-up), dans l'ordre d'apparition.
 * children : réponses (pour un argument : réponses de tous ses commentaires fusionnés).
 */
export type ThreadNode =
{
    kind: 'comment',
    key: string,
    depth: number,
    comment: Comment,
    children: ThreadNode[],
} | {
    kind: 'argument',
    key: string,
    depth: number,
    argument: MergedArgument,
    comments: Comment[],
    children: ThreadNode[],
};
