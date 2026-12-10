// Liseuse plein écran, pilotée au clavier : une ou plusieurs pages de texte.
// Sert au diff des PR (une page par fichier) et à l'aide du menu.
//
//   Titre de la page                                          fichier 2/8
//   ──────────────────────────────────────────────────────────────────────
//   …lignes…
//   ──────────────────────────────────────────────────────────────────────
//   ↑↓ défiler · Espace page · ←→ fichier · Échap retour         1-30 / 120

import { emitKeypressEvents } from 'node:readline';
import { stripVTControlCharacters } from 'node:util';
import pc from 'picocolors';
import { clearScreen, enterScreen, isPageMode, leaveScreen } from './screen.js';

const CHROME = 4; // lignes prises par l'en-tête et le pied de page

/**
 * @typedef {{ title: string, lines: string[] | ((cols: number) => string[]) }} Page
 *   lines en fonction : recalculées à la largeur du terminal (ex : après un redimensionnement)
 *
 * @param {Page[]} pages
 * @param {object} [opts]
 * @param {number} [opts.start]  index de la première page affichée
 * @param {string} [opts.unit]   nom d'une page, s'il y en a plusieurs (« fichier »)
 * @param {(line: string) => string} [opts.format]  mise en couleur d'une ligne
 * @returns {Promise<number>} index de la dernière page affichée
 */
export function pager(pages, { start = 0, unit = 'page', format = (line) => line } = {}) {
  const out = process.stdout;
  const input = process.stdin;
  const temporary = !isPageMode(); // hors menu, on prend l'écran le temps de la lecture
  if (temporary) enterScreen();

  let index = start;
  let offset = 0;
  const height = () => Math.max(5, (out.rows ?? 30) - CHROME);
  const linesOf = (page) => (typeof page.lines === 'function' ? page.lines(out.columns ?? 100) : page.lines);
  const maxOffset = () => Math.max(0, linesOf(pages[index]).length - height());

  function render() {
    const cols = out.columns ?? 100;
    const page = pages[index];
    const rule = pc.dim('─'.repeat(cols));
    const position = pages.length > 1 ? pc.dim(`${unit} ${index + 1}/${pages.length}`) : '';

    const lines = linesOf(page);
    offset = Math.min(offset, Math.max(0, lines.length - height())); // la hauteur a pu changer
    const body = lines.slice(offset, offset + height()).map((line) => format(truncate(line, cols - 1)));
    while (body.length < height()) body.push('');

    const total = lines.length;
    const scrolls = total > height();
    const range = scrolls ? pc.dim(`${offset + 1}-${Math.min(offset + height(), total)} / ${total}`) : '';
    // Consignes en version courte si le terminal est étroit.
    const wide = [scrolls && '↑↓ défiler · Espace page', pages.length > 1 && `←→ ${unit}`, 'Échap retour'];
    const short = [scrolls && '↑↓ Espace', pages.length > 1 && '←→', 'Échap'];
    const fits = (parts) => visible(parts.filter(Boolean).join(' · ')) + visible(range) + 2 <= cols;
    const keys = pc.dim((fits(wide) ? wide : short).filter(Boolean).join(' · '));

    clearScreen();
    out.write([spread(page.title, position, cols), rule, ...body, rule, spread(keys, range, cols)].join('\n'));
  }

  return new Promise((resolve) => {
    emitKeypressEvents(input);
    const wasRaw = input.isRaw;
    if (input.isTTY) input.setRawMode(true);
    input.resume();
    out.write('\x1b[?25l'); // cache le curseur

    const scroll = (delta) => {
      offset = Math.min(maxOffset(), Math.max(0, offset + delta));
    };
    const goPage = (delta) => {
      const next = index + delta;
      if (next < 0 || next >= pages.length) return;
      index = next;
      offset = 0;
    };

    function onKey(str, key = {}) {
      switch (key.name) {
        case 'up': case 'k': scroll(-1); break;
        case 'down': case 'j': scroll(1); break;
        case 'space': case 'pagedown': scroll(height()); break;
        case 'pageup': case 'b': scroll(-height()); break;
        case 'home': case 'g': offset = 0; break;
        case 'end': offset = maxOffset(); break;
        case 'right': case 'n': goPage(1); break;
        case 'left': case 'p': goPage(-1); break;
        case 'escape': case 'q': case 'return': return close();
        case 'c': if (key.ctrl) return close(); break;
        default: return undefined;
      }
      return render();
    }

    function close() {
      input.off('keypress', onKey);
      out.off('resize', render);
      if (input.isTTY) input.setRawMode(wasRaw);
      input.pause();
      out.write('\x1b[?25h');
      if (temporary) leaveScreen();
      resolve(index);
    }

    input.on('keypress', onKey);
    out.on('resize', render);
    render();
  });
}

/* ------------------------------------------------------------------ */

const visible = (text) => stripVTControlCharacters(text).length;

/** Coupe une ligne trop longue (les couleurs sont retirées dans ce cas, pour ne pas couper un code). */
function truncate(text, max) {
  if (visible(text) <= max) return text;
  return `${stripVTControlCharacters(text).slice(0, max - 1)}…`;
}

/** Texte à gauche, texte à droite, sur une ligne de `cols` colonnes. */
function spread(left, right, cols) {
  const room = cols - visible(right) - 2;
  const start = truncate(left, Math.max(1, room));
  return `${start}${' '.repeat(Math.max(2, cols - visible(start) - visible(right)))}${right}`;
}
