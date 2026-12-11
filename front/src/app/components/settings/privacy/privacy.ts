import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrivacySettings, UserSettings } from '../../../models/user.model';
import { UserApiService } from '../../../services/user-api.service';
import { Modal } from '../../modal/modal';
import { ExportData } from '../export-data/export-data';

@Component({
  imports: [ExportData, Modal, RouterLink],
  selector: 'app-settings-privacy',
  templateUrl: './privacy.html',
})
export class Privacy {
  private readonly userApi = inject(UserApiService);

  protected readonly settings = signal<UserSettings | undefined>(undefined);
  protected readonly exportOpen = signal(false);

  // Textes d'interface : identiques pour tous, ils n'ont rien à faire en base
  protected readonly options: { key: keyof PrivacySettings; title: string; hint: string }[] = [
    {
      key: 'showDebates',
      title: 'Afficher mes débats publiés',
      hint: 'Visibles dans l’onglet « Débats » de mon profil.',
    },
    {
      key: 'showComments',
      title: 'Afficher mes commentaires',
      hint: 'Visibles dans l’onglet « Commentaires » de mon profil.',
    },
    {
      key: 'showForums',
      title: 'Afficher mes forums rejoints',
      hint: 'Liste affichée dans le bloc d’activité.',
    },
    {
      key: 'showBadges',
      title: 'Afficher mes trophées',
      hint: 'Les trophées débloqués restent visibles par les autres membres.',
    },
    {
      key: 'showSeniority',
      title: 'Afficher mon ancienneté',
      hint: 'Date d’inscription et durée de présence.',
    },
    {
      key: 'searchable',
      title: 'Apparaître dans les résultats de recherche',
      hint: 'Mon pseudo peut être trouvé depuis la barre de recherche.',
    },
  ];

  async ngOnInit(): Promise<void> {
    this.settings.set(await this.userApi.getSettings(this.userApi.currentUserId));
  }
}
