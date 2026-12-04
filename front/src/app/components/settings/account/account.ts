import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { Modal } from '../../modal/modal';
import { ChangePassword } from '../change-password/change-password';
import { DeleteAccount } from '../delete-account/delete-account';

@Component({
  imports: [ChangePassword, DeleteAccount, Modal, RouterLink],
  selector: 'app-settings-account',
  templateUrl: './account.html',
})
export class Account {
  protected readonly user = inject(UserService).user;
  protected readonly modal = signal<'password' | 'delete' | null>(null);
}
