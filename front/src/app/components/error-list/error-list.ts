import { Component, computed, ElementRef, inject, input, isDevMode, viewChild } from '@angular/core';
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

  /** Détails techniques à l'écran en développement seulement ; la console les reçoit toujours. */
  protected readonly showDetails = isDevMode();

  private readonly region = viewChild.required<ElementRef<HTMLElement>>('region');

  dismiss(id: number): void {
    const wasLast = this.errors().length === 1;
    this.errorService.dismiss(id);
    // « Fermer » disparaît avec la dernière erreur : le focus reste à cet endroit de la page
    // au lieu de repartir en haut du document (RGAA 7.1, 12.8).
    if (wasLast) {
      this.region().nativeElement.focus();
    }
  }
}
