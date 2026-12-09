import { Component, inject, output, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { FieldError } from '../../field-error/field-error';

@Component({
  imports: [FieldError, FormField, FormRoot],
  selector: 'app-delete-account',
  templateUrl: './delete-account.html',
})
export class DeleteAccount {
  private readonly router = inject(Router);

  readonly closed = output();

  private readonly confirmation = signal({ password: '' });

  protected readonly deleteForm = form(
    this.confirmation,
    (path) => {
      required(path.password, { message: 'Saisissez votre mot de passe pour confirmer.' });
    },
    {
      submission: {
        action: async () => {
          this.closed.emit();
          await this.router.navigateByUrl('/login');
        },
      },
    },
  );
}
