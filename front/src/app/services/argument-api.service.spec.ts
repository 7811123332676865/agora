import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ARGUMENTS_SCOPE, ArgumentApiService } from './argument-api.service';
import { ErrorService } from './error.service';
import {
  isMergedArgumentList,
  SerializedMergedArgument,
  toMergedArgument,
} from '../models/mergedArgument.model';

const URL_302 = '/mock/comments-fusion/api/arguments-debate-302.json';
const UNREADABLE_MESSAGE = 'Les arguments reçus sont illisibles.';
const ERROR_MESSAGE = "Les arguments n'ont pas pu être chargés.";

const VALID: SerializedMergedArgument = {
  argumentId: '302-1',
  argumentText:
    "Rendre le vote obligatoire ne réglerait pas le désintérêt politique : l'abstention est le symptôme d'un manque de confiance et de représentation, que la contrainte ne traite pas.",
  mergedAt: '2026-12-08T10:00:00.000Z',
  sharedRelevanceScore: 584,
  publicationIds: ['30201', '30203', '30206'],
};

describe('ArgumentApiService', () => {
  let service: ArgumentApiService;
  let httpMock: HttpTestingController;
  let errors: ErrorService;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ArgumentApiService);
    httpMock = TestBed.inject(HttpTestingController);
    errors = TestBed.inject(ErrorService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests the arguments of the given debate', async () => {
    const pending = service.getArguments('302');
    const request = httpMock.expectOne(URL_302);
    expect(request.request.method).toBe('GET');
    request.flush([]);
    await pending;
  });

  it('is loading while the request is pending, then stores the argument with a Date for mergedAt', async () => {
    const pending = service.getArguments('302');
    expect(service.loading()).toBe(true);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBeNull();

    httpMock.expectOne(URL_302).flush([VALID]);
    await pending;

    expect(service.loading()).toBe(false);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBeNull();
    const result = service.arguments();
    expect(result).toHaveLength(1);
    expect(result[0].mergedAt).toBeInstanceOf(Date);
    expect(result[0].mergedAt.toISOString()).toBe(VALID.mergedAt);
    expect(result[0].argumentId).toBe(VALID.argumentId);
    expect(result[0].argumentText).toBe(VALID.argumentText);
    expect(result[0].sharedRelevanceScore).toBe(VALID.sharedRelevanceScore);
    expect(result[0].publicationIds).toEqual(VALID.publicationIds);
  });

  it('keeps every argument in the order received', async () => {
    const heavier: SerializedMergedArgument = {
      ...VALID,
      argumentId: '302-2',
      sharedRelevanceScore: 900,
      publicationIds: ['30202', '30204'],
    };
    const pending = service.getArguments('302');
    httpMock.expectOne(URL_302).flush([VALID, heavier]);
    await pending;

    expect(service.arguments().map((argument) => argument.argumentId)).toEqual(['302-1', '302-2']);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBeNull();
  });

  it('has no argument and no error for an empty answer', async () => {
    const pending = service.getArguments('302');
    httpMock.expectOne(URL_302).flush([]);
    await pending;

    expect(service.arguments()).toEqual([]);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBeNull();
    expect(service.loading()).toBe(false);
  });

  const invalidBodies: [string, object][] = [
    ['not an array', {}],
    ['missing argumentText', [{ ...VALID, argumentText: undefined }]],
    ['empty argumentText', [{ ...VALID, argumentText: '' }]],
    ['invalid mergedAt', [{ ...VALID, mergedAt: 'pas une date' }]],
    ['sharedRelevanceScore as string', [{ ...VALID, sharedRelevanceScore: '584' }]],
    ['a single publication id', [{ ...VALID, publicationIds: ['30201'] }]],
    ['duplicated publication id', [{ ...VALID, publicationIds: ['30201', '30201'] }]],
    ['numeric publication ids', [{ ...VALID, publicationIds: [30201, 30203] }]],
    ['null item', [null]],
  ];

  it.each(invalidBodies)('sets the error message for an invalid answer: %s', async (_label, body) => {
    const pending = service.getArguments('302');
    httpMock.expectOne(URL_302).flush(body);
    await pending;

    expect(service.arguments()).toEqual([]);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBe(UNREADABLE_MESSAGE);
    expect(service.loading()).toBe(false);
  });

  it('sets the error message when the request fails with 404', async () => {
    const pending = service.getArguments('302');
    httpMock.expectOne(URL_302).flush('Not found', { status: 404, statusText: 'Not Found' });
    await pending;

    expect(service.arguments()).toEqual([]);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBe(ERROR_MESSAGE);
    expect(service.loading()).toBe(false);
  });

  it('does not set loading again when refreshing a debate already displayed', async () => {
    const first = service.getArguments('302');
    httpMock.expectOne(URL_302).flush([VALID]);
    await first;

    const refresh = service.getArguments('302');
    expect(service.loading()).toBe(false);
    httpMock.expectOne(URL_302).flush([VALID]);
    await refresh;

    expect(service.loading()).toBe(false);
    expect(service.arguments()).toHaveLength(1);
  });

  it('keeps the displayed arguments and sets the error when a refresh fails', async () => {
    const first = service.getArguments('302');
    httpMock.expectOne(URL_302).flush([VALID]);
    await first;

    const refresh = service.getArguments('302');
    httpMock.expectOne(URL_302).flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    await refresh;

    expect(service.arguments()).toHaveLength(1);
    expect(service.arguments()[0].argumentId).toBe(VALID.argumentId);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBe(ERROR_MESSAGE);
    expect(service.loading()).toBe(false);
  });

  it('clears the error once a later refresh succeeds', async () => {
    const failed = service.getArguments('302');
    httpMock.expectOne(URL_302).flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    await failed;
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBe(ERROR_MESSAGE);

    const retry = service.getArguments('302');
    httpMock.expectOne(URL_302).flush([VALID]);
    await retry;

    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBeNull();
    expect(service.arguments()).toHaveLength(1);
  });

  it('drops the previous debate arguments when another debate fails to load', async () => {
    const first = service.getArguments('302');
    httpMock.expectOne(URL_302).flush([VALID]);
    await first;

    const other = service.getArguments('303');
    expect(service.arguments()).toEqual([]);
    expect(service.loading()).toBe(true);
    httpMock
      .expectOne('/mock/comments-fusion/api/arguments-debate-303.json')
      .flush('Not found', { status: 404, statusText: 'Not Found' });
    await other;

    expect(service.arguments()).toEqual([]);
    expect(errors.messageFor(ARGUMENTS_SCOPE)).toBe(ERROR_MESSAGE);
  });
});

