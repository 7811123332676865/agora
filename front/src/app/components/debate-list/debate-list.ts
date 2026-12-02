import { Component, inject, input, computed, signal } from '@angular/core';
import { ForumApiService } from '../../services/forum-api.service';
import { DebateCard } from '../debate/debate';
import { Debate } from '../../models/model';
import { FormField, form } from '@angular/forms/signals';


@Component({
  imports: [DebateCard, FormField],
  selector: 'app-debate-list',
  styleUrl: './debate-list.css',
  templateUrl: './debate-list.html',
})
export class DebateList {

apiForum = inject(ForumApiService);
readonly forumId = input.required<number>();

readonly forum = computed(() =>
  this.apiForum.forums().find((forum) => Number(forum.id) === Number(this.forumId()))
);

readonly topicForum = computed(() => this.forum()?.title);
readonly describeForum = computed(() => this.forum()?.description);

readonly debateIds = computed(() =>
  this.forum()?.debates.map((debate) => debate.publication_id) ?? []
);

search = signal<string>("");
formSearch = form(this.search);

}