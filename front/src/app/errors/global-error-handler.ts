import { ErrorHandler, inject } from '@angular/core';
import { ErrorService } from '../services/error.service';
import { GLOBAL_SCOPE } from '../models/app-error';

/**
 * Reçoit les erreurs que personne n'a attrapées (y compris les promesses rejetées,
 * via provideBrowserGlobalErrorListeners) et les confie à ErrorService.
 * Une erreur déjà levée par raise() ou signalée par report() n'est pas comptée deux fois.
 */
export class GlobalErrorHandler implements ErrorHandler {
  private readonly errors = inject(ErrorService);

  handleError(error: unknown): void {
    this.errors.report(error, GLOBAL_SCOPE);
  }
}
