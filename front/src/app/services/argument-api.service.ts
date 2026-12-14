import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { isMergedArgumentList, MergedArgument, toMergedArgument } from '../models/mergedArgument.model';

/** Mock local (réponses simulées du back, ignorées par Git) en attendant l'API : `${API_URL}/debates/${debateId}/arguments`. */
function argumentsUrl(debateId: string): string {
  return `/mock/comments-fusion/api/arguments-debate-${debateId}.json`;
}

@Service()
export class ArgumentApiService {
  private readonly http = inject(HttpClient);

  readonly arguments = signal<MergedArgument[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  /** Débat dont les arguments sont actuellement en mémoire. */
  private loadedDebateId: string | null = null;

  /**
   * Le back renvoie au plus un argument par fil de commentaires. Appelée périodiquement :
   * - loading n'est vrai que tant qu'il n'y a rien à afficher (pas de clignotement aux rafraîchissements) ;
   * - en cas d'échec, les arguments déjà affichés pour ce débat sont gardés ; seule l'erreur est signalée.
   */
  async getArguments(debateId: string): Promise<void> {
    if (debateId !== this.loadedDebateId) {
      // Autre débat : on ne garde jamais les arguments du précédent.
      this.loadedDebateId = debateId;
      this.arguments.set([]);
    }
    this.loading.set(this.arguments().length === 0);
    this.error.set(null);
    try {
      const body = await firstValueFrom(this.http.get<unknown>(argumentsUrl(debateId)));
      if (!isMergedArgumentList(body)) {
        throw new Error('Réponse invalide : liste d\'arguments fusionnés attendue.');
      }
      this.arguments.set(body.map(toMergedArgument));
    } catch {
      this.error.set("Les arguments n'ont pas pu être chargés.");
    } finally {
      this.loading.set(false);
    }
  }
}