describe('ArgumentApiService unreadable refresh', () => {
  it('keeps the displayed arguments when a refresh answer is unreadable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(ArgumentApiService);
    const httpMock = TestBed.inject(HttpTestingController);

    const first = service.getArguments('302');
    httpMock.expectOne(URL_302).flush([VALID]);
    await first;
    const refresh = service.getArguments('302');
    httpMock.expectOne(URL_302).flush({});
    await refresh;

    expect(service.arguments()).toHaveLength(1);
    expect(TestBed.inject(ErrorService).messageFor(ARGUMENTS_SCOPE)).toBe(UNREADABLE_MESSAGE);
    expect(service.loading()).toBe(false);
    httpMock.verify();
  });
});

describe('isMergedArgumentList', () => {
  it('accepts a valid list and an empty list', () => {
    expect(isMergedArgumentList([VALID])).toBe(true);
    expect(isMergedArgumentList([])).toBe(true);
  });

  it('rejects non-arrays and non-finite scores', () => {
    expect(isMergedArgumentList(null)).toBe(false);
    expect(isMergedArgumentList('texte')).toBe(false);
    expect(isMergedArgumentList([{ ...VALID, sharedRelevanceScore: Infinity }])).toBe(false);
    expect(isMergedArgumentList([{ ...VALID, argumentId: '' }])).toBe(false);
  });
});

describe('toMergedArgument', () => {
  it('converts mergedAt to a Date and keeps the other fields', () => {
    const result = toMergedArgument(VALID);
    expect(result.mergedAt).toEqual(new Date(VALID.mergedAt));
    expect(result.publicationIds).toEqual(VALID.publicationIds);
    expect(result.argumentId).toBe(VALID.argumentId);
  });
});
