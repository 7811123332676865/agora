import { TestBed } from '@angular/core/testing';
import { TextPageService } from './text-page.service';

describe('TextPageService', () => {
  let service: TextPageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TextPageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
