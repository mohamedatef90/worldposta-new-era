import { inject, signal } from '@angular/core';
import { SsoDemoStore } from './sso-demo.store';

/** Toast, clipboard and date helpers the five SSO demos share. */
export abstract class SsoDemoBase {
  protected readonly store = inject(SsoDemoStore);
  protected readonly toast = signal('');
  private toastTimer?: ReturnType<typeof setTimeout>;

  protected notify(text: string): void {
    this.toast.set(text);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(''), 3200);
  }

  protected async copy(text: string, what: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.notify(`${what} copied to the clipboard.`);
    } catch {
      this.notify(`Couldn't reach the clipboard. Select the ${what.toLowerCase()} and copy it.`);
    }
  }

  protected formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  protected formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
}
