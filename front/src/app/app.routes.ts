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
  // Sans page d'accueil dans cette branche, toute autre adresse mène à la connexion.
  { path: '**', redirectTo: 'connexion' },
];
