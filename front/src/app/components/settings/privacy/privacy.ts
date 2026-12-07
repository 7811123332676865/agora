import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { Modal } from '../../modal/modal';
import { ExportData } from '../export-data/export-data';

@Component({
  imports: [ExportData, Modal, RouterLink],
  selector: 'app-settings-privacy',
  templateUrl: './privacy.html',
})
export class Privacy {
  protected readonly user = inject(UserService).user;
  protected readonly settings = computed(() => this.user().settings);
  protected readonly exportOpen = signal(false);
}
