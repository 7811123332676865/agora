import { Component, computed, input, output, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, validate } from '@angular/forms/signals';
import { FieldError } from '../field-error/field-error';
import {
  REPORT_REASONS,
  Report,
  ReportReasonValue,
  ReportTarget,
} from '../../models/report.model';

// Construit { enfreint_regles: false, haine: false, ... } à partir de la liste
function uncheckedReasons(): Record<ReportReasonValue, boolean> {
  return Object.fromEntries(REPORT_REASONS.map((r) => [r.value, false])) as Record<
    ReportReasonValue,
    boolean
  >;
}

// Compteur partagé par toutes les instances : garantit des ids uniques dans la page
let nextId = 0;

@Component({
  imports: [FieldError, FormField, FormRoot],
  selector: 'app-report-content',
  templateUrl: './report-content.html',
})
export class ReportContent {
  readonly target = input.required<ReportTarget>();
  readonly closed = output();

  protected readonly uid = nextId++;

  // Même liste pour un débat et un commentaire
  protected readonly reasons = REPORT_REASONS;

  protected readonly targetText = computed(() =>
    this.target().type === 'debate' ? 'le débat' : 'le commentaire de',
  );

  // Inutilisé pour l'instant : servira à afficher un message de confirmation après l'envoi
  protected readonly sent = signal(false);

  private readonly report = signal<Report>({ reasons: uncheckedReasons(), details: '' });

  protected readonly reportForm = form(
    this.report,
    (path) => {
      // Au moins une case cochée (même principe que dans ExportData)
      validate(path.reasons, ({ value }) =>
        Object.values(value()).some((checked) => checked)
          ? undefined
          : { kind: 'empty', message: 'Choisissez au moins une raison.' },
      );
      maxLength(path.details, 500, { message: '500 caractères maximum.' });
    },
    {
      submission: {
        // Appelée seulement si le formulaire est valide (formRoot vérifie avant)
        action: async () => {
          // TODO : envoyer le signalement au futur report-api.service
          // (en attente des critères de sécurité de la story)
        },
      },
    },
  );
}