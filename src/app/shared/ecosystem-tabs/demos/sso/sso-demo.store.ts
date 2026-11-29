import { Service, signal } from '@angular/core';

/**
 * Demo data for the WorldPosta Account SSO pages: Auth Sources, SCIM, OAuth
 * Clients, SAML Service Providers and Legal Holds. Ported from
 * user-types-of-worldposta-unified-sign-in/pages/sso (data.ts), which mirrors
 * the production identity admin. Everything is fictional and stays in the
 * browser; secrets are generated with crypto.getRandomValues and shown once.
 */

const ago = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString();
const BASE = 'https://adminserver.worldposta.com';

export const SSO_URLS = {
  scimBase: `${BASE}/scim/v2`,
  issuer: BASE,
  discovery: `${BASE}/.well-known/openid-configuration`,
  samlMetadata: `${BASE}/saml/metadata`,
  samlEntityId: `${BASE}/saml`,
  samlSso: `${BASE}/saml/sso`,
} as const;

/* ------------------------------ Auth Sources ------------------------------ */

export type BindFormat = 'upn' | 'samaccountname' | 'dn';

export interface AuthSource {
  readonly id: string;
  readonly name: string;
  readonly ldapUrl: string;
  readonly baseDn: string;
  readonly serviceDn: string;
  readonly bindFormat: BindFormat;
  readonly priority: number;
  readonly enabled: boolean;
  readonly skipTls: boolean;
  readonly lastTest?: { readonly ok: boolean; readonly at: string; readonly error?: string };
}

export type AuthSourceInput = Omit<AuthSource, 'id' | 'lastTest'>;

export const BIND_FORMATS: readonly { value: BindFormat; label: string; hint: string }[] = [
  { value: 'upn', label: 'UPN (user@yourcompany.com)', hint: 'Users sign in with an email equal to their AD userPrincipalName.' },
  { value: 'samaccountname', label: 'sAMAccountName', hint: 'The part before @ is their Windows logon name.' },
  { value: 'dn', label: 'DN (non-AD LDAP)', hint: 'For non-AD LDAP servers: uid=<email>,<Base DN>.' },
];

/* ---------------------------------- SCIM ---------------------------------- */

export interface ScimToken {
  readonly id: string;
  readonly name: string;
  readonly createdAt: string;
  readonly lastUsedAt?: string;
}

export type AppType = 'scim' | 'google';
export type Connection = 'untested' | 'connected' | 'failed';

export interface ProvisionedApp {
  readonly id: string;
  readonly type: AppType;
  readonly name: string;
  readonly endpoint: string;
  readonly pushAll: boolean;
  readonly users: number;
  readonly enabled: boolean;
  readonly connection: Connection;
  readonly lastCheckAt?: string;
}

/* ------------------------------ OAuth Clients ----------------------------- */

export interface OAuthClient {
  readonly id: string;
  readonly name: string;
  readonly clientId: string;
  readonly redirectUris: readonly string[];
  readonly enabled: boolean;
  readonly firstParty: boolean;
  readonly crossTenant: boolean;
  readonly createdAt: string;
}

/* -------------------------- SAML Service Providers ------------------------ */

export interface SamlSp {
  readonly id: string;
  readonly name: string;
  readonly entityId: string;
  readonly acsUrl: string;
  readonly enabled: boolean;
  readonly createdAt: string;
}

/* ------------------------------- Legal Holds ------------------------------ */

export interface LegalHold {
  readonly id: string;
  readonly reason: string;
  readonly reference: string;
  readonly placedAt: string;
  readonly placedBy: string;
  readonly releasedAt?: string;
}

/* --------------------------------- Helpers -------------------------------- */

function hex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'app';

@Service()
export class SsoDemoStore {
  private readonly sourceList = signal<AuthSource[]>([
    { id: 'as1', name: 'Head Office AD', ldapUrl: 'ldaps://dc01.example.com:636', baseDn: 'DC=example,DC=com', serviceDn: 'svc-worldposta@example.com', bindFormat: 'upn', priority: 10, enabled: true, skipTls: false, lastTest: { ok: true, at: ago(26) } },
    { id: 'as2', name: 'Branch LDAP', ldapUrl: 'ldaps://ldap.branch.example.com:636', baseDn: 'OU=Staff,DC=branch,DC=example,DC=com', serviceDn: 'CN=svc-worldposta,DC=branch,DC=example,DC=com', bindFormat: 'dn', priority: 20, enabled: false, skipTls: true },
  ]);
  private readonly tokenList = signal<ScimToken[]>([
    { id: 't1', name: 'Okta production', createdAt: ago(24 * 88), lastUsedAt: ago(2) },
    { id: 't2', name: 'Entra ID pilot', createdAt: ago(24 * 9) },
  ]);
  private readonly appList = signal<ProvisionedApp[]>([
    { id: 'p1', type: 'scim', name: 'Datadog', endpoint: 'https://app.datadoghq.com/api/scim/v2', pushAll: true, users: 8, enabled: true, connection: 'connected', lastCheckAt: ago(3) },
    { id: 'p2', type: 'google', name: 'Google', endpoint: 'provisioning@example-project.iam.gserviceaccount.com', pushAll: false, users: 3, enabled: false, connection: 'untested' },
  ]);
  private readonly clientList = signal<OAuthClient[]>([
    { id: 'c1', name: 'HR Portal', clientId: 'hr-portal-3f9a1c2e', redirectUris: ['https://hr.example.com/auth/callback'], enabled: true, firstParty: true, crossTenant: false, createdAt: ago(24 * 100) },
    { id: 'c2', name: 'Partner Dashboard', clientId: 'partner-dashboard-b71d04aa', redirectUris: ['https://partners.example.com/oidc/callback', 'http://localhost:3000/callback'], enabled: false, firstParty: false, crossTenant: true, createdAt: ago(24 * 49) },
  ]);
  private readonly spList = signal<SamlSp[]>([
    { id: 's1', name: 'Salesforce', entityId: 'https://example.my.salesforce.com', acsUrl: 'https://example.my.salesforce.com?so=00D000000000001', enabled: true, createdAt: ago(24 * 122) },
    { id: 's2', name: 'Zendesk', entityId: 'https://example.zendesk.com', acsUrl: 'https://example.zendesk.com/access/saml', enabled: false, createdAt: ago(24 * 41) },
  ]);
  private readonly holdList = signal<LegalHold[]>([
    { id: 'h1', reason: 'Preserve all records for the vendor contract dispute.', reference: 'CASE-2026-014', placedAt: ago(24 * 26), placedBy: 'Admin' },
    { id: 'h2', reason: 'Internal audit for fiscal year 2025.', reference: '', placedAt: ago(24 * 200), placedBy: 'Admin', releasedAt: ago(24 * 120) },
  ]);

