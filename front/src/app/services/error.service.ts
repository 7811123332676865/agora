import { Service, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AppError } from '../models/app-error';

const UNEXPECTED_MESSAGE = 'Une erreur inattendue est survenue.';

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
 * Message technique d'une erreur, ou null s'il n'apprend rien de plus que le message affiché
 * (texte passé à report(), erreur vide).
 */
function detailOf(error: unknown, shown: string): string | null {
  let detail: string | null = null;
  if (error instanceof Error || error instanceof HttpErrorResponse) {
    detail = error.message;
  } else if (error !== null && error !== undefined) {
    detail = String(error);
  }
  return detail && detail !== shown ? detail : null;
}

/**
 * Point central des erreurs affichées à l'utilisateur.
 * - raise() : enregistre puis lève une erreur (remplace `throw new Error(...)`) ;
 * - report() : pour un catch perso ; appelé aussi par GlobalErrorHandler ;
 * Les erreurs de saisie ne passent pas par ce service : chaque champ les gère avec ses gardes.
 * Une même erreur n'est jamais enregistrée deux fois (raise puis catch, ou catch puis relance).
 * Deux erreurs du même scope avec le même message n'en font qu'une à l'écran, avec la liste de leurs détails.
 * Console : une ligne par erreur reçue, « [scope] Erreur : message · Détail : détail ».
 */
@Service()
export class ErrorService {
  private nextId = 1;
  private readonly recorded = new WeakSet<object>();
  private readonly errorList = signal<readonly AppError[]>([]);

  readonly errors = this.errorList.asReadonly();

  /** Le scope est obligatoire : l'oublier enverrait une erreur locale au bandeau global. */
  raise(message: string, scope: string): never {
    const error = new Error(message);
    this.recorded.add(error);
    this.add(scope, message, null);
    throw error;
  }

  /**
   * Enregistre une erreur attrapée. `message` remplace le texte déduit de l'erreur.
   * Sans `message` : texte selon le code HTTP, chaîne telle quelle, sinon message générique.
   * Le scope est obligatoire (GLOBAL_SCOPE pour une erreur globale).
   */
  report(error: unknown, scope: string, message?: string): void {
    if (typeof error === 'object' && error !== null) {
      if (this.recorded.has(error)) {
        return;
      }
      this.recorded.add(error);
    }
    const shown = message ?? this.messageOf(error);
    this.add(scope, shown, detailOf(error, shown));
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

  private add(scope: string, message: string, detail: string | null): void {
    console.error(`[${scope}] Erreur : ${message}${detail ? ` · Détail : ${detail}` : ''}`);
    const details = detail ? [detail] : [];
    this.errorList.update((list) => {
      const same = list.find((error) => error.scope === scope && error.message === message);
      if (!same) {
        return [...list, { id: this.nextId++, scope, message, details }];
      }
      if (!detail || same.details.includes(detail)) {
        return list;
      }
      return list.map((error) => (error === same ? { ...error, details: [...error.details, detail] } : error));
    });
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
