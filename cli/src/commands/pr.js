// ag pr — ouvre une Pull Request vers la bonne branche, selon le flux Agora.

import { BRANCH_TYPES, PROTECTED, prTargets, typeOf } from '../core/flow.js';
import { createPr, findOpenPr, openInBrowser } from '../core/gh.js';
import {
  REMOTE,
  aheadBehind,
  commitsBetween,
  fetch,
  isDirty,
  remoteBranchExists,
  requireBranch,
  upstreamOf,
} from '../core/git.js';
import { ensureGhReady } from '../steps/github.js';
import { push } from '../steps/push.js';
import { AgError, card, nothing, ask, branch as b, cmd, confirm, confirmAfter, ok, p, pc, plural, spin } from '../ui/index.js';
import { save } from './save.js';

/** @returns {Promise<string>} résumé pour le menu */
export async function pullRequest() {
  await ensureGhReady();
  const branch = requireBranch();
  const targets = checkTargets(branch);

  // Une PR est déjà ouverte : on l'affiche simplement.
  const open = findOpenPr(branch);
  if (open) {
    card(`${pc.bold(open.title)}\n${b(branch)} ${pc.dim('→')} ${b(open.baseRefName)}\n${pc.cyan(open.url)}`, `PR #${open.number}`);
    if (await confirmAfter('Ouvrir dans le navigateur ?', false)) openInBrowser(open.url);
    const pending = isDirty() || needsPush(branch);
    return nothing(
      'Ta PR est déjà ouverte',
      pending
        ? `Pour y ajouter tes derniers changements : ${cmd('ag save')}. La PR se met à jour toute seule.`
        : 'Elle se met à jour toute seule à chaque push.',
    );
  }

  if (isDirty() && (await confirm('Tu as des modifications non commitées. Les committer avant ?'))) {
    await save({ pushAfter: false });
  }

  const base =
    targets.length === 1
      ? targets[0]
      : await ask(
          p.select({
            message: 'Vers quelle branche ?',
            options: targets.map((t) => ({ value: t, label: t, hint: t === 'main' ? 'production' : undefined })),
          }),
        );

  // Contenu de la PR et état sur GitHub.
  await spin('Vérification de GitHub…', () => fetch(), null);
  const commits = commitsBetween(`${REMOTE}/${base}`, 'HEAD');
  if (commits.length === 0) {
    return nothing('Rien à proposer', `Ta branche n'a aucun commit de plus que ${b(base)}. Commence par ${cmd('ag save')}.`);
  }

  const { behind } = aheadBehind('HEAD', `${REMOTE}/${base}`);
  if (behind > 0) {
    p.log.warn(`${plural(behind, 'commit')} de retard sur ${b(base)} : en cas de conflit sur la PR, lance ${cmd('ag sync')}.`);
  }
  if (needsPush(branch)) await push(branch);

  const { title, body, draft } = await writePr(branch, base, commits);

  const url = await spin('Création de la PR…', () => createPr({ base, head: branch, title, body, draft }), `PR créée ${ok}`);
  p.log.message(pc.cyan(url));
  if (await confirmAfter('Ouvrir dans le navigateur ?', false)) openInBrowser(url);
  return `PR ${b(branch)} → ${b(base)} créée${draft ? ' (brouillon)' : ''}  ${pc.cyan(url)}`;
}

/* ------------------------------------------------------------------ */

/** Branches cibles autorisées (cf. .github/workflows/branch-flow.yml). */
function checkTargets(branch) {
  const targets = prTargets(branch);
  if (targets.length) return targets;
  throw new AgError(
    PROTECTED.includes(branch)
      ? `On n'ouvre pas de PR depuis ${branch}.`
      : `« ${branch} » ne respecte pas la convention type/nom : la CI refusera la PR.`,
    [
      `Types acceptés : ${BRANCH_TYPES.map((t) => t.value).join(', ')}`,
      `Pour renommer ta branche : ${cmd(`git branch -m ${branch} feat/nouveau-nom`)}`,
    ].join('\n'),
  );
}

/** Titre, description et statut (prête / brouillon). */
async function writePr(branch, base, commits) {
  const title = await ask(
    p.text({
      message: 'Titre',
      initialValue: commits.length === 1 ? commits[0].subject : titleFromBranch(branch, base),
      validate: (v) => ((v ?? '').trim() ? undefined : 'Le titre ne peut pas être vide'),
    }),
  );
  const description =
    (await ask(
      p.text({
        message: `Description ${pc.dim('optionnel')}`,
        placeholder: 'ce que fait la PR, comment la tester (Entrée pour passer)',
        defaultValue: '',
      }),
    )) ?? '';
  const draft = await ask(
    p.select({
      message: 'Prête à être relue ?',
      options: [
        { value: false, label: 'Oui', hint: 'les relecteurs sont notifiés' },
        { value: true, label: 'Pas encore', hint: 'brouillon (draft)' },
      ],
    }),
  );

  const body = [description.trim(), `## Commits\n${commits.map((c) => `- ${c.subject} (${c.hash})`).join('\n')}`]
    .filter(Boolean)
    .join('\n\n');
  return { title: title.trim(), body, draft };
}

function needsPush(branch) {
  const upstream = upstreamOf(branch);
  if (!upstream || !remoteBranchExists(branch)) return true;
  return aheadBehind('HEAD', upstream).ahead > 0;
}

/** `feat/page-profil` → `feat: page profil` · `develop` → `release: develop → staging` */
function titleFromBranch(branch, base) {
  const type = typeOf(branch);
  if (!type) return `release: ${branch} → ${base}`;
  const name = branch.slice(branch.indexOf('/') + 1).replace(/[-_]+/g, ' ');
  return `${type === 'hotfix' ? 'fix' : type}: ${name}`;
}
