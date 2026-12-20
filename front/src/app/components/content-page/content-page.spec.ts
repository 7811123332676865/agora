import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextPage } from '../../models/text-page.model';
import { ContentPage } from './content-page';

registerLocaleData(localeFr);

const PAGE: TextPage = {
  title: 'Accessibilité',
  updatedAt: '2026-11-01',
  sections: [
    { title: 'Nos engagements', paragraphs: ['Intro'], list: ['un', 'deux'] },
    { title: 'Naviguer au clavier', level: 3, paragraphs: ['Tab'] },
  ],
};

describe('ContentPage', () => {
  let fixture: ComponentFixture<ContentPage>;
  let page: HTMLElement;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: LOCALE_ID, useValue: 'fr-FR' }],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ContentPage);
    page = fixture.nativeElement;
    fixture.componentRef.setInput('file', 'accessibilite');
    fixture.detectChanges();
  });

  it('affiche le fichier JSON demandé', async () => {
    http.expectOne('/content/accessibilite.json').flush(PAGE);
    await vi.waitFor(() => expect(page.querySelector('h1')?.textContent).toBe('Accessibilité'));
    expect(page.querySelector('h2')?.textContent).toBe('Nos engagements');
    expect(page.querySelector('h3')?.textContent).toBe('Naviguer au clavier');
    expect(page.querySelectorAll('li')).toHaveLength(2);
    expect(page.textContent).toContain('1er novembre 2026');
  });

  it('affiche un message si le fichier ne se charge pas', async () => {
    http.expectOne('/content/accessibilite.json').flush('', { status: 404, statusText: 'Not Found' });
    await vi.waitFor(() => expect(page.textContent).toContain('Cette page n’a pas pu être chargée.'));
  });
});