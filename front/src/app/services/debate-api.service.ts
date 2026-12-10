import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Debate } from '../models/debate.model';
import { Serialized, reviveDates } from '../utils/revive-dates';

@Service()
export class DebateApiService {
    private readonly http = inject(HttpClient);

    async getById(id: Debate['publicationId']): Promise<Debate>
    {
        const debates = await this.getAll();
        const debate = debates.find(d => d.publicationId === id);
        if (!debate) {
            throw new Error(`Debate ${id} introuvable`);
        }
        return debate;
    }

    async getAll(): Promise<Debate[]>
    {
        const raw = await firstValueFrom(
            this.http.get<Serialized<Debate>[]>('/mock/debates.json')
        );
        return raw.map(d => reviveDates<Debate>(d));
    }

        async getByIds(ids: Debate['publicationId'][]): Promise<Debate[]>
    {
        const debates = await this.getAll();          // un seul chargement du fichier
        return debates.filter(d => ids.includes(d.publicationId));
    }
}
