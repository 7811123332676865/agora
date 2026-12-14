export type ReportTargetType = 'debate' | 'comment';

export type ReportTarget =
{
    type: ReportTargetType,
    id: string,
    label: string,
};

export type ReportReason =
{
    value: string,
    label: string,
};

// value : code stable (stocké, envoyé au serveur) ; label : texte affiché, modifiable sans risque
export const REPORT_REASONS = [
    { value: 'enfreint_regles', label: 'Enfreint les règles' },
    { value: 'haine', label: 'Haine' },
    { value: 'contenu_illegal', label: 'Contenu illégal' },
    { value: 'abus_mineurs', label: 'Abus ou sexualisation de mineurs' },
    { value: 'harcelement', label: 'Harcèlement' },
    { value: 'informations_personnelles', label: 'Divulgation d’informations personnelles' },
    { value: 'contenu_intime', label: 'Contenu intime' },
    { value: 'transaction_interdite', label: 'Transaction interdite' },
    { value: 'contenu_manipule', label: 'Contenu manipulé' },
    { value: 'droits_auteur', label: 'Violation des droits d’auteur' },
    { value: 'marque_commerce', label: 'Violation de marque de commerce' },
    { value: 'automutilation_suicide', label: 'Automutilation et suicide' },
    { value: 'spam', label: 'Spam' },
] as const satisfies readonly ReportReason[];

// Union de tous les codes : 'enfreint_regles' | 'haine' | ... | 'spam'
export type ReportReasonValue = (typeof REPORT_REASONS)[number]['value'];

export type Report =
{
    reasons: Record<ReportReasonValue, boolean>,
    details: string,
};