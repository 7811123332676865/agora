import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SUMMARY_SCOPE, SummaryService } from './summary.service';
import { ErrorService } from './error.service';

const ERROR_MESSAGE = "La synthèse n'a pas pu être chargée.";
const INVALID_MESSAGE = 'La synthèse reçue est illisible.';

describe('SummaryService', () => {
  let service: SummaryService;
  let errorService: ErrorService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SummaryService);
    errorService = TestBed.inject(ErrorService);
    httpMock = TestBed.inject(HttpTestingController);
    // report() écrit l'erreur technique dans la console : silencieux pendant les tests.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    httpMock.verify();
    vi.restoreAllMocks();
  });

  it('requests the AI answer of the given debate', async () => {
    const pending = service.getSummary(7);
    const request = httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-7.json');
    expect(request.request.method).toBe('GET');
    request.flush({ summary: '## Synthèse du débat' });
    await pending;
  });

  it('is loading while the request is pending, then stores the summary', async () => {
    const pending = service.getSummary(1);
    expect(service.loading()).toBe(true);
    expect(errorService.messageFor(SUMMARY_SCOPE)).toBeNull();

    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 'Markdown' });
    await pending;

    expect(service.loading()).toBe(false);
    expect(service.summary()).toEqual({ summary: 'Markdown' });
    expect(errorService.messageFor(SUMMARY_SCOPE)).toBeNull();
  });

  it('rejects an answer without a textual "summary" attribute', async () => {
    const pending = service.getSummary(1);
    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 42 });
    await pending;

    expect(service.summary()).toBeNull();
    // Le finally remet loading à false, même après le return.
    expect(service.loading()).toBe(false);
    expect(errorService.messageFor(SUMMARY_SCOPE)).toBe(INVALID_MESSAGE);
    expect(errorService.forScope(SUMMARY_SCOPE).length).toBe(1);
    // Une ligne de console par erreur ; une chaîne n'a pas de détail technique.
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith(`[summary] Erreur : ${INVALID_MESSAGE}`);
  });

  it('sets the error message when the request fails', async () => {
    const pending = service.getSummary(99);
    httpMock
      .expectOne('/mock/ai-summary/answers/ai-response-debate-99.json')
      .flush('Not found', { status: 404, statusText: 'Not Found' });
    await pending;

    expect(service.summary()).toBeNull();
    // Le message passé au report() du catch l'emporte sur « Ressource introuvable. ».
    expect(errorService.messageFor(SUMMARY_SCOPE)).toBe(ERROR_MESSAGE);
    expect(errorService.forScope(SUMMARY_SCOPE).length).toBe(1);
    expect(service.loading()).toBe(false);
  });

  it('clears the previous summary when a new request fails', async () => {
    const first = service.getSummary(1);
    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 'Markdown' });
    await first;

    const second = service.getSummary(2);
    httpMock
      .expectOne('/mock/ai-summary/answers/ai-response-debate-2.json')
      .flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    await second;

    expect(service.summary()).toBeNull();
    expect(errorService.messageFor(SUMMARY_SCOPE)).toBe(ERROR_MESSAGE);
  });

  it('clears the previous error when a new request starts', async () => {
    const first = service.getSummary(99);
    httpMock
      .expectOne('/mock/ai-summary/answers/ai-response-debate-99.json')
      .flush('Not found', { status: 404, statusText: 'Not Found' });
    await first;

    const second = service.getSummary(1);
    expect(errorService.messageFor(SUMMARY_SCOPE)).toBeNull();
    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 'Markdown' });
    await second;
  });
});
