import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-privacy',
  templateUrl: './privacy.html',
})
export class Privacy {
  protected readonly user = inject(UserService).user;
  protected readonly settings = computed(() => this.user().settings);
}
