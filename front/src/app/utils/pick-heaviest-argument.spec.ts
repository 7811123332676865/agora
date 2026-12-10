import { MergedArgument } from '../models/mergedArgument.model';
import { pickHeaviestArgument } from './pick-heaviest-argument';

function makeArgument(argumentId: string, sharedRelevanceScore: number, publicationIds: string[]): MergedArgument {
  return {
    argumentId,
    argumentText: `Texte de ${argumentId}`,
    mergedAt: new Date('2026-12-01T10:00:00Z'),
    sharedRelevanceScore,
    publicationIds,
  };
}

describe('pickHeaviestArgument', () => {
  it('renvoie null pour une liste vide', () => {
    expect(pickHeaviestArgument([])).toBeNull();
  });

  it('renvoie l\'unique argument d\'une liste à un élément', () => {
    const only = makeArgument('a1', 0.5, ['p1', 'p2']);
    expect(pickHeaviestArgument([only])).toBe(only);
  });

  it('renvoie le plus lourd quand il est au milieu de la liste', () => {
    const first = makeArgument('a1', 0.2, ['p1', 'p2']);
    const middle = makeArgument('a2', 0.9, ['p3', 'p4']);
    const last = makeArgument('a3', 0.4, ['p5', 'p6']);
    expect(pickHeaviestArgument([first, middle, last])).toBe(middle);
  });

  it('départage une égalité de score par le nombre de publicationIds', () => {
    const fewer = makeArgument('a1', 0.7, ['p1', 'p2']);
    const more = makeArgument('a2', 0.7, ['p3', 'p4', 'p5']);
    expect(pickHeaviestArgument([fewer, more])).toBe(more);
  });

  it('renvoie le premier en cas d\'égalité complète', () => {
    const first = makeArgument('a1', 0.7, ['p1', 'p2']);
    const second = makeArgument('a2', 0.7, ['p3', 'p4']);
    expect(pickHeaviestArgument([first, second])).toBe(first);
  });

  it('ne modifie pas la liste reçue', () => {
    const first = makeArgument('a1', 0.2, ['p1', 'p2']);
    const second = makeArgument('a2', 0.9, ['p3', 'p4']);
    const list = [first, second];
    pickHeaviestArgument(list);
    expect(list).toEqual([first, second]);
    expect(list[0]).toBe(first);
    expect(list[1]).toBe(second);
  });
});
