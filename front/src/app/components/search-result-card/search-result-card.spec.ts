import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Debate } from '../../models/debate.model';
import { SearchResultCard } from './search-result-card';

describe('SearchResultCard', () => {
  let fixture: ComponentFixture<SearchResultCard>;

  async function render(topic: string, description: string): Promise<HTMLElement> {
    const debate = {
      publicationId: '56',
      forumId: '2',
      topic,
      description,
      comments: ['1'],
      createdAt: new Date('2026-11-07'),
    } as unknown as Debate;

    fixture = TestBed.createComponent(SearchResultCard);
    fixture.componentRef.setInput('result', { debate, foundIn: 'title', score: 3 });
    fixture.componentRef.setInput('terms', ['chateaux']);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('surligne le mot dans le titre et pointe vers le débat', async () => {
    const card = await render('Les châteaux ?', 'Une description');
    expect(card.querySelector('h2')?.textContent?.trim()).toBe('Les châteaux ?');
    expect(card.querySelector('h2 mark')?.textContent).toBe('châteaux');
    expect(card.querySelector('h2 a')?.getAttribute('href')).toBe('/forum/2/56');
  });

  it('cache la description sans mot recherché', async () => {
    const card = await render('Les châteaux ?', 'Une description');
    expect(card.querySelector('.description')).toBeNull();
  });

  it('affiche la description si le mot est dans le titre ET la description', async () => {
    const card = await render('Les châteaux ?', 'Visiter des châteaux');
    expect(card.querySelector('.description mark')?.textContent).toBe('châteaux');
  });
});