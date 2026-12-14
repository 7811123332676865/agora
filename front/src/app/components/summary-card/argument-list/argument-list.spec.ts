import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArgumentList } from './argument-list';
import { SummaryArgument } from '../../../models/debateSummary.model';

const argumentOf = (title: string, contributionCount: number): SummaryArgument => ({
  stance: 'FOR',
  title,
  text: `Texte de ${title}`,
  contributionCount,
});

describe('ArgumentList', () => {
  let fixture: ComponentFixture<ArgumentList>;

  function render(items: readonly SummaryArgument[]): HTMLElement {
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ArgumentList);
  });

  it('affiche le titre et le texte de chaque argument', () => {
    const el = render([argumentOf('Coût', 2), argumentOf('Bruit', 3)]);
    const titles = Array.from(el.querySelectorAll('.argument-title')).map((t) => t.textContent);
    expect(titles).toEqual(['Coût', 'Bruit']);
    expect(el.querySelector('.argument-text')?.textContent).toBe('Texte de Coût');
  });

  it('met le compteur au singulier pour une contribution', () => {
    const el = render([argumentOf('Coût', 1)]);
    expect(el.querySelector('.argument-count')?.textContent?.trim()).toBe(
      '1 contribution fusionnée',
    );
  });

  it("met le compteur au pluriel au-delà d'une contribution", () => {
    const el = render([argumentOf('Coût', 4)]);
    expect(el.querySelector('.argument-count')?.textContent?.trim()).toBe(
      '4 contributions fusionnées',
    );
  });

  it("n'affiche aucun élément pour une liste vide", () => {
    const el = render([]);
    expect(el.querySelector('ul')).not.toBeNull();
    expect(el.querySelectorAll('li').length).toBe(0);
  });
});
