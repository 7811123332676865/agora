import { DebateSummaryModel, Stance, SummaryArgument } from '../models/debateSummary.model';

const SUMMARY_HEADING = '## Synthèse du débat';
const GENERATED_PREFIX = '**Générée le :** ';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const CONSENSUS_PREFIX = '**Consensus :** ';
const SECTION_HEADINGS: Record<string, Stance> = {
  '### Arguments pour': 'FOR',
  '### Arguments neutre': 'NEUTRAL',
  '### Arguments contre': 'AGAINST',
};

// Exemple de ligne reconnue :
//   - **Coût des transports** (3 contributions) : Les tarifs pèsent sur le budget des ménages.
// Détail de l'expression :
//   ^- ................ puce Markdown "- " en début de ligne
//   \*\*(...)\*\* ...... titre en gras ; groupe 1 = titre. Le groupe est paresseux (+?) et accepte
//                       soit un caractère échappé (\\. , par ex. \*), soit tout caractère autre
//                       qu'un antislash ([^\\]) : le premier "**" non échappé ferme donc le titre
//   \((\d+) contributions?\) groupe 2 = nombre de contributions, singulier ou pluriel
//   " : " ............ séparateur entre le titre et le texte
//   (.+)$ ............ groupe 3 = texte de l'argument, jusqu'à la fin de la ligne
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

/** Vérifie le format AAAA-MM-JJ et que la date existe réellement (ex. 2026-02-30 est refusée). */
function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Parse la synthèse IA (Markdown recopié par l'IA, validé par le back).
 * Format attendu, lignes vides comprises :
 *   ## Synthèse du débat
 *   **Générée le :** AAAA-MM-JJ
 *   {résumé}
 *   **Consensus :** {consensus}
 *   ### Arguments pour / ### Arguments neutre / ### Arguments contre (puces d'arguments)
 * Chaque section est facultative (au moins une est requise) ; la section neutre l'est donc aussi.
 * Retourne null si le format n'est pas respecté : l'appelant affiche alors le Markdown brut.
 */
export function parseDebateSummary(markdown: string): DebateSummaryModel | null {
  const lines = markdown.replace(/\r\n/g, '\n').trim().split('\n').map((line) => line.trimEnd());

  if (lines[0] !== SUMMARY_HEADING) {
    return null;
  }

  // La première ligne non vide après le titre est la ligne de date.
  const generatedIndex = lines.findIndex((line, index) => index > 0 && line !== '');
  if (generatedIndex < 0 || !lines[generatedIndex].startsWith(GENERATED_PREFIX)) {
    return null;
  }
  const generatedAt = lines[generatedIndex].slice(GENERATED_PREFIX.length).trim();
  if (!isValidIsoDate(generatedAt)) {
    return null;
  }

  const consensusIndex = lines.findIndex((line) => line.startsWith(CONSENSUS_PREFIX));
  if (consensusIndex <= generatedIndex) {
    return null;
  }

  const firstSectionIndex = lines.findIndex((line) => line in SECTION_HEADINGS);
  if (firstSectionIndex >= 0 && firstSectionIndex < consensusIndex) {
    return null;
  }
  const consensusEnd = firstSectionIndex < 0 ? lines.length : firstSectionIndex;

  const summary = unescapeMarkdown(lines.slice(generatedIndex + 1, consensusIndex).join('\n').trim());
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

  return { generatedAt, summary, consensus, arguments: parsedArguments };
}
