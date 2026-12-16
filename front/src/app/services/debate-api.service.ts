import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Debate } from '../models/debate.model';
import { Serialized, reviveDates } from '../utils/revive-dates';
import { SearchResult } from '../models/search.model';
import { searchDebates } from '../utils/search-debates';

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

    private async getAll(): Promise<Debate[]>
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

    async getByAuthor(id: Debate['createdBy']): Promise<Debate[]>
    {
        const debates = await this.getAll();
        return debates.filter(d => d.createdBy === id);
    }

    async getByComments(commentIds: Debate['comments']): Promise<Debate[]>
    {
        const debates = await this.getAll();
        return debates.filter(d => d.comments.some(id => commentIds.includes(id)));
    }

        /** Débats qui correspondent à la recherche. Avec le back : un appel du type GET /debates?q=… */
    async search(query: string): Promise<SearchResult[]>
    {
        return searchDebates(query, await this.getAll());
    }


    async getFeatured(count = 3): Promise<Debate[]>
{
    const debates = await this.getAll();
    return debates
        .filter(d => !d.deletedAt && !d.closedAt)                         // ni supprimés, ni fermés
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())  // du plus récent au plus ancien
        .slice(0, count);                                               // on garde les N premiers
}
}
