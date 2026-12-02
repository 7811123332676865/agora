import { computeOpinionShare, parseDebateSummary } from './parse-debate-summary';
import { SummaryArgument } from '../models/debate-summary';

const DEBATE_1 = `## Synthèse du débat

**Générée le :** 2026-11-29

Le débat oppose les gains de productivité et de bien-être attendus de la semaine de 4 jours (essais britanniques et islandais, moins de stress, moins de trajets) à des craintes d'organisation pour les services continus et de fatigue due à des journées plus longues. Côté pour : productivité stable, santé, impact écologique, temps pour la famille. Côté contre : inéquité entre métiers et journées de 9 à 10 heures.

**Consensus :** Les deux camps font de la qualité de vie au travail un enjeu central ; le désaccord porte sur l'organisation des services continus et sur la fatigue des journées plus longues.

### Arguments pour

- **Une productivité maintenue** (2 contributions) : La semaine de 4 jours ne réduit pas la productivité : les essais au Royaume-Uni montrent qu'on produit autant en moins d'heures, les salariés étant plus efficaces.
- **Moins de stress, plus de bien-être** (2 contributions) : Réduire le temps de travail diminue le stress et les arrêts maladie, et un jour de plus pour la famille et les loisirs améliore le bien-être.
- **Moins de trajets, moins de CO2** (1 contribution) : Un jour de trajet en moins par semaine réduit les émissions de CO2 liées aux déplacements domicile-travail.

### Arguments contre

- **Des journées plus longues et fatigantes** (2 contributions) : Concentrer le temps de travail sur 4 journées plus longues (9 à 10 heures) est plus fatigant que 5 journées normales, notamment pour les parents.
- **Une mesure inéquitable entre métiers** (1 contribution) : Les hôpitaux, les écoles et les commerces ne peuvent pas fermer un jour de plus : la mesure ne profiterait qu'aux métiers de bureau.
`;

const DEBATE_2 = `## Synthèse du débat

**Générée le :** 2026-11-29

Le débat oppose le meilleur bilan carbone de la voiture électrique sur l'ensemble de son cycle de vie, ainsi que la baisse des particules fines et du bruit en ville, à des freins concrets : prix d'achat inaccessible pour les ménages modestes, bornes insuffisantes, extraction du lithium et du cobalt, risque de saturation du réseau électrique. Un contributeur répond que le nombre de bornes publiques double chaque année.

**Consensus :** Les contributeurs reconnaissent largement que l'électrique pollue moins à l'usage ; le désaccord porte sur son coût, la recharge et l'extraction des métaux.

### Arguments pour

- **Un meilleur bilan carbone** (2 contributions) : Sur l'ensemble de son cycle de vie, une voiture électrique émet nettement moins de CO2 qu'une thermique, même avec la fabrication de la batterie.
- **Moins de pollution en ville** (1 contribution) : Plus de pots d'échappement en ville, donc moins de particules fines et moins de bruit.
- **Des bornes en forte croissance** (1 contribution) : Le nombre de bornes publiques double chaque année : le problème de la recharge se résorbe vite.

### Arguments contre

- **Un prix trop élevé** (2 contributions) : Une voiture électrique neuve coûte trop cher pour les ménages modestes, malgré les aides.
- **Un réseau de bornes insuffisant** (1 contribution) : Le réseau de bornes de recharge est insuffisant, surtout en zone rurale et dans les immeubles collectifs.
- **Des métaux problématiques** (1 contribution) : L'extraction du lithium et du cobalt pose de graves problèmes environnementaux et humains.
- **Un réseau électrique sous tension** (1 contribution) : Si tout le monde recharge à 19h, le réseau électrique risque de ne pas tenir la charge.
`;

