import { Component, inject, input, signal } from '@angular/core';
import { CommentThread } from '../../comment-thread/comment-thread';
import { Debate } from '../../../models/debate.model';
import { Comment } from '../../../models/comment.model';
import { DebateApiService } from '../../../services/debate-api.service';
import { UserApiService } from '../../../services/user-api.service';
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
  private readonly userApi = inject(UserApiService);
  debateId= input.required<string>();
  forumId= input.required<string>();

  debate = signal<Debate | undefined>(undefined);
  debate_author = signal<User | undefined>(undefined);
  focused_picture = signal<Picture | undefined>(undefined);
  // comment_thread = signal<Comment['publication_id'][]>([]);

  loading = signal(true);

  async ngOnInit(): Promise<void>
  {
    try {
      const debate = await this.debateApi.getById(this.debateId());
      this.debate.set(debate);
      this.debate_author.set(await this.userApi.getById(debate.created_by));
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