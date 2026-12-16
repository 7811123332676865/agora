import { Debate } from '../models/debate.model';
import { SearchFilters, SearchMatch, SearchPeriod, SearchResult } from '../models/search.model';
import { normalize, toSearchTerms } from './search-text';

const DAY = 24 * 60 * 60 * 1000;
const PERIOD_DAYS: Record<Exclude<SearchPeriod, 'all'>, number> = { week: 7, month: 30, year: 365 };

// Un mot trouvé dans le titre compte plus qu'un mot trouvé dans la description
const WEIGHTS: Record<SearchMatch, number> = { title: 3, description: 2 };

/** Débats qui contiennent tous les mots de la recherche (titre et description réunis). */
export function searchDebates(query: string, debates: readonly Debate[]): SearchResult[] {
  const terms = toSearchTerms(query);
  if (terms.length === 0) {
    return [];
  }

  return debates
    .filter((debate) => !debate.deletedAt)
    .flatMap((debate): SearchResult[] => {
      const zones: [SearchMatch, string][] = [
        ['title', normalize(debate.topic)],
        ['description', normalize(debate.description)],
      ];

      // Pour chaque mot, la meilleure zone où il apparaît
      const matches: SearchMatch[] = [];
      for (const term of terms) {
        const zone = zones.find(([, text]) => text.includes(term));
        if (!zone) {
          return []; // un mot manque : le débat est écarté
        }
        matches.push(zone[0]);
      }

      return [
        {
          debate,
          foundIn: zones.map(([name]) => name).find((name) => matches.includes(name))!,
          score: matches.reduce((total, name) => total + WEIGHTS[name], 0),
        },
      ];
    });
}

/** Applique la période, le minimum de commentaires, puis le tri. */
export function filterResults(
  results: readonly SearchResult[],
  filters: SearchFilters,
  now = Date.now(),
): SearchResult[] {
  const since = filters.period === 'all' ? 0 : now - PERIOD_DAYS[filters.period] * DAY;
  const minComments = filters.minComments ?? 0;

  const byDate = (a: SearchResult, b: SearchResult) =>
    b.debate.createdAt.getTime() - a.debate.createdAt.getTime();
  const sorts: Record<SearchFilters['sort'], (a: SearchResult, b: SearchResult) => number> = {
    relevance: (a, b) => b.score - a.score || byDate(a, b),
    date: byDate,
    popularity: (a, b) => b.debate.comments.length - a.debate.comments.length || byDate(a, b),
  };

  return results
    .filter(
      ({ debate }) =>
        debate.createdAt.getTime() >= since && debate.comments.length >= minComments,
    )
    .sort(sorts[filters.sort]);
}