import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { isMergedArgumentList, MergedArgument, toMergedArgument } from '../models/mergedArgument.model';
import { pickHeaviestArgument } from '../utils/pick-heaviest-argument';

/** Mock local (réponses simulées du back, ignorées par Git) en attendant l'API : `${API_URL}/debates/${debateId}/arguments`. */
function argumentsUrl(debateId: number): string {
  return `/mock/comments-fusion/api/arguments-debate-${debateId}.json`;
}

@Service()
export class ArgumentApiService {
  private readonly http = inject(HttpClient);

  readonly argument = signal<MergedArgument | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async getArgument(debateId: number): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const body = await firstValueFrom(this.http.get<unknown>(argumentsUrl(debateId)));
      if (!isMergedArgumentList(body)) {
        throw new Error('Réponse invalide : liste d\'arguments fusionnés attendue.');
      }
      this.argument.set(pickHeaviestArgument(body.map(toMergedArgument)));
    } catch {
      this.argument.set(null);
      this.error.set("L'argument n'a pas pu être chargé.");
    } finally {
      this.loading.set(false);
    }
  }
}
