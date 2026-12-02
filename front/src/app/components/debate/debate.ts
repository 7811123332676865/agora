import { Component, inject, input, computed } from '@angular/core';
import { ForumApiService } from '../../services/forum-api.service';
import { Debate } from '../../models/model';

@Component({
  imports: [],
  selector: 'app-debate',
  styleUrl: './debate.css',
  templateUrl: './debate.html',
})
export class DebateCard {

apiService = inject(ForumApiService);
debate= input.required<Debate>();


}