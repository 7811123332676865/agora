import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArgumentCard } from './argument-card';

describe('ArgumentCard', () => {
  let component: ArgumentCard;
  let fixture: ComponentFixture<ArgumentCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArgumentCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ArgumentCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
