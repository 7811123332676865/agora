// Où est le projet Agora ? `ag` doit marcher depuis n'importe quel dossier.
//
// Ordre de recherche :
//   1. le dépôt git du dossier courant, s'il s'agit bien d'Agora
//   2. le dossier enregistré lors de la première configuration
//   3. le dépôt où ag lui-même est installé (`npm link` depuis Agora/cli)
//   4. sinon : il faut demander le chemin

import { existsSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.js';
import { run } from './exec.js';

/** Racine du dépôt git contenant `dir`, ou null. */
export function gitRoot(dir) {
  const res = run('git', ['-C', dir, 'rev-parse', '--show-toplevel']);
  return res.ok ? resolve(res.stdout) : null;
}

/** Remplace un `~` initial par le dossier personnel, et normalise le chemin. */
export function expandPath(input) {
  const trimmed = input.trim().replace(/^["']|["']$/g, ''); // chemins collés entre guillemets
  const expanded = trimmed === '~' || /^~[\\/]/.test(trimmed) ? join(homedir(), trimmed.slice(1)) : trimmed;
  return resolve(expanded);
}

/** Vrai si ce dépôt ressemble au projet Agora. */
export function isAgoraRepo(root) {
  if (existsSync(join(root, '.github', 'workflows', 'branch-flow.yml'))) return true;
  const url = run('git', ['-C', root, 'remote', 'get-url', 'origin']).stdout;
  return /agora/i.test(url);
}

/**
 * Vérifie un chemin saisi par l'utilisateur.
 * @returns {{ ok: true, root: string, agora: boolean } | { ok: false, reason: string }}
 */
export function checkRepoPath(input) {
  if (!input?.trim()) return { ok: false, reason: 'Indique un dossier' };
  const path = expandPath(input);
  if (!existsSync(path)) return { ok: false, reason: "Ce dossier n'existe pas" };
  if (!statSync(path).isDirectory()) return { ok: false, reason: "Ce chemin n'est pas un dossier" };
  const root = gitRoot(path);
  if (!root) return { ok: false, reason: "Ce dossier n'est pas un dépôt git (as-tu cloné le projet ?)" };
  return { ok: true, root, agora: isAgoraRepo(root) };
}

/**
 * Le dépôt Agora qui contient ag lui-même, ou null.
 * Avec `npm link`, Node résout le lien : ce fichier est bien dans Agora/cli/src/core.
 */
export function installedRepo() {
  const root = gitRoot(dirname(fileURLToPath(import.meta.url)));
  return root && isAgoraRepo(root) ? root : null;
}

/**
 * Trouve le dépôt Agora à utiliser.
 * @returns {{ root: string, source: 'cwd' | 'config' | 'install' } | { root: null, reason: 'missing' | 'invalid', path?: string }}
 */
export function locateRepo() {
  const here = gitRoot(process.cwd());
  if (here && isAgoraRepo(here)) return { root: here, source: 'cwd' };

  const { repoPath } = loadConfig();
  if (repoPath) {
    const check = checkRepoPath(repoPath);
    if (check.ok) return { root: check.root, source: 'config' };
  }

  const installed = installedRepo();
  if (installed) return { root: installed, source: 'install' };

  return repoPath ? { root: null, reason: 'invalid', path: repoPath } : { root: null, reason: 'missing' };
}
