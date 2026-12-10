// Étape : intégrer une branche dans la branche courante, et guider en cas de conflit.

import { aheadBehind, conflictedFiles, git, gitAsync } from '../core/git.js';
import { AgError, card, StopError, ask, cmd, ok, p, pc, plural } from '../ui/index.js';

/**
 * Merge `ref` dans la branche courante.
 * En cas de conflit, explique quoi faire puis s'arrête proprement (StopError).
 * @param {string} ref    ex : origin/develop
 * @param {string} label  nom affiché
 * @returns {Promise<boolean>} vrai si de nouveaux commits ont été intégrés
 */
export async function mergeRef(ref, label = ref) {
  const { behind } = aheadBehind('HEAD', ref);
  if (behind === 0) return false;

  const s = p.spinner();
  s.start(`Récupération de ${label}…`);
  const res = await gitAsync(['merge', '--no-edit', ref]);
  if (res.ok) {
    s.stop(`${label} : ${plural(behind, 'commit intégré', 'commits intégrés')} ${ok}`);
    return true;
  }

  const conflicts = conflictedFiles();
  if (conflicts.length === 0) {
    s.error(pc.red(`Impossible de récupérer ${label}`));
    throw new AgError(`Le merge de ${label} a échoué.`, res.stderr || res.stdout);
  }

  s.error(pc.magenta(`Conflit avec ${label}`));
  await conflictHelp(conflicts);
  throw new StopError();
}

/** Explique comment résoudre les conflits, ou annule le merge. */
export async function conflictHelp(conflicts = conflictedFiles()) {
  card(
    [
      ...conflicts.map((f) => `${pc.magenta('!')}  ${f}`),
      '',
      pc.bold('Pour résoudre'),
      `1. Ouvre chaque fichier dans VS Code et repère les blocs`,
      `   ${pc.red('<<<<<<<')}  ${pc.dim('=======')}  ${pc.green('>>>>>>>')}`,
      `2. Garde la bonne version (boutons « Accept … »)`,
      `3. Enregistre, puis relance ${cmd('ag sync')} pour finaliser`,
    ].join('\n'),
    plural(conflicts.length, 'fichier en conflit', 'fichiers en conflit'),
  );

  const choice = await ask(
    p.select({
      message: 'Que veux-tu faire ?',
      options: [
        { value: 'resolve', label: 'Je résous les conflits', hint: 'puis ag sync' },
        { value: 'abort', label: 'Annuler le merge', hint: "retour à l'état d'avant" },
      ],
    }),
  );
  if (choice === 'abort') {
    git(['merge', '--abort']);
    p.log.success(`Merge annulé, tout est revenu comme avant ${ok}`);
  }
}
