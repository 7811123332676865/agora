import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentNode } from './comment-node';
import { UserApiService } from '../../services/user-api.service';
import { Comment } from '../../models/comment.model';
import { MergedArgument } from '../../models/mergedArgument.model';
import { ThreadNode } from '../../models/threadNode.model';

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
  argumentText: 'Un argument fusionné.',
  mergedAt: new Date('2026-12-08T10:00:00.000Z'),
  sharedRelevanceScore: 10,
  publicationIds: ['A', 'B'],
};

function commentNode(id: string, depth: number, children: ThreadNode[] = []): ThreadNode {
  return { kind: 'comment', key: `c:${id}`, depth, comment: makeComment(id), children };
}

describe('CommentNode', () => {
  let fixture: ComponentFixture<CommentNode>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentNode],
      // app-comment charge l'auteur : on le remplace par un faux service.
      providers: [{ provide: UserApiService, useValue: { getById: vi.fn().mockResolvedValue(undefined) } }],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentNode);
  });

  async function render(node: ThreadNode): Promise<HTMLElement> {
    fixture.componentRef.setInput('node', node);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('renders an app-comment for a comment node', async () => {
    const host = await render(commentNode('A', 0));
    expect(host.querySelectorAll('app-comment')).toHaveLength(1);
    expect(host.querySelectorAll('app-argument-card')).toHaveLength(0);
  });

  it('renders an app-argument-card for an argument node', async () => {
    const host = await render({
      kind: 'argument',
      key: 'a:302-1',
      depth: 0,
      argument: ARGUMENT,
      comments: [makeComment('A'), makeComment('B')],
      children: [],
    });
    expect(host.querySelectorAll('app-argument-card')).toHaveLength(1);
    expect(host.querySelectorAll('app-comment')).toHaveLength(0);
  });

  it('renders the children recursively', async () => {
    const host = await render(commentNode('A', 0, [commentNode('B', 1, [commentNode('C', 2)]), commentNode('D', 1)]));
    expect(host.querySelectorAll('app-comment-node')).toHaveLength(3);
    expect(host.querySelectorAll('app-comment')).toHaveLength(4);
  });

  it('exposes the depth to the CSS', async () => {
    const host = await render(commentNode('A', 0, [commentNode('B', 1)]));
    expect(host.querySelector('app-comment-node')?.getAttribute('data-depth')).toBe('1');
  });
});
