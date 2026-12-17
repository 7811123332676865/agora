import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CommentThread, REJECTED_ARGUMENTS_MESSAGE } from './comment-thread';
import { ErrorService } from '../../services/error.service';
import { ARGUMENTS_SCOPE, ArgumentApiService } from '../../services/argument-api.service';
import { COMMENTS_SCOPE, CommentApiService } from '../../services/comment-api.service';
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the arguments of the debate as soon as it is displayed', () => {
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(1);
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledWith('302');
  });

  it('reloads the arguments with the new id when debateId changes', async () => {
    fixture.componentRef.setInput('debateId', '303');
    await fixture.whenStable();
    expect(fakeArgumentApi.getArguments).toHaveBeenCalledTimes(2);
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

    const node = component.threads().find((t) => t.kind === 'argument');
    expect(node?.kind === 'argument' ? node.comments.map((c) => c.publicationId) : []).toEqual(['30201', '30203']);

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
      expect(component.threads().map((t) => t.key)).toEqual(['c:A', 'c:B', 'c:C']);
    });

    it('puts the argument in place of the first merged root (B + C)', () => {
      component.comments.set([A, B, C]);
      fakeArgumentApi.arguments.set([mergeOf('B', 'C')]);
      expect(component.threads().map((t) => t.key)).toEqual(['c:A', 'a:302-1']);
      expect(component.threads().map((t) => t.kind)).toEqual(['comment', 'argument']);
    });

    it('puts the argument in place of the first merged root (A + C)', () => {
      component.comments.set([A, B, C]);
      fakeArgumentApi.arguments.set([mergeOf('A', 'C')]);
      expect(component.threads().map((t) => t.key)).toEqual(['a:302-1', 'c:B']);
      expect(component.threads().map((t) => t.kind)).toEqual(['argument', 'comment']);
    });

    it('gathers the replies of the merged comments under the argument', () => {
      const R1 = makeComment('R1', 'B');
      const R2 = makeComment('R2', 'C');
      component.comments.set([A, B, C, R1, R2]);
      fakeArgumentApi.arguments.set([mergeOf('B', 'C')]);

      const argumentThread = component.threads().find((t) => t.kind === 'argument');
      expect(argumentThread?.children.map((r) => r.key)).toEqual(['c:R1', 'c:R2']);
    });

    it('ignores an argument whose comments are not loaded', () => {
      component.comments.set([A, B]);
      fakeArgumentApi.arguments.set([mergeOf('X', 'Y')]);
      expect(component.threads().map((t) => t.kind)).toEqual(['comment', 'comment']);
      expect(component.threads().map((t) => t.key)).toEqual(['c:A', 'c:B']);
    });

    it('renders the argument as one column and no longer renders merged roots as columns', async () => {
      component.comments.set([A, B, C]);
      fakeArgumentApi.arguments.set([mergeOf('B', 'C')]);
      await fixture.whenStable();

      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelectorAll('app-argument-card')).toHaveLength(1);
      // Colonnes racines : A et l'argument (B + C).
      expect(host.querySelectorAll('section > app-comment-node')).toHaveLength(2);
      expect(host.querySelectorAll('section > app-comment-node > app-argument-card')).toHaveLength(1);
    });
  });

  describe('rejected arguments', () => {
    // Deux commentaires de parents différents : l'argument est rejeté.
    const P1 = makeComment('P1', '302');
    const P2 = makeComment('P2', 'P1');
    const INVALID: MergedArgument = { ...ARGUMENT, argumentId: '302-9', publicationIds: ['P1', 'P2'] };

    beforeEach(() => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('reports the rejected argument and still renders its comments as plain comments', async () => {
      component.comments.set([P1, P2]);
      fakeArgumentApi.arguments.set([INVALID]);
      await fixture.whenStable();

      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelectorAll('app-error-list')[0].textContent).toContain(REJECTED_ARGUMENTS_MESSAGE);
      expect(host.querySelectorAll('app-argument-card')).toHaveLength(0);
      expect(host.querySelectorAll('app-comment')).toHaveLength(2);
      expect(TestBed.inject(ErrorService).forScope(ARGUMENTS_SCOPE)[0].details).toEqual(['302-9']);
    });

    it('reports nothing for a valid argument', async () => {
      component.comments.set([makeComment('30201'), makeComment('30203')]);
      fakeArgumentApi.arguments.set([{ ...ARGUMENT, publicationIds: ['30201', '30203'] }]);
      await fixture.whenStable();

      expect(TestBed.inject(ErrorService).forScope(ARGUMENTS_SCOPE)).toHaveLength(0);
      expect(fixture.nativeElement.querySelectorAll('app-error-list')[0].textContent).not.toContain(
        REJECTED_ARGUMENTS_MESSAGE,
      );
    });

    it('reports the message only once despite several recomputes', async () => {
      component.comments.set([P1, P2]);
      fakeArgumentApi.arguments.set([INVALID]);
      await fixture.whenStable();
      component.comments.set([P1, P2, makeComment('P3')]);
      await fixture.whenStable();
      fakeArgumentApi.arguments.set([{ ...INVALID }]);
      await fixture.whenStable();

      const reported = TestBed.inject(ErrorService).forScope(ARGUMENTS_SCOPE);
      expect(reported).toHaveLength(1);
      expect(reported[0].details).toEqual(['302-9']);
    });
  });

  describe('rejected arguments, progressive load', () => {
    it('calls ErrorService.report once per rejected argument while comments load one by one', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const report = vi.spyOn(TestBed.inject(ErrorService), 'report');
      const P1 = makeComment('P1', '302');
      const P2 = makeComment('P2', 'P1');
      fakeArgumentApi.arguments.set([{ ...ARGUMENT, argumentId: '302-9', publicationIds: ['P1', 'P2'] }]);
      await fixture.whenStable();

      for (const comment of [P1, P2, makeComment('P3'), makeComment('P4'), makeComment('P5')]) {
        component.comments.update((value) => [...value, comment]);
        await fixture.whenStable();
      }

      const calls = report.mock.calls.filter(([, scope]) => scope === ARGUMENTS_SCOPE);
      expect(calls).toHaveLength(1);
      expect(calls[0][0]).toBe('302-9');
    });
  });

  describe('nested rendering', () => {
    it('renders the argument card inside the node of its parent comment (debate 303)', async () => {
      fixture.componentRef.setInput('debateId', '303');
      component.comments.set([
        makeComment('30301', '303'),
        makeComment('30302', '30301'),
        makeComment('30303', '30301'),
        makeComment('30304', '30301'),
        makeComment('30305', '303'),
      ]);
      fakeArgumentApi.arguments.set([{ ...ARGUMENT, argumentId: '303-1', publicationIds: ['30302', '30303'] }]);
      await fixture.whenStable();

      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelectorAll('app-argument-card')).toHaveLength(1);
      // Pas d'argument à la racine : il est imbriqué sous 30301.
      expect(host.querySelectorAll('section > app-comment-node > app-argument-card')).toHaveLength(0);
      const firstRoot = host.querySelector('section > app-comment-node');
      expect(firstRoot?.querySelectorAll('app-comment-node > app-argument-card')).toHaveLength(1);
      expect(firstRoot?.querySelector('app-comment-node[data-depth="1"] > app-argument-card')).not.toBeNull();
    });

    it('renders the 5 argument cards of debate 312', async () => {
      fixture.componentRef.setInput('debateId', '312');
      const links: [string, string][] = [
        ['31201', '312'], ['31202', '312'], ['31203', '312'], ['31204', '312'], ['31205', '312'],
        ['31206', '312'], ['31207', '312'], ['31208', '31201'], ['31209', '31201'], ['31210', '31203'],
        ['31211', '31203'], ['31212', '31203'], ['31213', '31205'], ['31214', '31207'], ['31215', '31206'],
        ['31216', '31206'], ['31217', '31208'], ['31218', '31208'], ['31219', '31208'], ['31220', '31210'],
        ['31221', '31210'], ['31222', '31210'], ['31223', '31207'], ['31224', '31213'], ['31225', '312'],
        ['31226', '31225'], ['31227', '312'], ['31228', '31227'], ['31229', '31209'],
      ];
      component.comments.set(links.map(([id, parentId]) => makeComment(id, parentId)));
      const merge = (argumentId: string, ...ids: string[]): MergedArgument => ({ ...ARGUMENT, argumentId, publicationIds: ids });
      fakeArgumentApi.arguments.set([
        merge('312-1', '31201', '31202'),
        merge('312-2', '31203', '31204'),
        merge('312-3', '31211', '31212'),
        merge('312-4', '31215', '31216'),
        merge('312-5', '31221', '31222'),
      ]);
      await fixture.whenStable();

      expect(fixture.nativeElement.querySelectorAll('app-argument-card')).toHaveLength(5);
    });
  });
});

describe('CommentThread errors', () => {
  const getById = vi.fn<(id: string) => Promise<Comment>>();
  let fixture: ComponentFixture<CommentThread>;

  beforeEach(async () => {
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
});
