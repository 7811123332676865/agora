import { Debate } from './debate.model';
import { Forum } from './forum.model';

export type SearchSort = 'relevance' | 'date' | 'popularity';
export type SearchPeriod = 'all' | 'week' | 'month' | 'year';

export type SearchFilters =
{
    sort: SearchSort,
    period: SearchPeriod,
    minComments: number | null,   // null quand le champ est vidé
};

// Endroit où la recherche a trouvé un mot, du plus au moins pertinent
export type SearchMatch = 'title' | 'description' | 'comments';

export type SearchResult =
{
    debate: Debate,
    forumTitle: Forum['title'] | undefined,
    foundIn: SearchMatch,
    score: number,
};

// Morceau de texte, surligné ou non
export type TextPart =
{
    text: string,
    match: boolean,
};