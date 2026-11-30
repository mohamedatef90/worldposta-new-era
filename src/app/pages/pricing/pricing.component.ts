import { Component, computed, inject, signal, viewChild, type ElementRef } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faArrowUpRightFromSquare, faCalculator, faCheck, faCircleCheck, faXmark } from '@fortawesome/free-solid-svg-icons';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { LoopVideoComponent } from '@/pages/cloudedge/loop-video/loop-video.component';
import { PricingPlan } from './pricing-plan';
import { PlanPanelComponent } from './plan-panel.component';
import { QuoteFormComponent } from './quote-form.component';
import {
  CATEGORIES, CLIENTS, COMPLIANCE, FAQS, GUIDE_POINTS, HERO_TRUST, INCLUDED, LIFECYCLE, LIFECYCLE_ICON, NEXT_STEPS, PRODUCTS,
  STATS, TESTIMONIALS, VDC_INCLUDED, WHY_US, type Category, type Product, type Testimonial,
} from './pricing.data';

/**
 * Pricing: the plan configurator from portal.worldposta.com/pricing (catalogue,
 * your selection, quote request) and the page's proof sections. The site's own
 * header and footer frame it; the live page's header is not copied.
 */
@Component({
  imports: [DecimalPipe, FaIconComponent, SiteHeaderComponent, SiteFooterComponent, PlanPanelComponent, QuoteFormComponent, LoopVideoComponent],
  providers: [PricingPlan],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css',
})
export class Pricing {
  protected readonly plan = inject(PricingPlan);

  protected readonly icons = {
    arrow: faArrowRight, external: faArrowUpRightFromSquare, calculator: faCalculator, check: faCheck, ok: faCircleCheck, close: faXmark,
    lifecycle: LIFECYCLE_ICON,
  };
  protected readonly heroTrust = HERO_TRUST;
  protected readonly stats = STATS;
  protected readonly categories = CATEGORIES;
  protected readonly nextSteps = NEXT_STEPS;
  protected readonly vdcIncluded = VDC_INCLUDED;
  protected readonly lifecycle = LIFECYCLE;
  protected readonly whyUs = WHY_US;
  protected readonly included = INCLUDED;
  protected readonly clients = CLIENTS;
  protected readonly compliance = COMPLIANCE;
  protected readonly faqs = FAQS;
  protected readonly guidePoints = GUIDE_POINTS;

  /* ---------- Catalogue ---------- */
  protected readonly category = signal<Category>('all');
  protected readonly categoryHeading = computed(() => CATEGORIES.find((c) => c.id === this.category())!.heading);
  protected readonly products = computed(() => {
    const c = this.category();
    return c === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.categories.includes(c));
  });

  protected toggle(product: Product): void {
    if (this.plan.has(product.id)) this.plan.remove(product.id);
    else this.plan.add(product.id);
  }

  /** Arrow keys move between the category tabs (WAI-ARIA tabs pattern). */
  protected onTabKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const index = CATEGORIES.findIndex((c) => c.id === this.category());
    const next = CATEGORIES[(index + (event.key === 'ArrowRight' ? 1 : CATEGORIES.length - 1)) % CATEGORIES.length];
    this.category.set(next.id);
    queueMicrotask(() => document.getElementById(`prc-tab-${next.id}`)?.focus());
  }

  /* ---------- Lifecycle diagram: five stages, 72° apart, starting at the top ---------- */
  protected sin(i: number): number {
    return Math.sin((i * 72 * Math.PI) / 180);
  }

  protected cos(i: number): number {
    return Math.cos((i * 72 * Math.PI) / 180);
  }

  /* ---------- Testimonials: three columns that scroll past each other ---------- */
  protected readonly testimonialColumns: Testimonial[][] = [0, 1, 2].map((shift) =>
    [0, 1, 2].map((i) => TESTIMONIALS[(i + shift) % TESTIMONIALS.length]),
  );

  /* ---------- Price calculator dialog ---------- */
  private readonly calculator = viewChild.required<ElementRef<HTMLDialogElement>>('calculator');

  protected openCalculator(): void {
    this.calculator().nativeElement.showModal();
  }

  protected closeCalculator(): void {
    this.calculator().nativeElement.close();
  }

  /** A click on the backdrop (the dialog element itself, outside its panel) closes it. */
  protected onCalculatorClick(event: MouseEvent): void {
    if (event.target === this.calculator().nativeElement) this.closeCalculator();
  }

  protected configureNow(): void {
    const target = document.getElementById('configure-heading');
    target?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    target?.focus({ preventScroll: true });
  }

  /* ---------- Free guide request ---------- */
  protected readonly guideStatus = signal('');

  protected requestGuide(event: Event): void {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
    const data = new FormData(form);
    const body = `Please send me the Cloud Provider Evaluation Framework (2026 edition).\n\nName: ${data.get('Name')}\nEmail: ${data.get('Email')}`;
    window.location.href = 'mailto:support@worldposta.com?subject=' + encodeURIComponent('Cloud Provider Evaluation Framework') + '&body=' + encodeURIComponent(body);
    this.guideStatus.set('Your email app will open with the request. Send it and we will email you the guide.');
  }
}
