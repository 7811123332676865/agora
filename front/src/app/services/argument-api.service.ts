import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { isMergedArgumentList, MergedArgument, toMergedArgument } from '../models/mergedArgument.model';
import { ErrorService } from './error.service';

/** Scope des erreurs des arguments fusionnés dans ErrorService. */
export const ARGUMENTS_SCOPE = 'arguments';

/** Mock local (réponses simulées du back, ignorées par Git) en attendant l'API : `${API_URL}/debates/${debateId}/arguments`. */
function argumentsUrl(debateId: string): string {
  return `/mock/comments-fusion/api/arguments-debate-${debateId}.json`;
}

@Service()
export class ArgumentApiService {
  private readonly http = inject(HttpClient);
  private readonly errors = inject(ErrorService);

  readonly arguments = signal<MergedArgument[]>([]);
  readonly loading = signal(false);

  /** Débat dont les arguments sont actuellement en mémoire. */
  private loadedDebateId: string | null = null;

  /**
   * Le back renvoie un argument par groupe de commentaires frères fusionnés, à n'importe quel niveau du fil ; le front vérifie qu'ils ont le même parent (voir buildThreadTree). Appelée à l'affichage du fil et à chaque changement de débat :
   * - loading n'est vrai que tant qu'il n'y a rien à afficher (pas de clignotement aux rafraîchissements) ;
   * - en cas d'échec, les arguments déjà affichés pour ce débat sont gardés ; seule l'erreur est signalée dans ErrorService (ARGUMENTS_SCOPE) ;
   * - l'erreur n'est effacée qu'au changement de débat et après un succès, pour ne pas clignoter pendant le rafraîchissement.
   */
  async getArguments(debateId: string): Promise<void> {
    if (debateId !== this.loadedDebateId) {
      // Autre débat : on ne garde jamais les arguments du précédent.
      this.loadedDebateId = debateId;
      this.arguments.set([]);
      this.errors.clear(ARGUMENTS_SCOPE);
    }
    this.loading.set(this.arguments().length === 0);
    try {
      const body = await firstValueFrom(this.http.get<unknown>(argumentsUrl(debateId)));
      if (!isMergedArgumentList(body)) {
        this.errors.report('Les arguments reçus sont illisibles.', ARGUMENTS_SCOPE);
        return;
      }
      this.arguments.set(body.map(toMergedArgument));
      this.errors.clear(ARGUMENTS_SCOPE);
    } catch (error) {
      this.errors.report(error, ARGUMENTS_SCOPE, "Les arguments n'ont pas pu être chargés.");
    } finally {
      this.loading.set(false);
    }
  }
}
