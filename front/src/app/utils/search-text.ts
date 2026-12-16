import { TextPart } from '../models/search.model';

const MIN_TERM_LENGTH = 3;

/** Minuscules et sans accents : « Châteaux » devient « chateaux ». */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/** Découpe une recherche en mots utiles : « châteaux de la Loire » devient ['chateaux', 'loire']. */
export function toSearchTerms(query: string): string[] {
  const words = normalize(query).match(/[\p{L}\p{N}]+/gu) ?? [];
  const longWords = words.filter((word) => word.length >= MIN_TERM_LENGTH);
  // Une recherche faite uniquement de mots courts (« IA ») garde tous ses mots
  return [...new Set(longWords.length > 0 ? longWords : words)];
}

/** Découpe un texte pour surligner les mots qui contiennent un terme recherché. */
export function splitByTerms(text: string, terms: readonly string[]): TextPart[] {
  return text
    .split(/([\p{L}\p{M}\p{N}]+)/u)
    .filter((part) => part !== '')
    .map((part) => ({
      text: part,
      match: terms.some((term) => normalize(part).includes(term)),
    }));
}