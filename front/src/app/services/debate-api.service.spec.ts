import { TestBed } from '@angular/core/testing';
import { DebateApiService } from './debate-api.service';

describe('DebateApiService', () => {
  let service: DebateApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DebateApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
