import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportContent } from './report-content';

describe('ReportContent', () => {
  let component: ReportContent;
  let fixture: ComponentFixture<ReportContent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportContent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportContent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
