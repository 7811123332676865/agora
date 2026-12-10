import { MergedArgument } from '../models/mergedArgument.model';

/** Renvoie l'argument au plus grand score (puis au plus de commentaires, puis le premier), ou null si la liste est vide. */
export function pickHeaviestArgument(list: MergedArgument[]): MergedArgument | null {
  let heaviest: MergedArgument | null = null;
  for (const candidate of list) {
    if (
      heaviest === null ||
      candidate.sharedRelevanceScore > heaviest.sharedRelevanceScore ||
      (candidate.sharedRelevanceScore === heaviest.sharedRelevanceScore &&
        candidate.publicationIds.length > heaviest.publicationIds.length)
    ) {
      heaviest = candidate;
    }
  }
  return heaviest;
}
