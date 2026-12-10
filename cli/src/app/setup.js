// Assistant de configuration : au premier lancement, et à la demande avec `ag config`.
//
//   1. Git                       (installé, assez récent)
//   2. Dossier du projet Agora   (deviné si possible, sinon demandé ; enregistré)
//   3. Identité pour les commits (demandée seulement si elle manque)
//   4. Connexion à GitHub        (réseau + droits sur le dépôt)
//   5. GitHub CLI                (pour les PR et les reviews, facultatif au début)
//
// Au premier lancement, seuls les problèmes s'affichent ; `ag config` montre le bilan complet.

import { configFile, loadConfig, saveConfig } from '../core/config.js';
import { diagnose } from '../core/diagnose.js';
import { checkRepoPath, locateRepo } from '../core/repo.js';
import { MIN_GIT, ghSetupGit, ghStatus, gitIdentity, gitInfo, remoteUrl, setGitIdentity, testConnection } from '../core/system.js';
import { setupGh } from '../steps/github.js';
import { AgError, card, StopError, ask, cmd, confirm, ok, p, pc, spin } from '../ui/index.js';

/**
 * @param {object} [opts]
 * @param {boolean} [opts.firstRun]  premier lancement : ton d'accueil, gh facultatif
 * @returns {Promise<string>} résumé
 */
export async function setup({ firstRun = false } = {}) {
  if (firstRun) {
    card(
      [
        'Première utilisation : quelques vérifications rapides.',
        `Tu pourras les refaire à tout moment avec ${cmd('ag config')}.`,
      ].join('\n'),
      '🦉 Bienvenue dans ag',
    );
  }

  /** @type {Array<[label: string, value: string, problem?: boolean]>} */
  const report = [];

  checkGit(report);
  const root = await chooseRepo(firstRun);
  process.chdir(root);
  report.push(['Projet', root]);

  await checkIdentity(report);
  await checkConnection(report);
  await checkGh(report, firstRun);

  const problems = report.filter(([, , problem]) => problem);
  if (firstRun) {
    // Premier lancement : pas de bilan si tout va bien, juste les points à régler.
    if (problems.length) showReport(problems, 'À régler');
    else p.log.success(`Tout est prêt ${ok}`);
    return problems.length ? 'Configuration terminée (avec des points à régler)' : 'Bienvenue !';
  }

  showReport(report, 'Configuration');
  p.log.message(pc.dim(`Enregistrée dans ${configFile()}`));
  return problems.length ? 'Configuration vérifiée (avec des points à régler)' : 'Configuration vérifiée';
}

function showReport(rows, title) {
  const width = Math.max(...rows.map(([label]) => label.length));
  card(rows.map(([label, value]) => `${pc.dim(label.padEnd(width))}  ${value}`).join('\n'), title);
}

/* ------------------------------------------------------------------ */
/* 1. Git                                                             */
/* ------------------------------------------------------------------ */

function checkGit(report) {
  const info = gitInfo();
  if (!info.installed) {
    throw new AgError(
      "Git n'est pas installé (ou pas dans le PATH).",
      'macOS   : xcode-select --install\nWindows : winget install Git.Git, puis rouvre ton terminal',
    );
  }
  if (!info.recentEnough) {
    throw new AgError(
      `Git ${info.version} est trop ancien : il faut au moins ${MIN_GIT.join('.')}.`,
      'macOS   : brew install git\nWindows : winget upgrade Git.Git',
    );
  }
  report.push(['Git', `${pc.green('✔')} ${info.version}`]);
}

/* ------------------------------------------------------------------ */
/* 2. Dossier du projet                                               */
/* ------------------------------------------------------------------ */

async function chooseRepo(firstRun) {
  // Dossier courant, dossier enregistré, ou dépôt où ag est installé : pas besoin de demander.
  const found = locateRepo();
  if (found.root) {
    if (firstRun) p.log.step(`Projet Agora trouvé : ${pc.dim(found.root)}`);
    saveConfig({ repoPath: found.root });
    return found.root;
  }

  const input = await ask(
    p.text({
      message: 'Où se trouve le projet Agora sur ton ordinateur ?',
      placeholder: process.platform === 'win32' ? 'ex : C:\\Users\\toi\\Documents\\Agora' : 'ex : ~/Documents/Agora',
      validate: (v) => {
        const check = checkRepoPath(v ?? '');
        return check.ok ? undefined : check.reason;
      },
    }),
  );

  const check = checkRepoPath(input);
  // Déjà accepté une fois : on ne redemande pas.
  const alreadyChosen = check.root === loadConfig().repoPath;
  if (!check.agora && !alreadyChosen) {
    p.log.warn(`Ce dépôt ne ressemble pas à Agora.\n${pc.dim("Ni workflow branch-flow, ni « agora » dans l'adresse GitHub.")}`);
    if (!(await confirm("L'utiliser quand même ?", false))) {
      if (firstRun) p.log.info(`Pas encore cloné ? ${cmd('gh repo clone <organisation>/agora')} ou ${cmd('git clone <url>')}`);
      throw new StopError();
    }
  }

  saveConfig({ repoPath: check.root });
  return check.root;
}

