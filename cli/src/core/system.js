// Vérifications de l'environnement : outils installés, identité git, connexion GitHub.
// Que des données : l'assistant de configuration (app/setup.js) s'occupe de l'affichage.

import { commandExists, run, runAsync, runInteractive } from './exec.js';

export const MIN_NODE = 20;
export const MIN_GIT = [2, 26]; // --pathspec-from-file, git switch

/* ------------------------------------------------------------------ */
/* Outils                                                             */
/* ------------------------------------------------------------------ */

/** @returns {{ installed: boolean, version?: string, recentEnough?: boolean }} */
export function gitInfo() {
  const res = run('git', ['--version']);
  if (res.missing || !res.ok) return { installed: false };
  const [major, minor] = (/(\d+)\.(\d+)/.exec(res.stdout) ?? []).slice(1).map(Number);
  const recentEnough = major > MIN_GIT[0] || (major === MIN_GIT[0] && minor >= MIN_GIT[1]);
  return { installed: true, version: `${major}.${minor}`, recentEnough };
}

/* ------------------------------------------------------------------ */
/* Identité git                                                       */
/* ------------------------------------------------------------------ */

/** Nom et email utilisés pour les commits (config du dépôt, sinon globale). */
export function gitIdentity() {
  const get = (key) => run('git', ['config', '--get', key]).stdout || null;
  return { name: get('user.name'), email: get('user.email') };
}

export function setGitIdentity({ name, email }) {
  run('git', ['config', '--global', 'user.name', name]);
  run('git', ['config', '--global', 'user.email', email]);
}

/* ------------------------------------------------------------------ */
/* Dépôt distant                                                      */
/* ------------------------------------------------------------------ */

export const remoteUrl = () => run('git', ['remote', 'get-url', 'origin']).stdout || null;

/** Tente de joindre le dépôt sur GitHub (réseau + droits git). */
export async function testConnection() {
  const res = await runAsync('git', ['ls-remote', '--heads', 'origin', 'develop'], { timeout: 20_000 });
  return { ok: res.ok, error: res.stderr };
}

/* ------------------------------------------------------------------ */
/* GitHub CLI                                                         */
/* ------------------------------------------------------------------ */

/** @returns {{ installed: boolean, loggedIn: boolean, login?: string, protocol?: string }} */
export function ghStatus() {
  if (!commandExists('gh')) return { installed: false, loggedIn: false };

  // gh récent : statut en JSON, sans appel réseau supplémentaire.
  const res = run('gh', ['auth', 'status', '--hostname', 'github.com', '--json', 'hosts']);
  if (res.stdout.startsWith('{')) {
    const account = JSON.parse(res.stdout).hosts?.['github.com']?.find((h) => h.active);
    return {
      installed: true,
      loggedIn: account?.state === 'success',
      login: account?.login,
      protocol: account?.gitProtocol,
    };
  }
  // gh plus ancien : seul le code de retour fait foi.
  const loggedIn = run('gh', ['auth', 'status', '--hostname', 'github.com']).ok;
  return { installed: true, loggedIn };
}

/**
 * Commande d'installation de gh adaptée au système, si on en connaît une.
 * @returns {{ cmd: string, args: string[], label: string } | null}
 */
export function ghInstaller() {
  if (process.platform === 'darwin' && commandExists('brew')) {
    return { cmd: 'brew', args: ['install', 'gh'], label: 'brew install gh' };
  }
  if (process.platform === 'win32' && commandExists('winget')) {
    const args = ['install', '--id', 'GitHub.cli', '-e', '--source', 'winget'];
    return { cmd: 'winget', args, label: 'winget install GitHub.cli' };
  }
  return null;
}

export const GH_INSTALL_URL = 'https://cli.github.com';

/** Installe gh (affichage direct dans le terminal). */
export const installGh = ({ cmd, args }) => runInteractive(cmd, args);

/** Connexion à GitHub via le navigateur (affichage direct dans le terminal). */
export const ghLogin = () =>
  runInteractive('gh', ['auth', 'login', '--hostname', 'github.com', '--git-protocol', 'https', '--web', '--skip-ssh-key']);

/** Fait utiliser à git le compte de gh pour les push/pull en HTTPS. */
export async function ghSetupGit() {
  const res = await runAsync('gh', ['auth', 'setup-git', '--hostname', 'github.com'], { timeout: 20_000 });
  return res.ok;
}
