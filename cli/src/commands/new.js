// ag new [type/nom] — crée une branche de travail à jour depuis develop (ou main pour un hotfix).

import { BRANCH_TYPES, NAME_PATTERN, baseOf, slugify, typeOf } from '../core/flow.js';
import { isNetworkError } from '../core/diagnose.js';
import { REMOTE, fetch, git, gitOrThrow, lastFetchTime, localBranchExists, remoteBranchExists } from '../core/git.js';
import { handleDirtyTree } from '../steps/dirty-tree.js';
import { push } from '../steps/push.js';
import { AgError, card, StopError, ask, branch as b, cmd, confirm, confirmAfter, isPageMode, ok, p, pc, relativeTime, spin } from '../ui/index.js';

/**
 * @param {string} [arg]          nom complet optionnel, ex : `feat/profil`
 * @param {object} [opts]
 * @param {boolean} [opts.carry]  emporter les modifications en cours sans demander
 * @returns {Promise<string | undefined>} résumé pour le menu
 */
export async function newBranch(arg, { carry = false } = {}) {
  const { type, name } = await askName(arg);
  const full = `${type}/${name}`;
  const base = baseOf(type);

  // Elle existe déjà en local : on propose d'y aller plutôt que d'échouer.
  if (localBranchExists(full)) {
    if (!(await confirm(`${b(full)} existe déjà. Y aller ?`))) return undefined;
    await handleDirtyTree({ action: 'changer de branche', allowCarry: true });
    gitOrThrow(['switch', full], `Impossible d'aller sur ${full}.`);
    return `Tu es sur ${b(full)}`;
  }

  if (!carry) await handleDirtyTree({ action: 'créer la branche', allowCarry: true });

  // On part toujours de la dernière version de la base sur GitHub…
  const online = await fetchOrOffline(base);

  // Elle existe déjà sur GitHub (créée par quelqu'un d'autre) : on la récupère.
  if (online && remoteBranchExists(full)) {
    if (!(await confirm(`${b(full)} existe déjà sur GitHub. La récupérer ?`))) return undefined;
    gitOrThrow(['switch', '--track', `${REMOTE}/${full}`], `Impossible de récupérer ${full}.`);
    return `Tu es sur ${b(full)}, récupérée depuis GitHub`;
  }
  if (!remoteBranchExists(base)) throw new AgError(`La branche ${base} est introuvable sur GitHub.`);

  // Création depuis origin/<base>, et pas depuis la base locale qui peut être en retard.
  const res = git(['switch', '--create', full, '--no-track', `${REMOTE}/${base}`]);
  if (!res.ok) {
    throw new AgError(
      'Impossible de créer la branche.',
      `${res.stderr}\n\nSi tes modifications entrent en conflit avec ${base}, choisis « Stash ».`,
    );
  }
  p.log.success(`${b(full)} créée depuis ${b(base)} ${ok}`);

  const publish = online && (await confirmAfter('La publier sur GitHub maintenant ?'));
  if (publish) await push(full);

  // Conseils seulement pour `ag new` tapé directement (pas dans le menu, ni appelé par ag save).
  if (!isPageMode() && !carry) {
    card(
      [
        `${cmd('ag save')}  committer et pousser`,
        `${cmd('ag sync')}  récupérer les nouveautés de ${base}`,
        `${cmd('ag pr')}    proposer ton travail`,
      ].join('\n'),
      'Et maintenant ?',
    );
  }
  return `${b(full)} créée depuis ${b(base)}${publish ? ' et publiée' : ''}`;
}

/**
 * Récupère la base sur GitHub. Hors ligne : propose de partir de la dernière version connue.
 * @returns {Promise<boolean>} vrai si on est en ligne
 */
async function fetchOrOffline(base) {
  try {
    await spin(`Récupération de ${b(base)}…`, () => fetch(), `${b(base)} à jour ${ok}`);
    return true;
  } catch (err) {
    if (!isNetworkError(err.details) || !remoteBranchExists(base)) throw err;
  }
  const last = lastFetchTime(base);
  p.log.warn(
    `Pas de connexion à GitHub. Dernière version connue de ${b(base)} : ` +
      `${last ? relativeTime(last) : 'date inconnue'}.`,
  );
  if (!(await confirm('Créer la branche depuis cette version ? (tu la publieras plus tard avec ag save)'))) {
    throw new StopError();
  }
  return false;
}

/** Type et nom : depuis l'argument (`ag new feat/profil`), sinon en posant les questions. */
async function askName(arg) {
  let type = arg ? typeOf(arg) : null;
  let raw = arg ? (type ? arg.slice(type.length + 1) : arg) : null;

  type ??= await ask(
    p.select({
      message: 'Type de branche',
      initialValue: 'feat',
      options: BRANCH_TYPES.map((t) => ({ value: t.value, label: `${t.emoji} ${t.value}`, hint: t.hint })),
      maxItems: 8,
    }),
  );

  raw ??= await ask(
    p.text({
      message: `Nom de la branche ${pc.dim(`${type}/…`)}`,
      placeholder: 'ex : page profil utilisateur',
      validate: (v) => (slugify(v ?? '') ? undefined : 'Donne un nom à ta branche'),
    }),
  );

  const name = slugify(raw);
  if (!NAME_PATTERN.test(name)) throw new AgError(`« ${raw} » n'est pas un nom de branche valide.`);
  if (name !== raw.trim()) p.log.info(`Nom normalisé : ${b(`${type}/${name}`)}`);
  return { type, name };
}
