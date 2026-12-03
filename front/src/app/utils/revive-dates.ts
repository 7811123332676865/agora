// Le JSON ne connaît pas le type Date : les dates arrivent sous forme de chaînes.
// Ce helper les retransforme en objets Date pour coller à nos models.

const DATE_FIELDS = [
    'created_at',
    'updated_at',
    'deleted_at',
    'closed_at',
    'summary_timer',
    'registered_at',
    'email_verified_at',
    'last_login_at',
] as const;

// Même forme qu'un model, mais avec des chaînes à la place des Date
export type Serialized<T> = {
    [K in keyof T]: T[K] extends Date | undefined ? string | undefined : T[K];
};

export function reviveDates<T extends object>(raw: Serialized<T>): T {
    const result: Record<string, unknown> = { ...raw };
    for (const field of DATE_FIELDS) {
        const value = result[field];
        if (typeof value === 'string') {
            result[field] = new Date(value);
        }
    }
    return result as T;
}
