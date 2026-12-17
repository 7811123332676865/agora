import { Comment } from '../models/comment.model';
import { MergedArgument } from '../models/mergedArgument.model';
import { ThreadNode } from '../models/threadNode.model';

/** Racines du fil + ids des arguments écartés par la validation (ils n'ont pas de nœud, leurs commentaires restent des nœuds commentaire). */
export type ThreadTree = { roots: ThreadNode[]; rejected: MergedArgument['argumentId'][] };

/** Un argument et ses commentaires chargés, dans l'ordre d'apparition de `comments`. */
type LoadedArgument = { argument: MergedArgument; comments: Comment[] };

/** Index calculés une seule fois, partagés par toute la récursion. */
type TreeIndex = {
  childrenOf: Map<Comment['parentId'], Comment[]>;
  argumentByCommentId: Map<Comment['publicationId'], LoadedArgument>;
  emitted: Set<MergedArgument['argumentId']>;
};

function indexChildren(comments: readonly Comment[]): Map<Comment['parentId'], Comment[]> {
  const childrenOf = new Map<Comment['parentId'], Comment[]>();
  for (const comment of comments) {
    const siblings = childrenOf.get(comment.parentId);
    if (siblings) siblings.push(comment);
    else childrenOf.set(comment.parentId, [comment]);
  }
  return childrenOf;
}

function loadArguments(comments: readonly Comment[], mergedArguments: readonly MergedArgument[]): LoadedArgument[] {
  return mergedArguments.map((argument) => {
    const ids = new Set(argument.publicationIds);
    return { argument, comments: comments.filter((c) => ids.has(c.publicationId)) };
  });
}

/** Argument validé / ids des arguments écartés, dans l'ordre de `mergedArguments`. */
type ValidatedArguments = { accepted: LoadedArgument[]; rejected: MergedArgument['argumentId'][] };

/** Fusion permise uniquement entre commentaires de même parent (donc de même niveau). */
function haveSameParent(comments: readonly Comment[]): boolean {
  return comments.every((c) => c.parentId === comments[0].parentId);
}

/** Valide chaque argument sur ses seuls commentaires chargés ; un argument écarté ne réserve aucun commentaire. */
function validateArguments(loaded: readonly LoadedArgument[]): ValidatedArguments {
  const accepted: LoadedArgument[] = [];
  const rejected: MergedArgument['argumentId'][] = [];
  const claimed = new Set<Comment['publicationId']>();
  for (const item of loaded) {
    // Rien de chargé : on ignore sans écarter (chargement progressif).
    if (item.comments.length === 0) continue;
    if (!haveSameParent(item.comments) || item.comments.some((c) => claimed.has(c.publicationId))) {
      rejected.push(item.argument.argumentId);
      continue;
    }
    accepted.push(item);
    item.comments.forEach((c) => claimed.add(c.publicationId));
  }
  return { accepted, rejected };
}

/** Commentaire chargé -> argument validé qui l'a fusionné (chaque commentaire appartient à un seul argument validé). */
function indexArgumentByComment(loaded: readonly LoadedArgument[]): Map<Comment['publicationId'], LoadedArgument> {
  const byCommentId = new Map<Comment['publicationId'], LoadedArgument>();
  for (const item of loaded) {
    for (const comment of item.comments) {
      byCommentId.set(comment.publicationId, item);
    }
  }
  return byCommentId;
}

function buildArgumentNode(item: LoadedArgument, depth: number, index: TreeIndex): ThreadNode {
  // Les réponses de tous les commentaires fusionnés sont regroupées sous l'argument.
  const replies = item.comments.flatMap((c) => index.childrenOf.get(c.publicationId) ?? []);
  return {
    kind: 'argument',
    key: `a:${item.argument.argumentId}`,
    depth,
    argument: item.argument,
    comments: item.comments,
    children: buildLevel(replies, depth + 1, index),
  };
}

function buildCommentNode(comment: Comment, depth: number, index: TreeIndex): ThreadNode {
  return {
    kind: 'comment',
    key: `c:${comment.publicationId}`,
    depth,
    comment,
    children: buildLevel(index.childrenOf.get(comment.publicationId) ?? [], depth + 1, index),
  };
}

function buildLevel(siblings: readonly Comment[], depth: number, index: TreeIndex): ThreadNode[] {
  const nodes: ThreadNode[] = [];
  for (const comment of siblings) {
    const item = index.argumentByCommentId.get(comment.publicationId);
    if (!item) {
      nodes.push(buildCommentNode(comment, depth, index));
      continue;
    }
    // L'argument prend la place du premier commentaire fusionné rencontré ; les suivants sont sautés.
    if (index.emitted.has(item.argument.argumentId)) continue;
    index.emitted.add(item.argument.argumentId);
    nodes.push(buildArgumentNode(item, depth, index));
  }
  return nodes;
}

/** Construit le fil à toute profondeur : les commentaires fusionnés d'un même niveau sont remplacés par un nœud argument. */
export function buildThreadTree(
  comments: readonly Comment[],
  mergedArguments: readonly MergedArgument[],
  debateId: Comment['parentId'],
): ThreadTree {
  const childrenOf = indexChildren(comments);
  const { accepted, rejected } = validateArguments(loadArguments(comments, mergedArguments));
  const argumentByCommentId = indexArgumentByComment(accepted);
  const index: TreeIndex = { childrenOf, argumentByCommentId, emitted: new Set() };
  // Les orphelins (parent non chargé) ne sont jamais atteints depuis le débat.
  return { roots: buildLevel(childrenOf.get(debateId) ?? [], 0, index), rejected };
}
