import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';

let nextId = 0;

/** App tiles shown after the demo sign-in, with their Posta Workspace logos. */
const APPS = [
  ['Posta Mail', 'posta-mail'],
  ['Posta Drive', 'posta-drive'],
  ['Posta Link', 'posta-link'],
  ['Posta Calendar', 'posta-calendar'],
  ['Posta Note', 'posta-note'],
  ['Posta Form', 'posta-form'],
  ['Posta Studio', 'posta-studio'],
  ['Posta Office', 'posta-office'],
] as const;

/**
 * A hands-on copy of the WorldPosta sign-in page. Any email and password
 * open a small WorldPosta SSO dashboard. Nothing leaves the page: the form
 * only changes local state.
 */
@Component({
  selector: 'app-signin-demo',
  templateUrl: './signin-demo.component.html',
  styleUrl: './signin-demo.component.css',
})
export class SigninDemoComponent {
  /** Describes the demo for screen readers. */
  readonly label = input.required<string>();

  protected readonly uid = `sd-${nextId++}`;
  protected readonly apps = APPS;
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);
  protected readonly error = signal('');
  protected readonly hint = signal(false);
  protected readonly signedIn = signal(false);
  protected readonly method = signal<'password' | 'passkey'>('password');

  private readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('emailInput');
  private readonly welcome = viewChild<ElementRef<HTMLElement>>('welcome');

  /** `emma.clarke@acme.com` becomes `Emma`; empty or odd input falls back to `there`. */
  protected readonly name = computed(() => {
    const first = this.email().trim().split('@')[0].split(/[._\-+\s]+/).find((w) => /\p{L}/u.test(w)) ?? '';
    return first ? first.charAt(0).toLocaleUpperCase() + first.slice(1).toLocaleLowerCase() : 'there';
  });

  protected readonly initials = computed(() => {
    const parts = this.email().trim().split('@')[0].split(/[._\-+\s]+/).filter((w) => /\p{L}/u.test(w));
    const letters = parts.slice(0, 2).map((w) => w.charAt(0).toLocaleUpperCase()).join('');
    return letters || 'WP';
  });

  protected onEmail(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
    this.error.set('');
  }

  protected onPassword(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
    this.error.set('');
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.email().trim() || !this.password()) {
      this.error.set('Type any email and any password to try it.');
      return;
    }
    this.open('password');
  }

  protected passkey(): void {
    if (!this.email().trim()) this.email.set('emma.clarke@acme.com');
    this.open('passkey');
  }

  protected signOut(): void {
    this.signedIn.set(false);
    this.password.set('');
    this.showPassword.set(false);
    setTimeout(() => this.emailInput()?.nativeElement.focus());
  }

  private open(method: 'password' | 'passkey'): void {
    this.method.set(method);
    this.hint.set(false);
    this.signedIn.set(true);
    setTimeout(() => this.welcome()?.nativeElement.focus());
  }
}
