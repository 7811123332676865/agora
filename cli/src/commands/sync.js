// ag sync — « mets-moi à jour » en une commande :
//   1. récupère ce que les autres ont poussé sur ta branche
//   2. intègre les nouveautés de develop (merge)
//   3. pousse le tout sur GitHub
// Sait aussi reprendre un merge interrompu par des conflits.

import { readFileSync } from 'node:fs';
import { PROTECTED, baseOf } from '../core/flow.js';
import {
  AG_STASH,
  REMOTE,
  aheadBehind,
  conflictedFiles,
  fetch,
  git,
  gitAsync,
  gitOrThrow,
  mergeInProgress,
  remoteBranchExists,
  requireBranch,
  stashList,
  upstreamGone,
  upstreamOf,
} from '../core/git.js';
import { handleDirtyTree } from '../steps/dirty-tree.js';
import { conflictHelp, mergeRef } from '../steps/merge.js';
import { push } from '../steps/push.js';
import { AgError, StopError, nothing, branch as b, cmd, confirm, confirmAfter, ok, p, pc, plural, spin } from '../ui/index.js';
import { save } from './save.js';

const SYNC_REASON = 'synchroniser';

/** @returns {Promise<string>} résumé pour le menu */
export async function sync() {
  const branch = requireBranch();
  if (mergeInProgress()) return finishMerge();

  // On ne merge jamais par-dessus du travail non commité.
  const isProtected = PROTECTED.includes(branch);
  const dirty = await handleDirtyTree({ action: SYNC_REASON, allowCommit: !isProtected, autoRestore: true });
  if (dirty === 'commit') await save({ pushAfter: false });
  const stashed = dirty === 'stash';
  const before = snapshot(branch);

  try {
    await spin('Récupération des nouveautés…', () => fetch(), null);
    if (isProtected) await syncProtected(branch);
    else await syncWorkBranch(branch);
  } catch (err) {
    if (stashed) {
      // Merge arrêté sur des conflits : impossible de remettre les modifs par-dessus, elles attendent.
      if (mergeInProgress()) {
        p.log.warn(`Tes modifications mises de côté t'attendent : ${cmd('ag sync')} te proposera de les remettre.`);
      } else restoreStash(); // échec réseau, refus… : on rend tout de suite ce qu'on a pris
    }
    throw err;
  }

  if (stashed) restoreStash();
  else await offerStashRestore();

  if (snapshot(branch) === before) {
    const base = isProtected ? null : baseOf(branch);
    return nothing(
      'Déjà à jour',
      isProtected
        ? `${b(branch)} est identique à GitHub.`
        : `Rien de nouveau sur GitHub ni sur ${b(base)}.` +
            (upstreamOf(branch) ? '' : ` Ta branche n'est pas publiée : ${cmd('ag save')} s'en chargera.`),
    );
  }
  return `${b(branch)} à jour${statusSuffix(branch)}`;
}

/** Position de la branche, en local et sur GitHub : si rien ne bouge, c'est qu'il n'y avait rien à faire. */
function snapshot(branch) {
  const upstream = upstreamOf(branch);
  return [git(['rev-parse', 'HEAD']).stdout, upstream ? git(['rev-parse', upstream]).stdout : ''].join(' ');
}

/* ------------------------------------------------------------------ */
/* Les deux cas                                                       */
/* ------------------------------------------------------------------ */

/** develop / staging / main : mise à jour en avance rapide uniquement, jamais de push. */
async function syncProtected(branch) {
  const remote = `${REMOTE}/${branch}`;
  if (!remoteBranchExists(branch)) throw new AgError(`${remote} est introuvable.`);

  const { ahead, behind } = aheadBehind('HEAD', remote);
  if (ahead > 0) {
    throw new AgError(
      `Ta branche ${branch} locale a ${plural(ahead, 'commit')} qui ne sont pas sur GitHub.`,
      [
        `${branch} est protégée : ces commits devraient être sur une branche de travail.`,
        `Crée une branche (${cmd('ag new')}) : elle partira d'ici et emportera ces commits,`,
        `puis remets ${branch} au propre avec ${cmd(`git reset --hard ${remote}`)} (⚠ irréversible).`,
      ].join('\n'),
    );
  }
  if (behind === 0) return;

  const s = p.spinner();
  s.start(`Mise à jour de ${b(branch)}…`);
  const res = await gitAsync(['merge', '--ff-only', remote]);
  if (!res.ok) {
    s.error(pc.red(`Impossible de mettre à jour ${branch}`));
    throw new AgError(`Impossible de mettre à jour ${branch}.`, res.stderr);
  }
  s.stop(`${b(branch)} : ${plural(behind, 'commit récupéré', 'commits récupérés')} ${ok}`);
}

