import { Component, computed, inject, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  maxLength,
  minLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { AuthLayout } from '../auth-layout/auth-layout';
import { FieldError } from '../field-error/field-error';

const PASSWORD_RULES = [
  { id: 'uppercase', label: 'au moins 1 lettre majuscule (A–Z)', pattern: /[A-Z]/ },
  { id: 'lowercase', label: 'au moins 1 lettre minuscule (a–z)', pattern: /[a-z]/ },
  {
    id: 'special',
    label: 'au moins 1 caractère spécial parmi :',
    pattern: /[!@#$%^&*()\-_+=.,?;:]/,
  },
];

type Account = {
  pseudo: string;
  email: string;
  password: string;
  confirmation: string;
  termsAccepted: boolean;
};

@Component({
  imports: [AuthLayout, FieldError, FormField, FormRoot, RouterLink],
  selector: 'app-register',
  templateUrl: './register.html',
})
export class Register {
  protected readonly router = inject(Router);

  protected readonly specialCharacters = '! @ # $ % ^ & * ( ) - _ + = . , ? ; :';

  private readonly account = signal<Account>({
    pseudo: '',
    email: '',
    password: '',
    confirmation: '',
    termsAccepted: false,
  });

  protected readonly registerForm = form(
    this.account,
    (path) => {
      required(path.pseudo, { message: 'Saisissez un pseudo.' });
      minLength(path.pseudo, 3, { message: 'Le pseudo doit faire au moins 3 caractères.' });
      maxLength(path.pseudo, 20, { message: 'Le pseudo doit faire 20 caractères au plus.' });
      pattern(path.pseudo, /^[^@]*$/, { message: 'Le pseudo ne peut pas contenir « @ ».' });

      required(path.email, { message: 'Saisissez votre adresse e-mail.' });
      pattern(path.email, /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/, {
        message: 'Saisissez une adresse e-mail valide.',
      });

      required(path.password, { message: 'Saisissez un mot de passe.' });
      validate(path.password, ({ value }) =>
        PASSWORD_RULES.every((rule) => rule.pattern.test(value()))
          ? undefined
          : { kind: 'weak', message: 'Le mot de passe ne respecte pas toutes les conditions.' },
      );

      required(path.confirmation, { message: 'Confirmez votre mot de passe.' });
      validate(path.confirmation, ({ value }) =>
        value() === this.account().password
          ? undefined
          : { kind: 'mismatch', message: 'Les deux mots de passe doivent être identiques.' },
      );

      required(path.termsAccepted, {
        message: 'Vous devez accepter les conditions et la politique de confidentialité.',
      });
    },
    {
      submission: {
        action: async () => {
          await this.router.navigate(['/profile']);
        },
      },
    },
  );

  protected readonly password = computed(() => this.account().password);
  protected readonly rules = computed(() =>
    PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.pattern.test(this.password()) })),
  );
  protected readonly metCount = computed(() => this.rules().filter((rule) => rule.met).length);
  protected readonly complete = computed(() => this.metCount() === PASSWORD_RULES.length);
  protected readonly passwordsMatch = computed(
    () => this.account().confirmation !== '' && this.account().confirmation === this.password(),
  );

  protected readonly passwordVisible = signal(false);
  protected readonly confirmationVisible = signal(false);

  /** Un champ s'affiche en erreur une fois touché, comme son message. */
  protected showError(name: keyof Account): boolean {
    const state = this.registerForm[name]();
    return state.touched() && state.invalid();
  }
}
