import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ARGUMENTS_REFRESH_MS, CommentThread } from './comment-thread';
import { COMMENTS_SCOPE } from '../../models/comment-scopes';
import { ErrorService } from '../../services/error.service';
import { ARGUMENTS_SCOPE, ArgumentApiService } from '../../services/argument-api.service';
import { CommentApiService } from '../../services/comment-api.service';
import { MergedArgument, SerializedMergedArgument } from '../../models/mergedArgument.model';
import { Comment } from '../../models/comment.model';

function makeComment(id: string, parentId = '302'): Comment {
  return {
    publicationId: id,
    text: 'Texte ' + id,
    relevanceScore: 1,
    parentId,
    createdAt: new Date('2026-12-08T09:00:00.000Z'),
    updatedAt: new Date('2026-12-08T09:00:00.000Z'),
    deletedAt: undefined,
    createdBy: 'u1',
  };
}

const ARGUMENT: MergedArgument = {
  argumentId: '302-1',
  argumentText: "Rendre le vote obligatoire ne réglerait pas le désintérêt politique.",
  mergedAt: new Date('2026-12-08T10:00:00.000Z'),
  sharedRelevanceScore: 584,
  publicationIds: ['30201', '30203', '30206'],
};

describe('CommentThread', () => {
  let component: CommentThread;
  let fixture: ComponentFixture<CommentThread>;
  // Faux service : on espionne getArguments et on pilote le signal arguments à la main.
  const fakeArgumentApi = {
    arguments: signal<MergedArgument[]>([]),
    getArguments: vi.fn<(debateId: string) => Promise<void>>(),
  };

  beforeEach(async () => {
    // Seules les minuteries périodiques sont simulées : Angular garde ses propres setTimeout.
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    fakeArgumentApi.arguments.set([]);
    fakeArgumentApi.getArguments.mockReset();
    fakeArgumentApi.getArguments.mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [CommentThread],
      providers: [
        { provide: ArgumentApiService, useValue: fakeArgumentApi },
        { provide: CommentApiService, useValue: { getById: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentThread);
    component = fixture.componentInstance;
    // Les inputs requis doivent être fournis avant le premier rendu (sinon NG0950).
    fixture.componentRef.setInput('commentThread', []);
    fixture.componentRef.setInput('debateId', '302');
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the arguments of the debate as soon as it is displayed', () => {
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(1);
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledWith('302');
  });

  it('reloads the arguments every ARGUMENTS_REFRESH_MS', () => {
    vi.advanceTimersByTime(ARGUMENTS_REFRESH_MS - 1);
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(ARGUMENTS_REFRESH_MS);
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(3);
    expect(fakeArgumentApi.getArguments).toHaveBeenLastCalledWith('302');
  });

  it('stops reloading once the component is destroyed', () => {
    fixture.destroy();
    vi.advanceTimersByTime(ARGUMENTS_REFRESH_MS * 3);
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(1);
  });

  it('restarts the timer with the new id when debateId changes', async () => {
    fixture.componentRef.setInput('debateId', '303');
    await fixture.whenStable();
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(2);
    expect(fakeArgumentApi.getArguments).toHaveBeenLastCalledWith('303');

    vi.advanceTimersByTime(ARGUMENTS_REFRESH_MS);
    // Une seule minuterie active : celle de l'ancien débat a été arrêtée.
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(3);
    expect(fakeArgumentApi.getArguments).toHaveBeenLastCalledWith('303');
  });

  it('displays one argument card per argument of the signal', async () => {
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelectorAll('app-argument-card')).toHaveLength(0);

    // Une carte n'apparaît que si au moins un de ses commentaires est chargé.
    component.comments.set([makeComment('30201'), makeComment('40201')]);
    fakeArgumentApi.arguments.set([ARGUMENT, { ...ARGUMENT, argumentId: '302-2', publicationIds: ['40201'] }]);
    await fixture.whenStable();
    expect(host.querySelectorAll('app-argument-card')).toHaveLength(2);

    fakeArgumentApi.arguments.set([]);
    await fixture.whenStable();
    expect(host.querySelectorAll('app-argument-card')).toHaveLength(0);
  });

  it('associates each argument with its loaded comments, ignoring unknown ids', async () => {
    component.comments.set([makeComment('30201'), makeComment('30203'), makeComment('99999')]);
    fakeArgumentApi.arguments.set([{ ...ARGUMENT, publicationIds: ['30203', 'inconnu', '30201'] }]);
    await fixture.whenStable();

    const result = component.argumentsWithComments();
    expect(result).toHaveLength(1);
    expect(result[0].comments.map((c) => c.publicationId)).toEqual(['30203', '30201']);

    expect(fixture.nativeElement.querySelector('app-argument-card')?.textContent).toContain(
      'Les 2 commentaires qui composent cet argument',
    );
  });

  describe('threads', () => {
    const A = makeComment('A');
    const B = makeComment('B');
    const C = makeComment('C');

    function mergeOf(...ids: string[]): MergedArgument {
      return { ...ARGUMENT, publicationIds: ids };
    }

    it('returns one comment entry per root, in order, when there is no argument', () => {
      component.comments.set([A, B, C]);
      expect(component.threads().map((t) => t.kind)).toEqual(['comment', 'comment', 'comment']);
      expect(component.threads().map((t) => t.key)).toEqual(['A', 'B', 'C']);
    });

    it('puts the argument in place of the first merged root (B + C)', () => {
      component.comments.set([A, B, C]);
      fakeArgumentApi.arguments.set([mergeOf('B', 'C')]);
      expect(component.threads().map((t) => t.key)).toEqual(['A', '302-1']);
      expect(component.threads().map((t) => t.kind)).toEqual(['comment', 'argument']);
    });

    it('puts the argument in place of the first merged root (A + C)', () => {
      component.comments.set([A, B, C]);
      fakeArgumentApi.arguments.set([mergeOf('A', 'C')]);
      expect(component.threads().map((t) => t.key)).toEqual(['302-1', 'B']);
      expect(component.threads().map((t) => t.kind)).toEqual(['argument', 'comment']);
    });

    it('gathers the replies of the merged comments under the argument', () => {
      const R1 = makeComment('R1', 'B');
      const R2 = makeComment('R2', 'C');
      component.comments.set([A, B, C, R1, R2]);
      fakeArgumentApi.arguments.set([mergeOf('B', 'C')]);

      const argumentThread = component.threads().find((t) => t.kind === 'argument');
      expect(argumentThread?.kind === 'argument' ? argumentThread.replies.map((r) => r.comment.publicationId) : []).toEqual(['R1', 'R2']);
    });

    it('ignores an argument whose comments are not loaded', () => {
      component.comments.set([A, B]);
      fakeArgumentApi.arguments.set([mergeOf('X', 'Y')]);
      expect(component.threads().map((t) => t.kind)).toEqual(['comment', 'comment']);
      expect(component.threads().map((t) => t.key)).toEqual(['A', 'B']);
    });

    it('renders the argument as one column and no longer renders merged roots as columns', async () => {
      component.comments.set([A, B, C]);
      fakeArgumentApi.arguments.set([mergeOf('B', 'C')]);
      await fixture.whenStable();

      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelectorAll('.argument-thread')).toHaveLength(1);
      expect(host.querySelectorAll('app-argument-card')).toHaveLength(1);
      expect(host.querySelectorAll('section > app-comment-node')).toHaveLength(1);
    });
  });
});

