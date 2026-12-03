import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Comment } from '../models/comment.model';
import { Serialized, reviveDates } from '../utils/revive-dates';

@Injectable({ providedIn: 'root' })
export class CommentApiService {
    private readonly http = inject(HttpClient);

    async getById(id: Comment['publication_id']): Promise<Comment>
    {
        const raw = await firstValueFrom(
            this.http.get<Serialized<Comment>[]>('mock/comments.json')
        );
        const comment = raw.find(c => c.publication_id === id);
        if (!comment) {
            throw new Error(`Commentaire ${id} introuvable`);
        }
        return reviveDates<Comment>(comment);
    }
}
