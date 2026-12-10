import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideMarkdown } from 'ngx-markdown';
import { NO_STANCE_MESSAGE, SummaryCard } from './summary-card';

const SUMMARY_URL = '/mock/ai-summary/answers/ai-response-debate-1.json';

// Les fichiers de public/mock sont ignorés par Git : les Markdown de test sont donc écrits ici.
const VALID_MARKDOWN = `## Synthèse du débat

**Générée le :** 2026-12-03

Le débat porte sur l'instauration d'un revenu universel en France.

**Consensus :** Il n'y a pas de consensus.

### Arguments pour

- **Réduction de la pauvreté** (2 contributions) : Un revenu de base ferait reculer la grande pauvreté.

### Arguments contre

- **Coût et financement par l'impôt** (2 contributions) : Le coût exigerait de fortes hausses d'impôts.
`;

const NEUTRAL_MARKDOWN = VALID_MARKDOWN + `
### Arguments neutre

- **Dépend de la mise en oeuvre** (1 contribution) : Le résultat dépend du niveau du montant versé.
`;

const TWO_NEUTRAL_MARKDOWN = NEUTRAL_MARKDOWN + `- **Effet sur le travail** (1 contribution) : Le revenu pourrait modifier l'incitation à travailler.
`;

const NEUTRAL_ONLY_MARKDOWN = `## Synthèse du débat

**Générée le :** 2026-12-03

Le débat porte sur l'instauration d'un revenu universel en France.

**Consensus :** Il n'y a pas de consensus.

### Arguments neutre

- **Dépend de la mise en oeuvre** (1 contribution) : Le résultat dépend du niveau du montant versé.
`;

// Même synthèse avec trois écarts de format (comme answers-errors/ai-response-debate-0.json) :
// nombre de contributions absent, « Arguments Contre » avec une majuscule, puce « * ».
const INVALID_MARKDOWN = `## Synthèse du débat

**Générée le :** 2026-12-03

Le débat porte sur l'instauration d'un revenu universel en France.

**Consensus :** Il n'y a pas de consensus.

### Arguments pour

- **Réduction de la pauvreté** : Un revenu de base ferait reculer la grande pauvreté.

### Arguments Contre

* **Coût et financement par l'impôt** (2 contributions) : Le coût exigerait de fortes hausses d'impôts.
`;

