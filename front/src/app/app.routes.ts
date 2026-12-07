import { Routes } from '@angular/router';
import { DebateList } from './components/debate-list/debate-list';
import { CreateForum } from './components/create-forum/create-forum';


export const routes: Routes = [
   { path: '', redirectTo: 'forum/1', pathMatch: 'full' },
   { path: 'forum/create', component: CreateForum },
   { path: 'forum/:forumId', component: DebateList },
//   { path: 'forum/:id', component: DebateList},  
//   { path: 'forum/:id/debates/:id', component: DebateCard },
//   { path: 'favoris', component: Personsfavorites },
//   { path: 'create', component: CreatePersons },
//   { path: 'account', component: Account, canActivate: [authGuard] },
//   { path: '**', component: NotFound }, // le joker : toutes les autres adresses
];