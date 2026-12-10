import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ArgumentApiService } from './argument-api.service';
import {
  isMergedArgumentList,
  SerializedMergedArgument,
  toMergedArgument,
} from '../models/mergedArgument.model';

const URL_302 = '/mock/comments-fusion/api/arguments-debate-302.json';
const ERROR_MESSAGE = "L'argument n'a pas pu être chargé.";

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ArgumentApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests the arguments of the given debate', async () => {
    const pending = service.getArgument(302);
    const request = httpMock.expectOne(URL_302);
    expect(request.request.method).toBe('GET');
    request.flush([]);
    await pending;
  });

  it('is loading while the request is pending, then stores the argument with a Date for mergedAt', async () => {
    const pending = service.getArgument(302);
    expect(service.loading()).toBe(true);
    expect(service.error()).toBeNull();

    httpMock.expectOne(URL_302).flush([VALID]);
    await pending;

    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
    const result = service.argument();
    expect(result).not.toBeNull();
    expect(result?.mergedAt).toBeInstanceOf(Date);
    expect(result?.mergedAt.toISOString()).toBe(VALID.mergedAt);
    expect(result?.argumentId).toBe(VALID.argumentId);
    expect(result?.argumentText).toBe(VALID.argumentText);
    expect(result?.sharedRelevanceScore).toBe(VALID.sharedRelevanceScore);
    expect(result?.publicationIds).toEqual(VALID.publicationIds);
  });

  it('keeps the argument with the highest sharedRelevanceScore', async () => {
    const heavier: SerializedMergedArgument = {
      ...VALID,
      argumentId: '302-2',
      sharedRelevanceScore: 900,
      publicationIds: ['30202', '30204'],
    };
    const pending = service.getArgument(302);
    httpMock.expectOne(URL_302).flush([VALID, heavier]);
    await pending;

    expect(service.argument()?.argumentId).toBe('302-2');
    expect(service.error()).toBeNull();
  });

  it('has no argument and no error for an empty answer', async () => {
    const pending = service.getArgument(302);
    httpMock.expectOne(URL_302).flush([]);
    await pending;

    expect(service.argument()).toBeNull();
    expect(service.error()).toBeNull();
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
    const pending = service.getArgument(302);
    httpMock.expectOne(URL_302).flush(body);
    await pending;

    expect(service.argument()).toBeNull();
    expect(service.error()).toBe(ERROR_MESSAGE);
    expect(service.loading()).toBe(false);
  });

  it('sets the error message when the request fails with 404', async () => {
    const pending = service.getArgument(302);
    httpMock.expectOne(URL_302).flush('Not found', { status: 404, statusText: 'Not Found' });
    await pending;

    expect(service.argument()).toBeNull();
    expect(service.error()).toBe(ERROR_MESSAGE);
    expect(service.loading()).toBe(false);
  });

  it('clears the previous argument when a new request fails', async () => {
    const first = service.getArgument(302);
    httpMock.expectOne(URL_302).flush([VALID]);
    await first;
    expect(service.argument()).not.toBeNull();

    const second = service.getArgument(302);
    httpMock.expectOne(URL_302).flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    await second;

    expect(service.argument()).toBeNull();
    expect(service.error()).toBe(ERROR_MESSAGE);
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
