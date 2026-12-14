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

  it('shows the close button by default', () => {
    errorService.report('Pseudo déjà pris.', 'signup');
    fixture.detectChanges();
    expect(element.querySelector('.error-action')).not.toBeNull();
  });

  it('hides the close button when closable is false', () => {
    fixture.componentRef.setInput('closable', false);
    errorService.report('Pseudo déjà pris.', 'signup');
    fixture.detectChanges();

    expect(messages()).toEqual(['Erreur : Pseudo déjà pris.']);
    expect(element.querySelector('.error-action')).toBeNull();
  });

  it('removes an error when its close button is clicked', () => {
    errorService.report('Pseudo déjà pris.', 'signup');
    fixture.detectChanges();

    element.querySelector<HTMLButtonElement>('button[aria-label="Fermer : Pseudo déjà pris."]')?.click();
    fixture.detectChanges();

    expect(messages()).toEqual([]);
    expect(errorService.errors()).toEqual([]);
  });

});
