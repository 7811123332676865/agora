// Configuration personnelle de `ag` (une par utilisateur, hors du dépôt).
//
//   macOS / Linux : ~/.config/agora-cli/config.json
//   Windows       : %APPDATA%\agora-cli\config.json
//
// AG_CONFIG_DIR permet de la déplacer (utile pour les tests).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/**
 * @typedef {object} Config
 * @property {string} [repoPath]  dossier du projet Agora
 * @property {number} [version]
 */

export function configDir() {
  if (process.env.AG_CONFIG_DIR) return process.env.AG_CONFIG_DIR;
  if (process.platform === 'win32') {
    return join(process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming'), 'agora-cli');
  }
  return join(process.env.XDG_CONFIG_HOME ?? join(homedir(), '.config'), 'agora-cli');
}

export const configFile = () => join(configDir(), 'config.json');

/** @returns {Config} config vide si absente ou illisible */
export function loadConfig() {
  try {
    return JSON.parse(readFileSync(configFile(), 'utf8'));
  } catch {
    return {};
  }
}

/** @param {Partial<Config>} changes */
export function saveConfig(changes) {
  const next = { ...loadConfig(), ...changes, version: 1 };
  mkdirSync(configDir(), { recursive: true });
  writeFileSync(configFile(), `${JSON.stringify(next, null, 2)}\n`);
  return next;
}

export const hasConfig = () => existsSync(configFile());
