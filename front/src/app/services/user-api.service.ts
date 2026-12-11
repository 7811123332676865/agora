import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User, UserSettings, UserSummary } from '../models/user.model';
import { Badge, UserBadge } from '../models/badge.model';
import { Serialized, reviveDates } from '../utils/revive-dates';

// Lignes brutes des tables de liaison : elles ne sortent pas du service
type DebaterBadgeRow = { debaterId: User['debaterId'], badgeId: Badge['badgeId'], earnedAt: Date };
type FollowRow = { followerId: User['debaterId'], followedId: User['debaterId'], followedAt: Date };
type SettingsRow = UserSettings & { debaterId: User['debaterId'] };

@Service()
export class UserApiService {
    private readonly http = inject(HttpClient);

    // En attendant l'authentification : l'utilisateur « connecté » est fixe
    readonly currentUserId: User['debaterId'] = '100';

    async getById(id: User['debaterId']): Promise<User>
    {
        const users = await this.getAll();
        const user = users.find(u => u.debaterId === id);
        if (!user) {
            throw new Error(`Utilisateur ${id} introuvable`);
        }
        return user;
    }

    async getBadges(id: User['debaterId']): Promise<UserBadge[]>
    {
        const [badges, links] = await Promise.all([
            firstValueFrom(this.http.get<Badge[]>('/mock/badges.json')),
            this.getRows<DebaterBadgeRow>('/mock/debater-badges.json'),
        ]);
        return links
            .filter(link => link.debaterId === id)
            .flatMap(link => {
                const badge = badges.find(b => b.badgeId === link.badgeId);
                return badge ? [{ ...badge, earnedAt: link.earnedAt }] : [];
            });
    }

    async getFollowers(id: User['debaterId']): Promise<UserSummary[]>
    {
        const follows = await this.getRows<FollowRow>('/mock/follows.json');
        const ids = follows.filter(f => f.followedId === id).map(f => f.followerId);
        return this.getSummaries(ids);
    }

    async getFollowing(id: User['debaterId']): Promise<UserSummary[]>
    {
        const follows = await this.getRows<FollowRow>('/mock/follows.json');
        const ids = follows.filter(f => f.followerId === id).map(f => f.followedId);
        return this.getSummaries(ids);
    }

    async getSettings(id: User['debaterId']): Promise<UserSettings>
    {
        const rows = await firstValueFrom(this.http.get<SettingsRow[]>('/mock/user-settings.json'));
        const row = rows.find(r => r.debaterId === id);
        if (!row) {
            throw new Error(`Paramètres de l'utilisateur ${id} introuvables`);
        }
        const { debaterId, ...settings } = row;
        return settings;
    }

    private async getAll(): Promise<User[]>
    {
        return this.getRows<User>('/mock/users.json');
    }

    private async getSummaries(ids: User['debaterId'][]): Promise<UserSummary[]>
    {
        const users = await this.getAll();
        return users
            .filter(u => ids.includes(u.debaterId))
            .map(({ debaterId, username, bio, profilePicture }) => ({ debaterId, username, bio, profilePicture }));
    }

    private async getRows<T extends object>(url: string): Promise<T[]>
    {
        const raw = await firstValueFrom(this.http.get<Serialized<T>[]>(url));
        return raw.map(r => reviveDates<T>(r));
    }
}
