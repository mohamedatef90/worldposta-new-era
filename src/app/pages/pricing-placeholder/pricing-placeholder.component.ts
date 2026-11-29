import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';

@Component({
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  template: `
    <app-site-header />
    <main id="main-content" class="pricing-placeholder">
      <div>
        <h1>{{ heading }}</h1>
        <p>This page is in preparation.</p>
        <a routerLink="/">Return to home</a>
      </div>
    </main>
    <app-site-footer />
  `,
  styles: `
    .pricing-placeholder { min-height: 60vh; display: flex; align-items: center; padding: 140px max(24px, 8vw) 80px; color: var(--color-text-primary); }
    h1 { font-size: clamp(2.5rem, 5vw, 4rem); line-height: 1.1; margin: 0 0 1rem; }
    p { color: var(--color-text-secondary); margin: 0 0 1.5rem; }
    a { color: var(--color-brand-green); font-weight: 600; }
  `,
})
export class PricingPlaceholder {
  protected readonly heading = inject(ActivatedRoute).snapshot.data['heading'] as string;
}
