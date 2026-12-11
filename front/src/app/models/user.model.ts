import { Picture } from "./picture.model";

// Aligné sur la table DEBATER du MLD (+ bio, country, profilePicture à ajouter au MLD)
export type User =
{
    debaterId: string,
    email: string,
    username: string,
    bio: string | undefined,
    country: string | undefined,
    registeredAt: Date,
    emailVerifiedAt: Date,
    lastLoginAt: Date,
    updatedAt: Date,
    deletedAt: Date | undefined,
    profilePicture: Picture | undefined
};

// Aperçu léger d'un débatteur (listes de followers, auteur d'un commentaire…)
export type UserSummary = Pick<User, 'debaterId' | 'username' | 'bio' | 'profilePicture'>;

// Table DEBATER_SETTINGS (1–1 avec DEBATER)
export type UserSettings =
{
    language: 'fr' | 'en',
    visibility: 'public' | 'members' | 'private',
    privacy: PrivacySettings,
    notifications: NotificationPreference[]
};

// Uniquement les valeurs : les libellés affichés vivent dans le composant
export type PrivacySettings =
{
    showDebates: boolean,
    showComments: boolean,
    showForums: boolean,
    showBadges: boolean,
    showSeniority: boolean,
    searchable: boolean
};

export type NotificationType =
    | 'comment-reply'
    | 'comment-merged'
    | 'debate-activity'
    | 'badge-earned'
    | 'trending-debates'
    | 'weekly-digest';

// Table NOTIFICATION_PREFERENCE (debater_id, type, app, email)
export type NotificationPreference =
{
    type: NotificationType,
    app: boolean,
    email: boolean
};
