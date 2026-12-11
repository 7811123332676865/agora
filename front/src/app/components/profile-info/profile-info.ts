import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { User } from '../../models/user.model';

@Component({
  imports: [DatePipe],
  selector: 'app-profile-info',
  templateUrl: './profile-info.html',
})
export class ProfileInfo {
  readonly user = input.required<User>();
}
