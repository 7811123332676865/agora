import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MergedComment } from './merged-comment';
import { Comment } from '../../../models/comment.model';
import { COMMENTS_SCOPE } from '../../../services/comment-api.service';
import { User } from '../../../models/user.model';
import { ErrorService } from '../../../services/error.service';
import { UserApiService } from '../../../services/user-api.service';

const COMMENT: Comment = {
  publicationId: 'p1',
  text: 'Un commentaire',
  relevanceScore: 5,
  parentId: '302',
  createdAt: new Date(Date.now() - 3 * 86400 * 1000),
  updatedAt: new Date(),
  deletedAt: undefined,
  createdBy: 'u1',
};

function makeUser(username: string): User {
  const now = new Date();
  return {
    debaterId: 'u1',
    email: 'a@b.c',
    username,
    bio: undefined,
    country: undefined,
    registeredAt: now,
    emailVerifiedAt: now,
    lastLoginAt: now,
    updatedAt: now,
    deletedAt: undefined,
    profilePicture: undefined,
  };
}

describe('MergedComment', () => {
  async function setup(getById: () => Promise<User>): Promise<ComponentFixture<MergedComment>> {
    await TestBed.configureTestingModule({
      imports: [MergedComment],
      providers: [{ provide: UserApiService, useValue: { getById } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(MergedComment);
    fixture.componentRef.setInput('comment', COMMENT);
    await fixture.whenStable();
    return fixture;
  }

  const q = (f: ComponentFixture<MergedComment>, sel: string): HTMLElement | null =>
    f.nativeElement.querySelector(sel);

  it('affiche l’initiale et le pseudo de l’auteur', async () => {
    const f = await setup(() => Promise.resolve(makeUser('alice')));
    expect(q(f, '.initial')?.textContent?.trim()).toBe('A');
    expect(q(f, '.pseudo')?.textContent?.trim()).toBe('alice');
  });

  it('affiche « Auteur inconnu » et signale l’erreur si l’auteur échoue', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const f = await setup(() => Promise.reject(new Error('introuvable')));
    expect(q(f, '.pseudo')?.textContent?.trim()).toBe('Auteur inconnu');
    expect(TestBed.inject(ErrorService).messageFor(COMMENTS_SCOPE)).toBe(
      "L'auteur d'un commentaire n'a pas pu être chargé.",
    );
  });

  it('affiche le score, le texte et la date relative', async () => {
    const f = await setup(() => Promise.resolve(makeUser('alice')));
    expect(q(f, '.score')?.textContent?.trim()).toBe('5');
    expect(q(f, '.text')?.textContent).toContain('Un commentaire');
    expect(q(f, 'time')?.textContent?.trim().replace(/\s/g, ' ')).toBe('il y a 3 j');
    expect(q(f, 'time')?.getAttribute('datetime')).toBe(COMMENT.createdAt.toISOString());
  });
});
