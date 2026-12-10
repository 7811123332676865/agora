// Lecture d'une PR : approbations, CI, possibilité de merger, diff.
// Que des données : l'affichage est dans commands/review.js.

import { existsSync, readFileSync } from 'node:fs';
import { git } from './git.js';

/* ------------------------------------------------------------------ */
/* Règles du dépôt                                                    */
/* ------------------------------------------------------------------ */

/**
 * Nombre d'approbations exigées pour merger dans `base`,
 * lu dans .github/rulesets/<base>.json (1 par défaut).
 */
export function requiredApprovals(base) {
  const file = `.github/rulesets/${base}.json`;
  if (!existsSync(file)) return 1;
  try {
    const rules = JSON.parse(readFileSync(file, 'utf8')).rules ?? [];
    return rules.find((r) => r.type === 'pull_request')?.parameters?.required_approving_review_count ?? 1;
  } catch {
    return 1;
  }
}

/* ------------------------------------------------------------------ */
/* État d'une PR                                                      */
/* ------------------------------------------------------------------ */

/**
 * Dernière review de chaque relecteur.
 * @returns {{ approved: string[], changes: string[], required: number }}
 */
export function approvals(pr) {
  const latest = pr.latestReviews ?? [];
  return {
    approved: latest.filter((r) => r.state === 'APPROVED').map((r) => r.author.login),
    changes: latest.filter((r) => r.state === 'CHANGES_REQUESTED').map((r) => r.author.login),
    required: requiredApprovals(pr.baseRefName),
  };
}

/**
 * Résumé des checks de CI.
 * @returns {{ state: 'none' | 'pending' | 'failure' | 'success', failed: string[] }}
 */
export function checks(pr) {
  const runs = pr.statusCheckRollup ?? [];
  if (runs.length === 0) return { state: 'none', failed: [] };

  const FAIL = ['FAILURE', 'ERROR', 'CANCELLED', 'TIMED_OUT', 'ACTION_REQUIRED'];
  const failed = runs.filter((r) => FAIL.includes(r.conclusion) || FAIL.includes(r.state)).map((r) => r.name ?? r.context);
  if (failed.length) return { state: 'failure', failed };

  const pending = runs.some((r) => (r.status && r.status !== 'COMPLETED') || r.state === 'PENDING');
  return { state: pending ? 'pending' : 'success', failed: [] };
}

/** Ma review est-elle demandée sur cette PR ? */
export const isRequestedFrom = (pr, login) => (pr.reviewRequests ?? []).some((r) => r.login === login);

/** Ce qui empêche le merge, en clair. Liste vide = mergeable. */
export function mergeBlockers(pr) {
  const blockers = [];
  if (pr.isDraft) blockers.push('PR en brouillon');
  const { approved, changes, required } = approvals(pr);
  const missing = required - approved.length;
  if (missing > 0) blockers.push(missing > 1 ? `${missing} approbations manquantes` : '1 approbation manquante');
  if (changes.length) blockers.push(`changements demandés par ${changes.join(', ')}`);
  const ci = checks(pr);
  if (ci.state === 'failure') blockers.push(`CI en échec (${ci.failed.join(', ')})`);
  if (ci.state === 'pending') blockers.push('CI en cours');
  if (pr.mergeStateStatus === 'DIRTY') blockers.push('conflits avec la branche cible');
  // GitHub a le dernier mot (discussions non résolues, code owners…).
  if (blockers.length === 0 && pr.mergeStateStatus === 'BLOCKED') blockers.push('bloquée par GitHub (discussions non résolues ?)');
  return blockers;
}

/* ------------------------------------------------------------------ */
/* Diff                                                               */
/* ------------------------------------------------------------------ */

/**
 * Découpe un diff unifié par fichier.
 * @returns {{ path: string, additions: number, deletions: number, lines: string[], binary: boolean }[]}
 */
export function parseDiff(diff) {
  const files = [];
  let file = null;
  for (const line of diff.split('\n')) {
    const header = /^diff --git a\/(.+) b\/(.+)$/.exec(line);
    if (header) {
      file = { path: header[2], additions: 0, deletions: 0, lines: [], binary: false };
      files.push(file);
      continue;
    }
    if (!file) continue;
    if (line.startsWith('Binary files')) file.binary = true;
    // On ignore les en-têtes techniques jusqu'au premier bloc @@.
    if (file.lines.length === 0 && !line.startsWith('@@')) continue;
    if (line.startsWith('+')) file.additions++;
    else if (line.startsWith('-')) file.deletions++;
    file.lines.push(line.replace(/\t/g, '  '));
  }
  return files;
}

/* ------------------------------------------------------------------ */
/* Test en local                                                      */
/* ------------------------------------------------------------------ */

// Quand on récupère une PR pour la tester, on note dans la config git locale
// d'où l'on vient, pour pouvoir y revenir (même après avoir quitté `ag`).

const KEY_PR = 'ag.review.pr';
const KEY_RETURN = 'ag.review.return';

/** @returns {{ pr: number, returnTo: string } | null} */
export function reviewSession() {
  const pr = git(['config', '--local', '--get', KEY_PR]).stdout;
  const returnTo = git(['config', '--local', '--get', KEY_RETURN]).stdout;
  return pr && returnTo ? { pr: Number(pr), returnTo } : null;
}

export function startReviewSession(pr, returnTo) {
  git(['config', '--local', KEY_PR, String(pr)]);
  git(['config', '--local', KEY_RETURN, returnTo]);
}

export function endReviewSession() {
  git(['config', '--local', '--unset', KEY_PR]);
  git(['config', '--local', '--unset', KEY_RETURN]);
}
