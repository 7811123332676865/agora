// En-tête et gestion de l'écran.
//
// En mode menu, `ag` tourne dans l'écran alternatif du terminal (comme vim ou htop) :
// chaque étape redessine la page, et en quittant le terminal retrouve son contenu d'avant.

import { stripVTControlCharacters } from 'node:util';
import pc from 'picocolors';

const ESC = '\x1b[';
let pageMode = false;

/** Vrai quand on est dans le menu interactif (et pas dans `ag <commande>`). */
export const isPageMode = () => pageMode;

let exitHook = false;

export function enterScreen() {
  if (pageMode || !process.stdout.isTTY) return;
  pageMode = true;
  process.stdout.write(`${ESC}?1049h`);
  if (!exitHook) {
    process.on('exit', leaveScreen); // y compris après un Ctrl+C pendant un spinner
    exitHook = true;
  }
}

export function leaveScreen() {
  if (!pageMode) return;
  pageMode = false;
  process.stdout.write(`${ESC}?25h${ESC}?1049l`); // ré-affiche le curseur, quitte l'écran
}

/**
 * Rend le terminal normal le temps d'une commande qui l'utilise directement
 * (gh auth login, installation…), puis revient en mode page.
 * @template T
 * @param {() => T} fn
 * @returns {T}
 */
export function withTerminal(fn) {
  const wasPage = pageMode;
  if (wasPage) leaveScreen();
  try {
    return fn();
  } finally {
    if (wasPage) enterScreen();
  }
}

/** Efface la page et replace le curseur en haut. */
export function clearScreen() {
  if (process.stdout.isTTY) process.stdout.write(`${ESC}2J${ESC}3J${ESC}H`);
}

// Le menu fournit la façon de dessiner une page vierge (en-tête + état de la branche).
// Une commande à plusieurs écrans (ex : la review) l'appelle via `refreshPage()`.
let pageRenderer = null;

export const setPageRenderer = (render) => {
  pageRenderer = render;
};

/** En mode menu : repart d'une page vierge. En mode direct : ne fait rien. */
export function refreshPage() {
  if (pageMode && pageRenderer) pageRenderer();
}

/* ------------------------------------------------------------------ */
/* Taille du terminal                                                 */
/* ------------------------------------------------------------------ */

export const termSize = () => ({ cols: process.stdout.columns || 80, rows: process.stdout.rows || 24 });

/** Petit terminal : en-tête sur une ligne, menu resserré. */
export function isCompact() {
  const { cols, rows } = termSize();
  return rows < 30 || cols < 60;
}

/** Coupe un texte (même coloré) à `max` colonnes, avec « … ». */
export function fit(text, max) {
  if (max <= 0) return '';
  if (stripVTControlCharacters(text).length <= max) return text;
  return `${stripVTControlCharacters(text).slice(0, Math.max(0, max - 1))}…`;
}

let headerLines = 0;

/** Nombre de lignes prises par le dernier en-tête affiché (pour que le menu tienne dessous). */
export const headerHeight = () => headerLines;

/**
 * Hibou + nom du projet, avec une ligne de contexte à côté.
 * Dans un petit terminal, tout tient sur une ligne : 🦉 AGORA  🌿 feat/x · 2 modifs
 * @param {string} [context] ex : l'état de la branche courante
 */
export function header(context = '') {
  const { cols } = termSize();
  const name = pc.cyan(pc.bold('A G O R A'));

  if (isCompact()) {
    console.log(`🦉 ${name}  ${fit(context, cols - 15)}\n`);
    headerLines = 2;
    return;
  }

  const o = pc.yellow;
  const eye = pc.bold(pc.white('O'));
  console.log(
    [
      '',
      `   ${o(',___,')}`,
      `   ${o('(')}${eye}${o(',')}${eye}${o(')')}   ${name}`,
      `   ${o('/)  )')}   ${fit(context, cols - 12)}`,
      `  ${o('--"-"--')}`,
      '',
    ].join('\n'),
  );
  headerLines = 6;
}
