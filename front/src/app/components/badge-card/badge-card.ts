import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Badge } from '../../models/user';

@Component({
  imports: [DatePipe],
  selector: 'app-badge-card',
  templateUrl: './badge-card.html',
})
export class BadgeCard {
  readonly badge = input.required<Badge>();
}
