import { Injectable, computed, signal } from '@angular/core';
import { User } from '../models/user';

/** Données fictives de l'utilisateur connecté, en attendant l'API. */
const MOCK_USER: User = {
  pseudo: 'John_Doe',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '06 12 34 56 78',
  birthdate: '1994-06-12',
  bio: 'Passionné de démocratie locale et d’histoire. J’aime les débats où l’on change d’avis.',
  country: 'France',
  memberSince: '2025-03-14',
  passwordChangedAt: '2026-08-02',
  settings: {
    language: 'fr',
    theme: 'light',
    debateLanguages: ['fr', 'en'],
    visibility: 'public',
    privacy: [
      {
        title: 'Afficher mes débats publiés',
        hint: 'Visibles dans l’onglet « Débats » de mon profil.',
        enabled: true,
      },
      {
        title: 'Afficher mes commentaires',
        hint: 'Visibles dans l’onglet « Commentaires » de mon profil.',
        enabled: true,
      },
      {
        title: 'Afficher mes forums rejoints',
        hint: 'Liste affichée dans le bloc d’activité.',
        enabled: true,
      },
      {
        title: 'Afficher mes trophées',
        hint: 'Les trophées débloqués restent visibles par les autres membres.',
        enabled: true,
      },
      {
        title: 'Afficher mon ancienneté',
        hint: 'Date d’inscription et durée de présence.',
        enabled: true,
      },
      {
        title: 'Apparaître dans les résultats de recherche',
        hint: 'Mon pseudo peut être trouvé depuis la barre de recherche.',
        enabled: false,
      },
    ],
    notifications: [
      {
        title: 'Réponses à mes commentaires',
        hint: 'Quelqu’un répond à l’un de vos commentaires.',
        app: true,
        email: true,
      },
      {
        title: 'Fusion dans un argument',
        hint: 'L’un de vos commentaires est fusionné dans un argument.',
        app: true,
        email: false,
      },
      {
        title: 'Activité sur mes débats',
        hint: 'Nouveaux commentaires sur les débats que vous avez publiés.',
        app: true,
        email: true,
      },
      {
        title: 'Trophées débloqués',
        hint: 'Vous obtenez un nouveau trophée.',
        app: true,
        email: false,
      },
      {
        title: 'Débats tendances',
        hint: 'Débats populaires dans vos forums rejoints.',
        app: false,
        email: false,
      },
      {
        title: 'Résumé hebdomadaire',
        hint: 'Un récapitulatif de l’activité de vos forums chaque lundi.',
        app: false,
        email: true,
      },
    ],
  },
};

@Injectable({ providedIn: 'root' })
export class UserService {
  readonly user = signal<User>(MOCK_USER);

  readonly fullName = computed(() => `${this.user().firstName} ${this.user().lastName}`);
}
