// Visionneuse de diff plein écran, pilotée au clavier.
//
//   src/app/forum.ts  +12 −3                                fichier 2/8
//   ──────────────────────────────────────────────────────────────────
//   @@ -10,6 +10,9 @@
//     export class Forum {
//   -   title = '';
//   +   title = signal('');
//   ──────────────────────────────────────────────────────────────────
//   ↑↓ défiler · Espace page · ←→ fichier · Échap retour     1-30 / 120

import pc from 'picocolors';
import { pager } from './pager.js';

/**
 * @param {{ path: string, additions: number, deletions: number, lines: string[], binary: boolean }[]} files
 * @param {number} [start] index du premier fichier affiché
 * @returns {Promise<number>} index du dernier fichier affiché
 */
export function diffViewer(files, start = 0) {
  const pages = files.map((file) => ({
    title: `${pc.bold(file.path)}  ${pc.green(`+${file.additions}`)} ${pc.red(`−${file.deletions}`)}`,
    lines: file.binary ? [pc.dim('  (fichier binaire, pas de diff lisible)')] : file.lines,
  }));
  return pager(pages, { start, unit: 'fichier', format: colorize });
}

/* ------------------------------------------------------------------ */

function colorize(line) {
  if (line.startsWith('@@')) return pc.cyan(line);
  if (line.startsWith('+')) return pc.green(line);
  if (line.startsWith('-')) return pc.red(line);
  if (line.startsWith('\\')) return pc.dim(line); // « \ No newline at end of file »
  return line;
}
