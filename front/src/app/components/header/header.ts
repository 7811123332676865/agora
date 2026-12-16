import { Component, inject, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [FormField, RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private readonly router = inject(Router);

  private readonly search = signal('');
  protected readonly searchForm = form(this.search);

  protected launchSearch(event: Event): void {
    event.preventDefault(); // empêche le rechargement de la page
    const q = this.search().trim();
    if (q) {
      this.router.navigate(['/search'], { queryParams: { q } });
    }
  }
}