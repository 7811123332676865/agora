import { Argument } from './argument.model';
import { Comment } from './comment.model';

/** Commentaire regroupé dans un argument (table REGROUP du MLD). Clé primaire : (publicationId, argumentId). */
export type Regroup = {
  publicationId: Comment['publicationId'],
  argumentId: Argument['argumentId'],
};
