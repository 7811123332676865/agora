// Démarrage de `ag` : filets de sécurité, dépôt Agora, premier lancement, puis menu ou commande.

import { createRequire } from 'node:module';
import { hasConfig } from '../core/config.js';
import { locateRepo } from '../core/repo.js';
import { gitInfo } from '../core/system.js';
import { AgError, cmd, leaveScreen, p, pc, showError, showNothing } from '../ui/index.js';
import { findCommand } from './commands.js';
import { printHelp } from './help.js';
import { menu } from './menu.js';
import { runCommand } from './run.js';
import { setup } from './setup.js';

const { version } = createRequire(import.meta.url)('../../package.json');

/** @param {string[]} argv arguments après `ag` */
export async function main(argv) {
  installSafetyNets();
  const [name, ...args] = argv;

  if (['-v', '--version', 'version'].includes(name)) return console.log(version);
  if (['-h', '--help', 'help'].includes(name)) return printHelp(version);

  const command = name ? findCommand(name) : null;
  if (name && !command) {
    return fail(new AgError(`Commande inconnue : « ${name} ».`, `Tape ${cmd('ag help')} pour voir les commandes.`));
  }

  // ag est interactif : sans vrai terminal (redirection, CI…), on s'arrête proprement.
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    if (!name) return printHelp(version);
    return fail(new AgError("ag a besoin d'un terminal interactif.", 'Lance-le directement dans ton terminal.'));
  }

  if (!gitInfo().installed) {
    return fail(
      new AgError(
        "Git n'est pas installé (ou pas dans le PATH).",
        'macOS   : xcode-select --install\nWindows : winget install Git.Git, puis rouvre ton terminal',
      ),
    );
  }

  // Premier lancement, ou dossier enregistré introuvable : l'assistant de configuration.
  const isSetup = command?.name === 'config';
  if (!isSetup && !(await prepareRepo())) return undefined;

  if (!command) return menu();

  p.intro(`${pc.bgCyan(pc.black(' 🦉 ag '))} ${pc.dim(command.title)}`);
  const outcome = await runCommand(command, args.join(' ') || undefined);
  if (outcome.cancelled) p.outro(pc.dim('Annulé'));
  else if (outcome.failed) p.outro(pc.dim('Arrêté'));
  else if (outcome.nothing) {
    showNothing(outcome.nothing);
    p.outro(pc.dim('Rien à faire'));
  } else p.outro(outcome.result ?? pc.green('Terminé'));
  if (outcome.failed) process.exitCode = 1;
  return undefined;
}

/**
 * Se place dans le dépôt Agora ; lance l'assistant si besoin.
 * @returns {Promise<boolean>} faux si on ne peut pas continuer
 */
async function prepareRepo() {
  const found = locateRepo();

  if (found.root && hasConfig()) {
    process.chdir(found.root);
    return true;
  }

  p.intro(`${pc.bgCyan(pc.black(' 🦉 ag '))} ${pc.dim('Configuration')}`);
  if (found.reason === 'invalid') {
    p.log.warn(`Le dossier Agora enregistré est introuvable : ${pc.dim(found.path)}\nIl a peut-être été déplacé ou renommé.`);
  }
  const outcome = await runCommand({ readOnly: true, run: () => setup({ firstRun: !hasConfig() }) });
  if (outcome.failed || outcome.cancelled) {
    p.outro(pc.dim(`Configuration interrompue. Relance ${cmd('ag')} quand tu veux.`));
    process.exitCode = outcome.failed ? 1 : 0;
    return false;
  }
  p.outro(pc.green(outcome.result));
  return true;
}

function fail(err) {
  showError(err);
  process.exitCode = 1;
}

/** Quoi qu'il arrive, on rend un terminal propre et on explique l'erreur. */
function installSafetyNets() {
  const crash = (err) => {
    leaveScreen();
    showError(err);
    process.exit(1);
  };
  process.on('uncaughtException', crash);
  process.on('unhandledRejection', crash);
  process.on('SIGINT', () => {
    leaveScreen();
    process.exit(130);
  });
  process.on('SIGTERM', () => {
    leaveScreen();
    process.exit(143);
  });
}
