import { Component, inject, input, output, signal } from '@angular/core';
import { CommentThread } from '../../comment-thread/comment-thread';
import { Debate } from '../../../models/debate.model';
import { Comment } from '../../../models/comment.model';
import { DebateApiService } from '../../../services/debate-api.service';
import { User } from '../../../models/user.model';
import { Picture } from '../../../models/picture.model';

@Component({
  imports: [CommentThread],
  selector: 'app-debate-details',
  styleUrl: './debate-details.css',
  templateUrl: './debate-details.html',
})
export class DebateDetails {
  private readonly debateApi = inject(DebateApiService);
  debateId= input.required<string>();
  forumId= input.required<string>();

  debate = signal<Debate | undefined>(undefined);
  debate_author = signal<User | undefined>(undefined);
  focused_picture = signal<Picture | undefined>(undefined);
  comment_thread = output<Comment[]>();

  loading = signal(true);

  async ngOnInit(): Promise<void>
  {
    try {
      const author =
      {
        debater_id: "42",
        email: "author.san@weeb.jap",
        username: "Author-san",
        registered_at: new Date(),
        email_verified_at: new Date(),
        password_hash: "fg;dfkjcgiufnviundi",
        last_login_at: new Date(),
        updated_at: new Date(),
        deleted_at: undefined,
      }
      this.debate_author.set(author);

      this.debate.set( (await this.debateApi.getAll()).find((element) => element.publication_id === this.debateId()));
      if(this.debate()?.pictures?.length)
      {
        this.focused_picture.set(this.debate()?.pictures[0]);
      }
    } 
    catch (error) 
    {
      this.debate.set(undefined);      
    }
    finally
    {
      this.loading.set(false);
    }
  }
}