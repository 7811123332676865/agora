import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ReplyBlock} from './reply-block';

describe('ReplyBlock', () => {
  let component: ReplyBlock;
  let fixture: ComponentFixture<ReplyBlock>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReplyBlock],
    }).compileComponents();

    fixture = TestBed.createComponent(ReplyBlock);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
