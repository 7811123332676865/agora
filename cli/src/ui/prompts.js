// Questions posées à l'utilisateur (clack), traduites en français.

import * as p from '@clack/prompts';
import pc from 'picocolors';
import { CancelError } from './errors.js';
import { isCompact } from './screen.js';

export { p };

// clack exporte ses consignes sous forme de tableaux : on les remplace en place.
p.SELECT_INSTRUCTIONS.splice(0, Infinity, `${pc.dim('↑/↓')} naviguer`, `${pc.dim('Entrée')} valider`);
p.MULTISELECT_INSTRUCTIONS.splice(
  0,
  Infinity,
  `${pc.dim('↑/↓')} naviguer`,
  `${pc.dim('Espace')} cocher`,
  `${pc.dim('a')} tout`,
  `${pc.dim('Entrée')} valider`,
);
p.updateSettings({ messages: { cancel: 'Annulé', error: 'Une erreur est survenue' } });

// On compte les avertissements : si une commande en affiche, le menu garde la page à l'écran
// au lieu d'y revenir tout de suite (sinon on n'aurait pas le temps de les lire).
let warnings = 0;
for (const level of ['warn', 'warning', 'error']) {
  const original = p.log[level];
  p.log[level] = (...args) => {
    warnings++;
    return original(...args);
  };
}
export const warningCount = () => warnings;

/**
 * Attend la réponse d'un prompt et transforme l'annulation en exception,
 * pour ne pas avoir à tester `p.isCancel(x)` après chaque question.
 */
export async function ask(prompt) {
  const value = await prompt;
  if (p.isCancel(value)) throw new CancelError();
  return value;
}

/** Question oui / non. */
export const confirm = (message, initialValue = true) =>
  ask(p.confirm({ message, initialValue, active: 'Oui', inactive: 'Non' }));

/**
 * Question facultative posée APRÈS l'action principale (publier, pousser, ouvrir…) :
 * Échap vaut « Non » au lieu d'annuler, puisque l'essentiel est déjà fait.
 */
export async function confirmAfter(message, initialValue = true) {
  const value = await p.confirm({ message, initialValue, active: 'Oui', inactive: 'Non' });
  return p.isCancel(value) ? false : value;
}

/**
 * Affiche un spinner pendant une tâche asynchrone.
 * @param {string} message      pendant la tâche
 * @param {() => Promise<T>} task
 * @param {string | ((result: T) => string) | null} [done]  message final ; `null` efface la ligne
 * @template T
 */
export async function spin(message, task, done) {
  const s = p.spinner();
  s.start(message);
  try {
    const result = await task();
    if (done === null) {
      s.clear();
      // clack laisse la ligne « │ » écrite avant le spinner : on l'efface aussi.
      if (process.stdout.isTTY) process.stdout.write('\x1b[1A\x1b[2K');
    } else s.stop(typeof done === 'function' ? done(result) : (done ?? message));
    return result;
  } catch (err) {
    s.error(pc.red(message));
    throw err;
  }
}

/**
 * Bloc d'informations avec un titre : encadré (p.note) dans un terminal normal,
 * simple bloc sans cadre dans un petit terminal (le cadre coûte 4 lignes).
 */
export function card(body, title) {
  if (isCompact()) p.log.message(`${pc.bold(title)}\n${body}`);
  else p.note(body, title);
}
