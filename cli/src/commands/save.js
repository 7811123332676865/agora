// ag save — choix des fichiers, commit guidé (Conventional Commits), puis push.

import { COMMIT_TYPES, PROTECTED, commitTypeFor } from '../core/flow.js';
import {
  aheadBehind,
  changedFiles,
  conflictedFiles,
  git,
  gitOrThrow,
  mergeInProgress,
  requireBranch,
  upstreamOf,
} from '../core/git.js';
import { reviewSession } from '../core/review.js';
import { push } from '../steps/push.js';
import { AgError, CancelError, nothing, StopError, ask, branch as b, cmd, confirm, confirmAfter, fileLabel, ok, p, pc, plural } from '../ui/index.js';
import { newBranch } from './new.js';

const MAX_SUBJECT = 72;

/**
 * @param {object} [opts]
 * @param {boolean | null} [opts.pushAfter]  null : demander · true / false : sans demander
 * @returns {Promise<string | undefined>} résumé pour le menu
 */
export async function save({ pushAfter = null } = {}) {
  const branch = requireBranch();

  if (mergeInProgress()) {
    throw new AgError('Un merge est en cours.', `Termine-le avec ${cmd('ag sync')} avant de faire un nouveau commit.`);
  }

  // Pendant le test d'une PR, on est sur la branche de quelqu'un d'autre.
  const session = reviewSession();
  if (session) {
    p.log.warn(`Tu testes la PR #${session.pr} : un commit ici partirait dans la PR de ton collègue.`);
    if (!(await confirm('Committer quand même sur sa branche ?', false))) throw new StopError();
  }

  const files = changedFiles();
  if (files.length === 0) return nothingToCommit(branch, pushAfter);

  // Branche protégée : on déplace les modifications vers une branche de travail.
  if (PROTECTED.includes(branch)) {
    p.log.warn(`${b(branch)} est protégée : on n'y pousse pas directement.`);
    if (!(await confirm('Créer une branche de travail avec tes modifications ?'))) throw new StopError();
    await newBranch(undefined, { carry: true });
    if (PROTECTED.includes(requireBranch())) throw new StopError();
    return save({ pushAfter });
  }

  const selected = await pickFiles(files);
  const message = await writeMessage(branch);

  stage(selected, selected.length === files.length);
  const res = git(['commit', '-m', message]);
  if (!res.ok) throw new AgError('Le commit a échoué.', explainCommitError(res.stderr || res.stdout));

  const hash = git(['rev-parse', '--short', 'HEAD']).stdout;
  p.log.success(`${pc.dim(hash)} ${message} ${ok}`);

  const shouldPush = pushAfter ?? (await confirmAfter('Pousser sur GitHub ?'));
  if (shouldPush) await push(branch);
  return `${pc.dim(hash)} ${message}${shouldPush ? pc.dim('  ·  poussé') : ''}`;
}

/* ------------------------------------------------------------------ */

/** Rien à committer : il reste peut-être des commits à pousser. */
async function nothingToCommit(branch, pushAfter) {
  const upstream = upstreamOf(branch);
  const ahead = upstream ? aheadBehind('HEAD', upstream).ahead : 0;

  if (upstream && ahead === 0) {
    return nothing('Rien à committer', `${b(branch)} est à jour sur GitHub. Tes prochaines modifications apparaîtront ici.`);
  }
  if (pushAfter === false) return undefined; // appelé par une autre commande : elle s'occupe du push

  p.log.info(upstream ? `Rien à committer, mais ${plural(ahead, 'commit')} à pousser.` : 'Rien à committer.');
  if (!(await confirm(`${upstream ? 'Pousser' : 'Publier'} ${b(branch)} sur GitHub ?`))) throw new CancelError();
  await push(branch);
  return `${b(branch)} envoyée sur GitHub`;
}

/** Fichiers à inclure (tous cochés par défaut). */
async function pickFiles(files) {
  if (files.length === 1) {
    p.log.step(fileLabel(files[0]));
    return files;
  }
  const paths = await ask(
    p.multiselect({
      message: 'Fichiers à inclure',
      options: files.map((f) => ({ value: f.path, label: fileLabel(f) })),
      initialValues: files.map((f) => f.path),
      maxItems: 12,
      required: true,
    }),
  );
  return files.filter((f) => paths.includes(f.path));
}

/** Message au format `type(scope): description`. */
async function writeMessage(branch) {
  const type = await ask(
    p.select({
      message: 'Type de changement',
      initialValue: commitTypeFor(branch),
      options: COMMIT_TYPES.map((t) => ({ value: t.value, label: `${t.emoji} ${t.value}`, hint: t.hint })),
      maxItems: 8,
    }),
  );

  const scope = ((await ask(
    p.text({
      message: `Partie concernée ${pc.dim('optionnel')}`,
      placeholder: 'ex : auth, forum, profil (Entrée pour passer)',
      defaultValue: '',
    }),
  )) ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');

  const prefix = `${type}${scope ? `(${scope})` : ''}: `;
  const subject = await ask(
    p.text({
      message: `Description ${pc.dim(prefix + '…')}`,
      placeholder: 'ex : ajoute le formulaire de connexion',
      validate: (v) => {
        const length = prefix.length + (v ?? '').trim().length;
        if (!(v ?? '').trim()) return 'La description ne peut pas être vide';
        if (length > MAX_SUBJECT) return `Trop long (${length}/${MAX_SUBJECT} caractères)`;
        return undefined;
      },
    }),
  );
  return prefix + subject.trim();
}

/** Met dans l'index exactement les fichiers choisis, et rien d'autre. */
function stage(selected, all) {
  if (all) {
    gitOrThrow(['add', '--all'], "Impossible d'ajouter les fichiers.");
    return;
  }
  // On repart d'un index vide pour ne pas embarquer des fichiers décochés.
  gitOrThrow(['reset', '--quiet'], "Impossible de préparer l'index.");
  const paths = selected.flatMap((f) => (f.from ? [f.path, f.from] : [f.path]));
  // Chemins passés par stdin : pas de limite de longueur de ligne de commande (Windows).
  gitOrThrow(['add', '--all', '--pathspec-from-file=-', '--pathspec-file-nul'], "Impossible d'ajouter les fichiers.", {
    input: paths.join('\0'),
  });
}

function explainCommitError(stderr) {
  if (/user\.email|user\.name|Please tell me who you are/i.test(stderr)) {
    return [
      'Git ne sait pas qui tu es. À configurer une fois pour toutes :',
      `  ${cmd('git config --global user.name "Ton Nom"')}`,
      `  ${cmd('git config --global user.email "toi@exemple.com"')}`,
    ].join('\n');
  }
  const conflicts = conflictedFiles();
  if (conflicts.length) return `Des fichiers sont encore en conflit :\n${conflicts.join('\n')}`;
  return stderr;
}
