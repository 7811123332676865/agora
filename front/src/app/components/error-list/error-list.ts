import { Component, computed, inject, input } from '@angular/core';
import { ErrorService } from '../../services/error.service';
import { AppError, GLOBAL_SCOPE } from '../../models/app-error';

/** Liste les erreurs d'un scope d'ErrorService ; chacune peut être fermée. */
@Component({
  selector: 'app-error-list',
  styleUrl: './error-list.css',
  templateUrl: './error-list.html',
})
export class ErrorList {
  readonly scope = input(GLOBAL_SCOPE);
  private readonly errorService = inject(ErrorService);

  readonly errors = computed(() => this.errorService.forScope(this.scope()));

  dismiss(id: number): void {
    this.errorService.dismiss(id);
  }

  focusField(error: AppError): void {
    error.fieldTree?.().focusBoundControl();
  }
}
