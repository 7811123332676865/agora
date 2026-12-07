import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-account',
  templateUrl: './account.html',
})
export class Account {
  protected readonly user = inject(UserService).user;
}
