import { Component, signal } from '@angular/core';
import { Modal } from '../../modal/modal';
import { ChangePassword } from '../change-password/change-password';
import { DeleteAccount } from '../delete-account/delete-account';

@Component({
  imports: [ChangePassword, DeleteAccount, Modal],
  selector: 'app-settings-security',
  templateUrl: './security.html',
})
export class Security {
  protected readonly modal = signal<'password' | 'delete' | null>(null);
}
