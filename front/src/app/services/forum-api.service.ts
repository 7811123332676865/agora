import { inject, Service, signal } from '@angular/core';
import { Forum } from '../models/forum.model';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Serialized, reviveDates } from '../utils/revive-dates';

@Service()
export class ForumApiService {

    private readonly http = inject(HttpClient);

    async getById(id: Forum['id']): Promise<Forum>
    {
        const forums = await this.getAll();
        const forum = forums.find(f => f.id === id);
        if (!forum) {
            throw new Error(`Forum ${id} introuvable`);
        }
        return forum;
    }

    async getAll(): Promise<Forum[]>
    {
        const raw = await firstValueFrom(
            this.http.get<Serialized<Forum>[]>('/mock/forums.json')
        );
        return raw.map(f => reviveDates<Forum>(f));
    }

}