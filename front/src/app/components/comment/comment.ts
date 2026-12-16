import {DatePipe} from '@angular/common';
import {Component, inject, input, signal} from '@angular/core';
import {Comment as CommentModel} from "../../models/comment.model";
import {User} from '../../models/user.model';
import {UserApiService} from '../../services/user-api.service';
import {ReportDialogService} from '../../services/report-dialog.service';
import {Modal} from '../modal/modal';
import {ReplyBlock} from '../reply-block/reply-block';

@Component({
  imports: [
    DatePipe,
    Modal,
    ReplyBlock
  ],
  selector: 'app-comment',
  styleUrl: './comment.css',
  templateUrl: './comment.html',
})
export class Comment {
  private readonly userApi = inject(UserApiService);
  private readonly reportDialog = inject(ReportDialogService);

  comment = input.required<CommentModel>();
  showActions = input(true);
  showReply = signal<boolean>(false);

  user = signal<User | undefined>(undefined);
  protected readonly menuOpen = signal(false);

  async ngOnInit() : Promise<void>
  {
    try
    {
      this.user.set(await this.userApi.getById( this.comment().createdBy) );
    } catch (error)
    {
      console.error(error);
    } finally
    {

    }
  }

  protected report(comment: CommentModel): void
  {
    this.menuOpen.set(false);
    this.reportDialog.open({
      type: 'comment',
      id: comment.publicationId,
      label: this.user()?.username ?? 'cet utilisateur',
    });
  }
}
