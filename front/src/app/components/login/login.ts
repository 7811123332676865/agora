import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthLayout } from '../auth-layout/auth-layout';

@Component({
  imports: [AuthLayout, ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
})
export class Login {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    identifier: ['', [Validators.required, Validators.pattern(/\S/)]],
    password: ['', Validators.required],
    rememberMe: [false],
  });
  protected readonly submitted = signal(false);
  protected readonly passwordVisible = signal(false);

  protected showError(name: 'identifier' | 'password'): boolean {
    return this.submitted() && this.form.controls[name].invalid;
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      const name = this.form.controls.identifier.invalid ? 'identifier' : 'password';
      this.host.nativeElement.querySelector<HTMLInputElement>(`#${name}`)?.focus();
      return;
    }
    this.router.navigate(['/profil']);
  }
}
