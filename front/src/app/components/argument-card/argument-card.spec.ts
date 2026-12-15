import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArgumentCard } from './argument-card';
import { MergedArgument } from '../../models/mergedArgument.model';
import { Comment as CommentModel } from '../../models/comment.model';
import { User } from '../../models/user.model';
import { UserApiService } from '../../services/user-api.service';

const USER: User = {
  debaterId: 'u1',
  email: 'a@b.c',
  username: 'alice',
  bio: undefined,
  country: undefined,
  registeredAt: new Date(),
  emailVerifiedAt: new Date(),
  lastLoginAt: new Date(),
  updatedAt: new Date(),
  deletedAt: undefined,
  profilePicture: undefined,
};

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
      providers: [{ provide: UserApiService, useValue: { getById: () => Promise.resolve(USER) } }],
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

  describe('pop-up des commentaires fusionnés', () => {
    const overlay = (): HTMLButtonElement | null => fixture.nativeElement.querySelector('.open-overlay');
    const dialog = (): HTMLDialogElement | null => fixture.nativeElement.querySelector('dialog');

    beforeEach(async () => {
      // happy-dom/jsdom n'implémentent pas showModal/close : on simule l'attribut open.
      HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement): void {
        this.open = true;
      };
      HTMLDialogElement.prototype.close = function (this: HTMLDialogElement): void {
        this.open = false;
        this.dispatchEvent(new Event('close'));
      };
      fixture.componentRef.setInput('mergedComments', MERGED);
      await fixture.whenStable();
    });

    it('est fermée au départ', () => {
      expect(fixture.componentInstance.open()).toBe(false);
      expect(dialog()?.open).toBe(false);
    });

    it('s’ouvre au clic sur le bouton de la carte', async () => {
      expect(overlay()?.getAttribute('aria-label')).toBe('Voir les 3 commentaires de cet argument');
      overlay()?.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.open()).toBe(true);
      expect(dialog()?.open).toBe(true);
    });

    it('ne s’ouvre pas au clic sur ▲', async () => {
      const up = fixture.nativeElement.querySelector('.footer button[aria-label="Voter pour"]');
      up?.click();
      await fixture.whenStable();
      expect(fixture.componentInstance.open()).toBe(false);
    });

    it('affiche badge, texte, titre et commentaires', async () => {
      overlay()?.click();
      await fixture.whenStable();
      const d = dialog();
      expect(d?.querySelector('.dialog-badge')?.textContent).toContain('Fusion de 3 commentaires · score 12');
      expect(fixture.nativeElement.querySelector('app-modal')?.classList.contains('argument-modal')).toBe(true);
      expect(d?.querySelector('.dialog-text')?.textContent).toContain(ARG.argumentText);
      expect(d?.querySelector('h3')?.textContent?.trim()).toBe('Les 3 commentaires qui composent cet argument');
      expect(d?.querySelectorAll('app-merged-comment')).toHaveLength(3);
    });

    it('repasse à open false à la fermeture', async () => {
      overlay()?.click();
      await fixture.whenStable();
      dialog()?.close();
      await fixture.whenStable();
      expect(fixture.componentInstance.open()).toBe(false);
    });
  });
});
