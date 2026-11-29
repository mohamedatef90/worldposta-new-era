import { Component, inject, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCircleCheck, faMinus, faPlus, faXmark } from '@fortawesome/free-solid-svg-icons';
import { PricingPlan } from './pricing-plan';
import { VDC_INCLUDED, VDC_LIMITS, type VdcResource } from './pricing.data';

let nextId = 0;

/**
 * "Your selection": billing term, the products in the plan (quantity, or the
 * VDC's RAM, vCPU and storage) and the estimated total. Shown beside the
 * catalogue and again in the price calculator dialog; both read the same plan.
 */
@Component({
  selector: 'app-plan-panel',
  imports: [DecimalPipe, FaIconComponent],
  template: `
    <div class="pp">
      <p class="pp__eyebrow" [id]="uid + '-title'">Your selection</p>
      <div class="pp__term" role="group" [attr.aria-labelledby]="uid + '-title'">
        <button type="button" [attr.aria-pressed]="plan.term() === 'monthly'" (click)="plan.term.set('monthly')">Monthly</button>
        <button type="button" [attr.aria-pressed]="plan.term() === 'annual'" (click)="plan.term.set('annual')">Annual <span class="pp__save">−20%</span></button>
      </div>

      @if (plan.lines().length) {
        <ul class="pp__lines">
          @for (line of plan.lines(); track line.product.id) {
            <li class="pp__line">
              <div class="pp__line-head">
                <span class="pp__name">{{ line.product.name }}</span>
                <span class="pp__price">\${{ plan.price(line.monthly) | number: '1.2-2' }}</span>
                <button type="button" class="pp__remove" [attr.aria-label]="'Remove ' + line.product.name + ' from plan'" (click)="plan.remove(line.product.id)"><fa-icon [icon]="icons.remove" aria-hidden="true" /></button>
              </div>
              @if (line.vdc; as vdc) {
                <p class="pp__spec">{{ vdc.ram }} GB RAM · {{ vdc.vcpu }} vCPU · {{ vdc.storage | number }} GB storage</p>
                @for (r of resources; track r) {
                  <div class="pp__slider">
                    <label [for]="uid + '-' + r">{{ limits[r].label }}@if (limits[r].unit) { <span class="pp__unit">({{ limits[r].unit }})</span> }</label>
                    <input type="number" class="pp__num" [id]="uid + '-' + r" [min]="limits[r].min" [max]="limits[r].max" [step]="limits[r].step" [value]="vdc[r]" (change)="set(r, $any($event.target))" />
                    <input type="range" class="pp__range" [min]="limits[r].min" [max]="limits[r].max" [step]="limits[r].step" [value]="vdc[r]" [attr.aria-label]="limits[r].label" (input)="set(r, $any($event.target))" />
                    <span class="pp__bounds" aria-hidden="true"><span>{{ limits[r].min | number }}</span><span>{{ limits[r].max | number }}{{ limits[r].unit ? ' ' + limits[r].unit : '' }}</span></span>
                  </div>
                }
                <details class="pp__included">
                  <summary><fa-icon [icon]="icons.check" aria-hidden="true" />Included free with your VDC</summary>
                  <ul>@for (item of included; track item) { <li>{{ item }}</li> }</ul>
                </details>
              } @else {
                <div class="pp__qty">
                  <span class="pp__qty-label" [id]="uid + '-qty-' + line.product.id">Qty</span>
                  <div class="pp__stepper" role="group" [attr.aria-labelledby]="uid + '-qty-' + line.product.id">
                    <button type="button" [attr.aria-label]="'Decrease ' + line.product.name + ' quantity'" [disabled]="line.qty <= 1" (click)="plan.setQty(line.product.id, line.qty - 1)"><fa-icon [icon]="icons.minus" aria-hidden="true" /></button>
                    <input type="number" min="1" max="999" [value]="line.qty" [attr.aria-label]="line.product.name + ' quantity'" (change)="plan.setQty(line.product.id, +$any($event.target).value); $any($event.target).value = line.qty" />
                    <button type="button" [attr.aria-label]="'Increase ' + line.product.name + ' quantity'" (click)="plan.setQty(line.product.id, line.qty + 1)"><fa-icon [icon]="icons.plus" aria-hidden="true" /></button>
                  </div>
                  <span class="pp__each">× \${{ line.product.price | number: '1.2-2' }}</span>
                </div>
              }
            </li>
          }
        </ul>
        <div class="pp__total" aria-live="polite">
          <span>Estimated total</span>
          <strong>\${{ plan.total() | number: '1.2-2' }}<small>{{ plan.term() === 'annual' ? '/yr' : '/mo' }}</small></strong>
        </div>
      } @else {
        <p class="pp__empty">No items yet — add products from {{ emptyHint() }}.</p>
      }
    </div>
  `,
  styleUrl: './plan-panel.component.css',
})
export class PlanPanelComponent {
  protected readonly plan = inject(PricingPlan);
  /** Where the products are, from this panel's point of view. */
  readonly emptyHint = input('the left');

  protected readonly uid = `plan-${nextId++}`;
  protected readonly icons = { check: faCircleCheck, minus: faMinus, plus: faPlus, remove: faXmark };
  protected readonly limits = VDC_LIMITS;
  protected readonly resources = Object.keys(VDC_LIMITS) as VdcResource[];
  protected readonly included = VDC_INCLUDED;

  protected set(resource: VdcResource, el: HTMLInputElement): void {
    this.plan.setVdc(resource, el.valueAsNumber);
    // Reflect the clamped value if the visitor typed one outside the limits.
    const line = this.plan.lines().find((l) => l.vdc);
    if (line?.vdc) el.value = String(line.vdc[resource]);
  }
}
