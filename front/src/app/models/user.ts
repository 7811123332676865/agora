export type NotificationSetting = {
  title: string;
  hint: string;
  app: boolean;
  email: boolean;
};

export type PrivacySetting = {
  title: string;
  hint: string;
  enabled: boolean;
};

export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type Badge = {
  id: string;
  name: string;
  description: string;
  rarity: BadgeRarity;
  image: string;
  earnedAt: string;
};

export type User = {
  pseudo: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthdate: string;
  bio: string;
  country: string;
  memberSince: string;
  lastActive: string;
  verifiedAt: string | null;
  badges: Badge[];
  settings: {
    language: 'fr' | 'en';
    theme: 'light' | 'dark' | 'system';
    visibility: 'public' | 'members' | 'private';
    privacy: PrivacySetting[];
    notifications: NotificationSetting[];
  };
};
