// Étape : s'assurer que la CLI GitHub (gh) est installée et connectée.
// Appelée par l'assistant de configuration, et à la volée par `ag pr` / `ag review`.

import { commandExists } from '../core/exec.js';
import { GH_INSTALL_URL, ghInstaller, ghLogin, ghSetupGit, ghStatus, installGh, remoteUrl } from '../core/system.js';
import { StopError, cmd, confirm, ok, p, pc, spin, withTerminal } from '../ui/index.js';

/**
 * @param {object} [opts]
 * @param {boolean} [opts.optional]  premier lancement : on peut remettre à plus tard
 * @returns {Promise<{ ready: boolean, login?: string }>}
 */
export async function setupGh({ optional = false } = {}) {
  let status = ghStatus();

  // 1. Installation
  if (!status.installed) {
    p.log.warn(`La CLI GitHub (${cmd('gh')}) n'est pas installée. Elle sert pour les PR et les reviews.`);
    const installer = ghInstaller();
    if (!installer) {
      p.log.info(`Installe-la depuis ${pc.cyan(GH_INSTALL_URL)}, puis relance ${cmd('ag')}.`);
      return notReady(optional);
    }
    if (!(await confirm(`L'installer maintenant (${installer.label}) ?`, true))) return declined(optional);

    const installed = withTerminal(() => {
      console.log(pc.dim(`\n$ ${installer.label}\n`));
      return installGh(installer);
    });
    if (!installed || !commandExists('gh')) {
      p.log.warn(
        process.platform === 'win32'
          ? `Installation terminée ? Ferme et rouvre ton terminal pour que ${cmd('gh')} soit reconnu, puis relance ${cmd('ag')}.`
          : `L'installation n'a pas abouti. Essaie à la main : ${cmd(installer.label)}`,
      );
      return notReady(optional);
    }
    p.log.success(`GitHub CLI installée ${ok}`);
    status = ghStatus();
  }

  // 2. Connexion
  if (!status.loggedIn) {
    p.log.warn("Tu n'es pas connecté·e à GitHub dans gh.");
    if (!(await confirm('Te connecter maintenant ? (ouvre le navigateur)', true))) return declined(optional);

    withTerminal(() => {
      console.log(pc.dim('\nSuis les instructions : copie le code affiché, puis valide dans le navigateur.\n'));
      ghLogin();
    });
    status = ghStatus();
    if (!status.loggedIn) {
      p.log.warn(`Connexion non terminée. Tu peux réessayer avec ${cmd('ag config')}.`);
      return notReady(optional);
    }
  }

  // 3. git utilise le compte gh pour les push en HTTPS (inutile en SSH).
  if (remoteUrl()?.startsWith('https://')) {
    await spin('Configuration de git avec ton compte GitHub…', () => ghSetupGit(), null);
  }

  return { ready: true, login: status.login };
}

function notReady(optional) {
  if (optional) return { ready: false };
  throw new StopError();
}

/** Refus de configurer maintenant : on dit comment y revenir. */
function declined(optional) {
  if (!optional) p.log.info(`Quand tu veux : ${cmd('ag config')} s'occupe de la configuration.`);
  return notReady(optional);
}

/** Avant `ag pr` / `ag review` : gh prêt, sinon on propose de le configurer tout de suite. */
export async function ensureGhReady() {
  const status = ghStatus();
  if (status.installed && status.loggedIn) return status.login;
  p.log.info('Les PR et reviews passent par la CLI GitHub : configurons-la (une seule fois).');
  return (await setupGh()).login;
}
