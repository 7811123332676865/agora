import { Component, inject, input, computed, signal, OnInit } from '@angular/core';
import { ForumApiService } from '../../services/forum-api.service';
import { DebateCard } from '../debate/debate';
import { Forum } from '../../models/forum.model';
import { RouterLink } from '@angular/router';
import { FormField, form } from '@angular/forms/signals';
import { Router } from '@angular/router';


@Component({
  imports: [DebateCard, FormField, RouterLink],
  selector: 'app-debate-list',
  styleUrl: './debate-list.css',
  templateUrl: './debate-list.html',
})
export class DebateList implements OnInit {

  apiForum = inject(ForumApiService);
  readonly forumId = input.required<string>();

  readonly forum = signal<Forum | undefined>(undefined);

  readonly topicForum = computed(() => this.forum()?.title);
  readonly describeForum = computed(() => this.forum()?.description);

  readonly debateIds = computed(() => this.forum()?.debatesIds ?? []);

  newTopic = signal<string>("");
  formNewTopic = form(this.newTopic);

  async ngOnInit(): Promise<void> {
    try {
      const forum = await this.apiForum.getById(this.forumId());
      this.forum.set(forum);
    } catch (error: unknown) {
      console.error(error);
    }
  }


}