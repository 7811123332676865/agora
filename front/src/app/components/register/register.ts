import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthLayout } from '../auth-layout/auth-layout';

const PASSWORD_RULES = [
  { id: 'uppercase', label: 'au moins 1 lettre majuscule (A–Z)', pattern: /[A-Z]/ },
  { id: 'lowercase', label: 'au moins 1 lettre minuscule (a–z)', pattern: /[a-z]/ },
  {
    id: 'special',
    label: 'au moins 1 caractère spécial parmi :',
    pattern: /[!@#$%^&*()\-_+=.,?;:]/,
  },
];

function pseudoFormat(control: AbstractControl<string>): ValidationErrors | null {
  const pseudo = control.value.trim();
  return pseudo.length >= 3 && pseudo.length <= 20 && !pseudo.includes('@')
    ? null
    : { pseudo: true };
}

function passwordStrength(control: AbstractControl<string>): ValidationErrors | null {
  return PASSWORD_RULES.every((rule) => rule.pattern.test(control.value)) ? null : { weak: true };
}

function matchesPassword(control: AbstractControl<string>): ValidationErrors | null {
  return control.value === control.parent?.get('password')?.value ? null : { mismatch: true };
}

type FieldName = 'pseudo' | 'email' | 'password' | 'confirmation' | 'termsAccepted';

@Component({
  imports: [AuthLayout, ReactiveFormsModule, RouterLink],
  selector: 'app-register',
  templateUrl: './register.html',
})
export class Register {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly specialCharacters = '! @ # $ % ^ & * ( ) - _ + = . , ? ; :';

  protected readonly form = inject(NonNullableFormBuilder).group({
    pseudo: ['', pseudoFormat],
    email: ['', [Validators.required, Validators.pattern(/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/)]],
    password: ['', [Validators.required, passwordStrength]],
    confirmation: ['', [Validators.required, matchesPassword]],
    termsAccepted: [false, Validators.requiredTrue],
  });

  protected readonly password = toSignal(this.form.controls.password.valueChanges, {
    initialValue: '',
  });
  private readonly confirmation = toSignal(this.form.controls.confirmation.valueChanges, {
    initialValue: '',
  });
  protected readonly rules = computed(() =>
    PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.pattern.test(this.password()) })),
  );
  protected readonly metCount = computed(() => this.rules().filter((rule) => rule.met).length);
  protected readonly complete = computed(() => this.metCount() === PASSWORD_RULES.length);
  protected readonly passwordsMatch = computed(
    () => this.confirmation() !== '' && this.confirmation() === this.password(),
  );

  protected readonly submitted = signal(false);
  protected readonly passwordVisible = signal(false);
  protected readonly confirmationVisible = signal(false);
  protected readonly notice = signal('');

  constructor() {
    this.form.controls.password.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.confirmation.updateValueAndValidity());
  }

  protected showError(name: FieldName): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    this.notice.set('');
    if (this.form.invalid) {
      const names = Object.keys(this.form.controls) as FieldName[];
      const name = names.find((field) => this.form.controls[field].invalid);
      this.host.nativeElement.querySelector<HTMLInputElement>(`#${name}`)?.focus();
      return;
    }
    this.notice.set('La création de compte n’est pas encore disponible.');
  }
}
