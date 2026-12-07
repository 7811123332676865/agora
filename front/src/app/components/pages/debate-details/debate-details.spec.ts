import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DebateDetails } from './debate-details';

describe('DebateDetails', () => {
  let component: DebateDetails;
  let fixture: ComponentFixture<DebateDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DebateDetails]
    })
      .compileComponents();

    fixture = TestBed.createComponent(DebateDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
