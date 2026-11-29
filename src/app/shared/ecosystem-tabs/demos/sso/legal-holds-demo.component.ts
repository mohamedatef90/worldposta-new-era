import { Component, computed, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCircleCheck, faGavel, faLock, faLockOpen } from '@fortawesome/free-solid-svg-icons';
import { DemoDialogComponent } from '../demo-dialog.component';
import { SsoDemoBase } from './sso-demo-base';
import type { LegalHold } from './sso-demo.store';

type Filter = 'active' | 'released' | 'all';
const REASON_MAX = 500;

/**
 * Legal Holds, working: place a hold on the tenant's data (reason required),
 * release it, and filter by status. Ported from
 * user-types-of-worldposta-unified-sign-in/pages/sso/LegalHoldsPage.tsx.
 */
@Component({
  selector: 'app-sso-legal-holds-demo',
  imports: [FaIconComponent, DemoDialogComponent],
  templateUrl: './legal-holds-demo.component.html',
  styleUrls: ['../demo.css', './sso-demo.css'],
})
export class LegalHoldsDemoComponent extends SsoDemoBase {
  protected readonly i = { ok: faCircleCheck, gavel: faGavel, lock: faLock, open: faLockOpen };
  protected readonly reasonMax = REASON_MAX;
  protected readonly filters: { id: Filter; label: string }[] = [
    { id: 'active', label: 'Active' },
    { id: 'released', label: 'Released' },
    { id: 'all', label: 'All' },
  ];
  protected readonly filter = signal<Filter>('active');
  protected readonly holds = computed(() => {
    const f = this.filter();
    const all = this.store.holds();
    return f === 'all' ? all : all.filter((h) => (f === 'active' ? !h.releasedAt : !!h.releasedAt));
  });
  protected readonly activeCount = computed(() => this.store.holds().filter((h) => !h.releasedAt).length);

  protected readonly placeOpen = signal(false);
  protected readonly reason = signal('');
  protected readonly reference = signal('');
  protected readonly tried = signal(false);
  protected readonly releasing = signal<LegalHold | null>(null);

  protected open(): void {
    this.reason.set('');
    this.reference.set('');
    this.tried.set(false);
    this.placeOpen.set(true);
  }

  protected place(event: Event): void {
    event.preventDefault();
    this.tried.set(true);
    if (!this.reason().trim()) {
      document.getElementById('sso-lh-reason')?.focus();
      return;
    }
    this.store.placeHold(this.reason().trim(), this.reference().trim());
    this.placeOpen.set(false);
    if (this.filter() === 'released') this.filter.set('active');
    this.notify('Legal hold placed. Held data cannot be deleted until it is released.');
  }

  protected confirmRelease(): void {
    const h = this.releasing();
    this.releasing.set(null);
    if (!h) return;
    this.store.releaseHold(h.id);
    this.notify('Legal hold released.');
  }
}
