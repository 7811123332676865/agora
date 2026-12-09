import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, pattern, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { AuthLayout } from '../auth-layout/auth-layout';
import { FieldError } from '../field-error/field-error';

@Component({
  imports: [AuthLayout, FieldError, FormField, FormRoot, RouterLink],
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private readonly router = inject(Router);

  private readonly request = signal({ email: '' });

  protected readonly forgotForm = form(
    this.request,
    (path) => {
      required(path.email, { message: 'Saisissez votre adresse e-mail.' });
      pattern(path.email, /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/, {
        message: 'Saisissez une adresse e-mail valide.',
      });
    },
    {
      submission: {
        action: async () => {
          await this.router.navigateByUrl('/login');
        },
      },
    },
  );
}
