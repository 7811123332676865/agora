import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { Avatar } from '../avatar/avatar';

@Component({
  imports: [Avatar, DatePipe, RouterLink],
  selector: 'app-profile',
  templateUrl: './profile.html',
})
export class Profile {
  private readonly users = inject(UserService);

  protected readonly user = this.users.user;
  protected readonly fullName = this.users.fullName;
}
