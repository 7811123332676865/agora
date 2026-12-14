import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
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

  it('records under the global scope when it is passed explicitly', () => {
    expect(() => service.raise('Oups.', GLOBAL_SCOPE)).toThrow();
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
    service.report(error, 'profile');
    expect(service.errors().map((recorded) => recorded.message)).toEqual(['Profil non enregistré.']);
  });

  it('never shows the technical message of an unknown error', () => {
    service.report(new Error('TypeError: x is undefined'), GLOBAL_SCOPE);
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

  it('groups errors with the same scope and message, with the list of their details', () => {
    service.report(new Error('bug de test : widget de recommandations'), GLOBAL_SCOPE);
    service.report(new Error('bug de test : statistiques de lecture'), GLOBAL_SCOPE);
    service.report(new Error('bug de test : statistiques de lecture'), GLOBAL_SCOPE);
    service.report(new Error('ailleurs'), 'debate');

    expect(service.forScope(GLOBAL_SCOPE)).toEqual([
      {
        id: expect.any(Number),
        scope: GLOBAL_SCOPE,
        message: 'Une erreur inattendue est survenue.',
        details: ['bug de test : widget de recommandations', 'bug de test : statistiques de lecture'],
      },
    ]);
    expect(service.forScope('debate').length).toBe(1);
  });

  it('keeps no detail when it only repeats the message shown', () => {
    service.report('Débat fermé.', 'debate');
    expect(() => service.raise('Montant invalide.', 'payment')).toThrow();
    expect(service.forScope('debate')[0].details).toEqual([]);
    expect(service.forScope('payment')[0].details).toEqual([]);
  });

  it('writes one console line per error, even when the display groups them', () => {
    service.report(new Error('bug de test : statistiques de lecture'), GLOBAL_SCOPE);
    service.report(new Error('bug de test : statistiques de lecture'), GLOBAL_SCOPE);
    service.report(new HttpErrorResponse({ status: 404, url: '/api/debates/9' }), 'debate');
    service.report('Débat fermé.', 'debate');

    expect(vi.mocked(console.error).mock.calls).toEqual([
      ['[global] Erreur : Une erreur inattendue est survenue. · Détail : bug de test : statistiques de lecture'],
      ['[global] Erreur : Une erreur inattendue est survenue. · Détail : bug de test : statistiques de lecture'],
      [
        '[debate] Erreur : Ressource introuvable. · Détail : Http failure response for /api/debates/9: 404 undefined',
      ],
      ['[debate] Erreur : Débat fermé.'],
    ]);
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
