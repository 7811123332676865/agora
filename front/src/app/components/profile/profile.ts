import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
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
  templateUrl: './profile.html',
})
export class Profile {
  protected readonly user = inject(UserService).user;

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'debates', label: 'Débats' },
    { id: 'comments', label: 'Commentaires' },
  ];
  protected readonly tab = signal<Tab>('debates');
  protected readonly modal = signal<'info' | 'report' | 'followers' | 'following' | null>(null);
}
