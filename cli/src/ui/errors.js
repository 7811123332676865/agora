// Les trois façons dont une commande peut s'arrêter avant la fin, et leur affichage.

import { log } from '@clack/prompts';
import pc from 'picocolors';
import { diagnose } from '../core/diagnose.js';

/** Erreur « métier » : un message clair, plus un détail ou un conseil optionnel. */
export class AgError extends Error {
  constructor(message, details) {
    super(message);
    this.details = details;
  }
}

/** L'utilisateur a annulé (Ctrl+C, Échap, ou « Annuler »). */
export class CancelError extends Error {}

/** Arrêt volontaire et silencieux : l'explication a déjà été affichée. */
export class StopError extends Error {}

const MAX_RAW_LINES = 6;

/**
 * Affiche une erreur :
 *   ■  Le push a échoué.                       ← ce qui a raté
 *   ▲  Impossible de joindre GitHub…           ← pourquoi (si on reconnaît l'erreur)
 *      Vérifie ta connexion…                   ← quoi faire
 *      fatal: unable to access…                ← sortie brute de git, en grisé
 */
export function showError(err) {
  if (!(err instanceof AgError)) {
    log.error(pc.red(`Erreur inattendue : ${err?.message ?? err}`));
    if (process.env.AG_DEBUG) console.error(err);
    else log.message(pc.dim('Relance avec AG_DEBUG=1 pour voir le détail.'));
    return;
  }

  log.error(pc.red(pc.bold(err.message)));
  const found = diagnose(err.details);
  if (found) log.warn(`${found.message}\n${found.hint}`);
  if (err.details) log.message(pc.dim(shorten(err.details)));
}

function shorten(text) {
  const lines = String(text).split('\n');
  if (lines.length <= MAX_RAW_LINES) return text;
  return [...lines.slice(0, MAX_RAW_LINES), `… (${lines.length - MAX_RAW_LINES} lignes de plus)`].join('\n');
}
