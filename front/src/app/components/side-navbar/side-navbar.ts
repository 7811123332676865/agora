import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-side-navbar',
  styleUrl: './side-navbar.css',
  templateUrl: './side-navbar.html',
  host: { '[class.collapsed]': 'collapsed()' },
})
export class SideNavbar {
  readonly collapsed = signal(false);

  toggle(): void {
    this.collapsed.update(value => !value);
  }
}