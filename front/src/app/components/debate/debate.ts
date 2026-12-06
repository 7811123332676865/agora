import { Component, input, inject, computed } from '@angular/core';
import { Debate } from '../../models/debate.model';
import { Comments } from '../comments/comments';
import { DebateApiService } from '../../services/debate-api.service';

@Component({
  imports: [Comments],
  selector: 'app-debate',
  styleUrl: './debate.css',
  templateUrl: './debate.html',
})

export class DebateCard {
  debateId = input.required<string>();
  forumId = input.required<string>();
  debateApi = inject(DebateApiService);

  debate = computed(() => this.debateApi.getById(this.debateId()));
}