describe('SummaryCard', () => {
  let fixture: ComponentFixture<SummaryCard>;
  let httpMock: HttpTestingController;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryCard],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideMarkdown()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SummaryCard);
    fixture.componentRef.setInput('debateId', '1');
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  afterEach(() => {
    httpMock.verify();
  });

  async function respondWith(body: object): Promise<void> {
    httpMock.expectOne(SUMMARY_URL).flush(body);
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('shows the structured card when the parser accepts the Markdown', async () => {
    await respondWith({ summary: VALID_MARKDOWN });

    expect(fixture.componentInstance.parsed()).not.toBeNull();
    expect(element.querySelector('#summary-body .columns')).not.toBeNull();
    expect(element.querySelector('markdown')).toBeNull();
  });

  it('renders the neutral section full width after the columns when neutral arguments exist', async () => {
    await respondWith({ summary: NEUTRAL_MARKDOWN });

    const section = element.querySelector('#summary-body .column--neutral');
    expect(section?.querySelector('h3')?.textContent).toBe('Argument neutre');
    expect(section?.querySelector('.argument-title')?.textContent).toBe('Dépend de la mise en oeuvre');
    expect(section?.parentElement?.classList.contains('columns')).toBe(false);
    expect(element.querySelector('.columns')?.nextElementSibling).toBe(section);
    expect(element.querySelectorAll('.columns .column').length).toBe(2);
  });

  it('uses the plural neutral heading when there are several neutral arguments', async () => {
    await respondWith({ summary: TWO_NEUTRAL_MARKDOWN });

    const section = element.querySelector('#summary-body .column--neutral');
    expect(section?.querySelector('h3')?.textContent).toBe('Arguments neutres');
    expect(section?.querySelectorAll('.argument-title').length).toBe(2);
  });

  it('renders no neutral section when there is no neutral argument', async () => {
    await respondWith({ summary: VALID_MARKDOWN });

    expect(element.querySelector('.column--neutral')).toBeNull();
  });

  it('shows the raw Markdown inside the card frame when the parser returns null', async () => {
    await respondWith({ summary: INVALID_MARKDOWN });

    expect(fixture.componentInstance.parsed()).toBeNull();
    expect(element.querySelector('.summary-title')?.textContent).toBe('Synthèse');
    expect(element.querySelector('.chip')?.textContent).toBe('Générée par IA');
    expect(element.querySelector('#summary-body markdown')).not.toBeNull();
    expect(element.querySelector('#summary-body .columns')).toBeNull();
    expect(element.querySelector('#summary-body .btn-outline')?.textContent).toBe('Signaler la synthèse');
  });

  it('keeps the raw Markdown headings below the card h2 header', async () => {
    await respondWith({ summary: INVALID_MARKDOWN });
    await fixture.whenStable();

    const headings = Array.from(element.querySelectorAll('#summary-body markdown :is(h1, h2, h3)')).map(
      (heading) => `${heading.tagName} ${heading.textContent}`,
    );
    expect(headings).toEqual(['H3 Arguments pour', 'H3 Arguments Contre']);
  });

  it('keeps the raw Markdown collapsed until the header is clicked', async () => {
    await respondWith({ summary: INVALID_MARKDOWN });
    const body = element.querySelector<HTMLElement>('#summary-body');
    const toggle = element.querySelector<HTMLButtonElement>('.summary-toggle');

    expect(body?.hidden).toBe(true);
    toggle?.click();
    fixture.detectChanges();
    expect(body?.hidden).toBe(false);
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps the card frame and header when the summary has neutral arguments only', async () => {
    await respondWith({ summary: NEUTRAL_ONLY_MARKDOWN });

    expect(fixture.componentInstance.parsed()).not.toBeNull();
    expect(element.querySelector('section.summary')).not.toBeNull();
    expect(element.querySelector('.summary-title')?.textContent).toBe('Synthèse');
    expect(element.querySelector('.chip')?.textContent).toBe('Générée par IA');
  });

  it('shows the no-stance banner open by default, without columns, Markdown or footer', async () => {
    await respondWith({ summary: NEUTRAL_ONLY_MARKDOWN });

    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Erreur :');
    expect(alert?.textContent).toContain(NO_STANCE_MESSAGE);
    expect(element.querySelector<HTMLElement>('#summary-body')?.hidden).toBe(false);
    expect(element.querySelector('.summary-toggle')?.getAttribute('aria-expanded')).toBe('true');
    expect(element.querySelector('.columns')).toBeNull();
    expect(element.querySelector('markdown')).toBeNull();
    expect(element.querySelector('.summary-footer')).toBeNull();
  });

  it('lets the toggle collapse the body in the no-stance case', async () => {
    await respondWith({ summary: NEUTRAL_ONLY_MARKDOWN });

    element.querySelector<HTMLButtonElement>('.summary-toggle')?.click();
    fixture.detectChanges();

    expect(element.querySelector<HTMLElement>('#summary-body')?.hidden).toBe(true);
    expect(element.querySelector('.summary-toggle')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('removes the banner on "Fermer" and moves the focus to the alert region', async () => {
    document.body.appendChild(element);
    await respondWith({ summary: NEUTRAL_ONLY_MARKDOWN });

    element.querySelector<HTMLButtonElement>('.error-action')?.click();
    fixture.detectChanges();

    const region = element.querySelector<HTMLElement>('[role="alert"]');
    expect(element.querySelector('.error-item')).toBeNull();
    expect(region).not.toBeNull();
    expect(document.activeElement).toBe(region);
    element.remove();
  });

  it('shows the error message when the summary cannot be loaded', async () => {
    httpMock.expectOne(SUMMARY_URL).flush('Not found', { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('#summary-error')?.textContent).toBe("La synthèse n'a pas pu être chargée.");
    expect(element.querySelector('section.summary')).toBeNull();
  });
});
