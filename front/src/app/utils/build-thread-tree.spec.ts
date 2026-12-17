import { Comment } from '../models/comment.model';
import { MergedArgument } from '../models/mergedArgument.model';
import { ThreadNode } from '../models/threadNode.model';
import { buildThreadTree } from './build-thread-tree';

function makeComment(id: string, parentId: string): Comment {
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

function makeArgument(argumentId: string, ...publicationIds: string[]): MergedArgument {
  return {
    argumentId,
    argumentText: 'Argument ' + argumentId,
    mergedAt: new Date('2026-12-08T10:00:00.000Z'),
    sharedRelevanceScore: 100,
    publicationIds,
  };
}

/** Arbre aplati en lignes "<indentation par profondeur><clé>" : la forme et l'ordre se lisent d'un coup d'œil. */
function outline(nodes: readonly ThreadNode[]): string[] {
  return nodes.flatMap((node) => [`${'  '.repeat(node.depth)}${node.key}`, ...outline(node.children)]);
}

/** Tous les nœuds de l'arbre, à plat. */
function allNodes(nodes: readonly ThreadNode[]): ThreadNode[] {
  return nodes.flatMap((node) => [node, ...allNodes(node.children)]);
}

function findNode(nodes: readonly ThreadNode[], key: string): ThreadNode {
  const found = allNodes(nodes).find((node) => node.key === key);
  if (!found) throw new Error(`Nœud introuvable : ${key}`);
  return found;
}

describe('buildThreadTree', () => {
  describe('roots only (non-regression of comment-thread)', () => {
    const A = makeComment('A', '302');
    const B = makeComment('B', '302');
    const C = makeComment('C', '302');

    it('returns one comment node per root, in order, when there is no argument', () => {
      const { roots, rejected } = buildThreadTree([A, B, C], [], '302');
      expect(roots.map((n) => n.kind)).toEqual(['comment', 'comment', 'comment']);
      expect(roots.map((n) => n.key)).toEqual(['c:A', 'c:B', 'c:C']);
      expect(rejected).toEqual([]);
    });

    it('puts the argument in place of the first merged root (B + C)', () => {
      const { roots } = buildThreadTree([A, B, C], [makeArgument('302-1', 'B', 'C')], '302');
      expect(roots.map((n) => n.key)).toEqual(['c:A', 'a:302-1']);
      expect(roots.map((n) => n.kind)).toEqual(['comment', 'argument']);
    });

    it('puts the argument in place of the first merged root (A + C)', () => {
      const { roots } = buildThreadTree([A, B, C], [makeArgument('302-1', 'A', 'C')], '302');
      expect(roots.map((n) => n.key)).toEqual(['a:302-1', 'c:B']);
      expect(roots.map((n) => n.kind)).toEqual(['argument', 'comment']);
    });

    it('gathers the replies of the merged comments under the argument', () => {
      const R1 = makeComment('R1', 'B');
      const R2 = makeComment('R2', 'C');
      const { roots } = buildThreadTree([A, B, C, R1, R2], [makeArgument('302-1', 'B', 'C')], '302');
      expect(outline(roots)).toEqual(['c:A', 'a:302-1', '  c:R1', '  c:R2']);
    });

    it('ignores an argument whose comments are not loaded', () => {
      const { roots } = buildThreadTree([A, B], [makeArgument('302-1', 'X', 'Y')], '302');
      expect(roots.map((n) => n.key)).toEqual(['c:A', 'c:B']);
    });

    it('associates an argument with its loaded comments only, ignoring unknown ids', () => {
      const comments = [makeComment('30201', '302'), makeComment('30203', '302'), makeComment('99999', '302')];
      const { roots } = buildThreadTree(comments, [makeArgument('302-1', '30203', 'inconnu', '30201')], '302');
      const node = roots[0];
      expect(node.kind).toBe('argument');
      if (node.kind === 'argument') {
        // Ordre d'apparition dans `comments`, pas celui de publicationIds.
        expect(node.comments.map((c) => c.publicationId)).toEqual(['30201', '30203']);
      }
    });

    it('keeps an argument with a single loaded comment', () => {
      const { roots } = buildThreadTree([A, B], [makeArgument('302-1', 'B', 'absent')], '302');
      expect(roots.map((n) => n.key)).toEqual(['c:A', 'a:302-1']);
    });
  });

  describe('debate 303 (argument among replies)', () => {
    // 30301 a trois réponses (30302, 30303 fusionnées, 30304) ; 30305 -> 30306 ; 30307 -> 30308.
    const comments = [
      makeComment('30301', '303'),
      makeComment('30302', '30301'),
      makeComment('30303', '30301'),
      makeComment('30304', '30301'),
      makeComment('30305', '303'),
      makeComment('30306', '30305'),
      makeComment('30307', '303'),
      makeComment('30308', '30307'),
    ];
    const args = [makeArgument('303-1', '30302', '30303')];

    it('replaces the merged replies by one argument where the first one was', () => {
      const { roots } = buildThreadTree(comments, args, '303');
      expect(outline(roots)).toEqual([
        'c:30301',
        '  a:303-1',
        '  c:30304',
        'c:30305',
        '  c:30306',
        'c:30307',
        '  c:30308',
      ]);
    });

    it('does not keep the merged comments as nodes anywhere, only inside the argument', () => {
      const { roots } = buildThreadTree(comments, args, '303');
      const keys = allNodes(roots).map((n) => n.key);
      expect(keys).not.toContain('c:30302');
      expect(keys).not.toContain('c:30303');

      const node = findNode(roots, 'a:303-1');
      expect(node.kind).toBe('argument');
      if (node.kind === 'argument') {
        expect(node.depth).toBe(1);
        expect(node.comments.map((c) => c.publicationId)).toEqual(['30302', '30303']);
      }
    });
  });

  describe('debate 312 (arguments at several depths)', () => {
    const comments = [
      makeComment('31201', '312'),
      makeComment('31202', '312'),
      makeComment('31203', '312'),
      makeComment('31204', '312'),
      makeComment('31205', '312'),
      makeComment('31206', '312'),
      makeComment('31207', '312'),
      makeComment('31208', '31201'),
      makeComment('31209', '31201'),
      makeComment('31210', '31203'),
      makeComment('31211', '31203'),
      makeComment('31212', '31203'),
      makeComment('31213', '31205'),
      makeComment('31214', '31207'),
      makeComment('31215', '31206'),
      makeComment('31216', '31206'),
      makeComment('31217', '31208'),
      makeComment('31218', '31208'),
      makeComment('31219', '31208'),
      makeComment('31220', '31210'),
      makeComment('31221', '31210'),
      makeComment('31222', '31210'),
      makeComment('31223', '31207'),
      makeComment('31224', '31213'),
      makeComment('31225', '312'),
      makeComment('31226', '31225'),
      makeComment('31227', '312'),
      makeComment('31228', '31227'),
      makeComment('31229', '31209'),
    ];
    const args = [
      makeArgument('312-1', '31201', '31202'),
      makeArgument('312-2', '31203', '31204'),
      makeArgument('312-3', '31211', '31212'),
      makeArgument('312-4', '31215', '31216'),
      makeArgument('312-5', '31221', '31222'),
    ];

    it('places every argument where its first comment is, with merged siblings gone', () => {
      const { roots } = buildThreadTree(comments, args, '312');
      expect(outline(roots)).toEqual([
        'a:312-1',
        '  c:31208',
        '    c:31217',
        '    c:31218',
        '    c:31219',
        '  c:31209',
        '    c:31229',
        'a:312-2',
        '  c:31210',
        '    c:31220',
        '    a:312-5',
        '  a:312-3',
        'c:31205',
        '  c:31213',
        '    c:31224',
        'c:31206',
        '  a:312-4',
        'c:31207',
        '  c:31214',
        '  c:31223',
        'c:31225',
        '  c:31226',
        'c:31227',
        '  c:31228',
      ]);
    });

    it('gives a nested comment its real depth under the argument that merged its parent', () => {
      const { roots } = buildThreadTree(comments, args, '312');
      const node = findNode(roots, 'c:31217');
      expect(node.depth).toBe(2);
      const parent = findNode(roots, 'a:312-1');
      expect(parent.children.map((n) => n.key)).toContain('c:31208');
      expect(findNode([parent], 'c:31208').children.map((n) => n.key)).toContain('c:31217');
    });

    it('puts the replies of a nested argument under it, one level deeper and in order', () => {
      const R1 = makeComment('R1', '31211');
      const R2 = makeComment('R2', '31212');
      const { roots } = buildThreadTree([...comments, R1, R2], args, '312');
      const node = findNode(roots, 'a:312-3');
      expect(node.depth).toBe(1);
      expect(node.children.map((n) => n.key)).toEqual(['c:R1', 'c:R2']);
      expect(node.children.map((n) => n.depth)).toEqual([2, 2]);
    });
  });

  describe('argument validation', () => {
    it('rejects the real 312 argument [31208, 31210] (different parents) and keeps both as comment nodes', () => {
      const comments = [
        makeComment('31201', '312'),
        makeComment('31203', '312'),
        makeComment('31205', '312'),
        makeComment('31206', '312'),
        makeComment('31208', '31201'),
        makeComment('31210', '31203'),
        makeComment('31215', '31206'),
        makeComment('31216', '31206'),
      ];
      const args = [makeArgument('312-bad', '31208', '31210'), makeArgument('312-4', '31215', '31216')];
      const { roots, rejected } = buildThreadTree(comments, args, '312');
      expect(rejected).toEqual(['312-bad']);
      expect(outline(roots)).toEqual([
        'c:31201',
        '  c:31208',
        'c:31203',
        '  c:31210',
        'c:31205',
        'c:31206',
        '  a:312-4',
      ]);
    });

    it('rejects the second argument when a comment is already in an accepted one', () => {
      const comments = [makeComment('A', '302'), makeComment('B', '302'), makeComment('C', '302')];
      const args = [makeArgument('302-1', 'A', 'B'), makeArgument('302-2', 'B', 'C')];
      const { roots, rejected } = buildThreadTree(comments, args, '302');
      expect(rejected).toEqual(['302-2']);
      expect(outline(roots)).toEqual(['a:302-1', 'c:C']);
    });

    it('neither displays nor rejects an argument whose ids are all unknown', () => {
      const { roots, rejected } = buildThreadTree([makeComment('A', '302')], [makeArgument('302-1', 'X', 'Y')], '302');
      expect(outline(roots)).toEqual(['c:A']);
      expect(rejected).toEqual([]);
    });

    it('accepts a partially loaded argument whose loaded comments share a parent', () => {
      const comments = [makeComment('A', '302'), makeComment('B', '302')];
      const { roots, rejected } = buildThreadTree(comments, [makeArgument('302-1', 'A', 'B', 'inconnu')], '302');
      expect(outline(roots)).toEqual(['a:302-1']);
      expect(rejected).toEqual([]);
    });

    it('does not let an argument rejected for different parents claim its comments', () => {
      const comments = [makeComment('P1', '302'), makeComment('P2', '302'), makeComment('A', 'P1'), makeComment('B', 'P2')];
      const args = [makeArgument('bad', 'A', 'B'), makeArgument('good', 'A', 'P1x'), makeArgument('good2', 'B')];
      const { roots, rejected } = buildThreadTree(comments, args, '302');
      expect(rejected).toEqual(['bad']);
      expect(outline(roots)).toEqual(['c:P1', '  a:good', 'c:P2', '  a:good2']);
    });
  });

  describe('orphans', () => {
    it('does not reach a comment whose parent is not loaded', () => {
      const comments = [makeComment('A', '302'), makeComment('orphan', 'missing'), makeComment('child', 'orphan')];
      const { roots } = buildThreadTree(comments, [], '302');
      expect(outline(roots)).toEqual(['c:A']);
    });
  });

  describe('keys', () => {
    it('prefixes comments with c: and arguments with a:', () => {
      const comments = [makeComment('X', '302'), makeComment('Y', '302'), makeComment('Z', '302')];
      const { roots } = buildThreadTree(comments, [makeArgument('302-9', 'Y', 'Z')], '302');
      expect(roots.map((n) => n.key)).toEqual(['c:X', 'a:302-9']);
    });
  });
});
