import { Service, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FieldTree } from '@angular/forms/signals';
import { AppError, GLOBAL_SCOPE } from '../models/app-error';

const UNEXPECTED_MESSAGE = 'Une erreur inattendue est survenue.';

const FIELD_MESSAGES: Record<string, string> = {
  required: 'Ce champ est obligatoire.',
  email: 'Adresse e-mail invalide.',
};

function httpMessage(status: number): string {
  if (status === 0) {
    return 'Impossible de joindre le serveur.';
  }
  if (status === 401) {
    return 'Votre session a expiré, reconnectez-vous.';
  }
  if (status === 403) {
    return "Vous n'avez pas accès à cette ressource.";
  }
  if (status === 404) {
    return 'Ressource introuvable.';
  }
  if (status >= 500) {
    return 'Le serveur a rencontré une erreur.';
  }
  return 'La requête a échoué.';
}

/**
 * Point central des erreurs affichées à l'utilisateur.
 * - raise() : enregistre puis lève une erreur (remplace `throw new Error(...)`) ;
 * - report() : pour un catch perso ; appelé aussi par GlobalErrorHandler ;
 * - reportForm() : une erreur par problème d'un formulaire Signal Forms.
 * Une même erreur n'est jamais enregistrée deux fois (raise puis catch, ou catch puis relance).
 */
@Service()
export class ErrorService {
  private nextId = 1;
  private readonly recorded = new WeakSet<object>();
  private readonly errorList = signal<readonly AppError[]>([]);

  readonly errors = this.errorList.asReadonly();

  raise(message: string, scope: string = GLOBAL_SCOPE): never {
    const error = new Error(message);
    this.recorded.add(error);
    this.add(scope, message);
    throw error;
  }

  /**
   * Enregistre une erreur attrapée. `message` remplace le texte déduit de l'erreur.
   * Sans `message` : texte selon le code HTTP, chaîne telle quelle, sinon message générique.
   */
  report(error: unknown, scope: string = GLOBAL_SCOPE, message?: string): void {
    if (typeof error === 'object' && error !== null) {
      if (this.recorded.has(error)) {
        return;
      }
      this.recorded.add(error);
    }
    if (typeof error !== 'string') {
      console.error(error);
    }
    this.add(scope, message ?? this.messageOf(error));
  }

  /** Une erreur par problème de validation du formulaire, avec le message du validateur. */
  reportForm<TModel>(form: FieldTree<TModel>, scope: string): void {
    for (const validationError of form().errorSummary()) {
      this.add(
        scope,
        validationError.message ?? FIELD_MESSAGES[validationError.kind] ?? 'Valeur invalide.',
        validationError.fieldTree,
      );
    }
  }

  forScope(scope: string): readonly AppError[] {
    return this.errorList().filter((error) => error.scope === scope);
  }

  /** Premier message du scope, ou null : pour un composant qui n'affiche qu'une erreur. */
  messageFor(scope: string): string | null {
    return this.forScope(scope)[0]?.message ?? null;
  }

  clear(scope: string): void {
    this.errorList.update((list) => list.filter((error) => error.scope !== scope));
  }

  dismiss(id: number): void {
    this.errorList.update((list) => list.filter((error) => error.id !== id));
  }

  private add(scope: string, message: string, fieldTree?: AppError['fieldTree']): void {
    const error: AppError = { id: this.nextId++, scope, message, fieldTree };
    this.errorList.update((list) => [...list, error]);
  }

  private messageOf(error: unknown): string {
    if (typeof error === 'string') {
      return error;
    }
    if (error instanceof HttpErrorResponse) {
      return httpMessage(error.status);
    }
    return UNEXPECTED_MESSAGE;
  }
}
