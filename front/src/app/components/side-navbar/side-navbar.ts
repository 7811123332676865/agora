import { Component, inject, OnInit, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Forum } from '../../models/forum.model';
import { ForumApiService } from '../../services/forum-api.service';
import { ThemeService } from '../../services/theme.service';
import { UserApiService } from '../../services/user-api.service';

type NavItem = {
  label: string;
  link: string;
  queryParams?: Record<string, string>;
  icon: string;
};

@Component({
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive],
  selector: 'app-side-navbar',
  styleUrl: './side-navbar.css',
  templateUrl: './side-navbar.html',
  host: { '[class.collapsed]': 'collapsed()' },
})
export class SideNavbar implements OnInit {
  private readonly forumApi = inject(ForumApiService);
  private readonly userApi = inject(UserApiService);
  protected readonly themeService = inject(ThemeService);

  readonly collapsed = signal(false);
  protected readonly pinnedForums = signal<Forum[]>([]);

  protected readonly mainItems: NavItem[] = [
    { label: 'Accueil', link: '/', icon: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5' },
    {
      label: 'Populaire',
      link: '/',
      queryParams: { tab: 'trending' },
      icon: 'M3 17l6-6 4 4 8-8M15 7h6v6',
    },
    {
      label: 'Actualité',
      link: '/',
      queryParams: { tab: 'recent' },
      icon: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',
    },
    { label: 'Mes débats', link: '/profile', icon: 'M3 4h13v10H8l-5 4zM19 9h2v12l-4-3h-7v-1' },
    { label: 'Créer un forum', link: '/forum/create', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8' },
  ];

  protected readonly bottomItems: NavItem[] = [
    {
      label: 'Paramètres',
      link: '/settings',
      icon: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM10 2h4l.5 3 2 1.2 2.9-1.1 2 3.5-2.4 2v2.8l2.4 2-2 3.5-2.9-1.1-2 1.2-.5 3h-4l-.5-3-2-1.2-2.9 1.1-2-3.5 2.4-2v-2.8l-2.4-2 2-3.5 2.9 1.1 2-1.2z',
    },
  ];

  async ngOnInit(): Promise<void> {
    try {
      this.pinnedForums.set(await this.forumApi.getByMember(this.userApi.currentUserId));
    } catch (error: unknown) {
      console.error(error);
    }
  }

  toggle(): void {
    this.collapsed.update((value) => !value);
  }
}
