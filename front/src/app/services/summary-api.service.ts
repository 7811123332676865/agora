import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Debate } from '../models/debate.model';
import { isSummary, Summary } from '../models/debateSummary.model';
import { ErrorService } from './error.service';

/** Scope des erreurs de la carte Synthèse dans ErrorService. */
export const SUMMARY_SCOPE = 'summary';

/** Mock local (réponses IA du jeu de test, ignorées par Git) en attendant l'API : `${API_URL}/${debateId}/summary`. */
function summaryUrl(debateId: Debate['publicationId']): string {
  return `/mock/ai-response-debate-${debateId}.json`;
}

@Service()
export class SummaryApiService {
  private readonly http = inject(HttpClient);
  private readonly errors = inject(ErrorService);

  readonly summary = signal<Summary | null>(null);
  readonly loading = signal(false);

  async getSummary(debateId: Debate['publicationId']): Promise<void> {
    this.loading.set(true);
    this.errors.clear(SUMMARY_SCOPE);
    try {
      const body = await firstValueFrom(this.http.get<unknown>(summaryUrl(debateId)));
      if (!isSummary(body)) {
        // Réponse reçue mais sans attribut "summary" textuel : message enregistré, sans lever d'erreur.
        this.summary.set(null);
        this.errors.report('La synthèse reçue est illisible.', SUMMARY_SCOPE);
        return;
      }
      this.summary.set(body);
    } catch (error) {
      this.summary.set(null);
      this.errors.report(error, SUMMARY_SCOPE, "La synthèse n'a pas pu être chargée.");
    } finally {
      this.loading.set(false);
    }
  }
}

