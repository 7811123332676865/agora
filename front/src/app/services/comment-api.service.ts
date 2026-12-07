import { Injectable, Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Comment } from '../models/comment.model';
import { Serialized, reviveDates } from '../utils/revive-dates';

@Service()
export class CommentApiService {
    private readonly http = inject(HttpClient);

    async getById(id: Comment['publicationId']): Promise<Comment>
    {
        const raw = await firstValueFrom(
            //this.http.get<Serialized<Comment>[]>('/comments.json')  //TODO : Déplacer dans dossier mock
            this.http.get<Serialized<Comment>[]>('mock/comments.json')
        );
        const comment = raw.find(c => c.publicationId === id);
        if (!comment) {
            throw new Error(`Commentaire ${id} introuvable`);
        }
        return reviveDates<Comment>(comment);
    }
}
