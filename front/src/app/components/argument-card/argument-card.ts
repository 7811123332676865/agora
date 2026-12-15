import { Component, computed, input, signal } from '@angular/core';
import { Comment as CommentModel } from '../../models/comment.model';
import { MergedArgument } from '../../models/mergedArgument.model';
import { Modal } from '../modal/modal';
import { MergedComment } from './merged-comment/merged-comment';

@Component({
  imports: [Modal, MergedComment],
  selector: 'app-argument-card',
  styleUrl: './argument-card.css',
  templateUrl: './argument-card.html',
})
export class ArgumentCard {
  readonly argument = input.required<MergedArgument>();

  readonly mergedComments = input<CommentModel[]>([]);

  readonly mergedCount = computed(() => this.argument().publicationIds.length);

  readonly open = signal(false);
}
