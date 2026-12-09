import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { MainNavLinksComponent } from '@/shared/main-nav-links/main-nav-links.component';
import { PageJumpNavComponent, type JumpLink } from '@/shared/page-jump-nav/page-jump-nav.component';
import { ProductVideoComponent } from '@/shared/product-video/product-video.component';
import { SigninDemoComponent } from './signin-demo/signin-demo.component';
import { StudioToolsDemoComponent } from './studio-tools-demo/studio-tools-demo.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { CONTACT, SIGN_UP, type CodeTab, type LandingLink, type ProductLanding } from './product-landing.model';

let nextId = 0;

/**
 * Shared layout for the newer product pages. Each page passes its sections
 * in order; this component renders every section kind with the same hero
 * system, eyebrows, tokens and spacing as Drive and Posta Gate.
 */
@Component({
  selector: 'app-product-landing',
  imports: [
    FaIconComponent,
    MainNavLinksComponent,
    NgTemplateOutlet,
    PageJumpNavComponent,
    ProductVideoComponent,
    RouterLink,
    SigninDemoComponent,
    StudioToolsDemoComponent,
    SiteFooterComponent,
    SiteHeaderComponent,
  ],
  templateUrl: './product-landing.component.html',
  styleUrl: './product-landing.component.css',
})
export class ProductLandingComponent {
  readonly page = input.required<ProductLanding>();

  protected readonly icons = { arrow: faArrowRight, check: faCheck, chevron: faChevronDown };
  protected readonly uid = `pl-${nextId++}`;

  /** Selected tab per code block, keyed by section id. */
  protected readonly codeTab = signal<Record<string, number>>({});

  /** Jump links resolve to `/slug#section` so the app's fragment handler scrolls. */
  protected readonly jumpLinks = computed<readonly JumpLink[]>(() => {
    const p = this.page();
    const jump = p.sections.find((s) => s.kind === 'jump');
    // In-page menu: sign-up and contact links go to the page's own "get started" section, not away from the page.
    const hasFinal = p.sections.some((s) => s.kind === 'final');
    return (jump?.links ?? []).map((l) => ({
      label: l.label,
      href: hasFinal && (l.href === SIGN_UP || l.href === CONTACT) ? this.anchor('#get-started') : this.anchor(l.href),
    }));
  });

  constructor() {
    const meta = inject(Meta);
    // Description comes from the page data; removed again when the page closes.
    effect(() => meta.updateTag({ name: 'description', content: this.page().description }));
    inject(DestroyRef).onDestroy(() => meta.removeTag("name='description'"));
  }

  /** `#benefits` becomes `/edge-io#edge-io-benefits`; anything else is returned as is. */
  protected anchor(href: string): string {
    return href.startsWith('#') ? `/${this.page().slug}#${this.sectionId(href.slice(1))}` : href;
  }

  protected sectionId(id: string): string {
    return `${this.page().slug}-${id}`;
  }

  protected isInternal(link: LandingLink): boolean {
    return !link.external && (link.href.startsWith('/') || link.href.startsWith('#'));
  }

  protected routePath(link: LandingLink): string {
    return link.href.startsWith('#') ? `/${this.page().slug}` : link.href.split('#')[0];
  }

  protected routeFragment(link: LandingLink): string | undefined {
    if (link.href.startsWith('#')) return this.sectionId(link.href.slice(1));
    return link.href.split('#')[1];
  }

  protected selectedTab(id: string): number {
    return this.codeTab()[id] ?? 0;
  }

  protected selectTab(id: string, index: number): void {
    this.codeTab.update((t) => ({ ...t, [id]: index }));
  }

  /** Arrow keys, Home and End move between tabs, as the ARIA tabs pattern expects. */
  protected onTabKey(event: KeyboardEvent, id: string, tabs: readonly CodeTab[]): void {
    const current = this.selectedTab(id);
    const last = tabs.length - 1;
    const next =
      event.key === 'ArrowRight' ? (current === last ? 0 : current + 1)
      : event.key === 'ArrowLeft' ? (current === 0 ? last : current - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    this.selectTab(id, next);
    const list = (event.currentTarget as HTMLElement).closest('[role="tablist"]');
    list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }
}
