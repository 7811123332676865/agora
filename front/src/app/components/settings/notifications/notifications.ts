import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-notifications',
  templateUrl: './notifications.html',
})
export class Notifications {
  protected readonly user = inject(UserService).user;
  protected readonly settings = computed(() => this.user().settings);
}
