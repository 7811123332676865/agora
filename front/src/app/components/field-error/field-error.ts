import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/** Affiche la première erreur d'un champ, une fois que l'utilisateur l'a touché. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (error(); as error) {
      <p
        class="flex items-start gap-2 text-sm leading-[1.4] font-semibold text-danger"
        role="alert"
      >
        <span
          class="grid size-[18px] flex-none place-items-center rounded-full bg-danger text-xs font-bold text-surface"
          aria-hidden="true"
          >!</span
        >{{ error.message }}
      </p>
    }
  `,
})
export class FieldError {
  readonly field = input.required<FieldTree<unknown>>();

  protected readonly error = computed(() => {
    const state = this.field()();
    return state.touched() ? state.errors()[0] : undefined;
  });
}
