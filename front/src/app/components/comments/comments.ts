import { Component,input, inject, signal, OnInit } from '@angular/core';
import { Comment } from '../../models/comment.model';
import { CommentApiService } from '../../services/comment-api.service'; 


@Component({
  imports: [],
  selector: 'app-comments',
  styleUrl: './comments.css',
  templateUrl: './comments.html',
})
export class Comments implements OnInit {


  commentId = input.required<string>();
  commentApi = inject(CommentApiService);
  comment = signal<Comment | undefined>(undefined);


    async ngOnInit(): Promise<void> {
    try {
      const comment = await this.commentApi.getById(this.commentId());
      this.comment.set(comment);
    } catch (error: unknown) {
      console.error(error);
    }
  }

}

