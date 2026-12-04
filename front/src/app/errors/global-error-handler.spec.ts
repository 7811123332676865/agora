import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GlobalErrorHandler } from './global-error-handler';
import { ErrorService } from '../services/error.service';
import { GLOBAL_SCOPE } from '../models/app-error';

describe('GlobalErrorHandler', () => {
  let handler: ErrorHandler;
  let errorService: ErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: ErrorHandler, useClass: GlobalErrorHandler }],
    });
    handler = TestBed.inject(ErrorHandler);
    errorService = TestBed.inject(ErrorService);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('records an uncaught error in the global scope, with a generic message', () => {
    handler.handleError(new Error('Cannot read properties of undefined'));
    expect(errorService.messageFor(GLOBAL_SCOPE)).toBe('Une erreur inattendue est survenue.');
  });

  it('does not record twice an error raised through the service and left uncaught', () => {
    try {
      errorService.raise('Débat introuvable.', 'debate');
    } catch (error) {
      handler.handleError(error);
    }
    expect(errorService.errors().map((error) => error.message)).toEqual(['Débat introuvable.']);
    expect(errorService.forScope(GLOBAL_SCOPE)).toEqual([]);
  });
});
