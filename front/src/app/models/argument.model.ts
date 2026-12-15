/** Argument issu de la fusion de commentaires (table ARGUMENT du MLD). */
export type Argument = {
  argumentId: string,
  argumentText: string,
  mergedAt: Date,
  sharedRelevanceScore: number,
};
