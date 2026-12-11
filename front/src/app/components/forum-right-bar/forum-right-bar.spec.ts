import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ForumRightBar } from './forum-right-bar';

describe('ForumRightBar', () => {
  let component: ForumRightBar;
  let fixture: ComponentFixture<ForumRightBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForumRightBar],
    }).compileComponents();

    fixture = TestBed.createComponent(ForumRightBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});



