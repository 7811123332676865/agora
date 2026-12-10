import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, pattern, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { AuthLayout } from '../auth-layout/auth-layout';
import { FieldError } from '../field-error/field-error';

@Component({
  imports: [AuthLayout, FieldError, FormField, FormRoot, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);

  private readonly credentials = signal({ identifier: '', password: '' });

  protected readonly loginForm = form(
    this.credentials,
    (path) => {
      required(path.identifier, { message: 'Saisissez votre pseudo ou votre e-mail.' });
      pattern(path.identifier, /\S/, { message: 'Saisissez votre pseudo ou votre e-mail.' });
      required(path.password, { message: 'Saisissez votre mot de passe.' });
    },
    {
      submission: {
        action: async () => {
          await this.router.navigateByUrl('/profile');
        },
      },
    },
  );

  protected readonly passwordVisible = signal(false);

  protected continueWithGoogle(): void {
    this.router.navigateByUrl('/profile');
  }
}
