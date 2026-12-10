import { Component, computed, input, signal } from '@angular/core';
import { Badge } from '../../models/user';
import { BadgeCard } from '../badge-card/badge-card';
import { Modal } from '../modal/modal';

@Component({
  imports: [BadgeCard, Modal],
  selector: 'app-badges',
  templateUrl: './badges.html',
})
export class Badges {
  readonly badges = input.required<Badge[]>();

  protected readonly visible = computed(() => this.badges().slice(0, 5));
  protected readonly hidden = computed(() => this.badges().length - 5);
  protected readonly selected = signal<Badge | null>(null);
}
