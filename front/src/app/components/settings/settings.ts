import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Avatar } from '../avatar/avatar';

@Component({
  imports: [Avatar, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-settings',
  templateUrl: './settings.html',
})
export class Settings {
  protected readonly sections = [
    { path: '/parametres', label: 'Informations personnelles' },
    { path: '/parametres/securite', label: 'Sécurité' },
    { path: '/parametres/preferences', label: 'Préférences de profil' },
    { path: '/parametres/confidentialite', label: 'Confidentialité' },
    { path: '/parametres/notifications', label: 'Notifications' },
  ];
}
