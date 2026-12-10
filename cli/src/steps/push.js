// Étape : envoyer la branche sur GitHub, en gérant le cas « un collègue a poussé avant ».

import { REMOTE, aheadBehind, fetch, gitAsync, upstreamOf } from '../core/git.js';
import { AgError, CancelError, branch as b, cmd, confirm, ok, p, pc, plural } from '../ui/index.js';
import { mergeRef } from './merge.js';

/**
 * Pousse la branche (et la crée sur GitHub si besoin).
 * Si GitHub a des commits qu'on n'a pas, propose de les récupérer puis réessaie.
 */
export async function push(branch) {
  const published = Boolean(upstreamOf(branch));
  const s = p.spinner();
  s.start(published ? `Envoi de ${b(branch)} sur GitHub…` : `Publication de ${b(branch)} sur GitHub…`);

  let res = await gitAsync(published ? ['push'] : ['push', '--set-upstream', REMOTE, branch]);
  if (res.ok) {
    s.stop(`${b(branch)} ${published ? 'envoyée' : 'publiée'} sur GitHub ${ok}`);
    return;
  }

  // Échec : est-ce parce que GitHub a des commits qu'on n'a pas encore ?
  await fetch().catch(() => {});
  const upstream = upstreamOf(branch);
  const behind = upstream ? aheadBehind('HEAD', upstream).behind : 0;
  if (behind === 0) {
    s.error(pc.red("GitHub a refusé l'envoi"));
    throw new AgError("GitHub a refusé l'envoi.", explain(res.stderr, branch));
  }

  s.error(pc.yellow(`GitHub a ${plural(behind, 'commit')} que tu n'as pas encore`));
  if (!(await confirm('Les récupérer, puis renvoyer ?'))) throw new CancelError();

  await mergeRef(upstream, b(upstream));
  s.start(`Envoi de ${b(branch)} sur GitHub…`);
  res = await gitAsync(['push']);
  if (!res.ok) {
    s.error(pc.red("GitHub a refusé l'envoi"));
    throw new AgError("GitHub a refusé l'envoi.", explain(res.stderr, branch));
  }
  s.stop(`${b(branch)} envoyée sur GitHub ${ok}`);
}

/** Traduit les erreurs de push les plus courantes en conseils. */
function explain(stderr, branch) {
  if (/protected|GH006|GH013|rule/i.test(stderr)) {
    return [
      `${branch} est protégée : on n'y pousse pas directement.`,
      `Crée une branche de travail (${cmd('ag new')}) puis ouvre une PR (${cmd('ag pr')}).`,
      '',
      stderr,
    ].join('\n');
  }
  if (/Authentication|Permission denied|403|could not read Username/i.test(stderr)) {
    return [
      "Problème d'authentification avec GitHub.",
      `Essaie ${cmd('gh auth login')} puis ${cmd('gh auth setup-git')}.`,
      '',
      stderr,
    ].join('\n');
  }
  return stderr;
}
