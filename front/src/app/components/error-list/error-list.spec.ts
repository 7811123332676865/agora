import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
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
  });

  const messages = (): string[] =>
    Array.from(element.querySelectorAll('.error-message')).map((node) => node.textContent ?? '');

  it('keeps an empty alert region when there is no error', () => {
    fixture.detectChanges();
    expect(element.querySelector('[role="alert"]')).not.toBeNull();
    expect(element.querySelector('.error-list')).toBeNull();
  });

  it('lists only the errors of its scope', () => {
    errorService.report('Pseudo déjà pris.', 'signup');
    errorService.report('Ailleurs.', 'other');
    fixture.detectChanges();
    expect(messages()).toEqual(['Pseudo déjà pris.']);
  });

  it('removes an error when its close button is clicked', () => {
    errorService.report('Pseudo déjà pris.', 'signup');
    fixture.detectChanges();

    element.querySelector<HTMLButtonElement>('button[aria-label="Fermer : Pseudo déjà pris."]')?.click();
    fixture.detectChanges();

    expect(messages()).toEqual([]);
    expect(errorService.errors()).toEqual([]);
  });

  it('offers "Aller au champ" only for form errors', () => {
    const signupForm = TestBed.runInInjectionContext(() =>
      form(signal({ name: '' }), (path) => {
        required(path.name, { message: 'Nom obligatoire.' });
      }),
    );
    errorService.reportForm(signupForm, 'signup');
    errorService.report('Serveur indisponible.', 'signup');
    fixture.detectChanges();

    const items = element.querySelectorAll('.error-item');
    expect(items[0].textContent).toContain('Aller au champ');
    expect(items[1].textContent).not.toContain('Aller au champ');
  });
});
