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
      // Track every section inside the reading band, not only the ones that
      // just changed, and pick the first in page order. Above the first
      // section (the intro) the first entry stays marked.
      const inBand = new Set<string>();
      const pick = () => {
        const first = sections[0];
        if (!first || first.getBoundingClientRect().top > innerHeight * 0.4) return this.active.set(this.doc.sections[0].id);
        const hit = sections.find((el) => inBand.has(el.id));
        if (hit) this.active.set(hit.id);
      };
      const observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) e.isIntersecting ? inBand.add(e.target.id) : inBand.delete(e.target.id);
          pick();
        },
        { rootMargin: '-110px 0px -60% 0px' },
      );
      sections.forEach((el) => observer.observe(el));
      // The observer does not fire when the reader scrolls back into the intro.
      const onScroll = () => pick();
      addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => {
        observer.disconnect();
        removeEventListener('scroll', onScroll);
      });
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
