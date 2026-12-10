// Référence de toutes les commandes : `ag help`, et l'onglet « Toutes les commandes » du menu.
// Tout vient de commands.js : une commande ajoutée là apparaît ici automatiquement.

import { BRANCH_TYPES } from '../core/flow.js';
import { cmd, header, pager, pc, termSize } from '../ui/index.js';
import { COMMANDS, GROUPS } from './commands.js';

/** Commandes générales, hors catégories. */
const GENERAL = [
  { usage: '', desc: 'ouvre le menu', aliases: [] },
  { usage: 'help', desc: 'cette aide', aliases: ['-h', '--help'] },
  { usage: '--version', desc: 'version installée', aliases: ['-v'] },
];

const EXAMPLES = [
  ['ag new feat/profil', 'crée feat/profil depuis develop'],
  ['ag sw forum', 'va sur la branche qui contient « forum »'],
  ['ag review 42', 'ouvre directement la PR #42'],
];

/**
 * Les lignes de l'aide, sans en-tête, pour une largeur donnée :
 * en colonnes si ça tient, sinon chaque commande sur deux lignes (description en dessous).
 */
export function helpLines(width = termSize().cols) {
  const listed = (commands) => commands.filter((c) => !c.menuOnly);
  const all = [...GENERAL, ...listed(COMMANDS)];
  const usageWidth = Math.max(...all.map((c) => `ag ${c.usage}`.length), ...EXAMPLES.map(([e]) => e.length));
  const descWidth = Math.max(...all.map((c) => c.desc.length));
  const aliasWidth = Math.max(...all.map((c) => c.aliases.join(' ').length));
  const wide = 7 + usageWidth + 2 + descWidth + 2 + aliasWidth <= width;

  const usage = (c) => cmd(`ag ${c.usage}`.trimEnd().padEnd(wide ? usageWidth : 0));
  const aliases = (c) => pc.dim(c.aliases.join(' '));
  const optionLines = (c, indent) => (c.options ?? []).map(([name, text]) => `${indent}${pc.dim('└')} ${pc.cyan(name)}  ${pc.dim(text)}`);

  const entry = (emoji, c) => {
    const icon = emoji ?? '  ';
    if (wide) {
      return [`  ${icon} ${usage(c)}  ${c.desc.padEnd(descWidth)}  ${aliases(c)}`, ...optionLines(c, ' '.repeat(7 + usageWidth))];
    }
    return [`  ${icon} ${usage(c)}  ${aliases(c)}`, `       ${pc.dim(c.desc)}`, ...optionLines(c, '       ')];
  };

  const lines = [pc.bold('Général'), ...GENERAL.flatMap((c) => entry(null, c))];
  for (const group of GROUPS) {
    lines.push('', pc.bold(group.title ?? 'Autres'));
    for (const c of listed(group.commands)) lines.push(...entry(c.emoji, c));
  }
  lines.push(
    '',
    pc.bold('Types de branche'),
    ...wrapWords(BRANCH_TYPES.map((t) => t.value), width - 2, '  '),
    `  ${pc.dim('hotfix part de main, les autres de develop')}`,
    '',
    pc.bold('Exemples'),
    ...EXAMPLES.flatMap(([example, text]) =>
      wide ? [`     ${cmd(example.padEnd(usageWidth))}  ${pc.dim(text)}`] : [`     ${cmd(example)}`, `       ${pc.dim(text)}`],
    ),
    '',
    pc.dim(`Dans les listes : ${pc.bold('Échap')} revient en arrière, ${pc.bold('Ctrl+C')} annule.`),
  );
  return lines;
}

/** Des mots en lignes de `width` colonnes au plus. */
function wrapWords(words, width, indent) {
  const lines = [];
  let line = '';
  for (const word of words) {
    if (line && indent.length + line.length + 2 + word.length > width) {
      lines.push(indent + line);
      line = word;
    } else line = line ? `${line}  ${word}` : word;
  }
  if (line) lines.push(indent + line);
  return lines;
}

/** `ag help` : affichage direct dans le terminal. */
export function printHelp(version) {
  header(pc.dim(`v${version}`));
  console.log(`${helpLines(termSize().cols - 2).map((line) => (line ? `  ${line}` : line)).join('\n')}\n`);
}

/** L'onglet du menu : la même aide, en plein écran (elle peut dépasser la hauteur du terminal). */
export async function helpPage() {
  await pager([{ title: pc.bold('📖 Toutes les commandes'), lines: (cols) => ['', ...helpLines(cols - 2).map((line) => (line ? `  ${line}` : line))] }]);
}
