import { Component, inject, output, signal } from '@angular/core';
import { FormField, FormRoot, form, validate } from '@angular/forms/signals';
import { UserService } from '../../../services/user.service';
import { FieldError } from '../../field-error/field-error';

type ExportRequest = {
  debates: boolean;
  comments: boolean;
  settings: boolean;
};

@Component({
  imports: [FieldError, FormField, FormRoot],
  selector: 'app-export-data',
  templateUrl: './export-data.html',
})
export class ExportData {
  protected readonly user = inject(UserService).user;

  readonly closed = output();

  protected readonly sent = signal(false);

  private readonly request = signal<ExportRequest>({
    debates: true,
    comments: true,
    settings: true,
  });

  protected readonly exportForm = form(
    this.request,
    (path) => {
      validate(path, ({ value }) => {
        const { debates, comments, settings } = value();
        return debates || comments || settings
          ? undefined
          : { kind: 'empty', message: 'Sélectionnez au moins un type de données.' };
      });
    },
    {
      submission: {
        action: async () => {
          this.sent.set(true);
        },
      },
    },
  );
}
