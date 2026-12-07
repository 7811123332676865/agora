import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { Avatar } from '../avatar/avatar';
import { Badges } from '../badges/badges';

type Tab = 'debates' | 'comments';

@Component({
  imports: [Avatar, Badges, DatePipe, RouterLink],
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
}
