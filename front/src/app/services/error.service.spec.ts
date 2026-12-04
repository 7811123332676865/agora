import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { email, form, required } from '@angular/forms/signals';
import { ErrorService } from './error.service';
import { GLOBAL_SCOPE } from '../models/app-error';

describe('ErrorService', () => {
  let service: ErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ErrorService);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('records then throws the error raised through raise()', () => {
    expect(() => service.raise('Montant invalide.', 'payment')).toThrowError('Montant invalide.');
    expect(service.forScope('payment').map((error) => error.message)).toEqual(['Montant invalide.']);
  });

  it('uses the global scope by default', () => {
    expect(() => service.raise('Oups.')).toThrow();
    expect(service.messageFor(GLOBAL_SCOPE)).toBe('Oups.');
  });

  it('does not record twice an error raised then reported in a catch', () => {
    try {
      service.raise('Montant invalide.', 'payment');
    } catch (error) {
      service.report(error, 'payment');
    }
    expect(service.errors().length).toBe(1);
  });

  it('does not record twice an error reported then rethrown', () => {
    const error = new Error('technique');
    service.report(error, 'profile', 'Profil non enregistré.');
    service.report(error);
    expect(service.errors().map((recorded) => recorded.message)).toEqual(['Profil non enregistré.']);
  });

  it('never shows the technical message of an unknown error', () => {
    service.report(new Error('TypeError: x is undefined'));
    expect(service.messageFor(GLOBAL_SCOPE)).toBe('Une erreur inattendue est survenue.');
  });

  it('translates an HTTP error from its status', () => {
    service.report(new HttpErrorResponse({ status: 404 }), 'debate');
    service.report(new HttpErrorResponse({ status: 503 }), 'debate');
    service.report(new HttpErrorResponse({ status: 0 }), 'debate');
    expect(service.forScope('debate').map((error) => error.message)).toEqual([
      'Ressource introuvable.',
      'Le serveur a rencontré une erreur.',
      'Impossible de joindre le serveur.',
    ]);
  });

  it('shows a string as is, and lets an explicit message win', () => {
    service.report('Débat fermé.', 'debate');
    service.report(new HttpErrorResponse({ status: 404 }), 'summary', "La synthèse n'a pas pu être chargée.");
    expect(service.messageFor('debate')).toBe('Débat fermé.');
    expect(service.messageFor('summary')).toBe("La synthèse n'a pas pu être chargée.");
  });

  it('records one error per form problem, with the validator message', () => {
    const signupForm = TestBed.runInInjectionContext(() =>
      form(signal({ name: '', email: 'abc' }), (path) => {
        required(path.name);
        email(path.email, { message: 'E-mail invalide.' });
      }),
    );

    service.reportForm(signupForm, 'signup');

    const errors = service.forScope('signup');
    expect(errors.map((error) => error.message)).toEqual(['Ce champ est obligatoire.', 'E-mail invalide.']);
    expect(errors.every((error) => error.fieldTree !== undefined)).toBe(true);
  });

  it('records nothing for a valid form', () => {
    const validForm = TestBed.runInInjectionContext(() =>
      form(signal({ name: 'Ada' }), (path) => {
        required(path.name);
      }),
    );

    service.reportForm(validForm, 'signup');
    expect(service.forScope('signup')).toEqual([]);
  });

  it('clears one scope and dismisses one error', () => {
    service.report('A', 'one');
    service.report('B', 'one');
    service.report('C', 'two');

    service.clear('one');
    expect(service.errors().map((error) => error.message)).toEqual(['C']);

    service.dismiss(service.errors()[0].id);
    expect(service.errors()).toEqual([]);
    expect(service.messageFor('two')).toBeNull();
  });
});
