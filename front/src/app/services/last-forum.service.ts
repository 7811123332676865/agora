import { Service, signal } from '@angular/core';

const STORAGE_KEY = 'backLink';

/** Mémorise le dernier forum visité pour y ramener depuis les composants hors de la route forum. */
@Service()
export class LastForumService {
  private readonly _link = signal<string | null>(localStorage.getItem(STORAGE_KEY));
  readonly link = this._link.asReadonly();

  save(link: string): void {
    localStorage.setItem(STORAGE_KEY, link);
    this._link.set(link);
  }
}
