import { Component, inject, input, computed, signal } from '@angular/core';
import { ForumApiService } from '../../services/forum-api.service';
import { DebateCard } from '../debate/debate';
import { Debate } from '../../models/debate.model';
import { RouterLink } from '@angular/router';
import { FormField, form } from '@angular/forms/signals';
import { Router } from '@angular/router';


@Component({
  imports: [DebateCard, FormField, RouterLink],
  selector: 'app-debate-list',
  styleUrl: './debate-list.css',
  templateUrl: './debate-list.html',
})
export class DebateList {

  apiForum = inject(ForumApiService);
  readonly forumId = input.required<string>();

  readonly forum = computed(() =>
    this.apiForum.forums().find((forum) => forum.id === this.forumId())
  );

  readonly topicForum = computed(() => this.forum()?.title);
  readonly describeForum = computed(() => this.forum()?.description);

  readonly debateIds = computed(() => this.forum()?.debatesIds ?? []);

  search = signal<string>("");
  formSearch = form(this.search);

}