  readonly sources = this.sourceList.asReadonly();
  readonly tokens = this.tokenList.asReadonly();
  readonly apps = this.appList.asReadonly();
  readonly clients = this.clientList.asReadonly();
  readonly sps = this.spList.asReadonly();
  readonly holds = this.holdList.asReadonly();

  /* Auth Sources */
  saveSource(input: AuthSourceInput, id?: string): void {
    if (id) {
      this.sourceList.update((list) => list.map((s) => (s.id === id ? { ...s, ...input, lastTest: s.ldapUrl === input.ldapUrl ? s.lastTest : undefined } : s)));
    } else {
      this.sourceList.update((list) => [...list, { ...input, id: `as-${hex(3)}` }]);
    }
  }

  /** Simulates POST /auth-sources/{id}/test. Plain LDAP is refused, as the server does. */
  testSource(id: string): void {
    this.sourceList.update((list) => list.map((s) => {
      if (s.id !== id) return s;
      const plain = s.ldapUrl.toLowerCase().startsWith('ldap://');
      return { ...s, lastTest: plain ? { ok: false, at: new Date().toISOString(), error: 'Plain LDAP is blocked. Use LDAPS.' } : { ok: true, at: new Date().toISOString() } };
    }));
  }

  toggleSource(id: string): void {
    this.sourceList.update((list) => list.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  }

  deleteSource(id: string): void {
    this.sourceList.update((list) => list.filter((s) => s.id !== id));
  }

  /* SCIM */
  createToken(name: string): string {
    this.tokenList.update((list) => [{ id: `t-${hex(3)}`, name, createdAt: new Date().toISOString() }, ...list]);
    return hex(32);
  }

  revokeToken(id: string): void {
    this.tokenList.update((list) => list.filter((t) => t.id !== id));
  }

  addApp(app: Omit<ProvisionedApp, 'id' | 'enabled'>): void {
    this.appList.update((list) => [{ ...app, id: `p-${hex(3)}`, enabled: false }, ...list]);
  }

  testApp(id: string): void {
    this.appList.update((list) => list.map((a) => (a.id === id ? { ...a, connection: 'connected', lastCheckAt: new Date().toISOString() } : a)));
  }

  /** An app turns on only after a passing test, as the product requires. */
  toggleApp(id: string): void {
    this.appList.update((list) => list.map((a) => (a.id === id && (a.enabled || a.connection === 'connected') ? { ...a, enabled: !a.enabled } : a)));
  }

  deleteApp(id: string): void {
    this.appList.update((list) => list.filter((a) => a.id !== id));
  }

  /* OAuth Clients */
  createClient(input: Omit<OAuthClient, 'id' | 'clientId' | 'enabled' | 'createdAt'>): { client: OAuthClient; secret: string } {
    const client: OAuthClient = { ...input, id: `c-${hex(3)}`, clientId: `${slug(input.name)}-${hex(4)}`, enabled: true, createdAt: new Date().toISOString() };
    this.clientList.update((list) => [client, ...list]);
    return { client, secret: hex(32) };
  }

  rotateSecret(): string {
    return hex(32);
  }

  toggleClient(id: string): void {
    this.clientList.update((list) => list.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)));
  }

  deleteClient(id: string): void {
    this.clientList.update((list) => list.filter((c) => c.id !== id));
  }

  /* SAML */
  addSp(input: Pick<SamlSp, 'name' | 'entityId' | 'acsUrl'>): void {
    this.spList.update((list) => [{ ...input, id: `s-${hex(3)}`, enabled: true, createdAt: new Date().toISOString() }, ...list]);
  }

  isEntityIdTaken(entityId: string): boolean {
    return this.spList().some((s) => s.entityId === entityId.trim());
  }

  toggleSp(id: string): void {
    this.spList.update((list) => list.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  }

  deleteSp(id: string): void {
    this.spList.update((list) => list.filter((s) => s.id !== id));
  }

  /* Legal Holds */
  placeHold(reason: string, reference: string): void {
    this.holdList.update((list) => [{ id: `h-${hex(3)}`, reason, reference, placedAt: new Date().toISOString(), placedBy: 'Admin' }, ...list]);
  }

  releaseHold(id: string): void {
    this.holdList.update((list) => list.map((h) => (h.id === id ? { ...h, releasedAt: new Date().toISOString() } : h)));
  }
}
