// Menu à sections : comme `p.select`, mais avec des titres de catégorie.
//
//   ◆  Que veux-tu faire ?
//   │
//   │  Branches
//   │  › 🌱 Nouvelle branche
//   │    🔀 Switch
//   │
//   │  Mon travail
//   │    🔄 Pull            2 commits de retard sur develop
//   …
//
// Les titres et les lignes vides sont des options désactivées : le curseur les saute.
// S'adapte au terminal : la liste défile si elle est trop haute (« ... » en haut / en bas),
// les indications sont coupées si elles sont trop larges, et les espaces sautent si c'est serré.

import { stripVTControlCharacters } from 'node:util';
import { SelectPrompt } from '@clack/core';
import { SELECT_INSTRUCTIONS, S_BAR, S_BAR_END, limitOptions, symbol } from '@clack/prompts';
import pc from 'picocolors';
import { ask } from './prompts.js';
import { fit, headerHeight, isPageMode, termSize } from './screen.js';

const PREFIX = 3; // « │  » devant chaque ligne
const CHROME = 7; // « │ », la question, « │ » avant et après la liste, les consignes, la fin, le saut de ligne final

/**
 * @typedef {{ value: string, label: string, hint?: string }} Item
 * @typedef {{ title?: string, items: Item[] }} Section
 *
 * @param {object} opts
 * @param {string} opts.message
 * @param {Section[]} opts.sections
 * @param {string} [opts.initialValue]
 * @param {number | (() => number)} [opts.reserve]  lignes affichées au-dessus, à garder visibles (en-tête…)
 * @param {() => void} [opts.redraw] redessine la page au-dessus, si le terminal change de taille
 * @returns {Promise<string>}
 */
export function groupedSelect({ message, sections, initialValue, reserve, redraw }) {
  const rows = flatten(sections, { gaps: termSize().rows >= 26 });
  const items = rows.filter((r) => r.kind === 'item');
  const labelWidth = Math.max(...items.map((r) => width(r.label)));
  const above = () => (typeof reserve === 'function' ? reserve() : reserve ?? (isPageMode() ? headerHeight() : 0));

  /** Une ligne de la liste, à la largeur du terminal. */
  function line(row, active) {
    const room = termSize().cols - PREFIX;
    if (row.kind === 'gap') return '';
    if (row.kind === 'title') return pc.bold(fit(row.label, room));

    const label = fit(row.label, room - 2);
    let text = `${active ? pc.cyan('›') : ' '} ${active ? label : pc.dim(label)}`;
    // L'indication prend la place qui reste ; trop étroit : on la retire.
    const hintRoom = room - 2 - labelWidth - 2;
    if (row.hint && hintRoom >= 10) {
      const hint = fit(row.hint, hintRoom);
      text += `  ${' '.repeat(Math.max(0, labelWidth - width(label)))}${active ? hint : pc.dim(hint)}`;
    }
    return text;
  }

  const prompt = new SelectPrompt({
    options: rows,
    initialValue: initialValue ?? items[0].value,
    render() {
      const head = `${pc.gray(S_BAR)}\n${symbol(this.state)}  ${message}\n`;
      const current = this.options[this.cursor];

      if (this.state === 'submit') return `${head}${pc.gray(S_BAR)}  ${pc.dim(current.label)}`;
      if (this.state === 'cancel') {
        return `${head}${pc.gray(S_BAR)}  ${pc.strikethrough(pc.dim(current.label))}\n${pc.gray(S_BAR)}`;
      }

      const bar = pc.cyan(S_BAR);
      const list = limitOptions({
        cursor: this.cursor,
        options: this.options,
        style: line,
        columnPadding: PREFIX,
        rowPadding: CHROME + above(),
      });
      const body = list.map((l) => (l ? `${bar}  ${l}` : bar)).join('\n');
      return `${head}${bar}\n${body}\n${bar}\n${bar}  ${SELECT_INSTRUCTIONS.join(pc.dim(' • '))}\n${pc.cyan(S_BAR_END)}\n`;
    },
  });

  const answer = prompt.prompt();

  // Terminal redimensionné : clack redessine la liste, mais pas ce qu'il y a au-dessus.
  // On repart d'une page propre : la page (en-tête…), puis la liste à la nouvelle taille.
  const onResize = () => {
    if (prompt.state !== 'active') return;
    redraw();
    const frame = prompt._render(prompt) ?? '';
    process.stdout.write(frame);
    prompt._prevFrame = frame;
  };
  if (redraw) process.stdout.on('resize', onResize);
  return ask(answer).finally(() => process.stdout.off('resize', onResize));
}

/** Sections → liste plate de lignes (titres, espaces, entrées). */
function flatten(sections, { gaps }) {
  const rows = [];
  sections.forEach((section, i) => {
    if (i > 0 && gaps) rows.push({ kind: 'gap', value: `\0gap${i}`, disabled: true });
    if (section.title) rows.push({ kind: 'title', value: `\0title${i}`, label: section.title, disabled: true });
    for (const item of section.items) rows.push({ kind: 'item', ...item });
  });
  return rows;
}

const width = (text) => stripVTControlCharacters(text).length;
