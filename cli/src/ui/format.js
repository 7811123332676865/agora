// Petites fonctions de mise en forme, utilisées partout pour un rendu homogène.

import pc from 'picocolors';

export { pc };

/** Nom de branche. */
export const branch = (name) => pc.cyan(pc.bold(name));

/** Commande à taper. */
export const cmd = (text) => pc.yellow(text);

/** Coche verte de fin d'étape. */
export const ok = pc.green('✔');

/** `plural(3, 'commit')` → `3 commits` */
export const plural = (n, one, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

/** Coupe un texte trop long avec « … ». */
export const truncate = (text, max) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text);

const rtf = {
  long: new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }),
  short: new Intl.RelativeTimeFormat('fr', { numeric: 'auto', style: 'short' }),
};
const UNITS = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

/**
 * Timestamp unix (secondes) → « il y a 3 jours », « hier », « à l'instant ».
 * @param {'long' | 'short'} [style] `short` → « il y a 5 h »
 */
export function relativeTime(unixSeconds, style = 'long') {
  const diff = unixSeconds - Date.now() / 1000;
  for (const [unit, seconds] of UNITS) {
    if (Math.abs(diff) >= seconds) return rtf[style].format(Math.round(diff / seconds), unit);
  }
  return "à l'instant";
}

/** Affiche au plus `max` lignes, puis « … et N autres ». */
export function listPreview(lines, max) {
  const shown = lines.slice(0, max).join('\n');
  const rest = lines.length - max;
  return rest > 0 ? `${shown}\n${pc.dim(`… et ${plural(rest, 'autre')}`)}` : shown;
}

/* ------------------------------------------------------------------ */
/* Fichiers modifiés                                                  */
/* ------------------------------------------------------------------ */

const KINDS = {
  modified: { tag: 'M', color: pc.yellow },
  new: { tag: 'A', color: pc.green },
  deleted: { tag: 'D', color: pc.red },
  renamed: { tag: 'R', color: pc.blue },
  conflict: { tag: '!', color: pc.magenta },
};

/** `M  src/app.ts`, coloré selon le type de modification. */
export function fileLabel(file) {
  const { tag, color } = KINDS[file.kind];
  const name = file.from ? `${pc.dim(`${file.from} →`)} ${file.path}` : file.path;
  return `${color(pc.bold(tag))}  ${name}`;
}
