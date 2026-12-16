import { Service, computed, effect, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

@Service()
export class ThemeService {
  private readonly media = matchMedia('(prefers-color-scheme: light)');

  private readonly deviceTheme = signal<Theme>(this.media.matches ? 'light' : 'dark');

  private readonly choice = signal<Theme | null>(this.readChoice());

  readonly theme = computed<Theme>(() => this.choice() ?? this.deviceTheme());

  constructor() {
    this.media.addEventListener('change', (event) =>
      this.deviceTheme.set(event.matches ? 'light' : 'dark'),
    );
    effect(() => {
      document.documentElement.dataset['theme'] = this.theme();
    });
  }

  toggle(): void {
    const next: Theme = this.theme() === 'light' ? 'dark' : 'light';
    this.choice.set(next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  private readChoice(): Theme | null {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  }
}
