import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LastForumService } from '../../services/last-forum.service';

@Component({
  imports: [RouterLink],
  selector: 'app-side-navbar',
  styleUrl: './side-navbar.css',
  templateUrl: './side-navbar.html',
  host: { '[class.collapsed]': 'collapsed()' },
})
export class SideNavbar {
  readonly lastForumLink = inject(LastForumService).link;
  readonly collapsed = signal(false);

  toggle(): void {
    this.collapsed.update(value => !value);
  }
}
