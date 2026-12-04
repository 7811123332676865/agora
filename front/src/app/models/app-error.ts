import { ReadonlyFieldTree } from '@angular/forms/signals';

/** Scope des erreurs sans emplacement précis, affichées par <app-error-list scope="global" />. */
export const GLOBAL_SCOPE = 'global';

/** Une erreur à afficher, enregistrée par ErrorService. */
export type AppError = {
  id: number;
  /** Où l'afficher : 'global', 'summary', 'signup'… */
  scope: string;
  /** Texte destiné à l'utilisateur, jamais le message technique. */
  message: string;
  /** Champ de formulaire concerné (Signal Forms), pour lui redonner le focus. */
  fieldTree?: ReadonlyFieldTree<unknown>;
};
