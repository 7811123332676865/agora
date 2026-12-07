import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { MarkdownComponent } from 'ngx-markdown';
import { SUMMARY_SCOPE, SummaryService } from '../../services/summary.service';
import { ErrorService } from '../../services/error.service';
import { ErrorList } from '../error-list/error-list';
import { parseDebateSummary } from '../../utils/parse-debate-summary';
import { fitRawMarkdown } from '../../utils/fit-raw-markdown';

const GENERATED_AT_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });

/** Message affiché au-dessus du Markdown brut quand le parser refuse le format. */
export const FORMAT_NOTICE = "Mise en forme indisponible : la synthèse est affichée telle que l'IA l'a rédigée.";

@Component({
  imports: [MarkdownComponent, ErrorList],
  selector: 'app-summary-card',
  styleUrl: './summary-card.css',
  templateUrl: './summary-card.html',
})
export class SummaryCard {
  readonly debateId = input.required<number>();
  private readonly summaryService = inject(SummaryService);
  private readonly errorService = inject(ErrorService);
  readonly summary = this.summaryService.summary;
  readonly loading = this.summaryService.loading;
  readonly error = computed(() => this.errorService.messageFor(SUMMARY_SCOPE));
  protected readonly summaryScope = SUMMARY_SCOPE;

  constructor() {
    effect(() => void this.summaryService.getSummary(this.debateId()));
    // Synthèse reçue mais format refusé par le parser : message enregistré dans le scope de la carte.
    // getSummary() vide ce scope à chaque chargement : le message n'est pas enregistré deux fois.
    effect(() => {
      if (this.summary() && this.parsed() === null) {
        this.errorService.report(FORMAT_NOTICE, SUMMARY_SCOPE);
      }
    });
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

  readonly argumentsAgainst = computed(
    () => this.parsed()?.arguments.filter((argument) => argument.stance === 'AGAINST') ?? [],
  );

  /** Repliée par défaut (exigence de la charte). */
  readonly expanded = signal(false);

  toggle(): void {
    this.expanded.update((open) => !open);
  }
}
