import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCommentDots, faEnvelope, faShareNodes, type IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { POSTA_APPS, type PostaApp } from '../mobile-apps.data';

interface IslandMoment {
  readonly title: string;
  readonly detail: string;
  readonly typing: boolean;
  readonly action: IconDefinition;
  readonly actionLabel: string;
}

/** The live moment each app shows in the island. */
const MOMENTS: Record<PostaApp['id'], IslandMoment> = {
  mail: { title: 'Nadia Saleh', detail: 'Contract draft v3 · attached', typing: false, action: faEnvelope, actionLabel: 'New mail' },
  drive: { title: 'Q4 Budget.xlsx', detail: 'Shared with Finance · 3 people', typing: false, action: faShareNodes, actionLabel: 'File shared' },
  link: { title: 'Jane Smith', detail: 'typing', typing: true, action: faCommentDots, actionLabel: 'New message' },
};

/**
 * Mobile Apps hero visual: a large Dynamic Island that shows a live moment
 * from the chosen app. It changes only when the visitor picks an app.
 */
@Component({
  selector: 'app-mobile-apps-island',
  imports: [FaIconComponent],
  templateUrl: './hero-island.component.html',
  styleUrl: './hero-island.component.css',
})
export class MobileAppsIsland {
  protected readonly apps = POSTA_APPS;
  protected readonly selected = signal<PostaApp['id']>('mail');
  protected readonly shown = signal<PostaApp['id']>('mail');
  protected readonly expanded = signal(true);
  protected readonly app = computed(() => this.apps.find((a) => a.id === this.shown())!);
  protected readonly moment = computed(() => MOMENTS[this.shown()]);

  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected pick(id: PostaApp['id']): void {
    if (id === this.selected()) return;
    this.selected.set(id);
    clearTimeout(this.timer);
    if (this.reduceMotion) {
      this.shown.set(id);
      return;
    }
    // Shrink back to the pill, swap the content, then open again.
    this.expanded.set(false);
    this.timer = setTimeout(() => {
      this.shown.set(id);
      this.expanded.set(true);
    }, 420);
  }
}
