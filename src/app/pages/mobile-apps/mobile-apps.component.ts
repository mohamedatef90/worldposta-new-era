import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';

interface BackLink {
  readonly label: string;
  readonly path: string;
  readonly fragment: string;
}

/** Where "Back to ..." returns, keyed by the `from` query parameter. */
const BACK_LINKS: Record<string, BackLink> = {
  posta: { label: 'Back to Posta Mail', path: '/posta', fragment: 'mobile-app' },
  drive: { label: 'Back to Posta Drive', path: '/drive', fragment: 'drive-mobile-app' },
  link: { label: 'Back to Posta Link', path: '/link', fragment: 'link-mobile-app' },
};

/**
 * Mobile Apps page: every WorldPosta mobile app in one place.
 * Placeholder until the content is ready; linked from "Show all apps" on
 * /posta (?from=posta), /drive (?from=drive) and /link (?from=link).
 */
@Component({
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  template: `
    <app-site-header />
    <main id="main-content" class="mobile-apps">
      <div>
        <h1>Mobile Apps</h1>
        <p>This page is in preparation.</p>
        <a [routerLink]="back.path" [fragment]="back.fragment">{{ back.label }}</a>
      </div>
    </main>
    <app-site-footer />
  `,
  styles: `
    .mobile-apps { min-height: 60vh; display: flex; align-items: center; padding: 140px max(24px, 8vw) 80px; color: var(--color-text-primary); }
    h1 { font-size: clamp(2.5rem, 5vw, 4rem); line-height: 1.1; margin: 0 0 1rem; }
    p { color: var(--color-text-secondary); margin: 0 0 1.5rem; }
    a { color: var(--color-brand-green); font-weight: 600; }
  `,
})
export class MobileApps {
  private readonly from = inject(ActivatedRoute).snapshot.queryParamMap.get('from') ?? 'posta';
  protected readonly back = BACK_LINKS[this.from] ?? BACK_LINKS['posta'];
}
