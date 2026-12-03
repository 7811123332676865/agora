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
  comment_thread = input.required<Comment['publication_id'][]>();
  comments = signal<Comment[]>([]);

  //current_comment_page = signal<Number>(0);
  //currently_shown_comments = signal<Number>(0);

  async ngOnInit(): Promise<void>
  {
    try {
      for(let comment_id of this.comment_thread())
      {
        const newComment = await this.commentApi.getById(comment_id);
        this.comments.update( (value) => ([...value, newComment]));
      }
      
    } catch (error) {
      
    } finally
    {

    }
  }
}
