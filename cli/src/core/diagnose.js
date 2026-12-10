// Reconnaît les erreurs courantes de git / gh et les traduit en explication + solution.
// Utilisé par l'affichage des erreurs (ui/errors.js) : toutes les commandes en profitent.

/**
 * @typedef {object} Diagnosis
 * @property {string} kind     offline | timeout | auth | access | lock | gh-auth | not-found | rate-limit
 * @property {string} message  ce qui se passe, en une phrase
 * @property {string} hint     quoi faire
 */

/** @type {{ kind: string, test: RegExp, message: string, hint: string }[]} */
const RULES = [
  {
    kind: 'timeout',
    test: /délai dépassé|timed out|Operation timed out/i,
    message: 'GitHub met trop de temps à répondre.',
    hint: "Vérifie ta connexion (wifi, VPN, proxy de l'école…), puis réessaie.",
  },
  {
    kind: 'gh-auth',
    test: /gh auth login|HTTP 401|Bad credentials|not logged in|authentication token/i,
    message: "La CLI GitHub (gh) n'est pas connectée à ton compte.",
    hint: 'Lance ag config (ou gh auth login).',
  },
  {
    kind: 'auth',
    test: /Authentication failed|could not read Username|terminal prompts disabled|Invalid username or password|Permission denied \(publickey\)|Host key verification failed/i,
    message: 'GitHub refuse tes identifiants git.',
    hint:
      'HTTPS : lance « gh auth setup-git » (ou ag config) pour que git utilise ton compte gh.\n' +
      'SSH : vérifie ta clé avec « ssh -T git@github.com ».',
  },
  {
    kind: 'access',
    test: /Repository not found|HTTP 404|HTTP 403|error: 403|Permission to .* denied|not have permission|Resource not accessible/i,
    message: "Ton compte GitHub n'a pas accès à ce dépôt (ou à cette action).",
    hint: "Vérifie que tu es bien membre du dépôt Agora, avec le bon compte (gh auth status).",
  },
  {
    kind: 'not-found',
    test: /Could not resolve to a PullRequest|no pull requests found/i,
    message: 'PR introuvable.',
    hint: 'Vérifie le numéro, ou ouvre la liste avec ag review.',
  },
  {
    kind: 'rate-limit',
    test: /rate limit|secondary rate/i,
    message: 'GitHub limite temporairement les requêtes.',
    hint: 'Attends une minute, puis réessaie.',
  },
  {
    kind: 'lock',
    test: /index\.lock|Unable to create .*\.lock|another git process/i,
    message: 'Un autre programme Git est en train de travailler sur le dépôt.',
    hint:
      'Attends quelques secondes (VS Code synchronise peut-être), puis réessaie.\n' +
      'Si ça persiste, aucun git ne tourne : supprime le fichier .git/index.lock.',
  },
  // En dernier : les messages réseau sont parfois accompagnés d'autres erreurs plus précises.
  {
    kind: 'offline',
    test: /Could not resolve host|Network is unreachable|Failed to connect|error connecting to|no such host|getaddrinfo|ENOTFOUND|ECONNREFUSED|ECONNRESET|Connection refused|Connection reset/i,
    message: 'Impossible de joindre GitHub : tu sembles hors ligne.',
    hint: 'Vérifie ta connexion internet, puis réessaie.',
  },
];

/** @returns {Diagnosis | null} */
export function diagnose(text) {
  if (!text) return null;
  const rule = RULES.find((r) => r.test.test(text));
  return rule ? { kind: rule.kind, message: rule.message, hint: rule.hint } : null;
}

/** Vrai si l'erreur vient d'un problème de réseau (hors ligne ou trop lent). */
export const isNetworkError = (text) => ['offline', 'timeout'].includes(diagnose(text)?.kind);
