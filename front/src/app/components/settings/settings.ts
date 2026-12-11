import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { User } from '../../models/user.model';
import { UserApiService } from '../../services/user-api.service';
import { Avatar } from '../avatar/avatar';

@Component({
  imports: [Avatar, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-settings',
  // Prend toute la place laissée par la side-navbar dans la rangée flex du layout
  host: { class: 'flex min-w-0 flex-1 flex-col' },
  templateUrl: './settings.html',
})
export class Settings {
  private readonly userApi = inject(UserApiService);

  protected readonly user = signal<User | undefined>(undefined);

  protected readonly sections = [
    { path: '/settings', label: 'Informations personnelles' },
    { path: '/settings/preferences', label: 'Préférences de profil' },
    { path: '/settings/privacy', label: 'Confidentialité' },
    { path: '/settings/notifications', label: 'Notifications' },
    { path: '/settings/security', label: 'Sécurité' },
  ];

  async ngOnInit(): Promise<void> {
    this.user.set(await this.userApi.getById(this.userApi.currentUserId));
  }
}
