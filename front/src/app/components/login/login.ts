import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthLayout } from '../auth-layout/auth-layout';

@Component({
  imports: [AuthLayout, ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
})
export class Login {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly form = inject(NonNullableFormBuilder).group({
    identifier: ['', [Validators.required, Validators.pattern(/\S/)]],
    password: ['', Validators.required],
    rememberMe: [false],
  });
  protected readonly submitted = signal(false);
  protected readonly passwordVisible = signal(false);
  protected readonly notice = signal('');

  protected showError(name: 'identifier' | 'password'): boolean {
    return this.submitted() && this.form.controls[name].invalid;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.notice.set('');
    if (this.form.invalid) {
      const name = this.form.controls.identifier.invalid ? 'identifier' : 'password';
      this.host.nativeElement.querySelector<HTMLInputElement>(`#${name}`)?.focus();
      return;
    }
    this.notice.set('La connexion n’est pas encore disponible.');
  }
}
