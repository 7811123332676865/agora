import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorList } from './error-list';
import { ErrorService } from '../../services/error.service';

describe('ErrorList', () => {
  let fixture: ComponentFixture<ErrorList>;
  let errorService: ErrorService;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ErrorList] }).compileComponents();
    errorService = TestBed.inject(ErrorService);
    fixture = TestBed.createComponent(ErrorList);
    fixture.componentRef.setInput('scope', 'signup');
    element = fixture.nativeElement;
    // ErrorService écrit chaque erreur dans la console : silencieux pendant les tests.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const messages = (): string[] =>
    Array.from(element.querySelectorAll('.error-text')).map((node) => node.textContent ?? '');

  it('keeps an empty alert region when there is no error', () => {
    fixture.detectChanges();
    expect(element.querySelector('[role="alert"]')).not.toBeNull();
    expect(element.querySelector('.error-item')).toBeNull();
  });

  it('shows only the first error with a counter, then the next one when it is closed', () => {
    errorService.report('Premier.', 'signup');
    errorService.report('Deuxième.', 'signup');
    errorService.report('Troisième.', 'signup');
    fixture.detectChanges();

    expect(messages()).toEqual(['Erreur : Premier.']);
    expect(element.querySelector('.error-count')?.textContent).toBe('1 sur 3');

    const close = element.querySelector<HTMLButtonElement>('.error-action');
    close?.focus();
    close?.click();
    fixture.detectChanges();

    expect(messages()).toEqual(['Erreur : Deuxième.']);
    expect(element.querySelector('.error-count')?.textContent).toBe('1 sur 2');
    // Le bouton est réutilisé : le focus reste sur « Fermer ».
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Fermer : Deuxième.');

    element.querySelector<HTMLButtonElement>('.error-action')?.click();
    fixture.detectChanges();

    expect(messages()).toEqual(['Erreur : Troisième.']);
    expect(element.querySelector('.error-count')).toBeNull();
  });

  it('keeps the focus in place when the last error is closed', () => {
    errorService.report('Seule.', 'signup');
    fixture.detectChanges();

    const close = element.querySelector<HTMLButtonElement>('.error-action');
    close?.focus();
    close?.click();
    fixture.detectChanges();

    expect(element.querySelector('.error-item')).toBeNull();
    expect(document.activeElement).toBe(element.querySelector('[role="alert"]'));
  });

  it('lists only the errors of its scope', () => {
    errorService.report('Pseudo déjà pris.', 'signup');
    errorService.report('Ailleurs.', 'other');
    fixture.detectChanges();
    expect(messages()).toEqual(['Erreur : Pseudo déjà pris.']);
  });

  it('removes an error when its close button is clicked', () => {
    errorService.report('Pseudo déjà pris.', 'signup');
    fixture.detectChanges();

    element.querySelector<HTMLButtonElement>('button[aria-label="Fermer : Pseudo déjà pris."]')?.click();
    fixture.detectChanges();

    expect(messages()).toEqual([]);
    expect(errorService.errors()).toEqual([]);
  });

  it('shows one detail inline, several as a list (development mode in tests)', () => {
    errorService.report(new Error('bug de test'), 'signup');
    fixture.detectChanges();
    expect(element.querySelector('.error-detail')?.textContent).toBe('Détail : bug de test');

    errorService.report(new Error('statistiques de lecture'), 'signup');
    fixture.detectChanges();
    const items = Array.from(element.querySelectorAll('.error-detail li')).map((item) => item.textContent);
    expect(items).toEqual(['bug de test', 'statistiques de lecture']);
    // Regroupées : une seule erreur, donc pas de compteur.
    expect(element.querySelector('.error-count')).toBeNull();
  });

  it('shows no detail block when the error has none', () => {
    errorService.report('Pseudo déjà pris.', 'signup');
    fixture.detectChanges();
    expect(element.querySelector('.error-detail')).toBeNull();
  });
});