const DEBATE_3 = `## Synthèse du débat

**Générée le :** 2026-11-29

Le débat oppose les gains du télétravail (concentration, productivité) à ses risques.

**Consensus :** Une organisation mêlant télétravail et journées de présence regroupées est avancée.

### Arguments pour

- **Moins de trajets, plus de productivité** (2 contributions) : Sans temps de transport, les salariés gagnent en concentration.
- **Des économies et moins de pollution** (1 contribution) : On économise plusieurs centaines d'euros par an.
- **Un accès élargi à l'emploi** (1 contribution) : Le télétravail permet d'accéder à des emplois.
- **Des journées de présence regroupées** (1 contribution) : Elles suffisent à maintenir la cohésion d'équipe.

### Arguments contre

- **Une cohésion d'équipe fragilisée** (2 contributions) : L'isolement fragilise la cohésion.
- **Vie pro et vie perso confondues** (1 contribution) : La frontière s'efface.
- **Une atteinte à la vie privée** (1 contribution) : La surveillance à distance porte atteinte à la vie privée.
- **Une injustice entre salariés** (1 contribution) : Tous les métiers ne sont pas télétravaillables.
`;

const DEBATE_4 = `## Synthèse du débat

**Générée le :** 2026-11-29

Le débat oppose les effets jugés néfastes des écrans à des objections sur la méthode.

**Consensus :** Le désaccord porte moins sur les risques des écrans que sur le moyen d'agir.

### Arguments pour

- **Un retard de langage et d'attention** (2 contributions) : Une exposition précoce nuit au langage.
- **Sommeil et santé dégradés** (1 contribution) : Les écrans réduisent le temps de sommeil.
- **Pas de bénéfice éducatif prouvé** (1 contribution) : Aucune étude solide avant 3 ans.

### Arguments contre

- **Une atteinte à la liberté parentale** (2 contributions) : C'est aux familles de fixer les règles.
- **Une interdiction incontrôlable** (1 contribution) : Impossible à contrôler dans la pratique.
- **Des applications éducatives utiles** (1 contribution) : Certaines applications aident à l'apprentissage.
`;

const MINIMAL = `## Synthèse du débat

**Générée le :** 2026-11-29

Résumé.

**Consensus :** Consensus.

### Arguments pour

- **Titre** (1 contribution) : Texte.
`;

function argumentOf(stance: SummaryArgument['stance'], contributionCount: number): SummaryArgument {
  return { stance, title: 't', text: 'x', contributionCount };
}

