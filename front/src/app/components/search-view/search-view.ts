import { Component, OnInit, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormField, form, min } from '@angular/forms/signals';
import { Comment } from '../../models/comment.model';
import { Debate } from '../../models/debate.model';
import { Forum } from '../../models/forum.model';
import { SearchFilters, SearchMatch, SearchPeriod, SearchSort } from '../../models/search.model';
import { CommentApiService } from '../../services/comment-api.service';
import { DebateApiService } from '../../services/debate-api.service';
import { ErrorService } from '../../services/error.service';
import { ForumApiService } from '../../services/forum-api.service';
import { filterResults, searchDebates } from '../../utils/search-debates';
import { toSearchTerms } from '../../utils/search-text';
import { DebateCard } from '../debate/debate';
import { ErrorList } from '../error-list/error-list';

/** Scope des erreurs de la page de recherche dans ErrorService. */
const SEARCH_SCOPE = 'search';

const PAGE_SIZE = 4;
const DEFAULT_FILTERS: SearchFilters = { sort: 'relevance', period: 'all', minComments: 0 };

@Component({
  imports: [DebateCard, ErrorList, FormField],
  selector: 'app-search-view',
  styleUrl: './search-view.css',
  templateUrl: './search-view.html',
})
export class SearchView implements OnInit {
  private readonly debateApi = inject(DebateApiService);
  private readonly commentApi = inject(CommentApiService);
  private readonly forumApi = inject(ForumApiService);
  private readonly errors = inject(ErrorService);

  /** Rempli par le routeur depuis l'URL : /search?q=… */
  readonly q = input<string>();

  private readonly debates = signal<Debate[]>([]);
  private readonly comments = signal<Comment[]>([]);
  private readonly forums = signal<Forum[]>([]);
  protected readonly status = signal<'loading' | 'ready' | 'error'>('loading');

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
  protected readonly matchLabels: Record<SearchMatch, string> = {
    title: 'Trouvé dans le titre',
    description: 'Trouvé dans la description',
    comments: 'Trouvé dans des commentaires',
  };

  private readonly filters = signal<SearchFilters>(DEFAULT_FILTERS);
  protected readonly filtersForm = form(this.filters, (path) => {
    min(path.minComments, 0);
  });

  protected readonly query = computed(() => this.q()?.trim() ?? '');
  protected readonly terms = computed(() => toSearchTerms(this.query()));

  // Deux étapes : changer un filtre ne relance pas la recherche dans les textes
  private readonly matches = computed(() =>
    searchDebates(this.query(), this.debates(), this.comments(), this.forums()),
  );
  protected readonly results = computed(() => filterResults(this.matches(), this.filters()));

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

  async ngOnInit(): Promise<void> {
    try {
      const [debates, comments, forums] = await Promise.all([
        this.debateApi.getAll(),
        this.commentApi.getAll(),
        this.forumApi.getAll(),
      ]);
      this.debates.set(debates);
      this.comments.set(comments);
      this.forums.set(forums);
      this.status.set('ready');
    } catch (error: unknown) {
      this.errors.report(error, SEARCH_SCOPE, 'La recherche n’a pas pu aboutir.');
      this.status.set('error');
    }
  }

  protected resetFilters(): void {
    this.filters.set(DEFAULT_FILTERS);
  }

  protected showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }
}