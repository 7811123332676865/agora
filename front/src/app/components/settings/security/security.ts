import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-settings-security',
  templateUrl: './security.html',
})
export class Security {
  protected readonly visible = signal({ current: false, next: false, confirm: false });

  protected toggle(field: 'current' | 'next' | 'confirm'): void {
    this.visible.update((v) => ({ ...v, [field]: !v[field] }));
  }

  protected readonly passwordFields = [
    { id: 'current', label: 'Mot de passe actuel', autocomplete: 'current-password' },
    { id: 'next', label: 'Nouveau mot de passe', autocomplete: 'new-password' },
    { id: 'confirm', label: 'Confirmer le nouveau mot de passe', autocomplete: 'new-password' },
  ] as const;
}
