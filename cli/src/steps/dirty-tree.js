// Étape : que faire des modifications non commitées avant une opération ?

import { changedFiles, stash } from '../core/git.js';
import { CancelError, card, ask, cmd, fileLabel, listPreview, ok, p, pc, plural } from '../ui/index.js';

/**
 * @param {object} opts
 * @param {string} opts.action          ex : « changer de branche »
 * @param {boolean} [opts.allowCarry]   proposer de les emporter (création / changement de branche)
 * @param {boolean} [opts.allowCommit]  proposer de faire un commit d'abord
 * @param {boolean} [opts.autoRestore]  l'appelant remettra lui-même les modifications à la fin
 * @returns {Promise<'none' | 'carry' | 'commit' | 'stash'>}
 */
export async function handleDirtyTree({ action, allowCarry = false, allowCommit = false, autoRestore = false }) {
  const files = changedFiles();
  if (files.length === 0) return 'none';

  card(
    listPreview(files.map(fileLabel), 8),
    `${plural(files.length, 'fichier', 'fichiers')} non commité${files.length > 1 ? 's' : ''}`,
  );

  const options = [];
  if (allowCarry) options.push({ value: 'carry', label: 'Les emporter avec moi', hint: 'recommandé' });
  if (allowCommit) options.push({ value: 'commit', label: "Commit d'abord", hint: 'recommandé' });
  options.push({ value: 'stash', label: 'Stash', hint: 'mises de côté, récupérables plus tard' });
  options.push({ value: 'cancel', label: 'Annuler' });

  const choice = await ask(p.select({ message: `Avant de ${action}, que fait-on de ces modifications ?`, options }));
  if (choice === 'cancel') throw new CancelError();

  if (choice === 'stash') {
    stash(`avant de ${action}`);
    p.log.success(
      autoRestore
        ? `Modifications mises de côté le temps de ${action} ${ok}`
        : `Modifications mises de côté ${pc.dim('· pour les récupérer :')} ${cmd('git stash pop')}`,
    );
  }
  return choice;
}
