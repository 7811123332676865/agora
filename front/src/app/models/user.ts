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
  settings: {
    language: 'fr' | 'en';
    theme: 'light' | 'dark' | 'system';
    visibility: 'public' | 'members' | 'private';
    privacy: PrivacySetting[];
    notifications: NotificationSetting[];
  };
};
