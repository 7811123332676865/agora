import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlatformRules } from '../../models/platform-rules.model';
import { PlatformRulesPage } from './platform-rules';

registerLocaleData(localeFr);

const RULES: PlatformRules = {
  version: '1.0',
  effectiveDate: '2026-11-01',
  updatedAt: '2026-10-30',
  preamble: 'Préambule de test',
  sections: [
    {
      number: 'I',
      title: 'Dispositions générales',
      articles: [
        { number: 1, title: 'Objet', paragraphs: ['Texte 1'] },
        { number: 2, title: 'Sanctions', paragraphs: ['Texte 2'], list: ['a', 'b'], closing: 'Fin' },
      ],
    },
  ],
};

describe('PlatformRulesPage', () => {
  let fixture: ComponentFixture<PlatformRulesPage>;
  let page: HTMLElement;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: LOCALE_ID, useValue: 'fr-FR' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PlatformRulesPage);
    page = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('affiche les articles, seul le premier est ouvert', async () => {
    http.expectOne('/content/reglement.json').flush(RULES);
    await vi.waitFor(() => expect(page.querySelectorAll('details')).toHaveLength(2));
    expect([...page.querySelectorAll('details')].map((d) => d.open)).toEqual([true, false]);
    expect(page.querySelectorAll('.article-body li')).toHaveLength(2);
    expect(page.textContent).toContain('1er novembre 2026');
  });

  it('affiche un message si le règlement ne se charge pas', async () => {
    http.expectOne('/content/reglement.json').flush('', { status: 404, statusText: 'Not Found' });
    await vi.waitFor(() =>
      expect(page.textContent).toContain('Le règlement n’a pas pu être chargé.'),
    );
  });
});