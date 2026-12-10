// Petites briques autour de la CLI GitHub (`gh`).

import { AgError } from '../ui/errors.js';
import { run, runAsync } from './exec.js';

const gh = (args) => run('gh', args);

/** PR ouverte pour cette branche, ou `null`. */
export function findOpenPr(branch) {
  const res = gh(['pr', 'list', '--head', branch, '--state', 'open', '--json', 'number,url,title,baseRefName']);
  if (!res.ok) return null;
  const [pr] = JSON.parse(res.stdout || '[]');
  return pr ?? null;
}

/**
 * Crée la PR et renvoie son URL.
 * @param {{ base: string, head: string, title: string, body: string, draft: boolean }} pr
 */
export async function createPr({ base, head, title, body, draft }) {
  const args = ['pr', 'create', '--base', base, '--head', head, '--title', title, '--body', body];
  if (draft) args.push('--draft');
  const res = await runAsync('gh', args);
  if (!res.ok) throw new AgError('GitHub a refusé la création de la PR.', res.stderr || res.stdout);
  return res.stdout.split('\n').find((l) => l.startsWith('http')) ?? res.stdout;
}

export const openInBrowser = (target) => gh(['pr', 'view', String(target), '--web']);

/* ------------------------------------------------------------------ */
/* Review                                                             */
/* ------------------------------------------------------------------ */

const LIST_FIELDS = [
  'number',
  'title',
  'author',
  'headRefName',
  'baseRefName',
  'isDraft',
  'reviewRequests',
  'latestReviews',
  'statusCheckRollup',
  'additions',
  'deletions',
  'changedFiles',
  'updatedAt',
].join(',');

const VIEW_FIELDS = `${LIST_FIELDS},body,url,state,mergeStateStatus,commits,files`;

/** Parse la sortie JSON de gh, ou lève une erreur lisible. */
function json(res, message) {
  if (!res.ok) throw new AgError(message, res.stderr || res.stdout);
  return JSON.parse(res.stdout || 'null');
}

/** Login GitHub de l'utilisateur connecté. */
export function currentUser() {
  const res = gh(['api', 'user', '--jq', '.login']);
  return res.ok ? res.stdout : null;
}

/** PR ouvertes du dépôt. */
export async function listOpenPrs() {
  const res = await runAsync('gh', ['pr', 'list', '--state', 'open', '--limit', '50', '--json', LIST_FIELDS]);
  return json(res, 'Impossible de récupérer les PR.');
}

/** Détail complet d'une PR. */
export async function viewPr(number) {
  const res = await runAsync('gh', ['pr', 'view', String(number), '--json', VIEW_FIELDS]);
  return json(res, `Impossible de lire la PR #${number}.`);
}

/** Diff brut d'une PR. */
export async function prDiff(number) {
  const res = await runAsync('gh', ['pr', 'diff', String(number), '--color', 'never']);
  if (!res.ok) throw new AgError(`Impossible de récupérer le diff de la PR #${number}.`, res.stderr);
  return res.stdout;
}

/**
 * Rend une review.
 * @param {number} number
 * @param {'approve' | 'request-changes' | 'comment'} kind
 * @param {string} body
 */
export async function submitReview(number, kind, body) {
  const args = ['pr', 'review', String(number), `--${kind}`];
  if (body) args.push('--body', body);
  const res = await runAsync('gh', args);
  if (!res.ok) throw new AgError('GitHub a refusé la review.', res.stderr || res.stdout);
}

/** Récupère la branche de la PR en local et bascule dessus. */
export async function checkoutPr(number) {
  const res = await runAsync('gh', ['pr', 'checkout', String(number)]);
  if (!res.ok) throw new AgError(`Impossible de récupérer la PR #${number}.`, res.stderr || res.stdout);
}

/** Squash merge, puis suppression de la branche (sur GitHub et en local). */
export async function mergePr(number) {
  const res = await runAsync('gh', ['pr', 'merge', String(number), '--squash', '--delete-branch']);
  if (!res.ok) throw new AgError('GitHub a refusé le merge.', res.stderr || res.stdout);
}
