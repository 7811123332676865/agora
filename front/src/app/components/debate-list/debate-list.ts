import { Component, inject, input, computed, signal, OnInit } from '@angular/core';
import { ForumApiService } from '../../services/forum-api.service';
import { DebateCard } from '../debate/debate';
import { Forum } from '../../models/forum.model';
import { RouterLink } from '@angular/router';
import { FormField, form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { DebateApiService } from '../../services/debate-api.service';
import { ForumRightBar } from '../forum-right-bar/forum-right-bar';


@Component({
  imports: [DebateCard, FormField, RouterLink, ForumRightBar],
  selector: 'app-debate-list',
  styleUrl: './debate-list.css',
  templateUrl: './debate-list.html',
})
export class DebateList implements OnInit {

  apiForum = inject(ForumApiService);
  apiDebate = inject(DebateApiService);
  readonly forumId = input.required<string>();

  readonly forum = signal<Forum | undefined>(undefined);
  readonly messagesCount = signal(0);

  readonly topicForum = computed(() => this.forum()?.title);
  readonly describeForum = computed(() => this.forum()?.description);

  readonly debateIds = computed(() => this.forum()?.debates ?? []);

  newTopic = signal<string>("");
  formNewTopic = form(this.newTopic);

  

async ngOnInit(): Promise<void> {
    try {
      const forum = await this.apiForum.getById(this.forumId());
      this.forum.set(forum);

      const debates = await this.apiDebate.getByIds(forum.debates);
      const total = debates.reduce(
        (sum, debate) => sum + (debate.comments ?? []).length,   // ?? [] : les débats 54-56 n'ont pas de commentaires
        0,
      );
      this.messagesCount.set(total);
    } catch (error: unknown) {
      console.error(error);
    }
  }


}