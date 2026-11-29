import { Component, computed, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faBookOpen, faCircleCheck, faPen, faPlug, faPlus, faToggleOff, faToggleOn, faTrashCan, faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { DemoDialogComponent } from '../demo-dialog.component';
import { SsoDemoBase } from './sso-demo-base';
import { BIND_FORMATS, type AuthSource, type AuthSourceInput, type BindFormat } from './sso-demo.store';

interface Form {
  name: string;
  ldapUrl: string;
  baseDn: string;
  serviceDn: string;
  password: string;
  bindFormat: BindFormat | '';
  priority: string;
  enabled: boolean;
  skipTls: boolean;
}

const EMPTY: Form = { name: '', ldapUrl: '', baseDn: '', serviceDn: '', password: '', bindFormat: '', priority: '0', enabled: true, skipTls: false };
const LDAP_URL = /^ldaps?:\/\/[^\s/:]+(:\d{1,5})?\/?$/i;

/**
 * Auth Sources (AD / LDAP), working: add and edit with the product's
 * validation (LDAPS warning, DC= Base DN), Test Connection, enable and
 * delete. Ported from user-types-of-worldposta-unified-sign-in/pages/sso/AuthSourcesPage.tsx.
 */
@Component({
  selector: 'app-sso-auth-sources-demo',
  imports: [FaIconComponent, DemoDialogComponent],
  templateUrl: './auth-sources-demo.component.html',
  styleUrls: ['../demo.css', './sso-demo.css'],
})
export class AuthSourcesDemoComponent extends SsoDemoBase {
  protected readonly i = {
    book: faBookOpen, ok: faCircleCheck, edit: faPen, plug: faPlug, plus: faPlus, on: faToggleOn, off: faToggleOff, trash: faTrashCan, warn: faTriangleExclamation,
  };
  protected readonly bindFormats = BIND_FORMATS;
  protected readonly sources = computed(() => [...this.store.sources()].sort((a, b) => a.priority - b.priority));
  protected readonly testing = signal<string | null>(null);

  protected readonly formOpen = signal(false);
  protected readonly editing = signal<AuthSource | null>(null);
  protected readonly form = signal<Form>(EMPTY);
  protected readonly submitted = signal(false);
  protected readonly deleting = signal<AuthSource | null>(null);

  protected readonly errors = computed(() => {
    const f = this.form();
    const e: Partial<Record<keyof Form, string>> = {};
    const priority = Number(f.priority);
    if (!f.name.trim()) e.name = 'Enter a name.';
    if (!f.ldapUrl.trim()) e.ldapUrl = 'Enter the LDAP URL.';
    else if (!LDAP_URL.test(f.ldapUrl.trim())) e.ldapUrl = 'Use the form ldaps://host:636.';
    if (!f.baseDn.trim()) e.baseDn = 'Enter the Base DN.';
    else if (f.baseDn.includes('@') || !/(^|,)\s*DC=[^,]+/i.test(f.baseDn)) e.baseDn = 'Use DC=… form, not an e-mail domain.';
    if (!f.serviceDn.trim()) e.serviceDn = 'Enter the service account.';
    if (!this.editing() && !f.password) e.password = 'Enter the service account password.';
    if (!f.bindFormat) e.bindFormat = 'Choose a format.';
    if (!Number.isInteger(priority) || priority < 0 || priority > 999) e.priority = 'Use 0 to 999.';
    return e;
  });
  protected readonly plainLdap = computed(() => this.form().ldapUrl.trim().toLowerCase().startsWith('ldap://'));
  protected readonly bindHint = computed(() => BIND_FORMATS.find((b) => b.value === this.form().bindFormat)?.hint ?? '');

  protected error(field: keyof Form): string | null {
    return this.submitted() ? (this.errors()[field] ?? null) : null;
  }

  protected set<K extends keyof Form>(field: K, value: Form[K]): void {
    this.form.update((f) => ({ ...f, [field]: value }));
  }

  protected open(source: AuthSource | null): void {
    this.editing.set(source);
    this.submitted.set(false);
    this.form.set(source
      ? { name: source.name, ldapUrl: source.ldapUrl, baseDn: source.baseDn, serviceDn: source.serviceDn, password: '', bindFormat: source.bindFormat, priority: String(source.priority), enabled: source.enabled, skipTls: source.skipTls }
      : EMPTY);
    this.formOpen.set(true);
  }

  protected save(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const errs = this.errors();
    const first = (Object.keys(errs) as (keyof Form)[])[0];
    if (first) {
      document.getElementById(`sso-as-${first}`)?.focus();
      return;
    }
    const f = this.form();
    const input: AuthSourceInput = {
      name: f.name.trim(), ldapUrl: f.ldapUrl.trim(), baseDn: f.baseDn.trim(), serviceDn: f.serviceDn.trim(),
      bindFormat: f.bindFormat as BindFormat, priority: Number(f.priority), enabled: f.enabled, skipTls: f.skipTls,
    };
    const editing = this.editing();
    this.store.saveSource(input, editing?.id);
    this.formOpen.set(false);
    this.notify(editing ? `${input.name} updated.` : `${input.name} added. Test the connection next.`);
  }

  protected test(source: AuthSource): void {
    this.testing.set(source.id);
    setTimeout(() => {
      this.store.testSource(source.id);
      this.testing.set(null);
      const result = this.store.sources().find((s) => s.id === source.id)?.lastTest;
      this.notify(result?.ok ? `${source.name}: connected.` : `${source.name}: test failed.`);
    }, 900);
  }

  protected toggle(source: AuthSource): void {
    this.store.toggleSource(source.id);
    this.notify(`${source.name} ${source.enabled ? 'disabled' : 'enabled'}.`);
  }

  protected confirmDelete(): void {
    const s = this.deleting();
    this.deleting.set(null);
    if (!s) return;
    this.store.deleteSource(s.id);
    this.notify(`${s.name} deleted.`);
  }
}
