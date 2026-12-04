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
  passwordChangedAt: string;
  settings: {
    language: 'fr' | 'en' | 'es';
    theme: 'light' | 'dark' | 'system';
    debateLanguages: string[];
    visibility: 'public' | 'members' | 'private';
    privacy: PrivacySetting[];
    notifications: NotificationSetting[];
  };
};
