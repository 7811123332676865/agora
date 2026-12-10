import { Argument } from './argument.model';
import { User } from './user.model';

/** Vote d'un débatteur sur un argument (table VOTE_ARGUMENT du MLD). Clé primaire : (debaterId, argumentId). */
export type VoteArgument = {
  debaterId: User['debaterId'],
  argumentId: Argument['argumentId'],
  value: boolean,
};
