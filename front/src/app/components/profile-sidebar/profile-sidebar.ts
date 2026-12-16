import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Comment } from '../../models/comment.model';
import { Debate } from '../../models/debate.model';
import { Forum } from '../../models/forum.model';

export type ProfileComment = { comment: Comment; debate: Debate; forum: Forum | undefined };

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-profile-sidebar',
  host: { class: 'flex min-w-0 flex-col gap-4' },
  templateUrl: './profile-sidebar.html',
})
export class ProfileSidebar {
  readonly debatesCount = input.required<number>();
  readonly commentsCount = input.required<number>();
  readonly registeredAt = input.required<Date>();
  readonly forums = input.required<Forum[]>();
  readonly comments = input.required<ProfileComment[]>();

  protected readonly topComments = computed(() =>
    [...this.comments()]
      .sort((a, b) => b.comment.relevanceScore - a.comment.relevanceScore)
      .slice(0, 3),
  );

  protected readonly seniority = computed(() => {
    const start = this.registeredAt();
    const now = new Date();
    const months =
      (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
    const years = Math.floor(months / 12);
    const rest = months % 12;
    const parts = [];
    if (years > 0) parts.push(years + (years > 1 ? ' ans' : ' an'));
    if (rest > 0 || years === 0) parts.push(rest + ' mois');
    return parts.join(' et ');
  });
}
