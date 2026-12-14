import { Component, OnInit, inject, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Debate } from '../../models/debate.model';
import { DebateApiService } from '../../services/debate-api.service';
import { DebateCard } from '../debate/debate';

type FeedTab = 'for-you' | 'trending' | 'recent';

@Component({
  imports: [DebateCard, FormField],
  selector: 'app-home-view',
  styleUrl: './home-view.css',
  templateUrl: './home-view.html',
})
export class HomeView implements OnInit {
  private readonly debateApi = inject(DebateApiService);

  readonly featuredDebates = signal<Debate[]>([]);

  /** Champ « Lancer un débat » : pas encore relié à l'API. */
  readonly newTopic = signal('');
  readonly newTopicForm = form(this.newTopic);

  /** Onglets du fil : seul l'état visuel change, aucun tri n'est branché. */
  readonly tabs: { id: FeedTab; label: string }[] = [
    { id: 'for-you', label: 'Pour vous' },
    { id: 'trending', label: 'Tendances' },
    { id: 'recent', label: 'Récents' },
  ];
  readonly activeTab = signal<FeedTab>('for-you');

  /** Données fictives en attendant un vrai historique de recherche. */
  readonly recentSearches = ['société', 'châteaux de la Loire', 'patrimoine régional', 'démocratie'];

  async ngOnInit(): Promise<void> {
    try {
      this.featuredDebates.set(await this.debateApi.getFeatured(3));
    } catch (error: unknown) {
      console.error(error);
    }
  }

  launchDebate(event: SubmitEvent): void {
    event.preventDefault(); // empêche le rechargement de la page ; envoi à brancher plus tard
  }
}