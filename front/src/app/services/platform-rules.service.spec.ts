import { TestBed } from '@angular/core/testing';
import { PlatformRulesService } from './platform-rules.service';

describe('PlatformRulesService', () => {
  let service: PlatformRulesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlatformRulesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