describe('parseDebateSummary', () => {
  it('parse le débat 1 (valeurs attendues de docs/test/reponse-ia.json)', () => {
    expect(parseDebateSummary(DEBATE_1)).toEqual({
      generatedAt: '2026-11-29',
      summary:
        "Le débat oppose les gains de productivité et de bien-être attendus de la semaine de 4 jours (essais britanniques et islandais, moins de stress, moins de trajets) à des craintes d'organisation pour les services continus et de fatigue due à des journées plus longues. Côté pour : productivité stable, santé, impact écologique, temps pour la famille. Côté contre : inéquité entre métiers et journées de 9 à 10 heures.",
      consensus:
        "Les deux camps font de la qualité de vie au travail un enjeu central ; le désaccord porte sur l'organisation des services continus et sur la fatigue des journées plus longues.",
      arguments: [
        { stance: 'FOR', title: 'Une productivité maintenue', text: "La semaine de 4 jours ne réduit pas la productivité : les essais au Royaume-Uni montrent qu'on produit autant en moins d'heures, les salariés étant plus efficaces.", contributionCount: 2 },
        { stance: 'FOR', title: 'Moins de stress, plus de bien-être', text: 'Réduire le temps de travail diminue le stress et les arrêts maladie, et un jour de plus pour la famille et les loisirs améliore le bien-être.', contributionCount: 2 },
        { stance: 'FOR', title: 'Moins de trajets, moins de CO2', text: 'Un jour de trajet en moins par semaine réduit les émissions de CO2 liées aux déplacements domicile-travail.', contributionCount: 1 },
        { stance: 'AGAINST', title: 'Des journées plus longues et fatigantes', text: 'Concentrer le temps de travail sur 4 journées plus longues (9 à 10 heures) est plus fatigant que 5 journées normales, notamment pour les parents.', contributionCount: 2 },
        { stance: 'AGAINST', title: 'Une mesure inéquitable entre métiers', text: "Les hôpitaux, les écoles et les commerces ne peuvent pas fermer un jour de plus : la mesure ne profiterait qu'aux métiers de bureau.", contributionCount: 1 },
      ],
    });
  });

  it('parse le débat 2 (7 arguments, ordre conservé)', () => {
    const result = parseDebateSummary(DEBATE_2);
    expect(result?.consensus).toBe(
      "Les contributeurs reconnaissent largement que l'électrique pollue moins à l'usage ; le désaccord porte sur son coût, la recharge et l'extraction des métaux.",
    );
    expect(result?.arguments.map((a) => [a.stance, a.title, a.contributionCount])).toEqual([
      ['FOR', 'Un meilleur bilan carbone', 2],
      ['FOR', 'Moins de pollution en ville', 1],
      ['FOR', 'Des bornes en forte croissance', 1],
      ['AGAINST', 'Un prix trop élevé', 2],
      ['AGAINST', 'Un réseau de bornes insuffisant', 1],
      ['AGAINST', 'Des métaux problématiques', 1],
      ['AGAINST', 'Un réseau électrique sous tension', 1],
    ]);
    expect(result?.arguments[1].text).toBe("Plus de pots d'échappement en ville, donc moins de particules fines et moins de bruit.");
  });

  it('parse les formats des débats 3 et 4', () => {
    const debate3 = parseDebateSummary(DEBATE_3);
    expect(debate3?.arguments.length).toBe(8);
    expect(debate3?.arguments.filter((a) => a.stance === 'FOR').length).toBe(4);
    expect(debate3?.arguments[4].title).toBe("Une cohésion d'équipe fragilisée");

    const debate4 = parseDebateSummary(DEBATE_4);
    expect(debate4?.arguments.map((a) => a.contributionCount)).toEqual([2, 1, 1, 2, 1, 1]);
    expect(debate4?.arguments[3].stance).toBe('AGAINST');
  });

  it('accepte le singulier et le pluriel', () => {
    const result = parseDebateSummary(MINIMAL + '- **Autre** (3 contributions) : Texte 2.\n');
    expect(result?.arguments.map((a) => a.contributionCount)).toEqual([1, 3]);
  });

  it('accepte les fins de ligne \\r\\n', () => {
    expect(parseDebateSummary(DEBATE_1.replace(/\n/g, '\r\n'))).toEqual(parseDebateSummary(DEBATE_1));
  });

  it('déséchappe le Markdown dans résumé, consensus, titres et textes', () => {
    const markdown = [
      '## Synthèse du débat',
      '',
      '**Générée le :** 2026-11-29',
      '',
      'Un \\*résumé\\* avec \\_tiret\\_ et \\`code\\` et \\[lien\\] et \\<b>',
      '\\# pas un titre',
      '',
      '**Consensus :** C\\*est \\\\ ok',
      '',
      '### Arguments contre',
      '',
      '- **Titre \\*\\*gras\\*\\* \\_x\\_** (2 contributions) : Texte \\[a\\](b) \\`c\\`',
    ].join('\n');

    expect(parseDebateSummary(markdown)).toEqual({
      generatedAt: '2026-11-29',
      summary: 'Un *résumé* avec _tiret_ et `code` et [lien] et <b>\n# pas un titre',
      consensus: 'C*est \\ ok',
      arguments: [{ stance: 'AGAINST', title: 'Titre **gras** _x_', text: 'Texte [a](b) `c`', contributionCount: 2 }],
    });
  });

  it('lit la date de génération', () => {
    expect(parseDebateSummary(MINIMAL)?.generatedAt).toBe('2026-11-29');
  });

  it('accepte une section de camp absente', () => {
    const onlyAgainst = MINIMAL.replace('### Arguments pour', '### Arguments contre');
    expect(parseDebateSummary(onlyAgainst)?.arguments).toEqual([
      { stance: 'AGAINST', title: 'Titre', text: 'Texte.', contributionCount: 1 },
    ]);
    expect(parseDebateSummary(MINIMAL)?.arguments[0].stance).toBe('FOR');
  });

  it('retourne null pour un Markdown invalide', () => {
    const invalids: string[] = [
      '',
      'Du texte libre',
      MINIMAL.replace('## Synthèse du débat', '# Autre titre'),
      MINIMAL.replace('**Consensus :** Consensus.', 'Consensus.'),
      MINIMAL.replace('Résumé.', ''),
      MINIMAL.replace('Consensus.\n', '\n'),
      MINIMAL.replace('(1 contribution)', '(0 contribution)'),
      MINIMAL.replace('(1 contribution)', '(-1 contributions)'),
      MINIMAL.replace('(1 contribution)', '(1.5 contributions)'),
      MINIMAL.replace('(1 contribution)', '(abc contributions)'),
      MINIMAL.replace('(1 contribution) : Texte.', '(1 contribution) :'),
      MINIMAL.replace('- **Titre**', '- Titre'),
      MINIMAL + 'Une ligne parasite\n',
      MINIMAL.replace('### Arguments pour', '### Arguments pour\n\n### Arguments contre'),
      MINIMAL + '\n### Arguments pour\n\n- **B** (1 contribution) : T.\n',
      MINIMAL.replace('### Arguments pour\n\n- **Titre** (1 contribution) : Texte.\n', ''),
      MINIMAL.replace('### Arguments pour', '### Arguments neutres'),
      MINIMAL.replace('**Générée le :** 2026-11-29\n\n', ''),
      MINIMAL.replace('2026-11-29', '29/11/2026'),
      MINIMAL.replace('2026-11-29', '2026-02-30'),
      MINIMAL.replace('**Générée le :** 2026-11-29\n\nRésumé.\n\n', 'Résumé.\n\n**Générée le :** 2026-11-29\n\n'),
    ];
    for (const markdown of invalids) {
      expect(parseDebateSummary(markdown), markdown).toBeNull();
    }
  });
});

