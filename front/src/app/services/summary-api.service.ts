import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Debate } from '../models/debate.model';
import { isSummary, Summary } from '../models/debateSummary.model';

/** Mock local (réponses IA du jeu de test, ignorées par Git) en attendant l'API : `${API_URL}/${debateId}/summary`. */
function summaryUrl(debateId: Debate['publicationId']): string {
  return `/mock/ai-summary/answers/ai-response-debate-${debateId}.json`;
}

@Service()
export class SummaryApiService {
  private readonly http = inject(HttpClient);

  readonly summary = signal<Summary | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async getSummary(debateId: Debate['publicationId']): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const body = await firstValueFrom(this.http.get<unknown>(summaryUrl(debateId)));
      if (!isSummary(body)) {
        throw new Error('Réponse IA invalide : attribut "summary" absent ou non textuel.');
      }
      this.summary.set(body);
    } catch {
      this.summary.set(null);
      this.error.set("La synthèse n'a pas pu être chargée.");
    } finally {
      this.loading.set(false);
    }
  }
}

