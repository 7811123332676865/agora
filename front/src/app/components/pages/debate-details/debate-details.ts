import { Component, inject, input, signal } from '@angular/core';
import { CommentThread } from '../../comment-thread/comment-thread';
import { Debate } from '../../../models/debate.model';
import { DebateApiService } from '../../../services/debate-api.service';
import { UserApiService } from '../../../services/user-api.service';
import { User } from '../../../models/user.model';
import { Picture } from '../../../models/picture.model';
import { SummaryCard } from '../../summary-card/summary-card';
import { Forum } from '../../../models/forum.model';
import { ForumApiService } from '../../../services/forum-api.service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [CommentThread, SummaryCard, RouterLink],
  selector: 'app-debate-details',
  styleUrl: './debate-details.css',
  templateUrl: './debate-details.html',
})
export class DebateDetails {
  private readonly debateApi = inject(DebateApiService);
  private readonly userApi = inject(UserApiService);
  private readonly forumApi = inject(ForumApiService);

  debateId= input.required<string>();
  forumId= input.required<string>();

  debate = signal<Debate | undefined>(undefined);
  forum = signal<Forum | undefined>(undefined);

  debateAuthor = signal<User | undefined>(undefined);
  focusedPicture = signal<Picture | undefined>(undefined);

  loading = signal(true);

  async ngOnInit(): Promise<void>
  {
    try {
      const debate = await this.debateApi.getById(this.debateId());
      this.debate.set(debate);
      const forum = await this.forumApi.getById(this.forumId());
      this.forum.set(forum);
      this.debateAuthor.set(await this.userApi.getById(debate.createdBy));
      if(this.debate()?.pictures?.length)
      {
        this.focusedPicture.set(this.debate()?.pictures[0]);
      }
    }
    catch (error)
    {
      console.error(error);
      this.debate.set(undefined);
    }
    finally
    {
      this.loading.set(false);
    }
  }
}
