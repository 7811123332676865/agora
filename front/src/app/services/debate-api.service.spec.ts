import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DebateApiService } from './debate-api.service';

describe('DebateApiService', () => {
  let service: DebateApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DebateApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
