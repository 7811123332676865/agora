import { fitRawMarkdown } from './fit-raw-markdown';

describe('fitRawMarkdown', () => {
  it('removes the leading summary heading, already given by the card header', () => {
    expect(fitRawMarkdown('## Synthèse du débat\n\n**Générée le :** 2026-12-03\n')).toBe(
      '**Générée le :** 2026-12-03\n',
    );
  });

  it('moves level 1 and 2 headings down to level 3', () => {
    expect(fitRawMarkdown('# Titre\n\n## Arguments pour')).toBe('### Titre\n\n### Arguments pour');
  });

  it('keeps level 3 headings and deeper ones', () => {
    expect(fitRawMarkdown('### Arguments contre\n\n#### Détail')).toBe(
      '### Arguments contre\n\n#### Détail',
    );
  });

  it('keeps a summary heading that is not the first line', () => {
    expect(fitRawMarkdown('Texte\n\n## Synthèse du débat')).toBe('Texte\n\n### Synthèse du débat');
  });

  it('leaves fenced code blocks untouched', () => {
    const markdown = '```\n## pas un titre\n```\n## Titre';
    expect(fitRawMarkdown(markdown)).toBe('```\n## pas un titre\n```\n### Titre');
  });

  it('does not take a hashtag for a heading', () => {
    expect(fitRawMarkdown('#agora en débat')).toBe('#agora en débat');
  });

  it('returns a text without headings unchanged', () => {
    expect(fitRawMarkdown('Un paragraphe.\n\n- une puce')).toBe('Un paragraphe.\n\n- une puce');
  });
});
