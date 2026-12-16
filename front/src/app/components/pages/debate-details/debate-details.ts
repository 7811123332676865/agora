import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, OnDestroy, signal } from '@angular/core';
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
import { Modal } from '../../modal/modal';
import { ReportContent } from '../../report-content/report-content';
import { ReportDialogService } from '../../../services/report-dialog.service';

@Component({
  imports: [CommentThread, DatePipe, SummaryCard, RouterLink, Modal, ReportContent],
  selector: 'app-debate-details',
  styleUrl: './debate-details.css',
  templateUrl: './debate-details.html',
})
export class DebateDetails implements OnDestroy {
  private readonly debateApi = inject(DebateApiService);
  private readonly userApi = inject(UserApiService);
  private readonly forumApi = inject(ForumApiService);
  protected readonly reportDialog = inject(ReportDialogService);

  debateId= input.required<string>();
  forumId= input.required<string>();

  debate = signal<Debate | undefined>(undefined);
  forum = signal<Forum | undefined>(undefined);

  debateAuthor = signal<User | undefined>(undefined);
  focusedPicture = signal<Picture | undefined>(undefined);

  loading = signal(true);

  protected readonly menuOpen = signal(false);

  protected readonly reportTitle = computed(() =>
    this.reportDialog.target()?.type === 'comment' ? 'Signaler ce commentaire' : 'Signaler ce débat',
  );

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

  ngOnDestroy(): void
  {
    // Le service vit plus longtemps que la page : on ne laisse pas de signalement « ouvert »
    this.reportDialog.close();
  }

  protected reportDebate(debate: Debate): void
  {
    this.menuOpen.set(false);
    this.reportDialog.open({ type: 'debate', id: debate.publicationId, label: debate.topic });
  }
}