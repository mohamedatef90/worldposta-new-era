import { Component, computed, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faBookOpen, faCircleCheck, faCopy, faPlus, faRotate, faToggleOff, faToggleOn, faTrashCan, faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { DemoDialogComponent } from '../demo-dialog.component';
import { SsoDemoBase } from './sso-demo-base';
import { SSO_URLS, type OAuthClient } from './sso-demo.store';

const SUPPORTED_SCOPES = ['openid', 'profile', 'email'];
const split = (value: string) => [...new Set(value.split(/[\s,]+/).map((v) => v.trim()).filter(Boolean))];

/** https://, or http://localhost for development, as the product requires. */
function badRedirects(value: string): string[] {
  return split(value).filter((u) => {
    try {
      const url = new URL(u);
      return !(url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)));
    } catch {
      return true;
    }
  });
}

/**
 * OAuth / OpenID Connect clients, working: create with redirect URI and
 * scope checks, a client secret shown once, Rotate Secret, enable and
 * delete. Ported from user-types-of-worldposta-unified-sign-in/pages/sso/OAuthClientsPage.tsx.
 */
@Component({
  selector: 'app-sso-oauth-clients-demo',
  imports: [FaIconComponent, DemoDialogComponent],
  templateUrl: './oauth-clients-demo.component.html',
  styleUrls: ['../demo.css', './sso-demo.css'],
})
export class OAuthClientsDemoComponent extends SsoDemoBase {
  protected readonly i = {
    book: faBookOpen, ok: faCircleCheck, copy: faCopy, plus: faPlus, rotate: faRotate, on: faToggleOn, off: faToggleOff, trash: faTrashCan, warn: faTriangleExclamation,
  };
  protected readonly urls = SSO_URLS;
  protected readonly clients = this.store.clients;

  protected readonly formOpen = signal(false);
  protected readonly name = signal('');
  protected readonly redirects = signal('');
  protected readonly scopes = signal('');
  protected readonly firstParty = signal(false);
  protected readonly crossTenant = signal(false);
  protected readonly tried = signal(false);

  protected readonly secret = signal<{ title: string; clientId?: string; value: string } | null>(null);
  protected readonly rotating = signal<OAuthClient | null>(null);
  protected readonly deleting = signal<OAuthClient | null>(null);

  protected readonly errors = computed(() => {
    const e: Partial<Record<'name' | 'redirects' | 'scopes', string>> = {};
    if (!this.name().trim()) e.name = 'Enter a name.';
    const bad = badRedirects(this.redirects());
    if (!split(this.redirects()).length) e.redirects = 'Enter at least one redirect URI.';
    else if (bad.length) e.redirects = `Must start with https:// (http://localhost is allowed): ${bad.join(', ')}`;
    const badScopes = split(this.scopes()).filter((s) => !SUPPORTED_SCOPES.includes(s));
    if (badScopes.length) e.scopes = `Not supported: ${badScopes.join(', ')}. Use openid, profile, email.`;
    return e;
  });

  protected error(field: 'name' | 'redirects' | 'scopes'): string | null {
    return this.tried() ? (this.errors()[field] ?? null) : null;
  }

  protected open(): void {
    this.name.set('');
    this.redirects.set('');
    this.scopes.set('');
    this.firstParty.set(false);
    this.crossTenant.set(false);
    this.tried.set(false);
    this.formOpen.set(true);
  }

  protected create(event: Event): void {
    event.preventDefault();
    this.tried.set(true);
    const first = (['name', 'redirects', 'scopes'] as const).find((k) => this.errors()[k]);
    if (first) {
      document.getElementById(`sso-oc-${first}`)?.focus();
      return;
    }
    const { client, secret } = this.store.createClient({
      name: this.name().trim(),
      redirectUris: split(this.redirects()),
      firstParty: this.firstParty(),
      crossTenant: this.crossTenant(),
    });
    this.formOpen.set(false);
    this.secret.set({ title: `Client created: ${client.name}`, clientId: client.clientId, value: secret });
  }

  protected confirmRotate(): void {
    const c = this.rotating();
    this.rotating.set(null);
    if (c) this.secret.set({ title: `New secret for ${c.name}`, value: this.store.rotateSecret() });
  }

  protected closeSecret(): void {
    this.secret.set(null);
    this.notify('Keep the secret on your server only.');
  }

  protected toggle(c: OAuthClient): void {
    this.store.toggleClient(c.id);
    this.notify(`${c.name} ${c.enabled ? 'disabled' : 'enabled'}.`);
  }

  protected confirmDelete(): void {
    const c = this.deleting();
    this.deleting.set(null);
    if (!c) return;
    this.store.deleteClient(c.id);
    this.notify(`${c.name} deleted.`);
  }
}
