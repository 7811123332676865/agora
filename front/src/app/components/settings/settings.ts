import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UserService } from '../../services/user.service';
import { Avatar } from '../avatar/avatar';

@Component({
  imports: [Avatar, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-settings',
  templateUrl: './settings.html',
})
export class Settings {
  protected readonly user = inject(UserService).user;

  protected readonly sections = [
    { path: '/settings', label: 'Informations personnelles' },
    { path: '/settings/preferences', label: 'Préférences de profil' },
    { path: '/settings/privacy', label: 'Confidentialité' },
    { path: '/settings/notifications', label: 'Notifications' },
    { path: '/settings/security', label: 'Sécurité' },
  ];
}