/* ------------------------------------------------------------------ */
/* 3. Identité git                                                    */
/* ------------------------------------------------------------------ */

async function checkIdentity(report) {
  let { name, email } = gitIdentity();
  if (!name || !email) {
    p.log.warn("Git ne sait pas encore qui tu es : c'est ce qui signe tes commits.");
    name ||= await ask(p.text({ message: 'Ton nom (ou pseudo)', validate: (v) => (v?.trim() ? undefined : 'Obligatoire') }));
    email ||= await ask(
      p.text({
        message: "L'email de ton compte GitHub",
        placeholder: 'pour que GitHub relie les commits à ton profil',
        validate: (v) => (/^\S+@\S+\.\S+$/.test(v ?? '') ? undefined : 'Email invalide'),
      }),
    );
    setGitIdentity({ name: name.trim(), email: email.trim() });
    p.log.success(`Identité enregistrée ${ok}`);
  }
  report.push(['Identité', `${pc.green('✔')} ${name} ${pc.dim(`<${email}>`)}`]);
}

/* ------------------------------------------------------------------ */
/* 4. Connexion à GitHub (git)                                        */
/* ------------------------------------------------------------------ */

async function checkConnection(report) {
  if (!remoteUrl()) {
    report.push(['GitHub', pc.red('✖ aucun remote « origin »'), true]);
    p.log.warn(`Ce dépôt n'est relié à aucun dépôt GitHub. Ajoute-le : ${cmd('git remote add origin <url>')}`);
    return;
  }

  let result = await spin('Test de la connexion à GitHub…', () => testConnection(), null);

  // Refusé en HTTPS alors que gh est connecté : on branche git sur le compte gh, et on réessaie.
  if (!result.ok && diagnose(result.error)?.kind === 'auth' && ghStatus().loggedIn) {
    await spin('Configuration de git avec ton compte GitHub…', () => ghSetupGit(), null);
    result = await spin('Nouveau test…', () => testConnection(), null);
  }

  if (result.ok) {
    report.push(['GitHub', `${pc.green('✔')} connexion OK`]);
    return;
  }
  const found = diagnose(result.error);
  report.push(['GitHub', pc.yellow(`✖ ${found?.message ?? 'connexion impossible'}`), true]);
  p.log.warn(`${found?.message ?? 'Connexion à GitHub impossible.'}\n${found?.hint ?? result.error}`);
}

/* ------------------------------------------------------------------ */
/* 5. GitHub CLI                                                      */
/* ------------------------------------------------------------------ */

async function checkGh(report, firstRun) {
  const before = ghStatus();
  if (before.installed && before.loggedIn) {
    report.push(['GitHub CLI', connected(before.login)]);
    return;
  }

  if (firstRun) {
    p.log.info(`La CLI GitHub (${cmd('gh')}) sert pour ouvrir et relire les PR. Le reste marche sans.`);
    const now = await ask(
      p.select({
        message: 'La configurer maintenant ?',
        options: [
          { value: true, label: 'Oui', hint: 'recommandé' },
          { value: false, label: 'Plus tard', hint: 'ag la proposera au premier ag pr / ag review' },
        ],
      }),
    );
    if (!now) {
      report.push(['GitHub CLI', pc.dim('à configurer plus tard')]);
      return;
    }
  }

  const { ready, login } = await setupGh({ optional: true });
  report.push(['GitHub CLI', ready ? connected(login) : pc.yellow('✖ pas configurée'), !ready]);
}

/** Ligne « gh connecté » du rapport (le login n'est pas connu avec les vieilles versions de gh). */
function connected(login) {
  return `${pc.green('✔')} connecté·e${login ? ` en tant que ${pc.bold(login)}` : ''}`;
}
