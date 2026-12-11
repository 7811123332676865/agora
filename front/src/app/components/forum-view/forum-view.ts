import { Component, inject, input, computed, signal, OnInit } from '@angular/core';
import { ForumApiService } from '../../services/forum-api.service';
import { Forum } from '../../models/forum.model';
import { RouterLink } from '@angular/router';
import { FormField, form } from '@angular/forms/signals';
import { ForumRightBar } from '../forum-right-bar/forum-right-bar';
import { DebateCard } from '../debate/debate';
import { DebateApiService } from '../../services/debate-api.service';
import { LastForumService } from '../../services/last-forum.service';


@Component({
  imports: [DebateCard, FormField, RouterLink, ForumRightBar],
  selector: 'app-forum-view',
  styleUrl: './forum-view.css',
  templateUrl: './forum-view.html',
})
export class ForumView implements OnInit {

  apiForum = inject(ForumApiService);
  apiDebate = inject(DebateApiService);
  private readonly lastForum = inject(LastForumService);
  readonly forumId = input.required<string>();

  readonly forum = signal<Forum | undefined>(undefined);
  readonly messagesCount = signal(0);

  readonly topicForum = computed(() => this.forum()?.title);
  readonly describeForum = computed(() => this.forum()?.description);

  newTopic = signal<string>("");
  formNewTopic = form(this.newTopic);

  async ngOnInit(): Promise<void> {
    try {
      const forum = await this.apiForum.getById(this.forumId());
      this.forum.set(forum);
      this.lastForum.save(`/forum/${this.forumId()}`);

      const debates = await this.apiDebate.getByIds(forum.debates);
      this.messagesCount.set(
        debates.reduce((total, debate) => total + debate.comments.length, 0)
      );
    } catch (error: unknown) {
      console.error(error);
    }
  }
}
