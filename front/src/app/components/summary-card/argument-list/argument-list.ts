import { Component, input } from '@angular/core';
import { SummaryArgument } from '../../../models/debateSummary.model';

/** Liste d'arguments d'une colonne de la synthèse (pour, contre ou neutre). */
@Component({
  selector: 'app-argument-list',
  styleUrl: './argument-list.css',
  templateUrl: './argument-list.html',
})
export class ArgumentList {
  readonly items = input.required<readonly SummaryArgument[]>();
}
