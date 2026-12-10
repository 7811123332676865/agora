// Photographie de l'état du dépôt, lue en une fois.
// Utilisée par l'en-tête du menu et ses indications.

import { PROTECTED, baseOf } from './flow.js';
import { reviewSession } from './review.js';
import {
  REMOTE,
  aheadBehind,
  changedFiles,
  currentBranch,
  mergeInProgress,
  remoteBranchExists,
  upstreamGone,
  upstreamOf,
} from './git.js';

/**
 * @typedef {object} RepoState
 * @property {string | null} branch      branche courante (null si HEAD détaché)
 * @property {boolean} isProtected       develop / staging / main
 * @property {string | null} upstream    ex : origin/feat/x
 * @property {boolean} gone              branche supprimée sur GitHub
 * @property {number} ahead              commits à pousser
 * @property {number} behind             commits à récupérer depuis GitHub
 * @property {string | null} base        branche de base (develop, ou main pour un hotfix)
 * @property {number} baseAhead          commits propres à la branche (ce que proposera la PR)
 * @property {number} baseBehind         retard sur la base
 * @property {ReturnType<typeof changedFiles>} files
 * @property {boolean} merging           merge en cours
 * @property {{ pr: number, returnTo: string } | null} review  PR en cours de test en local
 */

/** @returns {RepoState} */
export function readState() {
  const branch = currentBranch();
  const isProtected = Boolean(branch && PROTECTED.includes(branch));
  const upstream = branch ? upstreamOf(branch) : null;
  // Indépendant de `upstream` : une fois la branche supprimée sur GitHub, il n'y a plus de référence à suivre.
  const gone = Boolean(branch && upstreamGone(branch));
  const { ahead, behind } = upstream && !gone ? aheadBehind('HEAD', upstream) : { ahead: 0, behind: 0 };

  const base = branch && !isProtected ? baseOf(branch) : null;
  const hasBase = base && remoteBranchExists(base);
  const { ahead: baseAhead, behind: baseBehind } = hasBase
    ? aheadBehind('HEAD', `${REMOTE}/${base}`)
    : { ahead: 0, behind: 0 };

  return {
    branch,
    isProtected,
    upstream,
    gone,
    ahead,
    behind,
    base: hasBase ? base : null,
    baseAhead,
    baseBehind,
    files: changedFiles(),
    merging: mergeInProgress(),
    review: reviewSession(),
  };
}
