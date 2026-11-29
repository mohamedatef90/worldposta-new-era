import { Component, inject, input, signal } from '@angular/core';
import { PricingPlan } from './pricing-plan';

/**
 * Quote request for the configured plan. Like the site's contact form, it
 * opens the request (with the plan summary) in the visitor's email app; the
 * site has no form backend.
 */
@Component({
  selector: 'app-quote-form',
  template: `
    <form class="qf" (submit)="send($event)">
      @if (heading()) { <p class="qf__eyebrow">{{ heading() }}</p> }
      <label><span class="qf__label">Company <span class="qf__req" aria-hidden="true">*</span></span><input name="Company" required autocomplete="organization" placeholder="Acme Corp" /></label>
      <label><span class="qf__label">Name <span class="qf__req" aria-hidden="true">*</span></span><input name="Name" required autocomplete="name" placeholder="Your name" /></label>
      <label><span class="qf__label">Email <span class="qf__req" aria-hidden="true">*</span></span><input name="Email" type="email" required autocomplete="email" placeholder="you@company.com" /></label>
      <label><span class="qf__label">Phone <span class="qf__req" aria-hidden="true">*</span></span><input name="Phone" type="tel" required autocomplete="tel" placeholder="+1 555 000 0000" /></label>
      @if (withNotes()) {
        <label><span class="qf__label">Notes <span class="qf__optional">(optional)</span></span><textarea name="Notes" rows="3" placeholder="Anything we should know"></textarea></label>
      }
      <button class="qf__submit" type="submit">{{ submitLabel() }}</button>
      <ul class="qf__chips" aria-label="What to expect">
        <li>2-hr response</li><li>No commitment</li><li>30-day guarantee</li>
      </ul>
      <p class="qf__fine">This opens your request, with your plan, in your email app.</p>
      <p class="qf__status" role="status">{{ status() }}</p>
    </form>
  `,
  styles: `
    :host{display:block}
    .qf{display:grid;gap:12px}
    .qf__eyebrow{margin:0;color:var(--color-text-muted);font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
    label{display:grid;gap:6px;color:var(--wp-ink);font-size:13px;font-weight:600}
    .qf__req{color:var(--color-error)}
    .qf__optional{color:var(--color-text-muted);font-weight:400}
    input,textarea{width:100%;min-height:42px;padding:10px 12px;border:1px solid var(--color-border);border-radius:var(--radius-md);background:var(--color-bg-primary);color:var(--wp-ink);font:inherit;font-size:14px}
    input::placeholder,textarea::placeholder{color:var(--color-text-muted)}
    input:focus-visible,textarea:focus-visible{outline:2px solid var(--color-brand-green);outline-offset:1px}
    .qf__submit{min-height:48px;margin-top:4px;border:0;border-radius:var(--radius-md);background:var(--prc-action,#4f7d2f);color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
    .qf__submit:hover{background:var(--prc-action-hover,#426a27)}
    .qf__submit:focus-visible{outline:2px solid var(--color-brand-green);outline-offset:3px}
    .qf__chips{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;margin:0;padding:0;list-style:none;color:var(--color-text-secondary);font-size:12px}
    .qf__chips li::before{content:'';display:inline-block;width:6px;height:6px;margin-right:6px;border-radius:50%;background:var(--prc-action,#4f7d2f);vertical-align:middle}
    .qf__fine{margin:0;color:var(--color-text-muted);font-size:12px}
    .qf__status{margin:0;color:var(--prc-green-text,var(--wp-green));font-size:13px}
    .qf__status:empty{display:none}
  `,
})
export class QuoteFormComponent {
  private readonly plan = inject(PricingPlan);
  readonly heading = input('');
  readonly submitLabel = input('Get my custom discount →');
  readonly withNotes = input(false);

  protected readonly status = signal('');

  protected send(event: Event): void {
    event.preventDefault();
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
    const fields = Array.from(new FormData(form).entries())
      .filter(([, value]) => String(value).trim())
      .map(([key, value]) => `${key}: ${String(value)}`);
    const plan = this.plan.count() ? this.plan.summary() : 'No products selected yet.';
    const body = [...fields, '', 'Plan:', plan].join('\n');
    window.location.href = 'mailto:support@worldposta.com?subject=' + encodeURIComponent('Pricing quote request') + '&body=' + encodeURIComponent(body);
    this.status.set('Your email app will open with your request and plan. Send it to get your quote.');
  }
}
