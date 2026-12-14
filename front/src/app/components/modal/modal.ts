import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';

let nextId = 0;

@Component({
  selector: 'app-modal',
  templateUrl: './modal.html',
})
export class Modal {
  readonly title = input.required<string>();
  readonly open = input(false);
  readonly wide = input(false);
  readonly closed = output();

  protected readonly titleId = `modal-title-${nextId++}`;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.open() && !dialog.open) {
        dialog.showModal();
      } else if (!this.open() && dialog.open) {
        dialog.close();
      }
    });
  }

  protected closeOnBackdrop(event: MouseEvent, dialog: HTMLDialogElement): void {
    if (event.target === dialog) {
      dialog.close();
    }
  }
}