/** Branche de travail : commits des collègues, puis la base, puis push. */
async function syncWorkBranch(branch) {
  let upstream = upstreamOf(branch);

  if (upstreamGone(branch)) {
    p.log.warn(
      [
        `${b(branch)} a été supprimée sur GitHub : sa PR a sûrement été mergée.`,
        `Pour continuer, crée une nouvelle branche (${cmd('ag new')}), et fais le ménage avec ${cmd('ag clean')}.`,
      ].join('\n'),
    );
    if (!(await confirm('Faire le pull quand même, et la republier ?', false))) throw new StopError();
    git(['branch', '--unset-upstream']);
    upstream = null;
  }

  // 1. Ce que d'autres ont poussé sur cette même branche.
  if (upstream) await mergeRef(upstream, 'ta branche sur GitHub');

  // 2. Les nouveautés de la base (develop, ou main pour un hotfix).
  const base = baseOf(branch);
  if (remoteBranchExists(base)) await mergeRef(`${REMOTE}/${base}`, b(base));

  // 3. Envoi sur GitHub si besoin.
  if (!upstream) {
    if (await confirm(`Publier ${b(branch)} sur GitHub ?`)) await push(branch);
  } else if (aheadBehind('HEAD', upstream).ahead > 0) {
    await push(branch);
  }
}

/** ` · 2 à pousser` si tout n'a pas pu être envoyé, sinon rien. */
function statusSuffix(branch) {
  const upstream = upstreamOf(branch);
  if (!upstream) return pc.dim('  ·  non publiée');
  const { ahead } = aheadBehind('HEAD', upstream);
  return ahead ? pc.dim(`  ·  ${ahead} à pousser`) : '';
}

/* ------------------------------------------------------------------ */
/* Reprise après conflit                                              */
/* ------------------------------------------------------------------ */

const CONFLICT_MARKER = /^(<{7}( |$)|={7}\r?$|>{7}( |$))/m;

function hasConflictMarkers(file) {
  try {
    return CONFLICT_MARKER.test(readFileSync(file, 'utf8'));
  } catch {
    return false; // fichier supprimé pendant la résolution
  }
}

async function finishMerge() {
  const conflicts = conflictedFiles();
  const unresolved = conflicts.filter(hasConflictMarkers);

  if (unresolved.length) {
    p.log.warn('Un merge est en cours et il reste des conflits.');
    await conflictHelp(unresolved);
    throw new StopError();
  }

  if (conflicts.length) {
    gitOrThrow(['add', '--pathspec-from-file=-', '--pathspec-file-nul'], "Impossible d'ajouter les fichiers résolus.", {
      input: conflicts.join('\0'),
    });
  }
  gitOrThrow(['commit', '--no-edit'], 'Impossible de finaliser le merge.');
  p.log.success(`Conflits résolus, merge finalisé ${ok}`);

  // On relance la synchro complète : il peut rester la base à intégrer et un push à faire.
  return sync();
}

/* ------------------------------------------------------------------ */
/* Modifications mises de côté                                        */
/* ------------------------------------------------------------------ */

function restoreStash() {
  if (git(['stash', 'pop']).ok) {
    p.log.success(`Tes modifications mises de côté sont revenues ${ok}`);
    return;
  }
  p.log.warn(
    [
      'Tes modifications mises de côté entrent en conflit avec les nouveautés.',
      `Résous-les dans VS Code. Elles restent sauvegardées en attendant (${cmd('git stash list')}).`,
    ].join('\n'),
  );
}

/** Après une synchro interrompue, propose de remettre ce qu'elle avait mis de côté. */
async function offerStashRestore() {
  const [top] = stashList();
  if (!top?.subject.includes(`${AG_STASH} avant de ${SYNC_REASON}`)) return;
  if (await confirmAfter('Remettre les modifications mises de côté par la dernière synchro ?')) restoreStash();
}
