import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArgumentCard } from './argument-card';
import { MergedArgument } from '../../models/mergedArgument.model';
import { Comment as CommentModel } from '../../models/comment.model';

const ARG: MergedArgument = {
  argumentId: 'arg-1',
  argumentText: 'Le télétravail améliore l’autonomie.',
  mergedAt: new Date('2026-01-01T10:00:00Z'),
  sharedRelevanceScore: 12,
  publicationIds: ['p1', 'p2', 'p3'],
};

const OTHER: MergedArgument = {
  argumentId: 'arg-2',
  argumentText: 'Un autre argument.',
  mergedAt: new Date('2026-01-02T10:00:00Z'),
  sharedRelevanceScore: 7,
  publicationIds: ['p4', 'p5'],
};

function makeComment(id: string, text: string, score: number): CommentModel {
  return {
    publicationId: id,
    text,
    relevanceScore: score,
    parentId: '302',
    createdAt: new Date('2026-01-01T09:00:00Z'),
    updatedAt: new Date('2026-01-01T09:00:00Z'),
    deletedAt: undefined,
    createdBy: 'u1',
  };
}

const MERGED: CommentModel[] = [
  makeComment('p1', 'Premier commentaire', 5),
  makeComment('p2', 'Deuxième commentaire', 4),
  makeComment('p3', 'Troisième commentaire', 3),
];

describe('ArgumentCard', () => {
  let fixture: ComponentFixture<ArgumentCard>;

  const text = (): string => fixture.nativeElement.textContent ?? '';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArgumentCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ArgumentCard);
    fixture.componentRef.setInput('argument', ARG);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('affiche le texte de l’argument', () => {
    expect(text()).toContain(ARG.argumentText);
  });

  it('affiche « Fusion de 3 commentaires »', () => {
    expect(text()).toContain('Fusion de 3 commentaires');
  });

  it('affiche le score', () => {
    expect(fixture.nativeElement.querySelector('.score')?.textContent).toContain('12');
  });

  it('met à jour l’affichage quand l’input change', async () => {
    fixture.componentRef.setInput('argument', OTHER);
    await fixture.whenStable();

    expect(text()).toContain('Un autre argument.');
    expect(text()).toContain('Fusion de 2 commentaires');
    expect(fixture.nativeElement.querySelector('.score')?.textContent).toContain('7');
  });

  describe('commentaires fusionnés', () => {
    const toggleButton = (): HTMLButtonElement | null =>
      fixture.nativeElement.querySelector('.merged-toggle');
    const items = (): NodeListOf<HTMLElement> =>
      fixture.nativeElement.querySelectorAll('.merged .merged-comment');

    it('n’affiche ni bouton ni liste sans commentaires fusionnés', () => {
      expect(toggleButton()).toBeNull();
      expect(fixture.nativeElement.querySelector('.merged')).toBeNull();
    });

    it('affiche un bouton replié quand des commentaires sont fournis', async () => {
      fixture.componentRef.setInput('mergedComments', MERGED);
      await fixture.whenStable();

      expect(toggleButton()?.textContent?.trim()).toBe('Voir les 3 commentaires fusionnés');
      expect(toggleButton()?.getAttribute('aria-expanded')).toBe('false');
      expect(items()).toHaveLength(0);
    });

    it('déplie la liste au clic puis la masque au second clic', async () => {
      fixture.componentRef.setInput('mergedComments', MERGED);
      await fixture.whenStable();

      toggleButton()?.click();
      await fixture.whenStable();
      expect(items()).toHaveLength(3);
      expect(Array.from(items()).map((li) => li.querySelector('p')?.textContent)).toEqual([
        'Premier commentaire',
        'Deuxième commentaire',
        'Troisième commentaire',
      ]);
      expect(toggleButton()?.getAttribute('aria-expanded')).toBe('true');
      expect(toggleButton()?.textContent?.trim()).toBe('Masquer les 3 commentaires fusionnés');

      toggleButton()?.click();
      await fixture.whenStable();
      expect(items()).toHaveLength(0);
      expect(toggleButton()?.getAttribute('aria-expanded')).toBe('false');
    });
  });
});
