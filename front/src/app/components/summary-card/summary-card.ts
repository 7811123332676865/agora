import { Component, computed, inject, input } from '@angular/core';
import { MarkdownComponent } from 'ngx-markdown';
import { SummaryService } from '../../services/summary.service';
import { computeOpinionShare, parseDebateSummary } from '../../utils/parse-debate-summary';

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

  readonly rawMarkdown = computed(() =>
    this.summary.hasValue() ? this.summary.value().summary : '',
  );

  readonly argumentsFor = computed(
    () => this.parsed()?.arguments.filter((argument) => argument.stance === 'FOR') ?? [],
  );

  readonly argumentsAgainst = computed(
    () => this.parsed()?.arguments.filter((argument) => argument.stance === 'AGAINST') ?? [],
  );

  readonly opinionShare = computed(() => {
    const parsed = this.parsed();
    return parsed ? computeOpinionShare(parsed.arguments) : null;
  });
}
