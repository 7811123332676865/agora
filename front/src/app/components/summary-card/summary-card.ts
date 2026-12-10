import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { MarkdownComponent } from 'ngx-markdown';
import { SummaryApiService } from '../../services/summary-api.service';
import { parseDebateSummary } from '../../utils/parse-debate-summary';
import { fitRawMarkdown } from '../../utils/fit-raw-markdown';
import { Debate } from '../../models/debate.model';

const GENERATED_AT_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });

export const NO_STANCE_MESSAGE = "Aucun argument pour ou contre : la synthèse n'a pas pu être générée.";

@Component({
  imports: [MarkdownComponent, NgTemplateOutlet],
  selector: 'app-summary-card',
  styleUrl: './summary-card.css',
  templateUrl: './summary-card.html',
})
export class SummaryCard {
  readonly debateId = input.required<Debate['publicationId']>();
  private readonly summaryService = inject(SummaryApiService);
  readonly summary = this.summaryService.summary;
  readonly loading = this.summaryService.loading;
  readonly error = this.summaryService.error;

  constructor() {
    effect(() => void this.summaryService.getSummary(this.debateId()));
  }

  readonly parsed = computed(() => {
    const current = this.summary();
    return current ? parseDebateSummary(current.summary) : null;
  });

  /** Date de génération en français (ex. « 29 novembre 2026 »), lue dans le Markdown. */
  readonly generatedAtLabel = computed(() => {
    const parsed = this.parsed();
    return parsed ? GENERATED_AT_FORMAT.format(new Date(`${parsed.generatedAt}T00:00:00Z`)) : '';
  });

  /** Markdown brut, titres remis sous l'en-tête h2 de la carte. */
  readonly rawMarkdown = computed(() => fitRawMarkdown(this.summary()?.summary ?? ''));

  readonly argumentsFor = computed(
    () => this.parsed()?.arguments.filter((argument) => argument.stance === 'FOR') ?? [],
  );

  readonly argumentsNeutral = computed(
    () => this.parsed()?.arguments.filter((argument) => argument.stance === 'NEUTRAL') ?? [],
  );

  readonly argumentsAgainst = computed(
    () => this.parsed()?.arguments.filter((argument) => argument.stance === 'AGAINST') ?? [],
  );

  readonly noStanceMessage = NO_STANCE_MESSAGE;

  /** Vrai si la synthèse est bien formée mais n'a aucun argument pour ni contre (seulement des neutres). */
  readonly hasNoStanceArguments = computed(
    () =>
      this.parsed() !== null &&
      this.argumentsFor().length === 0 &&
      this.argumentsAgainst().length === 0,
  );

  /**
   * Repliée par défaut, sauf si la synthèse n'a aucun argument pour ni contre : la bannière d'erreur
   * du corps doit alors être visible d'emblée. Le bouton de repli reste utilisable ensuite.
   */
  readonly expanded = linkedSignal(() => this.hasNoStanceArguments());

  readonly noStanceDismissed = signal(false);
  private readonly noStanceRegion = viewChild<ElementRef<HTMLElement>>('noStanceRegion');

  toggle(): void {
    this.expanded.update((open) => !open);
  }

  dismissNoStance(): void {
    this.noStanceDismissed.set(true);
    this.noStanceRegion()?.nativeElement.focus();
  }
}
