import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DebateCard } from './debate';

describe('DebateCard', () => {
  let component: DebateCard;
  let fixture: ComponentFixture<DebateCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DebateCard]
    })
      .compileComponents();

    fixture = TestBed.createComponent(DebateCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
