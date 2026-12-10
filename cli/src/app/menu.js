// Menu interactif, affiché comme une page : chaque étape efface l'écran et le redessine.
//
// Après une action, une seule règle pour toutes les commandes :
//   réussie, sans avertissement       ──► menu, avec la ligne ✔ du résultat
//   annulée                           ──► menu, avec « annulé »
//   rien à faire, avertissement,
//   erreur                            ──► la page reste, puis « Retour au menu »
//   plein écran (aide)                ──► menu, dès qu'on le ferme

import { readState } from '../core/state.js';
import {
  ask,
  branch as b,
  clearScreen,
  enterScreen,
  groupedSelect,
  setPageRenderer,
  header,
  headerHeight,
  leaveScreen,
  p,
  pc,
  plural,
  showNothing,
} from '../ui/index.js';
import { GROUPS, findCommand } from './commands.js';
import { runCommand } from './run.js';

export async function menu() {
  enterScreen();
  setPageRenderer(() => drawPage(readState()));
  let flash = null; // ligne de résultat de la dernière action
  let last; // le curseur revient sur la dernière action utilisée

  while (true) {
    const state = readState();
    drawPage(state);
    flash?.();

    const action = await chooseAction(state, last, flash);
    if (action === 'quit') break;
    last = action;

    const command = findCommand(action);
    drawPage(readState());
    p.log.step(pc.bold(`${command.emoji} ${command.title}`));
    const outcome = await runCommand(command);

    if (command.silent && !outcome.failed) {
      flash = null;
    } else if (outcome.cancelled) {
      flash = () => p.log.message(pc.dim(`${command.title} : annulé`), { symbol: pc.dim('■') });
    } else if (outcome.nothing || outcome.failed || outcome.warned) {
      if (outcome.nothing) showNothing(outcome.nothing);
      else if (outcome.result) p.log.success(outcome.result);
      if (!(await backToMenu())) break;
      flash = null;
    } else {
      flash = () => p.log.success(outcome.result ?? `${command.title} : terminé`);
    }
  }

  leaveScreen();
  console.log(`🦉 ${pc.dim('À plus !')}`);
}

/* ------------------------------------------------------------------ */

function drawPage(state) {
  clearScreen();
  header(contextLine(state));
}

/** État de la branche, affiché dans l'en-tête : 🌿 feat/x · ↑2 ↓1 · 3 modifs */
function contextLine(s) {
  if (!s.branch) return pc.red('HEAD détaché');
  const parts = [`🌿 ${b(s.branch)}`];
  if (s.gone) parts.push(pc.red('supprimée sur GitHub'));
  else if (!s.upstream) parts.push(pc.dim('non publiée'));
  else if (s.ahead || s.behind) {
    parts.push([s.ahead && pc.yellow(`↑${s.ahead}`), s.behind && pc.magenta(`↓${s.behind}`)].filter(Boolean).join(' '));
  }
  if (s.files.length) parts.push(pc.yellow(plural(s.files.length, 'modif')));
  if (s.merging) parts.push(pc.magenta('merge en cours'));
  if (s.review) parts.push(pc.cyan(`🧪 test de la PR #${s.review.pr}`));
  return parts.join(pc.dim('  ·  '));
}

/**
 * Indications à côté des entrées : uniquement ce que l'en-tête ne dit pas déjà,
 * formulé comme une action à faire.
 */
function hints(s) {
  if (!s.branch) return {};
  const h = {};
  if (s.isProtected) h.new = pc.cyan('tu es sur une branche protégée');
  if (s.gone) h.clean = pc.yellow('ta branche a été mergée');
  if (s.review) h.review = pc.cyan(`finir le test, revenir sur ${s.review.returnTo}`);
  if (s.merging) h.sync = pc.magenta('finaliser le merge');
  else if (s.baseBehind) h.sync = pc.yellow(`${plural(s.baseBehind, 'commit')} de retard sur ${s.base}`);
  return h;
}

/** Catégories du menu (sans les commandes cachées), Quitter tout en bas. */
function menuSections(item) {
  const sections = GROUPS.map((g) => ({ title: g.title, items: g.commands.filter((c) => !c.hidden).map(item) })).filter(
    (section) => section.items.length,
  );
  const quit = { value: 'quit', label: '👋 Quitter' };
  const lastSection = sections.at(-1);
  if (lastSection && !lastSection.title) lastSection.items.push(quit);
  else sections.push({ items: [quit] });
  return sections;
}

async function chooseAction(state, last, flash) {
  const h = hints(state);
  const item = (c) => ({ value: c.name, label: `${c.emoji} ${c.label}`, hint: h[c.name] });
  try {
    return await groupedSelect({
      message: 'Que veux-tu faire ?',
      initialValue: last,
      sections: menuSections(item),
      // L'en-tête et la ligne de résultat restent visibles au-dessus du menu, même dans un petit terminal.
      reserve: () => headerHeight() + (flash ? 2 : 0), // recalculé : l'en-tête change avec la taille
      redraw: () => {
        drawPage(readState());
        flash?.();
      },
    });
  } catch {
    return 'quit'; // Ctrl+C / Échap dans le menu
  }
}

/** @returns {Promise<boolean>} vrai pour revenir au menu, faux pour quitter */
async function backToMenu() {
  try {
    const choice = await ask(
      p.select({
        message: pc.dim('Et ensuite ?'),
        options: [
          { value: 'back', label: '↩ Retour au menu' },
          { value: 'quit', label: '👋 Quitter' },
        ],
      }),
    );
    return choice === 'back';
  } catch {
    return false;
  }
}
