import { Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild, viewChildren } from '@angular/core';
import { DecimalPipe, NgOptimizedImage } from '@angular/common';
import { Meta } from '@angular/platform-browser';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faCheck, faPause } from '@fortawesome/free-solid-svg-icons';
import { MainNavLinksComponent } from '@/shared/main-nav-links/main-nav-links.component';
import { PageJumpNavComponent, type JumpLink } from '@/shared/page-jump-nav/page-jump-nav.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { BENEFITS, BUSINESS_TYPES, FIGURES, MARGIN, PRODUCTS, STEPS, VENDORS, VENDOR_LOGOS, WORKSPACE_APPS } from './partners.data';

/** How long each product stays up while the tabs change by themselves. */
const TAB_MS = 5000;
const COUNT_MS = 1400;
const LAST_STEP = 2;

/** Partner program page. */
@Component({
  imports: [DecimalPipe, FaIconComponent, MainNavLinksComponent, NgOptimizedImage, PageJumpNavComponent, SiteFooterComponent, SiteHeaderComponent],
  templateUrl: './partners.component.html',
  styleUrl: './partners.component.css',
})
export class Partners {
  protected readonly icons = { arrow: faArrowRight, check: faCheck, pause: faPause };
  protected readonly vendorLogos = VENDOR_LOGOS;
  protected readonly margin = MARGIN;
  protected readonly benefits = BENEFITS;
  protected readonly products = PRODUCTS;
  protected readonly apps = WORKSPACE_APPS;
  protected readonly figures = FIGURES;
  protected readonly steps = STEPS;
  protected readonly businessTypes = BUSINESS_TYPES;
  protected readonly vendors = VENDORS;

  protected readonly jumpLinks: readonly JumpLink[] = [
    { href: '/partners#benefits', label: 'Why partner' },
    { href: '/partners#products', label: 'What you sell' },
    { href: '/partners#how', label: 'How it works' },
    { href: '/partners#apply', label: 'Apply' },
  ];

  /** Sections on screen now. Their small scenes play once each time they come into view. */
  protected readonly inView = signal<ReadonlySet<string>>(new Set());
  /** 0 to 1 while the figures count up; 1 whenever they are at rest. */
  protected readonly counted = signal(1);

  protected readonly tab = signal(0);
  protected readonly tabsPlaying = signal(false);
  protected readonly tabsHeld = signal(false);

  protected readonly step = signal(0);
  protected readonly lastStep = LAST_STEP;
  protected readonly status = signal('');

  private readonly scenes = viewChildren<ElementRef<HTMLElement>>('scene');
  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');
  private readonly form = viewChild.required<ElementRef<HTMLFormElement>>('form');
  private readonly view = inject(DOCUMENT).defaultView;
  private countFrame = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: 'Become a WorldPosta partner. Earn 25% to 50% margin, own your customers and sell business email, cloud and security under your own brand.' });
    destroyRef.onDestroy(() => meta.removeTag("name='description'"));

    afterNextRender(() => {
      const view = this.view;
      if (!view || !('IntersectionObserver' in view) || view.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      this.tabsPlaying.set(true);
      const timer = view.setInterval(() => {
        if (this.tabsPlaying() && !this.tabsHeld() && this.inView().has('products')) this.tab.update((i) => (i + 1) % this.products.length);
      }, TAB_MS);

      const observer = new view.IntersectionObserver((entries) => {
        const next = new Set(this.inView());
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting && !next.has(target.id)) {
            next.add(target.id);
            if (target.id === 'figures') this.countUp(view);
          } else if (!isIntersecting) next.delete(target.id);
        }
        this.inView.set(next);
      }, { threshold: 0.2 });
      this.scenes().forEach((scene) => observer.observe(scene.nativeElement));

      destroyRef.onDestroy(() => {
        view.clearInterval(timer);
        view.cancelAnimationFrame(this.countFrame);
        observer.disconnect();
      });
    });
  }

  /** A person's own choice always stops the automatic change. */
  protected openTab(index: number): void {
    this.tabsPlaying.set(false);
    this.tab.set(index);
  }

  protected moveTab(event: KeyboardEvent): void {
    const last = this.products.length - 1;
    const target = { ArrowRight: this.tab() === last ? 0 : this.tab() + 1, ArrowLeft: this.tab() === 0 ? last : this.tab() - 1, Home: 0, End: last }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    this.openTab(target);
    this.tabButtons()[target].nativeElement.focus();
  }

  protected goTo(step: number): void {
    this.step.set(step);
    this.status.set('');
    // The step's fields are hidden until the view updates.
    this.view?.requestAnimationFrame(() => this.fields(step)[0]?.focus({ preventScroll: true }));
  }

  /** "Next", "Send application" and Enter all arrive here. Sending hands over to the visitor's email app, like the Contact form. */
  protected submit(event: Event): void {
    event.preventDefault();
    const invalid = this.fields(this.step()).find((field) => !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    if (this.step() < LAST_STEP) {
      this.goTo(this.step() + 1);
      return;
    }
    const data = new FormData(this.form().nativeElement);
    const body = [...new Set(data.keys())]
      .map((key) => `${key}: ${data.getAll(key).map(String).filter(Boolean).join(', ') || '-'}`)
      .join('\n');
    if (this.view) this.view.location.href = `mailto:support@worldposta.com?subject=${encodeURIComponent('Partner application')}&body=${encodeURIComponent(body)}`;
    this.status.set('Your email app will open with your application. Send it to finish applying.');
  }

  private fields(step: number): (HTMLInputElement | HTMLSelectElement)[] {
    return Array.from(this.form().nativeElement.querySelectorAll<HTMLInputElement | HTMLSelectElement>(`[data-step="${step}"] :is(input, select)`));
  }

  private countUp(view: Window): void {
    view.cancelAnimationFrame(this.countFrame);
    const start = view.performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
      this.counted.set(1 - (1 - t) ** 3);
      if (t < 1) this.countFrame = view.requestAnimationFrame(tick);
    };
    this.countFrame = view.requestAnimationFrame(tick);
  }
}
