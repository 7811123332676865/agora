import { Service, Signal } from '@angular/core';
import { httpResource, HttpResourceRef } from '@angular/common/http';
import { isSummary, Summary } from '../models/debate-summary';

/** Mock local en attendant l'API : `${API_URL}/${debateId()}/summary`. */
const SUMMARY_URL = '/mock/ai-response.json';

function parseSummary(body: unknown): Summary {
  if (!isSummary(body)) {
    throw new Error('Réponse IA invalide : attribut "summary" absent ou non textuel.');
  }
  return body;
}

@Service()
export class SummaryService {
  getSummary(debateId: Signal<number>): HttpResourceRef<Summary | undefined> {
    return httpResource(() => SUMMARY_URL, { parse: parseSummary });
  }
}
