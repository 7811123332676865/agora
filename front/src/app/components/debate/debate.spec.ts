import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DebateCard } from './debate';

describe('DebateCard', () => {
  let component: DebateCard;
  let fixture: ComponentFixture<DebateCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DebateCard],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    })
      .compileComponents();

    fixture = TestBed.createComponent(DebateCard);
    // Inputs obligatoires : à fournir avant le premier affichage
    fixture.componentRef.setInput('debateId', '1');
    fixture.componentRef.setInput('forumId', '1');
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
