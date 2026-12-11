import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationType, UserSettings } from '../../../models/user.model';
import { UserApiService } from '../../../services/user-api.service';

// Textes d'interface : identiques pour tous, ils n'ont rien à faire en base
const LABELS: { type: NotificationType; title: string; hint: string }[] = [
  {
    type: 'comment-reply',
    title: 'Réponses à mes commentaires',
    hint: 'Quelqu’un répond à l’un de vos commentaires.',
  },
  {
    type: 'comment-merged',
    title: 'Fusion dans un argument',
    hint: 'L’un de vos commentaires est fusionné dans un argument.',
  },
  {
    type: 'debate-activity',
    title: 'Activité sur mes débats',
    hint: 'Nouveaux commentaires sur les débats que vous avez publiés.',
  },
  {
    type: 'badge-earned',
    title: 'Trophées débloqués',
    hint: 'Vous obtenez un nouveau trophée.',
  },
  {
    type: 'trending-debates',
    title: 'Débats tendances',
    hint: 'Débats populaires dans vos forums rejoints.',
  },
  {
    type: 'weekly-digest',
    title: 'Résumé hebdomadaire',
    hint: 'Un récapitulatif de l’activité de vos forums chaque lundi.',
  },
];

@Component({
  imports: [RouterLink],
  selector: 'app-settings-notifications',
  templateUrl: './notifications.html',
})
export class Notifications {
  private readonly userApi = inject(UserApiService);

  private readonly settings = signal<UserSettings | undefined>(undefined);

  // Associe chaque libellé à la préférence enregistrée (désactivée si absente)
  protected readonly options = computed(() => {
    const preferences = this.settings()?.notifications ?? [];
    return LABELS.map((label) => {
      const preference = preferences.find((p) => p.type === label.type);
      return { ...label, app: preference?.app ?? false, email: preference?.email ?? false };
    });
  });

  async ngOnInit(): Promise<void> {
    this.settings.set(await this.userApi.getSettings(this.userApi.currentUserId));
  }
}
