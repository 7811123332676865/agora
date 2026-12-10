// ag switch [branche] — change de branche, avec autocomplétion (locales + GitHub).

import {
  REMOTE,
  aheadBehind,
  currentBranch,
  fetch,
  git,
  isDirty,
  localBranchExists,
  localBranches,
  remoteBranchExists,
  remoteOnlyBranches,
  upstreamOf,
} from '../core/git.js';
import { handleDirtyTree } from '../steps/dirty-tree.js';
import { mergeRef } from '../steps/merge.js';
import { AgError, nothing, ask, branch as b, cmd, confirm, ok, p, pc, plural, relativeTime, spin } from '../ui/index.js';

/**
 * @param {string} [arg] nom exact ou partiel (`ag sw forum`)
 * @returns {Promise<string | undefined>} résumé pour le menu
 */
export async function switchBranch(arg) {
  await spin('Récupération des branches…', () => fetch().catch(() => {}), null);

  const current = currentBranch();
  const options = branchOptions(current);
  if (options.length === 0) return nothing('Aucune autre branche', `Pour en créer une : ${cmd('ag new')}`);

  const target = await pickBranch(arg, options, current);
  if (target === current) return nothing(`Tu es déjà sur ${b(target)}`);

  const isLocal = localBranchExists(target);
  if (!isLocal && !remoteBranchExists(target)) {
    throw new AgError(`La branche « ${target} » n'existe ni en local ni sur GitHub.`, `Pour la créer : ${cmd('ag new')}`);
  }

  const dirty = await handleDirtyTree({ action: 'changer de branche', allowCarry: true });
  const res = git(isLocal ? ['switch', target] : ['switch', '--track', `${REMOTE}/${target}`]);
  if (!res.ok) {
    const hint = dirty === 'carry' ? '\n\nTes modifications entrent en conflit : choisis plutôt « Stash ».' : '';
    throw new AgError(`Impossible d'aller sur ${target}.`, res.stderr + hint);
  }
  p.log.success(`Tu es sur ${b(target)} ${ok}`);

  // Branche locale en retard sur GitHub : on propose de la mettre à jour.
  const upstream = upstreamOf(target);
  if (isLocal && upstream && !isDirty()) {
    const { behind } = aheadBehind('HEAD', upstream);
    if (behind > 0 && (await confirm(`Elle a ${plural(behind, 'commit')} de retard sur GitHub. La mettre à jour ?`))) {
      await mergeRef(upstream, b(upstream));
      return `Tu es sur ${b(target)}, à jour avec GitHub`;
    }
  }
  return `Tu es sur ${b(target)}`;
}

/** Branches proposées : locales d'abord (les plus récentes en haut), puis celles qui ne sont que sur GitHub. */
function branchOptions(current) {
  const local = localBranches()
    .filter((br) => br.name !== current)
    .map((br) => ({ value: br.name, label: br.name, hint: br.gone ? pc.red('supprimée sur GitHub') : relativeTime(br.time) }));
  const remote = remoteOnlyBranches().map((br) => ({
    value: br.name,
    label: `${br.name} ${pc.dim('· GitHub')}`,
    hint: relativeTime(br.time),
  }));
  return [...local, ...remote];
}

/** Nom exact, sinon recherche partielle, sinon liste à filtrer. */
async function pickBranch(arg, options, current) {
  if (arg) {
    if (arg === current || options.some((o) => o.value === arg)) return arg;
    const matches = options.filter((o) => o.value.toLowerCase().includes(arg.toLowerCase()));
    if (matches.length === 1) return matches[0].value;
    if (matches.length === 0) {
      throw new AgError(`Aucune branche ne contient « ${arg} ».`, `Pour la créer : ${cmd('ag new')}`);
    }
  }
  return ask(
    p.autocomplete({
      message: 'Aller sur quelle branche ?',
      options,
      initialUserInput: arg,
      maxItems: 10,
      placeholder: 'tape pour filtrer, ex : forum',
    }),
  );
}
