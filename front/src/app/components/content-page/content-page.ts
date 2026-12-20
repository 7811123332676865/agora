import { formatDate } from '@angular/common';
import { Component, LOCALE_ID, OnInit, inject, input, signal } from '@angular/core';
import { TextPage } from '../../models/text-page.model';
import { ErrorService } from '../../services/error.service';
import { TextPageService } from '../../services/text-page.service';
import { ErrorList } from '../error-list/error-list';

/** Scope des erreurs des pages de texte dans ErrorService. */
const CONTENT_SCOPE = 'content-page';

/** Page de texte : affiche un fichier JSON de public/content. */
@Component({
  imports: [ErrorList],
  selector: 'app-content-page',
  styleUrl: './content-page.css',
  templateUrl: './content-page.html',
})
export class ContentPage implements OnInit {
  private readonly textPages = inject(TextPageService);
  private readonly errors = inject(ErrorService);
  private readonly locale = inject(LOCALE_ID);

  /** Nom du fichier sans « .json », rempli par le routeur depuis data.file de la route. */
  readonly file = input.required<string>();

  protected readonly contentScope = CONTENT_SCOPE;
  protected readonly page = signal<TextPage | undefined>(undefined);

  async ngOnInit(): Promise<void> {
    this.errors.clear(CONTENT_SCOPE); // une erreur d'une visite précédente ne doit pas rester
    try {
      this.page.set(await this.textPages.get(this.file()));
    } catch (error: unknown) {
      this.errors.report(error, CONTENT_SCOPE, 'Cette page n’a pas pu être chargée.');
    }
  }

  /** « 2026-10-30 » devient « 30 octobre 2026 » (et « 1er » pour le premier du mois). */
  protected longDate(date: string): string {
    return formatDate(date, 'longDate', this.locale).replace(/^1 /, '1er ');
  }
}