import { Component, computed, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faBookOpen, faCircleCheck, faCopy, faPlus, faToggleOff, faToggleOn, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { DemoDialogComponent } from '../demo-dialog.component';
import { SsoDemoBase } from './sso-demo-base';
import { SSO_URLS, type SamlSp } from './sso-demo.store';

type Field = 'name' | 'entityId' | 'acsUrl';

/**
 * SAML Service Providers, working: add an SP (unique Entity ID, full ACS URL),
 * enable and delete, with WorldPosta's IdP details to copy. Ported from
 * user-types-of-worldposta-unified-sign-in/pages/sso/SamlServiceProvidersPage.tsx.
 */
@Component({
  selector: 'app-sso-saml-demo',
  imports: [FaIconComponent, DemoDialogComponent],
  templateUrl: './saml-demo.component.html',
  styleUrls: ['../demo.css', './sso-demo.css'],
})
export class SamlDemoComponent extends SsoDemoBase {
  protected readonly i = { book: faBookOpen, ok: faCircleCheck, copy: faCopy, plus: faPlus, on: faToggleOn, off: faToggleOff, trash: faTrashCan };
  protected readonly urls = SSO_URLS;
  protected readonly sps = this.store.sps;

  protected readonly formOpen = signal(false);
  protected readonly form = signal<Record<Field, string>>({ name: '', entityId: '', acsUrl: '' });
  protected readonly tried = signal(false);
  protected readonly deleting = signal<SamlSp | null>(null);

  protected readonly errors = computed(() => {
    const f = this.form();
    const e: Partial<Record<Field, string>> = {};
    if (!f.name.trim()) e.name = 'Enter a name.';
    if (!f.entityId.trim()) e.entityId = 'Enter the Entity ID from your application.';
    else if (this.store.isEntityIdTaken(f.entityId)) e.entityId = 'This Entity ID is already registered.';
    if (!f.acsUrl.trim()) e.acsUrl = 'Enter the ACS URL from your application.';
    else if (!/^https?:\/\/\S+$/i.test(f.acsUrl.trim())) e.acsUrl = 'Enter a full URL, e.g. https://app.example.com/saml/acs';
    return e;
  });

  protected error(field: Field): string | null {
    return this.tried() ? (this.errors()[field] ?? null) : null;
  }

  protected set(field: Field, value: string): void {
    this.form.update((f) => ({ ...f, [field]: value }));
  }

  protected open(): void {
    this.form.set({ name: '', entityId: '', acsUrl: '' });
    this.tried.set(false);
    this.formOpen.set(true);
  }

  protected save(event: Event): void {
    event.preventDefault();
    this.tried.set(true);
    const first = (['name', 'entityId', 'acsUrl'] as const).find((k) => this.errors()[k]);
    if (first) {
      document.getElementById(`sso-sp-${first}`)?.focus();
      return;
    }
    const f = this.form();
    this.store.addSp({ name: f.name.trim(), entityId: f.entityId.trim(), acsUrl: f.acsUrl.trim() });
    this.formOpen.set(false);
    this.notify(`${f.name.trim()} added. Users can now sign in to it with WorldPosta.`);
  }

  protected toggle(sp: SamlSp): void {
    this.store.toggleSp(sp.id);
    this.notify(`${sp.name} ${sp.enabled ? 'disabled' : 'enabled'}.`);
  }

  protected confirmDelete(): void {
    const sp = this.deleting();
    this.deleting.set(null);
    if (!sp) return;
    this.store.deleteSp(sp.id);
    this.notify(`${sp.name} deleted.`);
  }
}
