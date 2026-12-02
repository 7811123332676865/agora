import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'connexion',
    title: 'Connexion – Agora',
    loadComponent: () => import('./components/login/login').then((m) => m.Login),
  },
  {
    path: 'inscription',
    title: 'Inscription – Agora',
    loadComponent: () => import('./components/register/register').then((m) => m.Register),
  },
  {
    path: 'mot-de-passe-oublie',
    title: 'Mot de passe oublié – Agora',
    loadComponent: () =>
      import('./components/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },
  {
    path: 'profil',
    title: 'Mon profil – Agora',
    loadComponent: () => import('./components/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'parametres',
    loadComponent: () => import('./components/settings/settings').then((m) => m.Settings),
    children: [
      {
        path: '',
        title: 'Informations personnelles – Agora',
        loadComponent: () => import('./components/settings/account/account').then((m) => m.Account),
      },
      {
        path: 'securite',
        title: 'Sécurité – Agora',
        loadComponent: () =>
          import('./components/settings/security/security').then((m) => m.Security),
      },
      {
        path: 'preferences',
        title: 'Préférences de profil – Agora',
        loadComponent: () =>
          import('./components/settings/preferences/preferences').then((m) => m.Preferences),
      },
      {
        path: 'confidentialite',
        title: 'Confidentialité – Agora',
        loadComponent: () => import('./components/settings/privacy/privacy').then((m) => m.Privacy),
      },
      {
        path: 'notifications',
        title: 'Notifications – Agora',
        loadComponent: () =>
          import('./components/settings/notifications/notifications').then((m) => m.Notifications),
      },
    ],
  },
  // Sans page d'accueil dans cette branche, toute autre adresse mène à la connexion.
  { path: '**', redirectTo: 'connexion' },
];
