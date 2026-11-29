import { Injectable, computed, signal } from '@angular/core';
import { ANNUAL_DISCOUNT, PRODUCTS, VDC_LIMITS, VDC_RATES, type Product, type ProductId, type VdcResource } from './pricing.data';

export type Term = 'monthly' | 'annual';
export type VdcConfig = Record<VdcResource, number>;

export interface PlanLine {
  readonly product: Product;
  readonly qty: number;
  readonly vdc?: VdcConfig;
  /** Monthly price of the line, before any annual discount. */
  readonly monthly: number;
}

const START_VDC: VdcConfig = { ram: VDC_LIMITS.ram.start, vcpu: VDC_LIMITS.vcpu.start, storage: VDC_LIMITS.storage.start };

export function vdcMonthly(c: VdcConfig): number {
  return c.ram * VDC_RATES.ramGb + c.vcpu * VDC_RATES.vcpu + c.storage * VDC_RATES.storageGb;
}

/**
 * The visitor's plan on the pricing page: which products, how many, the VDC
 * size and the billing term. Provided by the page, so the inline panel and
 * the calculator dialog show the same plan.
 */
@Injectable()
export class PricingPlan {
  private readonly items = signal<{ id: ProductId; qty: number; vdc?: VdcConfig }[]>([]);
  readonly term = signal<Term>('monthly');

  readonly lines = computed<PlanLine[]>(() =>
    this.items().map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.id)!;
      const monthly = item.vdc ? vdcMonthly(item.vdc) : product.price * item.qty;
      return { product, qty: item.qty, vdc: item.vdc, monthly };
    }),
  );

  readonly count = computed(() => this.items().length);
  readonly monthlyTotal = computed(() => this.lines().reduce((sum, line) => sum + line.monthly, 0));

  /** What the visitor pays for the chosen term: a month, or a year less the annual discount. */
  price(monthly: number): number {
    return this.term() === 'annual' ? monthly * 12 * (1 - ANNUAL_DISCOUNT) : monthly;
  }

  readonly total = computed(() => this.price(this.monthlyTotal()));

  has(id: ProductId): boolean {
    return this.items().some((item) => item.id === id);
  }

  add(id: ProductId): void {
    if (this.has(id)) return;
    this.items.update((list) => [...list, id === 'vdc' ? { id, qty: 1, vdc: { ...START_VDC } } : { id, qty: 1 }]);
  }

  remove(id: ProductId): void {
    this.items.update((list) => list.filter((item) => item.id !== id));
  }

  setQty(id: ProductId, qty: number): void {
    const value = Math.min(999, Math.max(1, Math.round(qty) || 1));
    this.items.update((list) => list.map((item) => (item.id === id ? { ...item, qty: value } : item)));
  }

  setVdc(resource: VdcResource, value: number): void {
    const limits = VDC_LIMITS[resource];
    const clamped = Math.min(limits.max, Math.max(limits.min, Math.round(Number.isFinite(value) ? value : limits.start)));
    this.items.update((list) => list.map((item) => (item.vdc ? { ...item, vdc: { ...item.vdc, [resource]: clamped } } : item)));
  }

  /** Plain-text summary for the quote request e-mail. */
  summary(): string {
    const term = this.term() === 'annual' ? 'Annual (−20%)' : 'Monthly';
    const unit = this.term() === 'annual' ? '/yr' : '/mo';
    const lines = this.lines().map((line) => {
      const detail = line.vdc
        ? ` (${line.vdc.ram} GB RAM · ${line.vdc.vcpu} vCPU · ${line.vdc.storage} GB storage)`
        : line.qty > 1 ? ` × ${line.qty}` : '';
      return `- ${line.product.name}${detail}: $${this.price(line.monthly).toFixed(2)}${unit}`;
    });
    return [`Billing: ${term}`, ...lines, `Estimated total: $${this.total().toFixed(2)}${unit}`].join('\n');
  }
}
