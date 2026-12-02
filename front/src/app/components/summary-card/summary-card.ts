import { Component, computed, inject, input, signal } from '@angular/core';
import { MarkdownComponent } from 'ngx-markdown';
import { SummaryService } from '../../services/summary.service';
import { parseDebateSummary } from '../../utils/parse-debate-summary';

const GENERATED_AT_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });

@Component({
  imports: [MarkdownComponent],
  selector: 'app-summary-card',
  styleUrl: './summary-card.css',
  templateUrl: './summary-card.html',
})
export class SummaryCard {
  readonly debateId = input.required<number>();
  readonly summary = inject(SummaryService).getSummary(this.debateId);

  /** `value()` lève une exception en état d'erreur : toujours protégé par `hasValue()`. */
  readonly parsed = computed(() =>
    this.summary.hasValue() ? parseDebateSummary(this.summary.value().summary) : null,
  );

  /** Date de génération en français (ex. « 29 novembre 2026 »), lue dans le Markdown. */
  readonly generatedAtLabel = computed(() => {
    const parsed = this.parsed();
    return parsed ? GENERATED_AT_FORMAT.format(new Date(`${parsed.generatedAt}T00:00:00Z`)) : '';
  });

  readonly rawMarkdown = computed(() =>
    this.summary.hasValue() ? this.summary.value().summary : '',
  );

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
