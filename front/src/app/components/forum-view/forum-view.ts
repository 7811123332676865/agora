import {Component, computed, inject, input, OnInit, signal} from '@angular/core';
import {ForumApiService} from '../../services/forum-api.service';
import {Forum} from '../../models/forum.model';
import {form, FormField} from '@angular/forms/signals';
import {ForumRightBar} from '../forum-right-bar/forum-right-bar';
import {DebateCard} from '../debate/debate';
import {DebateApiService} from '../../services/debate-api.service';
import {LastForumService} from '../../services/last-forum.service';
import {UserApiService} from '../../services/user-api.service';
import {Debate} from '../../models/debate.model';
import {Router} from '@angular/router';

type SortTab = 'relevant' | 'recent' | 'popular';


@Component({
  imports: [DebateCard, FormField, ForumRightBar],
  selector: 'app-forum-view',
  styleUrl: './forum-view.css',
  templateUrl: './forum-view.html',
})
export class ForumView implements OnInit {
  private readonly router = inject(Router);

  apiForum = inject(ForumApiService);
  apiDebate = inject(DebateApiService);
  private readonly lastForum = inject(LastForumService);
  private readonly userApi = inject(UserApiService);
  readonly forumId = input.required<string>();

  readonly forum = signal<Forum | undefined>(undefined);
  readonly messagesCount = signal(0);
  readonly debates = signal<Debate[]>([]);

  readonly tabs: { id: SortTab; label: string }[] = [
    { id: 'relevant', label: 'Pertinents' },
    { id: 'recent', label: 'Récents' },
    { id: 'popular', label: 'Populaires' },
  ];
  readonly activeTab = signal<SortTab>('relevant');

  readonly sortedDebates = computed(() => {
    const debates = [...this.debates()];
    switch (this.activeTab()) {
      case 'recent':
        return debates.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      case 'popular':
        return debates.sort((a, b) => b.comments.length - a.comments.length);
      default:
        return debates;
    }
  });

  readonly joined = signal(false);

  readonly topicForum = computed(() => this.forum()?.title);
  readonly describeForum = computed(() => this.forum()?.description);

  newTopic = signal<string>("");
  newTopicForm = form(this.newTopic);

  async ngOnInit(): Promise<void> {
    try {
      const forum = await this.apiForum.getById(this.forumId());
      this.forum.set(forum);
      this.joined.set(forum.members.includes(this.userApi.currentUserId));
      this.lastForum.save(`/forum/${this.forumId()}`);

      const debates = await this.apiDebate.getByIds(forum.debates);
      this.debates.set(debates);
      this.messagesCount.set(
        debates.reduce((total, debate) => total + debate.comments.length, 0)
      );
    } catch (error: unknown) {
      console.error(error);
    }
  }

  launchDebate(event: SubmitEvent): void {
    event.preventDefault();
    if(this.newTopicForm().value()) localStorage.setItem("newDebateTitle", this.newTopicForm().value());
    if(this.forum() && this.forumId()) localStorage.setItem("newDebateForumId", this.forumId());
    this.router.navigateByUrl('/debate/create');
  }
}
