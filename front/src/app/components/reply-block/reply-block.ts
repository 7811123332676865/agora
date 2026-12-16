import {DatePipe} from '@angular/common';
import {Component, inject, input, output, signal} from '@angular/core';
import {Comment} from '../../models/comment.model';
import {User} from '../../models/user.model';
import {CommentApiService} from '../../services/comment-api.service';
import {UserApiService} from '../../services/user-api.service';

@Component({
  imports: [DatePipe],
  selector: 'app-reply-block',
  styleUrl: './reply-block.css',
  templateUrl: './reply-block.html',
})
export class ReplyBlock {
  commentId = input.required<Comment['publicationId']>();

  replyClosed = output<boolean | undefined>();

  comment = signal<Comment | undefined>(undefined);
  commentAuthor = signal<User | undefined>(undefined);
  text = signal<string>("");

  private readonly commentApi = inject(CommentApiService);
  private readonly userApi = inject(UserApiService);

  protected closeModal() {
    this.replyClosed.emit(true);
  }

  protected async submitReply() {
    //TODO Submit the new comment
    this.closeModal();
  }

  async ngOnInit()
  {
    try
    {
      if(this.commentId() != undefined)
      {
        const comment = await this.commentApi.getById(this.commentId())
        this.comment.set(comment);
        if(comment != undefined && comment.createdBy != undefined) {
          this.commentAuthor.set(await this.userApi.getById(comment.createdBy));
        }
      }
    } catch (error)
    {
      console.error(error);
    } finally
    {

    }
  }
}
