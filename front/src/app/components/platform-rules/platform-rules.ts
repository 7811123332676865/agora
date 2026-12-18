import { ViewportScroller, formatDate } from '@angular/common';
import { Component, LOCALE_ID, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformRules } from '../../models/platform-rules.model';
import { ErrorService } from '../../services/error.service';
import { PlatformRulesService } from '../../services/platform-rules.service';
import { ErrorList } from '../error-list/error-list';

/** Scope des erreurs de la page du règlement dans ErrorService. */
const RULES_SCOPE = 'platform-rules';

@Component({
  imports: [ErrorList, RouterLink],
  selector: 'app-platform-rules',
  styleUrl: './platform-rules.css',
  templateUrl: './platform-rules.html',
})
export class PlatformRulesPage implements OnInit {
  private readonly rulesService = inject(PlatformRulesService);
  private readonly errors = inject(ErrorService);
  private readonly scroller = inject(ViewportScroller);
  private readonly locale = inject(LOCALE_ID);

  protected readonly rulesScope = RULES_SCOPE;
  protected readonly rules = signal<PlatformRules | undefined>(undefined);

  async ngOnInit(): Promise<void> {
    this.errors.clear(RULES_SCOPE);
    try {
      this.rules.set(await this.rulesService.get());
    } catch (error: unknown) {
      this.errors.report(error, RULES_SCOPE, 'Le règlement n’a pas pu être chargé.');
    }
  }

  /** « 2026-11-01 » devient « 1er novembre 2026 » (Angular écrirait « 1 novembre 2026 »). */
  protected longDate(date: string): string {
    return formatDate(date, 'longDate', this.locale).replace(/^1 /, '1er ');
  }

  /** Le routeur ignore un deuxième clic sur le même lien : on défile donc nous-mêmes. */
  protected scrollTo(id: string): void {
    this.scroller.scrollToAnchor(id);
  }
}