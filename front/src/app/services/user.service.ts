import { Service, signal } from '@angular/core';
import { Member, User } from '../models/user';

const PILOU: Member = {
  pseudo: 'Pilou',
  bio: 'Formateur CDA. Sanglier sage de l’Agora, gardien des bonnes pratiques.',
};
const PIERRE_LOUIS: Member = {
  pseudo: 'Pierre-Louis',
  bio: 'Toujours partant pour un débat, surtout s’il est perdu d’avance.',
};
const MAITRE_BASTIN: Member = {
  pseudo: 'Maître Bastin',
  bio: 'Objection retenue. Spécialiste des plaidoiries en fin de débat.',
};
const BATILEAD: Member = {
  pseudo: 'Batilead',
  bio: 'Lead dev le jour, philosophe la nuit.',
};
const JONAS: Member = {
  pseudo: 'Jonas',
  bio: 'Toujours partant pour un débat, surtout s’il est perdu d’avance.',
};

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
  lastActive: '2026-12-06',
  followers: [PILOU, PIERRE_LOUIS, MAITRE_BASTIN, BATILEAD, JONAS],
  following: [PILOU, MAITRE_BASTIN, BATILEAD],
  badges: [
    {
      id: 'pilou',
      name: 'A survécu à @peacepilou',
      description: 'A survécu à la formation CDA sous l’œil bienveillant de Pilou, le formateur.',
      rarity: 'mythic',
      image: '/badges/pilou.png',
      earnedAt: '2026-12-07',
    },
    {
      id: 'oracle',
      name: 'Oracle de Delphes',
      description:
        'Décerné chaque année à un seul membre : celui dont les arguments ont fait changer d’avis le plus de monde.',
      rarity: 'legendary',
      image: '/badges/oracle.svg',
      earnedAt: '2026-11-30',
    },
    {
      id: 'founder',
      name: 'Fondateur de l’Agora',
      description: 'Inscrit pendant le premier mois d’ouverture d’Agora.',
      rarity: 'legendary',
      image: '/badges/founder.svg',
      earnedAt: '2025-03-14',
    },
    {
      id: 'moderator',
      name: 'Gardien du débat',
      description: 'Membre de l’équipe de modération de la communauté.',
      rarity: 'epic',
      image: '/badges/moderator.svg',
      earnedAt: '2025-06-02',
    },
    {
      id: 'orator',
      name: 'Orateur',
      description: 'A publié 10 débats ayant reçu au moins 20 réponses.',
      rarity: 'rare',
      image: '/badges/orator.svg',
      earnedAt: '2025-09-21',
    },
    {
      id: 'open-mind',
      name: 'Esprit ouvert',
      description: 'A changé de position au cours d’un débat.',
      rarity: 'common',
      image: '/badges/open-mind.svg',
      earnedAt: '2025-04-08',
    },
    {
      id: 'veteran',
      name: 'Vétéran',
      description: 'Membre actif depuis plus d’un an.',
      rarity: 'epic',
      image: '/badges/veteran.svg',
      earnedAt: '2026-03-14',
    },
    {
      id: 'peacemaker',
      name: 'Artisan de la paix',
      description: 'A apaisé 5 échanges signalés comme tendus.',
      rarity: 'epic',
      image: '/badges/peacemaker.svg',
      earnedAt: '2026-01-19',
    },
    {
      id: 'fact-checker',
      name: 'Vérificateur',
      description: 'A ajouté 25 sources fiables à ses arguments.',
      rarity: 'rare',
      image: '/badges/fact-checker.svg',
      earnedAt: '2025-11-03',
    },
    {
      id: 'night-owl',
      name: 'Oiseau de nuit',
      description: 'A participé à un débat entre minuit et 5 h du matin.',
      rarity: 'rare',
      image: '/badges/night-owl.svg',
      earnedAt: '2025-07-12',
    },
    {
      id: 'first-debate',
      name: 'Premier pas',
      description: 'A lancé son tout premier débat.',
      rarity: 'common',
      image: '/badges/first-debate.svg',
      earnedAt: '2025-03-16',
    },
    {
      id: 'commenter',
      name: 'Plume active',
      description: 'A publié 50 commentaires.',
      rarity: 'common',
      image: '/badges/commenter.svg',
      earnedAt: '2025-05-27',
    },
  ],
  settings: {
    language: 'fr',
    theme: 'light',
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

@Service()
export class UserService {
  readonly user = signal<User>(MOCK_USER);
}
