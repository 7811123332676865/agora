const SUMMARY_HEADING = '## Synthèse du débat';

/** Niveau le plus haut permis dans la carte : son en-tête « Synthèse » est un h2. */
const MIN_HEADING_LEVEL = 3;

const ATX_HEADING = /^(#{1,6})(\s|$)/;
const CODE_FENCE = /^\s*(```|~~~)/;

/**
 * Prépare le Markdown brut (parser `null`) pour la carte Synthèse, dont l'en-tête est un h2 :
 * - retire la première ligne si c'est `## Synthèse du débat`, que l'en-tête de la carte remplace ;
 * - fait passer les titres `#` et `##` en `###`, pour garder la hiérarchie des titres (RGAA 9.1) ;
 * - laisse intacts les titres plus profonds et les blocs de code.
 */
export function fitRawMarkdown(markdown: string): string {
  const lines = markdown.split('\n');
  if (lines[0]?.trim() === SUMMARY_HEADING) {
    lines.shift();
  }

  let inCode = false;
  return lines
    .map((line) => {
      if (CODE_FENCE.test(line)) {
        inCode = !inCode;
        return line;
      }
      if (inCode) {
        return line;
      }
      const heading = ATX_HEADING.exec(line);
      if (!heading || heading[1].length >= MIN_HEADING_LEVEL) {
        return line;
      }
      return '#'.repeat(MIN_HEADING_LEVEL) + line.slice(heading[1].length);
    })
    .join('\n')
    .replace(/^\n+/, '');
}
