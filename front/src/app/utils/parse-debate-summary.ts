import { DebateSummary, OpinionShare, Stance, SummaryArgument } from '../models/debate-summary';

const SUMMARY_HEADING = '## Synthèse du débat';
const CONSENSUS_PREFIX = '**Consensus :** ';
const SECTION_HEADINGS: Record<string, Stance> = {
  '### Arguments pour': 'FOR',
  '### Arguments contre': 'AGAINST',
};

// - **{title}** ({n} contribution(s)) : {text}
// Le titre accepte les caractères échappés (\*, \_ ...) ; le premier "** (" non échappé le termine.
const ARGUMENT_LINE = /^- \*\*((?:\\.|[^\\])+?)\*\* \((\d+) contributions?\) : (.+)$/;

/** Retire l'échappement Markdown posé par le back : \X devient X. */
function unescapeMarkdown(value: string): string {
  return value.replace(/\\([\\*_`[\]<#])/g, '$1');
}

function parseArgumentLine(line: string, stance: Stance): SummaryArgument | null {
  const match = ARGUMENT_LINE.exec(line);
  if (!match) {
    return null;
  }
  const contributionCount = Number(match[2]);
  const title = unescapeMarkdown(match[1].trim());
  const text = unescapeMarkdown(match[3].trim());
  if (!Number.isInteger(contributionCount) || contributionCount < 1 || !title || !text) {
    return null;
  }
  return { stance, title, text, contributionCount };
}

/**
 * Parse la synthèse IA (Markdown produit par le back).
 * Retourne null si le format n'est pas respecté : l'appelant affiche alors le Markdown brut.
 */
export function parseDebateSummary(markdown: string): DebateSummary | null {
  const lines = markdown.replace(/\r\n/g, '\n').trim().split('\n').map((line) => line.trimEnd());

  if (lines[0] !== SUMMARY_HEADING) {
    return null;
  }

  const consensusIndex = lines.findIndex((line) => line.startsWith(CONSENSUS_PREFIX));
  if (consensusIndex < 0) {
    return null;
  }

  const firstSectionIndex = lines.findIndex((line) => line in SECTION_HEADINGS);
  if (firstSectionIndex >= 0 && firstSectionIndex < consensusIndex) {
    return null;
  }
  const consensusEnd = firstSectionIndex < 0 ? lines.length : firstSectionIndex;

  const summary = unescapeMarkdown(lines.slice(1, consensusIndex).join('\n').trim());
  const consensusLines = [
    lines[consensusIndex].slice(CONSENSUS_PREFIX.length),
    ...lines.slice(consensusIndex + 1, consensusEnd),
  ];
  const consensus = unescapeMarkdown(consensusLines.join('\n').trim());
  if (!summary || !consensus) {
    return null;
  }

  const parsedArguments: SummaryArgument[] = [];
  const seenStances = new Set<Stance>();
  let currentStance: Stance | null = null;
  let currentSectionIsEmpty = true;

  for (const line of lines.slice(consensusEnd)) {
    if (line === '') {
      continue;
    }
    if (line in SECTION_HEADINGS) {
      const stance = SECTION_HEADINGS[line];
      const previousSectionIsEmpty = currentStance !== null && currentSectionIsEmpty;
      if (seenStances.has(stance) || previousSectionIsEmpty) {
        return null;
      }
      seenStances.add(stance);
      currentStance = stance;
      currentSectionIsEmpty = true;
      continue;
    }
    if (currentStance === null) {
      return null;
    }
    const argument = parseArgumentLine(line, currentStance);
    if (!argument) {
      return null;
    }
    parsedArguments.push(argument);
    currentSectionIsEmpty = false;
  }

  if (parsedArguments.length === 0 || currentSectionIsEmpty) {
    return null;
  }

  return { summary, consensus, arguments: parsedArguments };
}

/** Répartition POUR / CONTRE pondérée par le nombre de contributions (pourcentages entiers, somme = 100). */
export function computeOpinionShare(summaryArguments: SummaryArgument[]): OpinionShare {
  let forCount = 0;
  let againstCount = 0;
  for (const argument of summaryArguments) {
    if (argument.stance === 'FOR') {
      forCount += argument.contributionCount;
    } else {
      againstCount += argument.contributionCount;
    }
  }

  const total = forCount + againstCount;
  if (total === 0) {
    return { forCount, againstCount, forPercent: 0, againstPercent: 0 };
  }

  const forPercent = Math.round((forCount / total) * 100);
  return { forCount, againstCount, forPercent, againstPercent: 100 - forPercent };
}
