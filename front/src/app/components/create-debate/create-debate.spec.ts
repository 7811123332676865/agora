import {ComponentFixture, TestBed} from '@angular/core/testing';
import {CreateDebate} from './create-debate';

describe('CreateDebate', () => {
  let component: CreateDebate;
  let fixture: ComponentFixture<CreateDebate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateDebate],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateDebate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
