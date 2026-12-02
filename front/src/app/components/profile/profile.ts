import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar } from '../avatar/avatar';

type Tab = 'debates' | 'comments' | 'trophies';

@Component({
  imports: [Avatar, RouterLink],
  selector: 'app-profile',
  templateUrl: './profile.html',
})
export class Profile {
  protected readonly tab = signal<Tab>('debates');

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'debates', label: 'Débats' },
    { id: 'comments', label: 'Commentaires' },
    { id: 'trophies', label: 'Trophées' },
  ];

  protected readonly stats = [
    'Débats publiés',
    'Commentaires',
    'Arguments fusionnés',
    'Pertinence cumulée',
  ];

  /** Catalogue des trophées : chacun se débloque en atteignant `goal`. */
  protected readonly trophies = [
    { name: 'Première prise de parole', rule: 'Publier un premier commentaire', goal: 1 },
    { name: 'Premier débat', rule: 'Publier un premier débat', goal: 1 },
    { name: 'Fondation de débat', rule: 'Publier 10 débats', goal: 10 },
    { name: 'Argument retenu', rule: 'Avoir 10 commentaires fusionnés', goal: 10 },
    { name: 'Bâtisseur d’arguments', rule: 'Avoir 50 commentaires fusionnés', goal: 50 },
    { name: 'Voix nuancée', rule: 'Donner 25 avis « nuancé »', goal: 25 },
    {
      name: 'Pertinence reconnue',
      rule: 'Atteindre 100 de pertinence sur un commentaire',
      goal: 100,
    },
    { name: 'Débat populaire', rule: 'Un de vos débats atteint 1 000 vues', goal: 1000 },
    { name: 'Explorateur', rule: 'Rejoindre 5 forums', goal: 5 },
    { name: 'Assiduité', rule: '30 jours d’activité d’affilée', goal: 30 },
    { name: 'Pilier de l’Agora', rule: '1 an d’ancienneté', goal: 365 },
    { name: 'Esprit d’équipe', rule: 'Recevoir 500 votes positifs', goal: 500 },
  ];
}
