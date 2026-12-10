import { Component, input, inject, signal, OnInit } from '@angular/core';
import { Debate } from '../../models/debate.model';
import { Comment } from '../../models/comment.model';
import { Comment as CommentComponent } from '../comment/comment';
import { DebateApiService } from '../../services/debate-api.service';
import { UserApiService } from '../../services/user-api.service';
import { CommentApiService } from '../../services/comment-api.service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [CommentComponent, RouterLink],
  selector: 'app-debate',
  styleUrl: './debate.css',
  templateUrl: './debate.html',
})

export class DebateCard implements OnInit {
  debateId = input.required<string>();
  forumId = input.required<string>();
  debateApi = inject(DebateApiService);
  userApi = inject(UserApiService);
  commentApi = inject(CommentApiService);
  users = signal<string[]>([]);
  debate = signal<Debate | undefined>(undefined);
  author = signal<string | undefined>(undefined);
  firstComments = signal<Comment[]>([]);




  async ngOnInit(): Promise<void> {
    try {
      const debate = await this.debateApi.getById(this.debateId());
      this.debate.set(debate);

      const user = await this.userApi.getById(debate.createdBy);
      this.author.set(user.username);
      for(let i = 0; i < 2; i++) {
        const firstComment = await this.commentApi.getById(debate.comments[i]);
        this.firstComments.update((comments) => [...comments, firstComment]);
      }
    } catch (error: unknown) {
      console.error(error);
    }
  }



}