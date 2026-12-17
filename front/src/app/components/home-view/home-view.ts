import {Component, computed, inject, input, linkedSignal, OnInit, signal} from '@angular/core';
import {form, FormField} from '@angular/forms/signals';
import {Router} from '@angular/router';
import {Debate} from '../../models/debate.model';
import {DebateApiService} from '../../services/debate-api.service';
import {DebateCard} from '../debate/debate';

type FeedTab = 'for-you' | 'trending' | 'recent';

@Component({
  imports: [DebateCard, FormField],
  selector: 'app-home-view',
  styleUrl: './home-view.css',
  templateUrl: './home-view.html',
})
export class HomeView implements OnInit {
  private readonly debateApi = inject(DebateApiService);
  private readonly router = inject(Router);

  readonly featuredDebates = signal<Debate[]>([]);

  /** Champ « Lancer un débat » : pas encore relié à l'API. */
  readonly newTopic = signal('');
  readonly newTopicForm = form(this.newTopic);

  readonly tab = input<string>();

  readonly tabs: { id: FeedTab; label: string }[] = [
    { id: 'for-you', label: 'Pour vous' },
    { id: 'trending', label: 'Tendances' },
    { id: 'recent', label: 'Récents' },
  ];
  readonly activeTab = linkedSignal<FeedTab>(() =>
    this.tabs.some((t) => t.id === this.tab()) ? (this.tab() as FeedTab) : 'for-you',
  );

  readonly sortedDebates = computed(() => {
    const debates = [...this.featuredDebates()];
    switch (this.activeTab()) {
      case 'trending':
        return debates.sort((a, b) => b.comments.length - a.comments.length);
      case 'recent':
        return debates.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      default:
        return debates;
    }
  });

  selectTab(id: FeedTab): void {
    this.activeTab.set(id);
    this.router.navigate([], { queryParams: { tab: id === 'for-you' ? null : id } });
  }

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
    event.preventDefault();
    if(this.newTopicForm().value()) localStorage.setItem("newDebateTitle", this.newTopicForm().value());
    this.router.navigateByUrl('/debate/create');
  }
}
