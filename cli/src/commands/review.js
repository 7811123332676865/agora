// ag review [numéro] — relire les PR de l'équipe : consulter, lire le diff, tester en local,
// approuver / demander des changements / commenter, et merger quand tout est vert.
//
//   liste des PR ──► fiche d'une PR ──► diff (fichier par fichier)
//        ▲                │
//        └────────────────┘  après chaque action, la fiche se recharge

import { AG_STASH, currentBranch, ensureNoOperation, git, stashList } from '../core/git.js';
import {
  checkoutPr,
  currentUser,
  listOpenPrs,
  mergePr,
  openInBrowser,
  prDiff,
  submitReview,
  viewPr,
} from '../core/gh.js';
import {
  approvals,
  checks,
  endReviewSession,
  isRequestedFrom,
  mergeBlockers,
  parseDiff,
  reviewSession,
  startReviewSession,
} from '../core/review.js';
import { handleDirtyTree } from '../steps/dirty-tree.js';
import { ensureGhReady } from '../steps/github.js';
import {
  AgError,
  CancelError,
  ask,
  branch as b,
  cmd,
  confirm,
  diffViewer,
  groupedSelect,
  ok,
  p,
  pc,
  plural,
  refreshPage,
  relativeTime,
  spin,
  truncate,
  card,
  isCompact,
  nothing,
} from '../ui/index.js';

const BACK = 'back';

/** Échap remonte d'un niveau (fichiers → fiche → liste → menu) au lieu de tout annuler. */
const orBack = (promise, fallback = BACK) =>
  promise.catch((err) => {
    if (err instanceof CancelError) return fallback;
    throw err;
  });

/**
 * @param {string} [arg] numéro de PR à ouvrir directement (`ag review 12`)
 * @returns {Promise<string | undefined>} résumé pour le menu
 */
