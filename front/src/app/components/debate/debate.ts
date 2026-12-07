import { Component, input, inject, signal, OnInit } from '@angular/core';
import { Debate } from '../../models/debate.model';
import { Comments } from '../comments/comments';
import { DebateApiService } from '../../services/debate-api.service';
import { min } from 'rxjs/internal/operators/min';
import { UserApiService } from '../../services/user-api.service';

@Component({
  imports: [Comments],
  selector: 'app-debate',
  styleUrl: './debate.css',
  templateUrl: './debate.html',
})

export class DebateCard implements OnInit {
  debateId = input.required<string>();
  forumId = input.required<string>();
  debateApi = inject(DebateApiService);
  userApi = inject(UserApiService);
  users = signal<string[]>([]);
  debate = signal<Debate|undefined>(undefined);
  author = signal<string | undefined>(undefined);




  async ngOnInit(): Promise<void> {
    try {
      const debate = await this.debateApi.getById(this.debateId());
      this.debate.set(debate);

      const user = await this.userApi.getById(debate.createdBy);
      this.author.set(user.username);
    } catch (error: unknown) {
      console.error(error);
    }
  }
  


}