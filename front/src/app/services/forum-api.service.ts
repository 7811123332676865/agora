import {inject, Service} from '@angular/core';
import {Forum} from '../models/forum.model';
import {HttpClient} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
import {reviveDates, Serialized} from '../utils/revive-dates';

@Service()
export class ForumApiService {

    private readonly http = inject(HttpClient);

    async getById(id: Forum['forumId']): Promise<Forum>
    {
        const forums = await this.getAll();
        const forum = forums.find(f => f.forumId === id);
        if (!forum) {
            throw new Error(`Forum ${id} introuvable`);
        }
        return forum;
    }

    async getByIds(ids: Forum['forumId'][]): Promise<Forum[]>
    {
        const forums = await this.getAll();           // un seul chargement du fichier
        return forums.filter(f => ids.includes(f.forumId));
    }

    async getByMember(id: Forum['members'][number]): Promise<Forum[]>
    {
        const forums = await this.getAll();
        return forums.filter(f => f.members.includes(id));
    }

    async getAllStartingWith(partialId: Forum['forumId']): Promise<Forum[]>
    {
        const forums = await this.getAll();
        return forums.filter((e) => e.forumId.startsWith(partialId));
    }

    private async getAll(): Promise<Forum[]>
    {
        const raw = await firstValueFrom(
            this.http.get<Serialized<Forum>[]>('/mock/forums.json')
        );
        return raw.map(f => reviveDates<Forum>(f));
    }

}
