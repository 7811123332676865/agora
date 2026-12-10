// « Rien à faire » : une commande qui n'a rien changé le dit toujours de la même façon.
//
//   ○  Aucune branche à supprimer
//   │  Les branches dont la PR a été mergée apparaîtront ici.

import { log } from '@clack/prompts';
import pc from 'picocolors';

export class Nothing {
  /**
   * @param {string} title  ce qui se passe, en une phrase courte
   * @param {string} [hint] pourquoi, ou quoi faire ensuite
   */
  constructor(title, hint) {
    this.title = title;
    this.hint = hint;
  }
}

/** À renvoyer par une commande qui n'a rien à faire : `return nothing('Rien à committer', '…')`. */
export const nothing = (title, hint) => new Nothing(title, hint);

export function showNothing({ title, hint }) {
  log.message(hint ? `${title}\n${pc.dim(hint)}` : title, { symbol: pc.dim('○') });
}
