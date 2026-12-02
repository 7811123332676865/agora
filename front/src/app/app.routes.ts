import { Routes } from '@angular/router';
import { DebateDetails } from './components/pages/debate-details/debate-details';

export const routes: Routes = [
    {   path: 'forum/:forumId/:debateId', component: DebateDetails},

    {   path: '**', component: DebateDetails},
];
