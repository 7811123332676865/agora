export type TextSection =
{
    title: string,
    level?: 3,              // 3 : sous-titre (h3) ; absent : titre de partie (h2)
    paragraphs?: string[],
    list?: string[],        // liste à puces, après les paragraphes
};

export type TextPage =
{
    title: string,
    updatedAt: string,      // AAAA-MM-JJ
    sections: TextSection[],
};