export async function review(arg) {
  const me = (await ensureGhReady()) ?? currentUser();
  if (arg && !/^#?\d+$/.test(String(arg).trim())) throw new AgError(`« ${arg} » n'est pas un numéro de PR.`, 'Exemple : ag review 42');
  let number = arg ? Number(String(arg).replace('#', '')) : null;
  let result;

  let notice = null; // résultat de la dernière action, rappelé en haut de la liste

  while (true) {
    number ??= await pickPr(me, notice);
    if (number === null) return result;
    if (number === EMPTY) return result ?? nothing('Aucune PR ouverte', "Les PR de l'équipe apparaîtront ici.");

    const outcome = await prPage(number, me);
    notice = outcome.result ?? null;
    if (outcome.result) result = outcome.result;
    number = null;
  }
}

/* ------------------------------------------------------------------ */
/* Liste des PR                                                       */
/* ------------------------------------------------------------------ */

const EMPTY = -1;

/** @returns {Promise<number | null>} numéro choisi, null pour quitter, EMPTY s'il n'y a rien à relire */
async function pickPr(me, notice) {
  refreshPage();
  const prs = await spin('Récupération des PR…', () => listOpenPrs(), null);
  if (notice) p.log.success(notice);
  const session = reviewSession();
  if (prs.length === 0 && !session && !notice) return EMPTY;

  const mine = prs.filter((pr) => pr.author.login === me);
  const others = prs.filter((pr) => pr.author.login !== me);
  const requested = others.filter((pr) => isRequestedFrom(pr, me));
  const rest = others.filter((pr) => !isRequestedFrom(pr, me));

  const item = (pr) => ({ value: String(pr.number), label: `#${pr.number} ${truncate(pr.title, 40)}`, hint: prSummary(pr) });
  const sections = [
    session && {
      title: 'En cours',
      items: [{ value: 'end-test', label: `↩ Finir le test de #${session.pr}`, hint: `revenir sur ${session.returnTo}` }],
    },
    requested.length && { title: 'Ta review est demandée', items: requested.map(item) },
    rest.length && { title: requested.length ? 'Autres PR' : 'PR ouvertes', items: rest.map(item) },
    mine.length && { title: 'Les tiennes', items: mine.map(item) },
    { items: [{ value: BACK, label: '↩ Retour au menu' }] },
  ].filter(Boolean);


  const choice = await orBack(groupedSelect({ message: 'Quelle PR ?', sections }));
  if (choice === BACK) return null;
  if (choice === 'end-test') {
    const back = await endTest();
    return pickPr(me, `Test terminé, retour sur ${b(back)}`);
  }
  return Number(choice);
}

/** `1/2 ✔ · CI ✔ · bob · il y a 2 h` (+ la cible si ce n'est pas develop) */
function prSummary(pr) {
  const { approved, required } = approvals(pr);
  const parts = [
    (approved.length >= required ? pc.green : pc.yellow)(`${approved.length}/${required} ✔`),
    ciLabel(checks(pr).state),
    pr.author.login,
    relativeTime(Date.parse(pr.updatedAt) / 1000, 'short'),
  ];
  if (pr.baseRefName !== 'develop') parts.unshift(pc.cyan(`→ ${pr.baseRefName}`));
  if (pr.isDraft) parts.unshift(pc.dim('brouillon'));
  return parts.join(pc.dim(' · '));
}

function ciLabel(state) {
  return {
    success: pc.green('CI ✔'),
    failure: pc.red('CI ✖'),
    pending: pc.yellow('CI …'),
    none: pc.dim('CI –'),
  }[state];
}

/* ------------------------------------------------------------------ */
/* Fiche d'une PR                                                     */
/* ------------------------------------------------------------------ */

/** @returns {Promise<{ result?: string }>} */
async function prPage(number, me) {
  let result;
  let flash = null; // message affiché en haut de la fiche au prochain affichage
  let diffFiles = null; // chargé à la première lecture
  let lastFile = 0;

  while (true) {
    refreshPage();
    const pr = await spin(`Chargement de la PR #${number}…`, () => viewPr(number), null);
    if (pr.state !== 'OPEN') return { result: result ?? `PR #${number} : ${pr.state === 'MERGED' ? 'mergée' : 'fermée'}` };

    flash?.();
    flash = null;
    showCard(pr);
    const action = await chooseAction(pr, me);

    switch (action) {
      case 'diff': {
        diffFiles ??= parseDiff(await spin('Récupération du diff…', () => prDiff(number), null));
        lastFile = await browseDiff(diffFiles, lastFile);
        break;
      }
      case 'test': {
        const returnTo = await startTest(pr);
        result = `PR #${number} récupérée en local pour la tester`;
        flash = () =>
          p.log.info(
            `Tu es sur ${b(pr.headRefName)}. Lance l'app pour tester, ex : ${cmd('cd front && npm start')}\n` +
              `Quand tu as fini, ${pc.bold('↩ Finir le test')} te ramène sur ${b(returnTo)}.`,
          );
        break;
      }
      case 'end-test': {
        const back = await endTest();
        result = `Test terminé, retour sur ${b(back)}`;
        flash = () => p.log.success(result);
        break;
      }
      case 'approve':
      case 'request-changes':
      case 'comment':
        if (await writeReview(pr, action)) {
          result = REVIEW_DONE[action](number);
          flash = () => p.log.success(result);
        }
        break;
      case 'merge':
        if (await merge(pr)) return { result: `PR #${number} mergée dans ${b(pr.baseRefName)} ${ok}` };
        break;
      case 'web':
        openInBrowser(number);
        break;
      default:
        return { result };
    }
  }
}

function showCard(pr) {
  const { approved, changes, required } = approvals(pr);
  const ci = checks(pr);
  const blockers = mergeBlockers(pr);

  const reviewers = [
    ...approved.map((login) => `${pc.green('✔')} ${login}`),
    ...changes.map((login) => `${pc.red('✖')} ${login}`),
  ].join('  ');
  const rows = [
    ['Branches', `${b(pr.headRefName)} ${pc.dim('→')} ${b(pr.baseRefName)}`],
    ['Auteur', `${pr.author.login}  ${pc.dim(relativeTime(Date.parse(pr.updatedAt) / 1000))}`],
    [
      'Contenu',
      `${pc.green(`+${pr.additions}`)} ${pc.red(`−${pr.deletions}`)}  ${pc.dim('·')}  ` +
        `${plural(pr.changedFiles, 'fichier')}  ${pc.dim('·')}  ${plural(pr.commits.length, 'commit')}`,
    ],
    [
      'Approbations',
      `${(approved.length >= required ? pc.green : pc.yellow)(`${approved.length}/${required}`)}  ${reviewers}`,
    ],
    ['CI', ci.state === 'failure' ? pc.red(`✖ ${ci.failed.join(', ')}`) : ciLabel(ci.state).replace('CI ', '')],
    ['Merge', blockers.length ? pc.yellow(blockers.join(pc.dim(' · '))) : pc.green('✔ possible')],
  ];
  if (pr.isDraft) rows.unshift(['Statut', pc.dim('brouillon')]);

  const width = Math.max(...rows.map(([label]) => label.length));
  const table = rows.map(([label, value]) => `${pc.dim(label.padEnd(width))}  ${value}`);

  const title = `#${pr.number}  ${truncate(pr.title, 60)}`;

  // Petit terminal : pas de description, pour garder les actions à l'écran.
  if (isCompact()) return card(table.join('\n'), title);

  const description = (pr.body ?? '').trim().split('\n').filter(Boolean);
  const excerpt = description.slice(0, 5).map((l) => pc.dim(truncate(l, 70)));
  if (description.length > 5) excerpt.push(pc.dim('…'));

  card([...table, ...(excerpt.length ? ['', ...excerpt] : [])].join('\n'), title);
}

async function chooseAction(pr, me) {
  const mine = pr.author.login === me;
  const session = reviewSession();
  const testing = session?.pr === pr.number && currentBranch() === pr.headRefName;
  const canMerge = mergeBlockers(pr).length === 0;

  return orBack(groupedSelect({
    message: 'Que fais-tu ?',
    sections: [
      {
        title: 'Lire',
        items: [
          { value: 'diff', label: '📄 Lire le diff', hint: plural(pr.changedFiles, 'fichier') },
          testing
            ? { value: 'end-test', label: '↩ Finir le test', hint: `revenir sur ${session.returnTo}` }
            : { value: 'test', label: '🧪 Tester en local', hint: 'récupère sa branche' },
          { value: 'web', label: '🌐 Ouvrir sur GitHub' },
        ],
      },
      {
        title: 'Donner son avis',
        items: [
          ...(mine
            ? []
            : [
                { value: 'approve', label: '✅ Approuver' },
                { value: 'request-changes', label: '✋ Demander des changements' },
              ]),
          { value: 'comment', label: '💬 Commenter' },
        ],
      },
      canMerge && { title: 'Finaliser', items: [{ value: 'merge', label: '🔀 Merger', hint: `squash dans ${pr.baseRefName}` }] },
      { items: [{ value: BACK, label: '↩ Liste des PR' }] },
    ].filter(Boolean),
  }));
}

/* ------------------------------------------------------------------ */
/* Diff                                                               */
/* ------------------------------------------------------------------ */

/** Liste des fichiers ⇄ visionneuse. @returns {Promise<number>} dernier fichier lu */
async function browseDiff(files, start) {
  if (files.length === 0) {
    p.log.info('Aucun changement dans le diff.');
    return 0;
  }
  let last = start;
  while (true) {
    refreshPage();
    const width = Math.max(...files.map((f) => f.path.length));
    const choice = await orBack(
      ask(p.select({
        message: `Quel fichier ? ${pc.dim('(←→ dans la visionneuse pour passer au suivant)')}`,
        initialValue: last,
        maxItems: 15,
        options: [
          ...files.map((f, i) => ({
            value: i,
            label: `${f.path.padEnd(width)}  ${pc.green(`+${f.additions}`)} ${pc.red(`−${f.deletions}`)}`,
          })),
          { value: -1, label: '↩ Retour à la PR' },
        ],
      })),
      -1,
    );
    if (choice === -1) return last;
    last = await diffViewer(files, choice);
  }
}

/* ------------------------------------------------------------------ */
/* Review                                                             */
/* ------------------------------------------------------------------ */

const REVIEW_DONE = {
  approve: (n) => `PR #${n} approuvée ${ok}`,
  'request-changes': (n) => `Changements demandés sur la PR #${n}`,
  comment: (n) => `Commentaire envoyé sur la PR #${n}`,
};

const REVIEW_PROMPT = {
  approve: { message: `Un mot pour l'auteur ? ${pc.dim('optionnel')}`, placeholder: 'ex : top, merci ! (Entrée pour passer)', required: false },
  'request-changes': { message: 'Qu’est-ce qui doit changer ?', placeholder: 'ex : il manque la gestion du cas vide dans …', required: true },
  comment: { message: 'Ton commentaire', placeholder: 'ex : question sur …', required: true },
};

/** @returns {Promise<boolean>} vrai si la review a été envoyée (Échap = on n'envoie rien) */
async function writeReview(pr, kind) {
  const { message, placeholder, required } = REVIEW_PROMPT[kind];
  const text = await orBack(
    ask(
      p.text({
        message,
        placeholder,
        defaultValue: '',
        validate: (v) => (required && !(v ?? '').trim() ? 'Écris au moins quelques mots' : undefined),
      }),
    ),
    null,
  );
  if (text === null) return false;

  await spin('Envoi de la review…', () => submitReview(pr.number, kind, (text ?? '').trim()), null);
  return true;
}

/* ------------------------------------------------------------------ */
/* Merge                                                              */
/* ------------------------------------------------------------------ */

/** @returns {Promise<boolean>} vrai si la PR a été mergée */
async function merge(pr) {
  const go = await orBack(
    confirm(`Merger #${pr.number} dans ${b(pr.baseRefName)} (squash) ? La branche ${b(pr.headRefName)} sera supprimée.`, false),
    false,
  );
  if (!go) return false;

  // Si on testait cette PR en local, on revient d'abord sur sa propre branche.
  if (reviewSession()?.pr === pr.number) await endTest();
  await spin('Merge en cours…', () => mergePr(pr.number), `PR #${pr.number} mergée`);
  return true;
}

/* ------------------------------------------------------------------ */
/* Test en local                                                      */
/* ------------------------------------------------------------------ */

const TEST_REASON = 'tester une PR';

/** @returns {Promise<string>} la branche sur laquelle on reviendra */
async function startTest(pr) {
  ensureNoOperation();
  const session = reviewSession();
  // On garde la branche de départ du premier test, même si on enchaîne plusieurs PR.
  const returnTo = session?.returnTo ?? currentBranch();
  if (!returnTo) throw new AgError("Impossible de savoir sur quelle branche revenir (HEAD détaché).");

  const stashed = (await handleDirtyTree({ action: TEST_REASON, autoRestore: true })) === 'stash';
  try {
    await spin(`Récupération de la PR #${pr.number}…`, () => checkoutPr(pr.number), null);
  } catch (err) {
    // Pas de changement de branche : on rend tout de suite ce qu'on avait mis de côté.
    if (stashed && git(['stash', 'pop']).ok) p.log.info('Tes modifications mises de côté sont revenues.');
    throw err;
  }
  startReviewSession(pr.number, returnTo);
  return returnTo;
}

/**
 * Revient sur la branche d'origine et remet les modifications mises de côté.
 * @returns {Promise<string | undefined>} la branche retrouvée
 */
export async function endTest() {
  const session = reviewSession();
  if (!session) return undefined;

  await handleDirtyTree({ action: 'revenir sur ta branche' });
  const res = git(['switch', session.returnTo]);
  if (!res.ok) throw new AgError(`Impossible de revenir sur ${session.returnTo}.`, res.stderr);
  endReviewSession();
  p.log.success(`De retour sur ${b(session.returnTo)} ${ok}`);

  // On cherche le stash fait au début du test (il n'est pas forcément le dernier).
  const saved = stashList().find((s) => s.subject.includes(`${AG_STASH} avant de ${TEST_REASON}`));
  if (saved) {
    if (git(['stash', 'pop', saved.ref]).ok) p.log.success(`Tes modifications mises de côté sont revenues ${ok}`);
    else p.log.warn(`Tes modifications mises de côté n'ont pas pu revenir : ${cmd(`git stash pop ${saved.ref}`)}`);
  }
  return session.returnTo;
}
