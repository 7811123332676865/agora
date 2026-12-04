import { Component, computed, input } from '@angular/core';

export type PasswordRule = {
  id: string;
  label: string;
  pattern: RegExp;
};

export const PASSWORD_RULES: PasswordRule[] = [
  { id: 'uppercase', label: 'Une majuscule', pattern: /[A-Z]/ },
  { id: 'lowercase', label: 'Une minuscule', pattern: /[a-z]/ },
  { id: 'special', label: 'Un caractère spécial', pattern: /[!@#$%^&*()\-_+=.,?;:]/ },
];

export function isStrongPassword(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.pattern.test(password));
}

@Component({
  selector: 'app-password-checklist',
  template: `
    <div
      class="flex flex-col gap-2.5 rounded-[10px] border bg-sand px-4 py-3 text-sm"
      [class]="complete() ? 'border-success' : invalid() ? 'border-danger' : 'border-line'"
    >
      <p class="font-semibold">
        {{ complete() ? 'Toutes les conditions sont remplies' : 'Le mot de passe doit contenir :' }}
      </p>

      <ul class="flex flex-col gap-2 desk:flex-row desk:flex-wrap desk:gap-x-6">
        @for (rule of rules(); track rule.id) {
          <li
            class="flex items-center gap-2.5"
            [class]="rule.met ? 'text-ink' : invalid() ? 'text-danger' : 'text-mute'"
          >
            <span
              class="grid size-5 flex-none place-items-center rounded-full border-2 transition-colors"
              [class]="
                rule.met
                  ? 'border-success bg-success text-surface'
                  : invalid()
                    ? 'border-danger'
                    : 'border-ctl'
              "
              aria-hidden="true"
            >
              @if (rule.met) {
                <svg
                  class="size-3 fill-none stroke-current stroke-[3.5]"
                  viewBox="0 0 24 24"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              }
            </span>
            {{ rule.label }}
            <span class="sr-only">{{ rule.met ? '(remplie)' : '(manquante)' }}</span>
          </li>
        }
      </ul>

      <p class="sr-only" aria-live="polite">
        @if (password()) {
          {{ metCount() }} conditions sur {{ rules().length }} remplies.
        }
      </p>
    </div>
  `,
})
export class PasswordChecklist {
  readonly password = input.required<string>();
  readonly invalid = input(false);

  protected readonly rules = computed(() =>
    PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.pattern.test(this.password()) })),
  );
  protected readonly metCount = computed(() => this.rules().filter((rule) => rule.met).length);
  protected readonly complete = computed(() => this.metCount() === this.rules().length);
}
