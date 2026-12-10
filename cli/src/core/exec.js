// Exécution de commandes externes (git, gh) de façon portable macOS / Windows.
//
// On n'utilise JAMAIS de shell (pas de `exec("git ...")`) : les arguments sont
// passés en tableau, donc aucun souci d'échappement des espaces/guillemets,
// que l'on soit sous zsh, bash, PowerShell ou cmd.

import { spawn, spawnSync } from 'node:child_process';

// Ni git ni gh ne doivent poser de question dans le terminal pendant qu'un spinner tourne :
// ils échouent tout de suite, et `ag` explique quoi faire (cf. core/diagnose.js).
const ENV = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0', // pas de « Username for https://github.com: » invisible
  GH_PROMPT_DISABLED: '1',
  // Git Credential Manager (Windows) reste autorisé : il ouvre sa propre fenêtre de connexion.
};

/** Délais maximum par défaut (ms) pour ne jamais bloquer indéfiniment sans réseau. */
export const TIMEOUT = { local: 30_000, network: 60_000 };

/** Normalise la sortie (Windows renvoie des \r\n). */
const clean = (s) => (s ?? '').toString().replace(/\r\n/g, '\n').trimEnd();

/**
 * @typedef {object} RunResult
 * @property {boolean} ok
 * @property {number} code
 * @property {string} stdout
 * @property {string} stderr
 * @property {boolean} missing   l'exécutable n'existe pas
 * @property {boolean} timedOut  arrêté après le délai maximum
 */

/**
 * Exécution synchrone : pour les petites commandes locales (status, rev-parse…).
 * @returns {RunResult}
 */
export function run(cmd, args, { input, cwd, timeout = TIMEOUT.local } = {}) {
  const res = spawnSync(cmd, args, {
    cwd,
    input,
    env: ENV,
    encoding: 'utf8',
    windowsHide: true,
    timeout,
    maxBuffer: 64 * 1024 * 1024,
  });
  const timedOut = res.error?.code === 'ETIMEDOUT';
  return {
    ok: res.status === 0,
    code: res.status ?? -1,
    stdout: clean(res.stdout),
    stderr: timedOut ? 'délai dépassé' : clean(res.stderr),
    missing: res.error?.code === 'ENOENT',
    timedOut,
  };
}

/**
 * Exécution asynchrone : pour les opérations réseau (fetch, push, gh…),
 * afin que le spinner continue de tourner pendant l'attente.
 * @returns {Promise<RunResult>}
 */
export function runAsync(cmd, args, { input, cwd, timeout = TIMEOUT.network } = {}) {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const child = spawn(cmd, args, {
      cwd,
      env: ENV,
      windowsHide: true,
      stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
    });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeout);

    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    if (input !== undefined) child.stdin.end(input);
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ ok: false, code: -1, stdout: '', stderr: err.message, missing: err.code === 'ENOENT', timedOut });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        ok: code === 0 && !timedOut,
        code: code ?? -1,
        stdout: clean(stdout),
        stderr: timedOut ? 'délai dépassé' : clean(stderr),
        missing: false,
        timedOut,
      });
    });
  });
}

/**
 * Lance une commande qui parle directement à l'utilisateur (ex : `gh auth login`) :
 * elle prend le terminal le temps de s'exécuter.
 * @returns {boolean} succès
 */
export function runInteractive(cmd, args) {
  const res = spawnSync(cmd, args, { stdio: 'inherit', env: process.env, windowsHide: false });
  return res.status === 0;
}

/** Vérifie qu'un exécutable est disponible dans le PATH. */
export function commandExists(cmd) {
  return !run(cmd, ['--version'], { timeout: 10_000 }).missing;
}
