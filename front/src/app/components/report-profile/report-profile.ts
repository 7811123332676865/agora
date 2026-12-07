import { Component, input, output, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, required } from '@angular/forms/signals';
import { FieldError } from '../field-error/field-error';

type Report = {
  reason: string;
  details: string;
};

@Component({
  imports: [FieldError, FormField, FormRoot],
  selector: 'app-report-profile',
  templateUrl: './report-profile.html',
})
export class ReportProfile {
  readonly pseudo = input.required<string>();
  readonly closed = output();

  protected readonly reasons = [
    { value: 'spam_publicite', label: 'Spam ou publicité' },
    { value: 'harcelement_propos_haineux', label: 'Harcèlement ou propos haineux' },
    { value: 'usurpation_identite', label: 'Usurpation d’identité' },
    { value: 'photo_pseudo_inapproprie', label: 'Photo ou pseudo inapproprié' },
    { value: 'autre', label: 'Autre raison' },
  ];

  protected readonly sent = signal(false);

  private readonly report = signal<Report>({ reason: '', details: '' });

  protected readonly reportForm = form(
    this.report,
    (path) => {
      required(path.reason, { message: 'Choisissez une raison.' });
      maxLength(path.details, 500, { message: '500 caractères maximum.' });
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
