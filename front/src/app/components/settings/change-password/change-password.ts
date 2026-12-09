import { Component, output, signal } from '@angular/core';
import { FormField, FormRoot, form, required, validate } from '@angular/forms/signals';
import { FieldError } from '../../field-error/field-error';
import { PasswordChecklist, isStrongPassword } from '../../password-checklist/password-checklist';

@Component({
  imports: [FieldError, FormField, FormRoot, PasswordChecklist],
  selector: 'app-change-password',
  templateUrl: './change-password.html',
})
export class ChangePassword {
  readonly closed = output();

  protected readonly passwords = signal({ current: '', next: '', confirmation: '' });
  protected readonly passwordsVisible = signal(false);

  protected readonly passwordForm = form(
    this.passwords,
    (path) => {
      required(path.current, { message: 'Saisissez votre mot de passe actuel.' });

      required(path.next, { message: 'Saisissez un nouveau mot de passe.' });
      validate(path.next, ({ value }) =>
        isStrongPassword(value())
          ? undefined
          : { kind: 'weak', message: 'Le mot de passe ne respecte pas toutes les conditions.' },
      );
      validate(path.next, ({ value }) =>
        value() !== this.passwords().current
          ? undefined
          : { kind: 'same', message: 'Choisissez un mot de passe différent de l’actuel.' },
      );

      required(path.confirmation, { message: 'Confirmez le nouveau mot de passe.' });
      validate(path.confirmation, ({ value }) =>
        value() === this.passwords().next
          ? undefined
          : { kind: 'mismatch', message: 'Les deux mots de passe doivent être identiques.' },
      );
    },
    {
      submission: {
        action: async () => {
          this.closed.emit();
        },
      },
    },
  );
}
