import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-preferences',
  templateUrl: './preferences.html',
})
export class Preferences {
  protected readonly bioLength = signal(0);

  protected readonly accessibility = [
    { title: 'Réduire les animations', hint: 'Limite les transitions et les effets de mouvement.' },
    { title: 'Contraste renforcé', hint: 'Accentue les bordures et les couleurs du texte.' },
    { title: 'Souligner tous les liens', hint: 'Les liens restent soulignés partout.' },
    {
      title: 'Police adaptée à la dyslexie',
      hint: 'Remplace la police du texte courant par une police plus lisible.',
    },
  ];
}
