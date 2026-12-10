// ag clean — supprime les branches locales dont le travail est terminé.
//
// Les PR d'Agora sont mergées en « squash » : `git branch --merged` ne suffit donc pas
// à les repérer. Le signal fiable, c'est « la branche a été supprimée sur GitHub »
// (upstream [gone]) après le merge de la PR.

import { PROTECTED, baseOf } from '../core/flow.js';
import { REMOTE, currentBranch, fetch, git, gitOrThrow, isDirty, localBranches, stashList } from '../core/git.js';
import { CancelError, ask, branch as b, cmd, confirm, nothing, ok, p, pc, plural, spin } from '../ui/index.js';

/** @returns {Promise<string | import('../ui/index.js').Nothing>} résumé pour le menu */
export async function clean() {
  await spin('Récupération de GitHub…', () => fetch(), null);

  let current = currentBranch();
  const branches = localBranches();

  // Ta branche actuelle a été mergée : on propose d'en sortir pour pouvoir la supprimer aussi.
  if (branches.find((br) => br.name === current)?.gone) current = await leaveMergedBranch(current);

  const candidates = findCandidates(branches, current);
  if (candidates.length === 0) {
    remindStash();
    return nothing('Aucune branche à supprimer', 'Les branches dont la PR a été mergée apparaîtront ici.');
  }

  const toDelete = await ask(
    p.multiselect({
      message: `Branches à supprimer ${pc.dim('en local uniquement')}`,
      options: candidates.map((br) => ({
        value: br.name,
        label: br.name,
        hint: br.gone ? pc.green('PR mergée, supprimée sur GitHub') : pc.yellow('rien de plus que develop : intégrée, ou vide'),
      })),
      // Par sécurité, seules les branches supprimées sur GitHub sont cochées.
      initialValues: candidates.filter((br) => br.gone).map((br) => br.name),
      required: false,
      maxItems: 12,
    }),
  );
  // Rien de coché, ou « Non » : c'est une annulation.
  if (toDelete.length === 0 || !(await confirm(`Supprimer ${plural(toDelete.length, 'branche')} ?`))) {
    throw new CancelError();
  }

  let deleted = 0;
  for (const name of toDelete) {
    // -D (forcé) : nécessaire après un squash merge, git ne voit pas le lien.
    const res = git(['branch', '-D', name]);
    if (!res.ok) {
      p.log.error(`${name} : ${res.stderr}`);
      continue;
    }
    deleted++;
    p.log.success(`${pc.strikethrough(name)} ${pc.dim('supprimée')}`);
  }
  remindStash();
  return plural(deleted, 'branche supprimée', 'branches supprimées');
}

/** @returns {Promise<string>} la branche sur laquelle on est ensuite */
async function leaveMergedBranch(current) {
  const base = baseOf(current);
  p.log.info(`${b(current)}, ta branche actuelle, a été mergée et supprimée sur GitHub.`);
  if (isDirty()) {
    p.log.warn(`Elle contient des modifications non commitées : on la garde. ${cmd('ag save')} ou ${cmd('ag switch')} d'abord.`);
    return current;
  }
  if (!(await confirm(`Passer sur ${b(base)} (à jour) pour la supprimer aussi ?`))) return current;

  gitOrThrow(['switch', base], `Impossible d'aller sur ${base}.`);
  const res = git(['merge', '--ff-only', `${REMOTE}/${base}`]);
  p.log.success(`Tu es sur ${b(base)}${res.ok ? ', à jour' : ''} ${ok}`);
  return base;
}

/** Branches supprimées sur GitHub, ou déjà entièrement contenues dans develop / main. */
function findCandidates(branches, current) {
  const merged = new Set();
  for (const base of ['develop', 'main']) {
    git(['branch', '--format=%(refname:short)', '--merged', `${REMOTE}/${base}`])
      .stdout.split('\n')
      .filter(Boolean)
      .forEach((name) => merged.add(name));
  }
  return branches.filter(
    (br) => !PROTECTED.includes(br.name) && br.name !== current && (br.gone || merged.has(br.name)),
  );
}

function remindStash() {
  const count = stashList().length;
  if (count === 0) return;
  p.log.info(
    `${plural(count, 'élément', 'éléments')} mis de côté (stash)  ${pc.dim('·')}  ` +
      `voir : ${cmd('git stash list')}  ${pc.dim('·')}  tout supprimer : ${cmd('git stash clear')}`,
  );
}
