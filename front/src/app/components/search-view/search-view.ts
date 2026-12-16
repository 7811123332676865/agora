import { Component, computed, inject, input, linkedSignal, resource, signal } from '@angular/core';
import { FormField, form, min } from '@angular/forms/signals';
import { SearchFilters, SearchPeriod, SearchSort } from '../../models/search.model';
import { DebateApiService } from '../../services/debate-api.service';
import { ErrorService } from '../../services/error.service';
import { ForumApiService } from '../../services/forum-api.service';
import { filterResults } from '../../utils/search-debates';
import { toSearchTerms } from '../../utils/search-text';
import { SearchResultCard } from '../search-result-card/search-result-card';
import { ErrorList } from '../error-list/error-list';

/** Scope des erreurs de la page de recherche dans ErrorService. */
const SEARCH_SCOPE = 'search';

const PAGE_SIZE = 4;
const DEFAULT_FILTERS: SearchFilters = { sort: 'relevance', period: 'all', minComments: 0 };

@Component({
  imports: [SearchResultCard, ErrorList, FormField],
  selector: 'app-search-view',
  styleUrl: './search-view.css',
  templateUrl: './search-view.html',
})
export class SearchView {
  private readonly debateApi = inject(DebateApiService);
  private readonly forumApi = inject(ForumApiService);
  private readonly errors = inject(ErrorService);

  /** Rempli par le routeur depuis l'URL : /search?q=… */
  readonly q = input<string>();

  protected readonly searchScope = SEARCH_SCOPE;

  protected readonly sorts: { value: SearchSort; label: string }[] = [
    { value: 'relevance', label: 'Pertinence' },
    { value: 'date', label: 'Date' },
    { value: 'popularity', label: 'Popularité' },
  ];
  protected readonly periods: { value: SearchPeriod; label: string }[] = [
    { value: 'all', label: 'Toute la période' },
    { value: 'week', label: '7 derniers jours' },
    { value: 'month', label: '30 derniers jours' },
    { value: 'year', label: '12 derniers mois' },
  ];
  // protected readonly matchLabels: Record<SearchMatch, string> = {
  //   title: 'Trouvé dans le titre',
  //   description: 'Trouvé dans la description',
  // };

  private readonly filters = signal<SearchFilters>(DEFAULT_FILTERS);
  protected readonly filtersForm = form(this.filters, (path) => {
    min(path.minComments, 0);
  });

  protected readonly query = computed(() => this.q()?.trim() ?? '');
  protected readonly terms = computed(() => toSearchTerms(this.query()));

  /** Relancée à chaque nouvelle recherche, jamais quand un filtre change. */
  private readonly search = resource({
    params: () => this.query() || undefined, // undefined : rien à chercher, rien n'est chargé
    loader: ({ params: query }) => this.loadResults(query),
  });
  protected readonly status = this.search.status;

  protected readonly results = computed(() =>
    this.search.hasValue() ? filterResults(this.search.value().matches, this.filters()) : [],
  );
  protected readonly forumTitles = computed(() =>
    this.search.hasValue() ? this.search.value().forumTitles : new Map<string, string>(),
  );

  /** Repart de PAGE_SIZE dès que la liste des résultats change. */
  private readonly visibleCount = linkedSignal({
    source: this.results,
    computation: () => PAGE_SIZE,
  });
  protected readonly visibleResults = computed(() => this.results().slice(0, this.visibleCount()));
  protected readonly hasMore = computed(() => this.results().length > this.visibleCount());

  protected readonly activeFilters = computed(() => {
    const { period, minComments } = this.filters();
    const labels: string[] = [];
    if (minComments) {
      labels.push(`Commentaires ≥ ${minComments}`);
    }
    if (period !== 'all') {
      labels.push(this.periods.find((p) => p.value === period)!.label);
    }
    return labels;
  });

  protected resetFilters(): void {
    this.filters.set(DEFAULT_FILTERS);
  }

  protected showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }

  private async loadResults(query: string) {
    this.errors.clear(SEARCH_SCOPE);
    try {
      const matches = await this.debateApi.search(query);

      // Seulement les forums des débats trouvés, chacun une seule fois
      const forumIds = [...new Set(matches.map((match) => match.debate.forumId))];
      const forums = await this.forumApi.getByIds(forumIds);

      return { matches, forumTitles: new Map(forums.map((f) => [f.forumId, f.title])) };
    } catch (error: unknown) {
      this.errors.report(error, SEARCH_SCOPE, 'La recherche n’a pas pu aboutir.');
      throw error; // la resource passe en état « error »
    }
  }
}