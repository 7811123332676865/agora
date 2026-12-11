import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserBadge } from '../../models/badge.model';
import { User, UserSummary } from '../../models/user.model';
import { UserApiService } from '../../services/user-api.service';
import { Avatar } from '../avatar/avatar';
import { Badges } from '../badges/badges';
import { MemberList } from '../member-list/member-list';
import { Modal } from '../modal/modal';
import { ProfileInfo } from '../profile-info/profile-info';
import { ReportProfile } from '../report-profile/report-profile';

type Tab = 'debates' | 'comments';

@Component({
  imports: [Avatar, Badges, DatePipe, MemberList, Modal, ProfileInfo, ReportProfile, RouterLink],
  selector: 'app-profile',
  // Prend toute la place laissée par la side-navbar dans la rangée flex du layout
  host: { class: 'flex min-w-0 flex-1 flex-col' },
  templateUrl: './profile.html',
})
export class Profile {
  private readonly userApi = inject(UserApiService);

  protected readonly user = signal<User | undefined>(undefined);
  protected readonly badges = signal<UserBadge[]>([]);
  protected readonly followers = signal<UserSummary[]>([]);
  protected readonly following = signal<UserSummary[]>([]);

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'debates', label: 'Débats' },
    { id: 'comments', label: 'Commentaires' },
  ];
  protected readonly tab = signal<Tab>('debates');
  protected readonly modal = signal<'info' | 'report' | 'followers' | 'following' | null>(null);

  async ngOnInit(): Promise<void> {
    const id = this.userApi.currentUserId;
    const [user, badges, followers, following] = await Promise.all([
      this.userApi.getById(id),
      this.userApi.getBadges(id),
      this.userApi.getFollowers(id),
      this.userApi.getFollowing(id),
    ]);
    this.user.set(user);
    this.badges.set(badges);
    this.followers.set(followers);
    this.following.set(following);
  }
}
