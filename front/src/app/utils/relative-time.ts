const UNITS: readonly { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
  { unit: 'year', seconds: 365 * 24 * 3600 },
  { unit: 'month', seconds: 30 * 24 * 3600 },
  { unit: 'day', seconds: 24 * 3600 },
  { unit: 'hour', seconds: 3600 },
  { unit: 'minute', seconds: 60 },
];

/** Date relative en français court (« il y a 3 j »). 'narrow' renvoie « -3 j » (sans « il y a »), d'où 'short'. */
export function relativeTime(date: Date, now: Date = new Date()): string {
  const formatter = new Intl.RelativeTimeFormat('fr', { style: 'short', numeric: 'auto' });
  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diffSeconds);
  for (const { unit, seconds } of UNITS) {
    if (abs >= seconds) {
      return formatter.format(Math.trunc(diffSeconds / seconds), unit);
    }
  }
  return formatter.format(diffSeconds, 'second');
}
