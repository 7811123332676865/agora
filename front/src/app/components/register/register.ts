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
import { PasswordChecklist, isStrongPassword } from '../password-checklist/password-checklist';

type Account = {
  pseudo: string;
  email: string;
  password: string;
  confirmation: string;
  termsAccepted: boolean;
};

@Component({
  imports: [AuthLayout, FieldError, FormField, FormRoot, PasswordChecklist, RouterLink],
  selector: 'app-register',
  templateUrl: './register.html',
})
export class Register {
  private readonly router = inject(Router);

  protected readonly account = signal<Account>({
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
        isStrongPassword(value())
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
          await this.router.navigateByUrl('/profile');
        },
      },
    },
  );

  protected readonly passwordsMatch = computed(
    () =>
      this.account().confirmation !== '' && this.account().confirmation === this.account().password,
  );

  protected readonly passwordVisible = signal(false);
  protected readonly confirmationVisible = signal(false);

  protected showError(name: keyof Account): boolean {
    const state = this.registerForm[name]();
    return state.touched() && state.invalid();
  }

  protected continueWithGoogle(): void {
    this.router.navigateByUrl('/profile');
  }
}
