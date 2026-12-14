import { Service, signal } from '@angular/core';
import { ReportTarget } from '../models/report.model';

/** Contient la cible du signalement en cours ; null quand la modale est fermée. */
@Service()
export class ReportDialogService {
  private readonly _target = signal<ReportTarget | null>(null);
  readonly target = this._target.asReadonly();

  open(target: ReportTarget): void {
    this._target.set(target);
  }

  close(): void {
    this._target.set(null);
  }
}