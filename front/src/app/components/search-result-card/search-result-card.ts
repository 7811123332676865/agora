import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SearchMatch, SearchResult } from '../../models/search.model';
import { splitByTerms } from '../../utils/search-text';

/** Résultat de recherche allégé : il affiche ce qu'il reçoit, sans rien charger. */
@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-search-result-card',
  styleUrl: './search-result-card.css',
  templateUrl: './search-result-card.html',
})
export class SearchResultCard {
  readonly result = input.required<SearchResult>();
  readonly forumTitle = input<string>();
  /** Mots à surligner. */
  readonly terms = input.required<string[]>();

  protected readonly matchLabels: Record<SearchMatch, string> = {
    title: 'Trouvé dans le titre',
    description: 'Trouvé dans la description',
  };

  protected readonly debate = computed(() => this.result().debate);
  protected readonly titleParts = computed(() => splitByTerms(this.debate().topic, this.terms()));
  protected readonly descriptionParts = computed(() =>
    splitByTerms(this.debate().description, this.terms()),
  );

  // foundIn ne suffit pas : il vaut 'title' quand le mot est dans le titre ET la description
  protected readonly showDescription = computed(() =>
    this.descriptionParts().some((part) => part.match),
  );
}