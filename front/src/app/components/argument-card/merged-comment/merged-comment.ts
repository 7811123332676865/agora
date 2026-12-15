import { Component, computed, inject, input, signal } from '@angular/core';
import { Comment } from '../../../models/comment.model';
import { COMMENTS_SCOPE } from '../../../services/comment-api.service';
import { User } from '../../../models/user.model';
import { ErrorService } from '../../../services/error.service';
import { UserApiService } from '../../../services/user-api.service';
import { relativeTime } from '../../../utils/relative-time';

const UNKNOWN_AUTHOR = 'Auteur inconnu';

@Component({
  selector: 'app-merged-comment',
  styleUrl: './merged-comment.css',
  templateUrl: './merged-comment.html',
})
export class MergedComment {
  private readonly userApi = inject(UserApiService);
  private readonly errors = inject(ErrorService);

  readonly comment = input.required<Comment>();

  private readonly author = signal<User | undefined>(undefined);
  private readonly failed = signal(false);

  readonly pseudo = computed(() => (this.failed() ? UNKNOWN_AUTHOR : (this.author()?.username ?? '')));
  readonly initial = computed(() => (this.failed() ? '?' : this.pseudo().charAt(0).toUpperCase()));
  readonly age = computed(() => relativeTime(this.comment().createdAt));

  async ngOnInit(): Promise<void> {
    try {
      this.author.set(await this.userApi.getById(this.comment().createdBy));
    } catch (error) {
      this.failed.set(true);
      this.errors.report(error, COMMENTS_SCOPE, "L'auteur d'un commentaire n'a pas pu être chargé.");
    }
  }
}
