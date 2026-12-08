import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { PRIVACY_POLICY, TERMS_OF_SERVICE, type Inline, type LegalDoc } from './legal.data';

const DOCS: Record<string, LegalDoc> = { privacy: PRIVACY_POLICY, terms: TERMS_OF_SERVICE };

/**
 * One layout for the legal pages: a short hero, a sticky contents list that
 * follows the reader, and the policy text at a comfortable reading width.
 * The route's `data.doc` picks the document.
 */
@Component({
  imports: [NgTemplateOutlet, RouterLink, SiteHeaderComponent, SiteFooterComponent],
  templateUrl: './legal.component.html',
  styleUrl: './legal.component.css',
})
export class LegalPage {
  protected readonly doc: LegalDoc = DOCS[inject(ActivatedRoute).snapshot.data['doc'] as string] ?? PRIVACY_POLICY;
  protected readonly active = signal(this.doc.sections[0].id);
  /** Wide screens show the contents list as a fixed sidebar, always open. */
  protected readonly wide = signal(true);

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Browser only: mark the section being read in the contents list.
    afterNextRender(() => {
      const mq = matchMedia('(min-width: 961px)');
      const sync = () => this.wide.set(mq.matches);
      sync();
      mq.addEventListener('change', sync);
      destroyRef.onDestroy(() => mq.removeEventListener('change', sync));

      const sections = this.doc.sections
        .map((s) => document.getElementById(s.id))
        .filter((el): el is HTMLElement => !!el);
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) this.active.set(visible[0].target.id);
        },
        { rootMargin: '-110px 0px -60% 0px' },
      );
      sections.forEach((el) => observer.observe(el));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected isLink(part: Inline): part is { text: string; href: string } {
    return typeof part !== 'string';
  }

  protected isRoute(href: string): boolean {
    return href.startsWith('/');
  }

  protected isExternal(href: string): boolean {
    return /^https?:\/\//.test(href);
  }
}
