import {Routes} from '@angular/router';
import {CreateForum} from './components/create-forum/create-forum';
import {MainLayout} from './components/main-layout/main-layout';
import {DebateDetails} from './components/pages/debate-details/debate-details';
import {ForumView} from './components/forum-view/forum-view';
import {HomeView} from './components/home-view/home-view';
import {CreateDebate} from './components/create-debate/create-debate';
import {SearchView} from './components/search-view/search-view';

export const routes: Routes = [
  // Pages d'authentification : plein écran, sans header ni side-navbar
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

  // Pages applicatives : dans la coque header / side-navbar / footer
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '',component: HomeView, pathMatch: 'full', title: 'Accueil – Agora' },
      { path: 'debate/create', component: CreateDebate },
      { path: 'search', component: SearchView, title: 'Recherche – Agora' },
      { path: 'forum/create', component: CreateForum },
      { path: 'forum/:forumId', component: ForumView },
      { path: 'forum/:forumId/:debateId', component: DebateDetails },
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
            loadComponent: () =>
              import('./components/settings/account/account').then((m) => m.Account),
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
            loadComponent: () =>
              import('./components/settings/privacy/privacy').then((m) => m.Privacy),
          },
          {
            path: 'notifications',
            title: 'Notifications – Agora',
            loadComponent: () =>
              import('./components/settings/notifications/notifications').then(
                (m) => m.Notifications,
              ),
          },
          {
            path: 'security',
            title: 'Sécurité – Agora',
            loadComponent: () =>
              import('./components/settings/security/security').then((m) => m.Security),
          },
        ],
      },
    ],
  },

  // Doit rester en dernier

  { path: '**', redirectTo: '' },
];
