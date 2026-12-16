import { Component, computed, input, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Debate } from '../../models/debate.model';
import { Comment } from '../../models/comment.model';
import { Comment as CommentComponent } from '../comment/comment';
import { DebateApiService } from '../../services/debate-api.service';
import { UserApiService } from '../../services/user-api.service';
import { CommentApiService } from '../../services/comment-api.service';
import { RouterLink } from '@angular/router';
import { splitByTerms } from '../../utils/search-text';

@Component({
  imports: [CommentComponent, DatePipe, RouterLink],
  selector: 'app-debate',
  styleUrl: './debate.css',
  templateUrl: './debate.html',
})

export class DebateCard implements OnInit {
  debateId = input.required<string>();
  forumId = input.required<string>();
  /** Mots à surligner dans le titre (page de recherche) ; vide ailleurs. */
  highlight = input<string[]>([]);
  debateApi = inject(DebateApiService);
  userApi = inject(UserApiService);
  commentApi = inject(CommentApiService);
  users = signal<string[]>([]);
  debate = signal<Debate | undefined>(undefined);
  author = signal<string | undefined>(undefined);
  firstComments = signal<Comment[]>([]);
  /** Titre découpé en morceaux, surlignés ou non. */
  titleParts = computed(() => splitByTerms(this.debate()?.topic ?? '', this.highlight()));

  async ngOnInit(): Promise<void> {
    try {
      const debate = await this.debateApi.getById(this.debateId());
      this.debate.set(debate);

      const user = await this.userApi.getById(debate.createdBy);
      this.author.set(user.username);
      // Au plus 2 commentaires : slice ne plante pas s'il y en a moins
      for (const commentId of debate.comments.slice(0, 2)) {
        const firstComment = await this.commentApi.getById(commentId);
        this.firstComments.update((comments) => [...comments, firstComment]);
      }
    } catch (error: unknown) {
      console.error(error);
    }
  }
}