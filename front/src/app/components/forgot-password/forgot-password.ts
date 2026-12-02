import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthLayout } from '../auth-layout/auth-layout';

@Component({
  imports: [AuthLayout, ReactiveFormsModule, RouterLink],
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.pattern(/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/)]],
  });
  protected readonly submitted = signal(false);
  protected readonly notice = signal('');

  protected submit(): void {
    this.submitted.set(true);
    this.notice.set('');
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLInputElement>('#email')?.focus();
      return;
    }
    this.notice.set('L’envoi du lien n’est pas encore disponible.');
  }
}
