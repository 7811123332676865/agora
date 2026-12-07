import { Component, computed, inject, input } from '@angular/core';
import { ErrorService } from '../../services/error.service';
import { GLOBAL_SCOPE } from '../../models/app-error';

/**
 * Affiche les erreurs d'un scope d'ErrorService une par une : la première, puis la suivante quand on la ferme.
 * Un compteur « 1 sur N » signale celles qui attendent.
 */
@Component({
  selector: 'app-error-list',
  styleUrl: './error-list.css',
  templateUrl: './error-list.html',
})
export class ErrorList {
  readonly scope = input(GLOBAL_SCOPE);
  private readonly errorService = inject(ErrorService);

  readonly errors = computed(() => this.errorService.forScope(this.scope()));
  readonly current = computed(() => this.errors()[0] ?? null);

  dismiss(id: number): void {
    this.errorService.dismiss(id);
  }
}
