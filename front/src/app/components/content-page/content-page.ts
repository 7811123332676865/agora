import { Component, computed, inject, input } from '@angular/core';
import { MarkdownComponent } from 'ngx-markdown';
import { ErrorService } from '../../services/error.service';
import { ErrorList } from '../error-list/error-list';

/** Scope des erreurs des pages de texte dans ErrorService. */
const CONTENT_SCOPE = 'content-page';

/** Page de texte : affiche un fichier Markdown de public/content. */
@Component({
  imports: [ErrorList, MarkdownComponent],
  selector: 'app-content-page',
  styleUrl: './content-page.css',
  templateUrl: './content-page.html',
})
export class ContentPage {
  private readonly errors = inject(ErrorService);

  /** Nom du fichier sans « .md », rempli par le routeur depuis data.file de la route. */
  readonly file = input.required<string>();

  protected readonly contentScope = CONTENT_SCOPE;
  protected readonly src = computed(() => `/content/${this.file()}.md`);

  constructor() {
    this.errors.clear(CONTENT_SCOPE); // une erreur d'une visite précédente ne doit pas rester
  }

  protected onLoadError(error: unknown): void {
    this.errors.report(error, CONTENT_SCOPE, 'Cette page n’a pas pu être chargée.');
  }
}