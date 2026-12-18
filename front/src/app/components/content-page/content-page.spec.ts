import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMarkdown } from 'ngx-markdown';
import { ContentPage } from './content-page';

describe('ContentPage', () => {
  let fixture: ComponentFixture<ContentPage>;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideMarkdown({ loader: HttpClient }),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ContentPage);
    fixture.componentRef.setInput('file', 'mentions-legales');
    await fixture.whenStable();
  });

  it('affiche le fichier Markdown demandé', async () => {
    http.expectOne('/content/mentions-legales.md').flush('# Mentions légales');
    await vi.waitFor(() =>
      expect(fixture.nativeElement.querySelector('h1')?.textContent).toBe('Mentions légales'),
    );
  });

  it('affiche un message si le fichier ne se charge pas', async () => {
    http.expectOne('/content/mentions-legales.md').flush('', { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Cette page n’a pas pu être chargée.');
  });
});