describe('CommentThread errors', () => {
  const getById = vi.fn<(id: string) => Promise<Comment>>();
  let fixture: ComponentFixture<CommentThread>;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    getById.mockReset();
    await TestBed.configureTestingModule({
      imports: [CommentThread],
      providers: [
        { provide: ArgumentApiService, useValue: { arguments: signal<MergedArgument[]>([]), getArguments: vi.fn().mockResolvedValue(undefined) } },
        { provide: CommentApiService, useValue: { getById } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CommentThread);
    fixture.componentRef.setInput('debateId', '302');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('reports a comment that fails to load in COMMENTS_SCOPE and displays it', async () => {
    getById.mockRejectedValue(new Error('boom'));
    fixture.componentRef.setInput('commentThread', ['30201']);
    await fixture.whenStable();

    expect(TestBed.inject(ErrorService).messageFor(COMMENTS_SCOPE)).toBe("Les commentaires n'ont pas pu être chargés.");
    const lists = (fixture.nativeElement as HTMLElement).querySelectorAll('app-error-list');
    expect(lists[1].textContent).toContain("Les commentaires n'ont pas pu être chargés.");
  });

  it('displays an error of ARGUMENTS_SCOPE in the thread', async () => {
    fixture.componentRef.setInput('commentThread', []);
    await fixture.whenStable();
    TestBed.inject(ErrorService).report('Les arguments reçus sont illisibles.', ARGUMENTS_SCOPE);
    await fixture.whenStable();

    const lists = (fixture.nativeElement as HTMLElement).querySelectorAll('app-error-list');
    expect(lists[0].textContent).toContain('Les arguments reçus sont illisibles.');
  });
});

describe('CommentThread with the real ArgumentApiService', () => {
  const URL_302 = '/mock/comments-fusion/api/arguments-debate-302.json';
  const SERIALIZED: SerializedMergedArgument = {
    argumentId: '302-1',
    argumentText: "Rendre le vote obligatoire ne réglerait pas le désintérêt politique.",
    mergedAt: '2026-12-08T10:00:00.000Z',
    sharedRelevanceScore: 584,
    publicationIds: ['30201', '30203', '30206'],
  };
  let fixture: ComponentFixture<CommentThread>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });

    await TestBed.configureTestingModule({
      imports: [CommentThread],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CommentApiService, useValue: { getById: vi.fn() } },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CommentThread);
    fixture.componentRef.setInput('commentThread', []);
    fixture.componentRef.setInput('debateId', '302');
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
    httpMock.verify();
  });

  it('sends a single request when the arguments arrive (no request loop)', async () => {
    httpMock.expectOne(URL_302).flush([SERIALIZED]);
    // Laisse le service publier la réponse avant de stabiliser (sinon la boucle passe inaperçue).
    await Promise.resolve();
    await fixture.whenStable();

    httpMock.expectNone(URL_302);
    expect(TestBed.inject(ArgumentApiService).arguments()).toHaveLength(1);
  });

  it('refreshes with exactly one request per interval', async () => {
    httpMock.expectOne(URL_302).flush([SERIALIZED]);
    // Laisse le service publier la réponse avant de stabiliser (sinon la boucle passe inaperçue).
    await Promise.resolve();
    await fixture.whenStable();

    vi.advanceTimersByTime(ARGUMENTS_REFRESH_MS);
    httpMock.expectOne(URL_302).flush([SERIALIZED]);
    // Laisse le service publier la réponse avant de stabiliser (sinon la boucle passe inaperçue).
    await Promise.resolve();
    await fixture.whenStable();

    httpMock.expectNone(URL_302);
  });
});
