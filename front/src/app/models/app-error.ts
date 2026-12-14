/** Scope des erreurs sans emplacement précis, affichées par <app-error-list scope="global" />. */
export const GLOBAL_SCOPE = 'global';

/** Une erreur à afficher, enregistrée par ErrorService. */
export type AppError = {
  id: number;
  /** Où l'afficher : 'global', 'summary', 'signup'… */
  scope: string;
  /** Texte destiné à l'utilisateur, jamais le message technique. */
  message: string;
  /**
   * Messages techniques des erreurs regroupées sous ce message (même scope, même message),
   * sans doublon. Envoyés à la console uniquement, jamais affichés à l'écran.
   */
  details: readonly string[];
};
