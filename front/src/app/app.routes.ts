import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Connexion – Agora',
    loadComponent: () => import('./components/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Inscription – Agora',
    loadComponent: () => import('./components/register/register').then((m) => m.Register),
  },
  {
    path: 'forgot-password',
    title: 'Mot de passe oublié – Agora',
    loadComponent: () =>
      import('./components/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },
  {
    path: 'profile',
    title: 'Mon profil – Agora',
    loadComponent: () => import('./components/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'settings',
    loadComponent: () => import('./components/settings/settings').then((m) => m.Settings),
    children: [
      {
        path: '',
        title: 'Informations personnelles – Agora',
        loadComponent: () => import('./components/settings/account/account').then((m) => m.Account),
      },
      {
        path: 'preferences',
        title: 'Préférences de profil – Agora',
        loadComponent: () =>
          import('./components/settings/preferences/preferences').then((m) => m.Preferences),
      },
      {
        path: 'privacy',
        title: 'Confidentialité – Agora',
        loadComponent: () => import('./components/settings/privacy/privacy').then((m) => m.Privacy),
      },
      {
        path: 'notifications',
        title: 'Notifications – Agora',
        loadComponent: () =>
          import('./components/settings/notifications/notifications').then((m) => m.Notifications),
      },
      {
        path: 'security',
        title: 'Sécurité – Agora',
        loadComponent: () =>
          import('./components/settings/security/security').then((m) => m.Security),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
