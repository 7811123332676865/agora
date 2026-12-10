// Règles du flux de branches d'Agora.
// ⚠️ Doit rester aligné avec .github/workflows/branch-flow.yml :
//
//   feat|fix|chore|docs|refactor|test|ci|perf|build|style|hotfix/<nom>  →  develop
//   develop | hotfix/<nom>                                              →  staging
//   staging | hotfix/<nom>                                              →  main

export const PROTECTED = ['main', 'staging', 'develop'];
export const DEFAULT_BASE = 'develop';

/** Types de branches autorisés, dans l'ordre d'affichage du menu. */
export const BRANCH_TYPES = [
  { value: 'feat', emoji: '✨', hint: 'nouvelle fonctionnalité' },
  { value: 'fix', emoji: '🐛', hint: 'correction de bug' },
  { value: 'refactor', emoji: '🔨', hint: 'réorganisation du code, sans changer le comportement' },
  { value: 'style', emoji: '🎨', hint: 'mise en forme, CSS' },
  { value: 'docs', emoji: '📝', hint: 'documentation' },
  { value: 'test', emoji: '🧪', hint: 'ajout / correction de tests' },
  { value: 'chore', emoji: '🔧', hint: 'maintenance, config, dépendances' },
  { value: 'perf', emoji: '⚡', hint: 'performances' },
  { value: 'build', emoji: '📦', hint: 'build, packaging' },
  { value: 'ci', emoji: '👷', hint: 'intégration continue' },
  { value: 'hotfix', emoji: '🚑', hint: 'correctif urgent, part de main' },
];

const TYPE_NAMES = BRANCH_TYPES.map((t) => t.value);

/** Caractères autorisés après le `type/` (cf. workflow). */
export const NAME_PATTERN = /^[A-Za-z0-9._-]+$/;

/** `feat/profil` → `feat`, `develop` → null */
export function typeOf(branch) {
  const [prefix, ...rest] = branch.split('/');
  return rest.length && TYPE_NAMES.includes(prefix) ? prefix : null;
}

/** Vrai si la branche respecte la convention `type/nom`. */
export function isValidWorkBranch(branch) {
  const [prefix, ...rest] = branch.split('/');
  return TYPE_NAMES.includes(prefix) && rest.length === 1 && NAME_PATTERN.test(rest[0]);
}

/** Branche de départ (et de synchronisation) d'une branche de travail. */
export function baseOf(branchOrType) {
  const type = TYPE_NAMES.includes(branchOrType) ? branchOrType : typeOf(branchOrType);
  return type === 'hotfix' ? 'main' : DEFAULT_BASE;
}

/** Branches vers lesquelles on peut ouvrir une PR depuis `branch`. */
export function prTargets(branch) {
  if (branch === 'develop') return ['staging'];
  if (branch === 'staging') return ['main'];
  if (!isValidWorkBranch(branch)) return [];
  if (typeOf(branch) === 'hotfix') return ['main', 'staging', 'develop'];
  return ['develop'];
}

/**
 * Transforme un nom libre en nom de branche valide :
 * « Page Profil Utilisateur ! » → « page-profil-utilisateur »
 */
export function slugify(input) {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // retire les accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '');
}

/** Types de commit (Conventional Commits). `hotfix` n'en est pas un → `fix`. */
export const COMMIT_TYPES = BRANCH_TYPES.filter((t) => t.value !== 'hotfix');

export function commitTypeFor(branch) {
  const type = typeOf(branch);
  if (type === 'hotfix') return 'fix';
  return type ?? 'feat';
}
