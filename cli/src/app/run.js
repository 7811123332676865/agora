// Exécute une commande et transforme ses erreurs en un résultat simple.

import { ensureNoOperation } from '../core/git.js';
import { CancelError, Nothing, StopError, showError, warningCount } from '../ui/index.js';

/**
 * @typedef {object} Outcome
 * @property {string} [result]     résumé renvoyé par la commande
 * @property {Nothing} [nothing]   la commande n'avait rien à faire
 * @property {boolean} [warned]    un avertissement a été affiché en chemin
 * @property {boolean} [cancelled] l'utilisateur a annulé
 * @property {boolean} [failed]    erreur (déjà affichée)
 */

/** @returns {Promise<Outcome>} */
export async function runCommand(command, arg) {
  const before = warningCount();
  try {
    // Un rebase / cherry-pick inachevé : on ne touche à rien (sauf pour consulter).
    if (!command.readOnly) ensureNoOperation();
    const value = await command.run(arg);
    const warned = warningCount() > before;
    if (value instanceof Nothing) return { nothing: value, warned };
    return { result: value ?? undefined, warned };
  } catch (err) {
    if (err instanceof CancelError) return { cancelled: true };
    if (!(err instanceof StopError)) showError(err);
    return { failed: true };
  }
}
