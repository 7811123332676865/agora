import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../../models/user.model';
import { UserApiService } from '../../../services/user-api.service';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-account',
  templateUrl: './account.html',
})
export class Account {
  private readonly userApi = inject(UserApiService);

  protected readonly user = signal<User | undefined>(undefined);

  async ngOnInit(): Promise<void> {
    this.user.set(await this.userApi.getById(this.userApi.currentUserId));
  }
}
