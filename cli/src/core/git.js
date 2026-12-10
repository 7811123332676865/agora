// Petites briques Git réutilisées par toutes les commandes.
// Chaque fonction encapsule UNE commande git et renvoie une valeur simple.

import { existsSync } from 'node:fs';
import { run, runAsync } from './exec.js';
import { AgError } from '../ui/errors.js';

export const REMOTE = 'origin';

/** Lance git de façon synchrone. */
export const git = (args, opts) => run('git', args, opts);

/** Lance git de façon asynchrone (réseau). */
export const gitAsync = (args, opts) => runAsync('git', args, opts);

/** Comme `git()` mais lève une erreur lisible si la commande échoue. */
export function gitOrThrow(args, message, opts) {
  const res = git(args, opts);
  if (!res.ok) throw new AgError(message, res.stderr || res.stdout);
  return res.stdout;
}

/* ------------------------------------------------------------------ */
/* Dépôt                                                              */
/* ------------------------------------------------------------------ */

/** Chemin d'un fichier interne de .git (gère les worktrees et les sous-modules). */
const gitPath = (name) => git(['rev-parse', '--git-path', name]).stdout;

/** Opération git laissée en cours (hors merge, géré par `ag sync`). */
export function operationInProgress() {
  if (existsSync(gitPath('rebase-merge')) || existsSync(gitPath('rebase-apply'))) return 'rebase';
  if (existsSync(gitPath('CHERRY_PICK_HEAD'))) return 'cherry-pick';
  if (existsSync(gitPath('REVERT_HEAD'))) return 'revert';
  if (existsSync(gitPath('BISECT_LOG'))) return 'bisect';
  return null;
}

const OPERATIONS = {
  rebase: { label: 'Un rebase', next: 'git rebase --continue', abort: 'git rebase --abort' },
  'cherry-pick': { label: 'Un cherry-pick', next: 'git cherry-pick --continue', abort: 'git cherry-pick --abort' },
  revert: { label: 'Un revert', next: 'git revert --continue', abort: 'git revert --abort' },
  bisect: { label: 'Un bisect', next: null, abort: 'git bisect reset' },
};

/** Refuse de travailler par-dessus une opération git inachevée. */
export function ensureNoOperation() {
  const op = operationInProgress();
  if (!op) return;
  const { label, next, abort } = OPERATIONS[op];
  throw new AgError(
    `${label} est en cours : termine-le ou annule-le d'abord.`,
    [next && `Pour le terminer (après avoir résolu les conflits) : ${next}`, `Pour l'annuler : ${abort}`]
      .filter(Boolean)
      .join('\n'),
  );
}

/* ------------------------------------------------------------------ */
/* Branches                                                           */
/* ------------------------------------------------------------------ */

/** Branche courante, ou `null` si HEAD est détaché. */
export function currentBranch() {
  const res = git(['symbolic-ref', '--short', '-q', 'HEAD']);
  return res.ok ? res.stdout : null;
}

export function requireBranch() {
  const branch = currentBranch();
  if (!branch) {
    throw new AgError(
      "Tu n'es sur aucune branche (HEAD détaché).",
      'Utilise « Changer de branche » pour revenir sur une branche.',
    );
  }
  return branch;
}

export const localBranchExists = (name) => git(['show-ref', '--verify', '--quiet', `refs/heads/${name}`]).ok;

export const remoteBranchExists = (name) =>
  git(['show-ref', '--verify', '--quiet', `refs/remotes/${REMOTE}/${name}`]).ok;

/**
 * Branche distante suivie (ex: `origin/feat/x`), ou `null`.
 * Null aussi quand elle a été supprimée sur GitHub : c'est upstreamGone qui le détecte.
 */
export function upstreamOf(branch) {
  const res = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', `${branch}@{upstream}`]);
  return res.ok ? res.stdout : null;
}

/** Vrai si la branche suivie a été supprimée sur GitHub. */
export function upstreamGone(branch) {
  const res = git(['for-each-ref', '--format=%(upstream:track)', `refs/heads/${branch}`]);
  return res.stdout.includes('gone');
}

/** Nombre de commits `ahead` (dans `a` pas dans `b`) et `behind` (dans `b` pas dans `a`). */
export function aheadBehind(a, b) {
  const res = git(['rev-list', '--left-right', '--count', `${a}...${b}`]);
  if (!res.ok) return { ahead: 0, behind: 0 };
  const [ahead, behind] = res.stdout.split(/\s+/).map(Number);
  return { ahead, behind };
}

/** Liste des branches locales avec infos de suivi. */
export function localBranches() {
  const res = git([
    'for-each-ref',
    '--sort=-committerdate',
    '--format=%(refname:short)%00%(upstream:short)%00%(upstream:track)%00%(committerdate:unix)',
    'refs/heads',
  ]);
  if (!res.stdout) return [];
  return res.stdout.split('\n').map((line) => {
    const [name, upstream, track, time] = line.split('\0');
    return { name, upstream: upstream || null, gone: track.includes('gone'), time: Number(time) };
  });
}

