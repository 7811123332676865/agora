import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-preferences',
  templateUrl: './preferences.html',
})
export class Preferences {
  protected readonly user = inject(UserService).user;
  protected readonly settings = computed(() => this.user().settings);
  protected readonly bioLength = signal(this.user().bio.length);

  protected readonly countries = ['France', 'United States of America'];

  protected readonly languages = [
    { id: 'fr', label: 'Français' },
    { id: 'en', label: 'English (USA)' },
  ];
}
