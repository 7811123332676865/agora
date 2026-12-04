import { Component, inject, input, signal } from '@angular/core';
import { Comment } from "../../models/comment.model";
import { Comment as CommentModule } from "../comment/comment"
import { firstValueFrom } from 'rxjs';
import { CommentApiService } from '../../services/comment-api.service';

@Component({
  imports: [CommentModule],
  selector: 'app-comment-thread',
  styleUrl: './comment-thread.css',
  templateUrl: './comment-thread.html',
})
export class CommentThread {
  private readonly commentApi = inject(CommentApiService);
  commentThread = input.required<Comment['publicationId'][]>();
  comments = signal<Comment[]>([]);

  //currentCommentPage = signal<Number>(0);
  //currentlyShownComments = signal<Number>(0);

  async ngOnInit(): Promise<void>
  {
    try {
      for(let commentId of this.commentThread())
      {
        const newComment = await this.commentApi.getById(commentId);
        this.comments.update( (value) => ([...value, newComment]));
      }
      
    } catch (error) {
      
    } finally
    {

    }
  }
}