/** Branches distantes (sans le préfixe `origin/`) qui n'existent pas en local. */
export function remoteOnlyBranches() {
  const res = git([
    'for-each-ref',
    '--sort=-committerdate',
    '--format=%(refname:short)%00%(committerdate:unix)',
    `refs/remotes/${REMOTE}`,
  ]);
  if (!res.stdout) return [];
  return res.stdout
    .split('\n')
    .map((line) => {
      const [ref, time] = line.split('\0');
      return { name: ref.slice(REMOTE.length + 1), time: Number(time) };
    })
    .filter((b) => b.name && b.name !== 'HEAD' && b.name !== REMOTE && !localBranchExists(b.name));
}

/* ------------------------------------------------------------------ */
/* Fichiers modifiés                                                  */
/* ------------------------------------------------------------------ */

/**
 * Fichiers modifiés, parsés depuis `git status --porcelain -z`
 * (le format -z gère les espaces et accents dans les noms de fichiers).
 * @returns {{ path: string, from?: string, x: string, y: string, kind: string }[]}
 */
export function changedFiles() {
  const res = git(['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  const parts = res.stdout.split('\0').filter(Boolean);
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    const entry = parts[i];
    const x = entry[0];
    const y = entry[1];
    const path = entry.slice(3);
    const file = { path, x, y, kind: kindOf(x, y) };
    // Pour un renommage, l'ancien chemin suit dans l'entrée suivante.
    if (x === 'R' || x === 'C') file.from = parts[++i];
    files.push(file);
  }
  return files;
}

function kindOf(x, y) {
  if (x === 'U' || y === 'U' || (x === 'A' && y === 'A') || (x === 'D' && y === 'D')) return 'conflict';
  if (x === '?') return 'new';
  if (x === 'R') return 'renamed';
  if (x === 'A') return 'new';
  if (x === 'D' || y === 'D') return 'deleted';
  return 'modified';
}

export const isDirty = () => changedFiles().length > 0;

/* ------------------------------------------------------------------ */
/* Merge / conflits / stash                                           */
/* ------------------------------------------------------------------ */

export const mergeInProgress = () => git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']).ok;

export function conflictedFiles() {
  const res = git(['diff', '--name-only', '--diff-filter=U']);
  return res.stdout ? res.stdout.split('\n') : [];
}

export function stashList() {
  const res = git(['stash', 'list', '--format=%gd%x00%s']);
  if (!res.stdout) return [];
  return res.stdout.split('\n').map((l) => {
    const [ref, subject] = l.split('\0');
    return { ref, subject };
  });
}

/** Marqueur ajouté aux stash créés par `ag`, pour pouvoir les retrouver. */
export const AG_STASH = '[ag]';

export function stash(reason) {
  return gitOrThrow(
    ['stash', 'push', '--include-untracked', '-m', `${AG_STASH} ${reason}`],
    'Impossible de mettre tes modifications de côté.',
  );
}

/** Commits (hors merges) présents dans `to` mais pas dans `from`. */
export function commitsBetween(from, to, max = 50) {
  const res = git(['log', '--no-merges', `--max-count=${max}`, '--format=%h%x00%s', `${from}..${to}`]);
  if (!res.stdout) return [];
  return res.stdout.split('\n').map((l) => {
    const [hash, subject] = l.split('\0');
    return { hash, subject };
  });
}

/* ------------------------------------------------------------------ */
/* Réseau                                                             */
/* ------------------------------------------------------------------ */

/**
 * Date (timestamp unix) de la dernière récupération réussie depuis GitHub, ou null.
 * À défaut de trace laissée par ag, on prend la dernière mise à jour de la branche distante.
 */
export function lastFetchTime(base) {
  const saved = Number(git(['config', '--local', 'ag.lastfetch']).stdout);
  if (saved) return saved;
  const reflog = Number(git(['log', '-g', '-1', '--format=%ct', `refs/remotes/${REMOTE}/${base}`]).stdout);
  return reflog || null;
}

/** Récupère les nouveautés de GitHub. L'erreur (réseau, droits…) est expliquée à l'affichage. */
export async function fetch(...refs) {
  const res = await gitAsync(['fetch', REMOTE, '--prune', ...refs]);
  if (!res.ok) throw new AgError('Impossible de récupérer les nouveautés de GitHub.', res.stderr);
  // git réécrit FETCH_HEAD même en cas d'échec : on note nous-mêmes l'heure des réussites.
  git(['config', '--local', 'ag.lastfetch', String(Math.floor(Date.now() / 1000))]);
}
