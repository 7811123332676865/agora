export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

// Table BADGE : infos fixes, communes à tous les débatteurs
export type Badge =
{
    badgeId: string,
    name: string,
    description: string,
    rarity: BadgeRarity,
    image: string
};

// Jointure BADGE + DEBATER_BADGE : le badge, plus la date d'obtention portée par le lien
export type UserBadge = Badge & { earnedAt: Date };
