import { Component, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User, UserSettings } from '../../../models/user.model';
import { UserApiService } from '../../../services/user-api.service';

type Theme = 'light' | 'dark' | 'system';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-preferences',
  templateUrl: './preferences.html',
})
export class Preferences {
  private readonly userApi = inject(UserApiService);

  protected readonly user = signal<User | undefined>(undefined);
  protected readonly settings = signal<UserSettings | undefined>(undefined);
  // Repart de la bio chargée, puis suit la saisie
  protected readonly bioLength = linkedSignal(() => this.user()?.bio?.length ?? 0);

  // Le thème dépend de l'appareil : il reste dans le navigateur, pas en base
  protected readonly theme = (localStorage.getItem('theme') as Theme | null) ?? 'system';

  protected readonly countries = ['France', 'United States of America'];

  protected readonly languages = [
    { id: 'fr', label: 'Français' },
    { id: 'en', label: 'English (USA)' },
  ];

  async ngOnInit(): Promise<void> {
    const id = this.userApi.currentUserId;
    const [user, settings] = await Promise.all([
      this.userApi.getById(id),
      this.userApi.getSettings(id),
    ]);
    this.user.set(user);
    this.settings.set(settings);
  }
}
