import { Component, computed, input, signal } from '@angular/core';
import { Comment as CommentModel } from '../../models/comment.model';
import { MergedArgument } from '../../models/mergedArgument.model';

@Component({
  imports: [],
  selector: 'app-argument-card',
  styleUrl: './argument-card.css',
  templateUrl: './argument-card.html',
})
export class ArgumentCard {
  readonly argument = input.required<MergedArgument>();

  readonly mergedComments = input<CommentModel[]>([]);

  readonly mergedCount = computed(() => this.argument().publicationIds.length);

  readonly expanded = signal(false);

  toggle(): void {
    this.expanded.update((value) => !value);
  }
}
