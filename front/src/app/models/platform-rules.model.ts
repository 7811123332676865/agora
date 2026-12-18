export type RuleArticle =
{
    number: number,
    title: string,
    paragraphs: string[],
    list?: string[],      // liste a, b, c… après les paragraphes
    closing?: string,     // paragraphe après la liste
};

export type RuleSection =
{
    number: string,       // chiffre romain : « I », « II »…
    title: string,
    articles: RuleArticle[],
};

export type PlatformRules =
{
    version: string,
    effectiveDate: string,   // AAAA-MM-JJ
    updatedAt: string,       // AAAA-MM-JJ
    preamble: string,
    sections: RuleSection[],
};