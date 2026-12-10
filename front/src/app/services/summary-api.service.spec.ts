import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SummaryApiService } from './summary-api.service';

const ERROR_MESSAGE = "La synthèse n'a pas pu être chargée.";

describe('SummaryApiService', () => {
  let service: SummaryApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SummaryApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests the AI answer of the given debate', async () => {
    const pending = service.getSummary('7');
    const request = httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-7.json');
    expect(request.request.method).toBe('GET');
    request.flush({ summary: '## Synthèse du débat' });
    await pending;
  });

  it('is loading while the request is pending, then stores the summary', async () => {
    const pending = service.getSummary('1');
    expect(service.loading()).toBe(true);
    expect(service.error()).toBeNull();

    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 'Markdown' });
    await pending;

    expect(service.loading()).toBe(false);
    expect(service.summary()).toEqual({ summary: 'Markdown' });
    expect(service.error()).toBeNull();
  });

  it('rejects an answer without a textual "summary" attribute', async () => {
    const pending = service.getSummary('1');
    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 42 });
    await pending;

    expect(service.summary()).toBeNull();
    expect(service.error()).toBe(ERROR_MESSAGE);
    expect(service.loading()).toBe(false);
  });

  it('sets the error message when the request fails', async () => {
    const pending = service.getSummary('99');
    httpMock
      .expectOne('/mock/ai-summary/answers/ai-response-debate-99.json')
      .flush('Not found', { status: 404, statusText: 'Not Found' });
    await pending;

    expect(service.summary()).toBeNull();
    expect(service.error()).toBe(ERROR_MESSAGE);
    expect(service.loading()).toBe(false);
  });

  it('clears the previous summary when a new request fails', async () => {
    const first = service.getSummary('1');
    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 'Markdown' });
    await first;

    const second = service.getSummary('2');
    httpMock
      .expectOne('/mock/ai-summary/answers/ai-response-debate-2.json')
      .flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    await second;

    expect(service.summary()).toBeNull();
    expect(service.error()).toBe(ERROR_MESSAGE);
  });

  it('clears the previous error when a new request starts', async () => {
    const first = service.getSummary('99');
    httpMock
      .expectOne('/mock/ai-summary/answers/ai-response-debate-99.json')
      .flush('Not found', { status: 404, statusText: 'Not Found' });
    await first;

    const second = service.getSummary('1');
    expect(service.error()).toBeNull();
    httpMock.expectOne('/mock/ai-summary/answers/ai-response-debate-1.json').flush({ summary: 'Markdown' });
    await second;
  });
});
