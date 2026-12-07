import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User } from '../models/user.model';
import { Serialized, reviveDates } from '../utils/revive-dates';

@Service()
export class UserApiService {
    private readonly http = inject(HttpClient);

    async getById(id: User['debaterId']): Promise<User>
    {
        const raw = await firstValueFrom(
            //this.http.get<Serialized<User>[]>('/users.json')
            this.http.get<Serialized<User>[]>('mock/users.json')
        );
        const user = raw.find(u => u.debaterId === id);
        if (!user) {
            throw new Error(`Utilisateur ${id} introuvable`);
        }
        return reviveDates<User>(user);
    }
}
