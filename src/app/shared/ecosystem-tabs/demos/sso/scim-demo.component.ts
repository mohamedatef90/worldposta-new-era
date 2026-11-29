import { Component, computed, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faBookOpen, faCircleCheck, faCircleXmark, faCopy, faPlug, faPlus, faToggleOff, faToggleOn, faTrashCan, faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { faGoogle } from '@fortawesome/free-brands-svg-icons';
import { DemoDialogComponent } from '../demo-dialog.component';
import { SsoDemoBase } from './sso-demo-base';
import { SSO_URLS, type AppType, type ProvisionedApp, type ScimToken } from './sso-demo.store';

type View = 'receive' | 'send';

interface AppForm {
  type: AppType;
  name: string;
  url: string;
  credential: string;
  pushAll: boolean;
}

const EMPTY_APP: AppForm = { type: 'scim', name: '', url: '', credential: '', pushAll: true };

/** Parses a Google service account key the way the product checks it. */
function googleKeyEmail(json: string): { email?: string; error?: string } {
  try {
    const key = JSON.parse(json);
    if (key?.type !== 'service_account') return { error: 'This is not a service account key.' };
    if (!key.client_email || !key.private_key) return { error: 'The key is missing client_email or private_key.' };
    return { email: String(key.client_email) };
  } catch {
    return { error: 'Paste the whole JSON key file, from { to }.' };
  }
}

/**
 * SCIM, working: "Receive users" (create a bearer token shown once, revoke)
 * and "Send users to apps" (add a SCIM or Google app, test, turn on only after
 * a passing test). Ported from user-types-of-worldposta-unified-sign-in/pages/sso/ScimPage.tsx.
 */
@Component({
  selector: 'app-sso-scim-demo',
  imports: [FaIconComponent, DemoDialogComponent],
  templateUrl: './scim-demo.component.html',
  styleUrls: ['../demo.css', './sso-demo.css'],
})
export class ScimDemoComponent extends SsoDemoBase {
  protected readonly i = {
    book: faBookOpen, ok: faCircleCheck, bad: faCircleXmark, copy: faCopy, plug: faPlug, plus: faPlus, on: faToggleOn, off: faToggleOff,
    trash: faTrashCan, warn: faTriangleExclamation, google: faGoogle,
  };
  protected readonly urls = SSO_URLS;
  protected readonly views: { id: View; label: string }[] = [
    { id: 'receive', label: 'Receive users' },
    { id: 'send', label: 'Send users to apps' },
  ];
  protected readonly view = signal<View>('receive');

  /* ---------- Receive: tokens ---------- */
  protected readonly tokens = this.store.tokens;
  protected readonly tokenOpen = signal(false);
  protected readonly tokenName = signal('');
  protected readonly tokenTried = signal(false);
  protected readonly minted = signal<string | null>(null);
  protected readonly revoking = signal<ScimToken | null>(null);

  protected openToken(): void {
    this.tokenName.set('');
    this.tokenTried.set(false);
    this.minted.set(null);
    this.tokenOpen.set(true);
  }

  protected createToken(event: Event): void {
    event.preventDefault();
    this.tokenTried.set(true);
    if (!this.tokenName().trim()) return;
    this.minted.set(this.store.createToken(this.tokenName().trim()));
  }

  protected closeToken(): void {
    const created = this.minted();
    this.tokenOpen.set(false);
    this.minted.set(null);
    if (created) this.notify('SCIM token created.');
  }

  protected confirmRevoke(): void {
    const t = this.revoking();
    this.revoking.set(null);
    if (!t) return;
    this.store.revokeToken(t.id);
    this.notify(`${t.name} revoked.`);
  }

  /* ---------- Send: app provisioning ---------- */
  protected readonly apps = this.store.apps;
  protected readonly appOpen = signal(false);
  protected readonly app = signal<AppForm>(EMPTY_APP);
  protected readonly appTried = signal(false);
  protected readonly testing = signal(false);
  protected readonly testResult = signal<{ ok: boolean; text: string } | null>(null);
  protected readonly checking = signal<string | null>(null);
  protected readonly removing = signal<ProvisionedApp | null>(null);

  protected readonly appErrors = computed(() => {
    const f = this.app();
    const e: Partial<Record<'name' | 'url' | 'credential', string>> = {};
    if (!f.name.trim()) e.name = 'Enter a name.';
    if (f.type === 'scim') {
      if (!/^https:\/\/\S+$/i.test(f.url.trim())) e.url = 'Enter the full https:// address from the app.';
      if (!f.credential.trim()) e.credential = 'Paste the token from the app.';
    } else if (!f.credential.trim()) {
      e.credential = 'Paste the service account JSON key.';
    } else {
      const parsed = googleKeyEmail(f.credential);
      if (parsed.error) e.credential = parsed.error;
    }
    return e;
  });

  protected appError(field: 'name' | 'url' | 'credential'): string | null {
    return this.appTried() ? (this.appErrors()[field] ?? null) : null;
  }

  protected setApp<K extends keyof AppForm>(field: K, value: AppForm[K]): void {
    this.app.update((f) => ({ ...f, [field]: value, ...(field === 'type' ? { credential: '' } : {}) }));
    if (field !== 'name' && field !== 'pushAll') this.testResult.set(null);
  }

  protected openApp(): void {
    this.app.set(EMPTY_APP);
    this.appTried.set(false);
    this.testResult.set(null);
    this.appOpen.set(true);
  }

  /** The modal's own Test connection: checks the credential before saving. */
  protected testCredential(): void {
    const e = this.appErrors();
    if (e.url || e.credential) {
      this.appTried.set(true);
      return;
    }
    this.testing.set(true);
    this.testResult.set(null);
    setTimeout(() => {
      this.testing.set(false);
      const f = this.app();
      const ok = f.type === 'google' || f.credential.trim().length >= 16;
      this.testResult.set(ok
        ? { ok: true, text: 'Connected. Save, then turn the connection on.' }
        : { ok: false, text: 'The app rejected the token (401 Unauthorized).' });
    }, 900);
  }

  protected saveApp(event: Event): void {
    event.preventDefault();
    this.appTried.set(true);
    const e = this.appErrors();
    const first = (['name', 'url', 'credential'] as const).find((k) => e[k]);
    if (first) {
      document.getElementById(`sso-app-${first}`)?.focus();
      return;
    }
    const f = this.app();
    const result = this.testResult();
    this.store.addApp({
      type: f.type,
      name: f.name.trim(),
      endpoint: f.type === 'google' ? googleKeyEmail(f.credential).email ?? 'Google' : f.url.trim(),
      pushAll: f.pushAll,
      users: f.pushAll ? 8 : 0,
      connection: result ? (result.ok ? 'connected' : 'failed') : 'untested',
      lastCheckAt: result ? new Date().toISOString() : undefined,
    });
    this.appOpen.set(false);
    this.notify(`${f.name.trim()} added. Turn it on once the test passes.`);
  }

  protected testApp(a: ProvisionedApp): void {
    this.checking.set(a.id);
    setTimeout(() => {
      this.store.testApp(a.id);
      this.checking.set(null);
      this.notify(`${a.name}: connected.`);
    }, 900);
  }

  protected toggleApp(a: ProvisionedApp): void {
    this.store.toggleApp(a.id);
    this.notify(`${a.name} turned ${a.enabled ? 'off' : 'on'}.`);
  }

  protected confirmRemove(): void {
    const a = this.removing();
    this.removing.set(null);
    if (!a) return;
    this.store.deleteApp(a.id);
    this.notify(`${a.name} removed. Accounts already in the app stay as they are.`);
  }

  protected status(a: ProvisionedApp): { label: string; tone: 'good' | 'bad' | '' } {
    if (a.connection === 'failed') return { label: 'Error', tone: 'bad' };
    if (a.enabled) return { label: 'On', tone: 'good' };
    return { label: a.connection === 'untested' ? 'Off · not tested' : 'Off', tone: '' };
  }
}
