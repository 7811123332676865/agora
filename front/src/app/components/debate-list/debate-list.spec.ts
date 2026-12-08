import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DebateList } from './debate-list';

describe('DebateList', () => {
  let component: DebateList;
  let fixture: ComponentFixture<DebateList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DebateList]
    })
      .compileComponents();

    fixture = TestBed.createComponent(DebateList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