describe('computeOpinionShare', () => {
  it('retourne 0/0 sans contribution', () => {
    expect(computeOpinionShare([])).toEqual({ forCount: 0, againstCount: 0, forPercent: 0, againstPercent: 0 });
  });

  it('pondère par le nombre de contributions (débat 1 : 5 pour, 3 contre)', () => {
    const result = parseDebateSummary(DEBATE_1);
    expect(computeOpinionShare(result?.arguments ?? [])).toEqual({
      forCount: 5,
      againstCount: 3,
      forPercent: 63,
      againstPercent: 37,
    });
  });

  it('arrondit en gardant une somme égale à 100', () => {
    const share = computeOpinionShare([argumentOf('FOR', 1), argumentOf('AGAINST', 2)]);
    expect(share.forPercent).toBe(33);
    expect(share.againstPercent).toBe(67);

    const half = computeOpinionShare([argumentOf('FOR', 1), argumentOf('AGAINST', 1)]);
    expect(half.forPercent + half.againstPercent).toBe(100);
  });

  it('gère un seul camp', () => {
    expect(computeOpinionShare([argumentOf('FOR', 4)])).toEqual({ forCount: 4, againstCount: 0, forPercent: 100, againstPercent: 0 });
    expect(computeOpinionShare([argumentOf('AGAINST', 2)])).toEqual({ forCount: 0, againstCount: 2, forPercent: 0, againstPercent: 100 });
  });
});
