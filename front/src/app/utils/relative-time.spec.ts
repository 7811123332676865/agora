import { relativeTime as rawRelativeTime } from './relative-time';

// Intl insère des espaces insécables : on les normalise pour comparer.
const relativeTime = (date: Date, now: Date): string => rawRelativeTime(date, now).replace(/\s/g, ' ');

const NOW = new Date('2026-06-15T12:00:00Z');
const ago = (seconds: number): Date => new Date(NOW.getTime() - seconds * 1000);

describe('relativeTime', () => {
  it('secondes', () => {
    expect(relativeTime(ago(30), NOW)).toBe('il y a 30 s');
  });
  it('minutes', () => {
    expect(relativeTime(ago(5 * 60), NOW)).toBe('il y a 5 min');
  });
  it('heures', () => {
    expect(relativeTime(ago(2 * 3600), NOW)).toBe('il y a 2 h');
  });
  it('jours', () => {
    expect(relativeTime(ago(3 * 86400), NOW)).toBe('il y a 3 j');
  });
  it('mois', () => {
    expect(relativeTime(ago(65 * 86400), NOW)).toBe('il y a 2 m.');
  });
  it('années', () => {
    expect(relativeTime(ago(800 * 86400), NOW)).toBe('il y a 2 a');
  });
  it('« hier » avec numeric auto', () => {
    expect(relativeTime(ago(86400), NOW)).toBe('hier');
  });
});
