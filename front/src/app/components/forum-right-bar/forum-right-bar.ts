import { Component, effect, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Forum } from '../../models/forum.model';
import { User } from '../../models/user.model';
import { UserApiService } from '../../services/user-api.service';

@Component({
  imports: [DatePipe],
  selector: 'app-forum-right-bar',
  styleUrl: './forum-right-bar.css',
  templateUrl: './forum-right-bar.html',
})
export class ForumRightBar {
  readonly forum = input.required<Forum>();
  readonly messagesCount = input.required<number>();

  private readonly userApi = inject(UserApiService);
  protected readonly author = signal<User | undefined>(undefined);

  constructor() {
    effect(async () => {
      const authorId = this.forum().author;
      try {
        this.author.set(await this.userApi.getById(authorId));
      } catch {
        this.author.set(undefined);
      }
    });
  }
}



