import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild, viewChildren } from '@angular/core';
import { POSTA_APPS, type PostaApp } from '../mobile-apps.data';

interface LockNotification {
  readonly key: number;
  readonly app: PostaApp;
  readonly message: string;
}

interface Flight {
  readonly key: number;
  readonly app: PostaApp['id'];
  readonly kind: string;
  readonly dx: number;
  readonly dy: number;
}

/** What lands on the lock screen, in order, on a loop. */
const FEED: readonly { readonly app: PostaApp['id']; readonly message: string }[] = [
  { app: 'mail', message: 'Nadia Saleh: Contract draft v3 is attached for review.' },
  { app: 'drive', message: 'Karim Adel shared “Q4 Budget.xlsx” with you.' },
  { app: 'link', message: 'Jane Smith: Perfect, see you at 11 👍' },
  { app: 'mail', message: 'IT Helpdesk: Your new device is ready for pickup.' },
  { app: 'link', message: 'Design team: Emily Davis started a call.' },
  { app: 'drive', message: '“Launch Timeline.xlsx” was updated by Mona Fathy.' },
];

/** The small thing each app "sends" into the phone. */
const KIND: Record<PostaApp['id'], { readonly label: string; readonly tag: string }> = {
  mail: { label: 'Mail', tag: 'New mail' },
  drive: { label: 'Files', tag: 'File shared' },
  link: { label: 'Chat', tag: 'New message' },
};

const MAX_SHOWN = 4;
const EVERY_MS = 3000;
const FLIGHT_MS = 750;

/**
 * Mobile Apps hero visual: Posta Mail, Posta Drive and Posta Link sit around an
 * iPhone and send their updates into it; each one lands on the lock screen as a
 * notification. Pauses off screen and stays still for reduced-motion visitors.
 */
@Component({
  selector: 'app-mobile-apps-lock',
  templateUrl: './hero-lock.component.html',
  styleUrl: './hero-lock.component.css',
})
export class MobileAppsLock {
  protected readonly apps = POSTA_APPS;
  protected readonly kind = KIND;
  protected readonly notifications = signal<readonly LockNotification[]>([]);
  protected readonly flight = signal<Flight | null>(null);

  private readonly target = viewChild.required<ElementRef<HTMLElement>>('target');
  private readonly badges = viewChildren<ElementRef<HTMLElement>>('badge');
  private readonly destroyRef = inject(DestroyRef);
  private next = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private landing: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    for (let i = 0; i < 3; i++) this.land(this.take());

    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const observer = new IntersectionObserver(([entry]) => {
        clearInterval(this.timer);
        if (entry.isIntersecting) this.timer = setInterval(() => this.send(), EVERY_MS);
      });
      observer.observe(host);
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        clearInterval(this.timer);
        clearTimeout(this.landing);
      });
    });
  }

  private take(): (typeof FEED)[number] {
    return FEED[this.next++ % FEED.length];
  }

  /** The app's badge sends a chip into the phone, then it lands as a notification. */
  private send(): void {
    const item = this.take();
    const index = this.apps.findIndex((a) => a.id === item.app);
    const badge = this.badges()[index]?.nativeElement;
    const target = this.target().nativeElement;
    if (badge) {
      const from = badge.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      this.flight.set({
        key: this.next,
        app: item.app,
        kind: KIND[item.app].tag,
        dx: to.left + to.width / 2 - (from.left + from.width / 2),
        dy: to.top - (from.top + from.height / 2),
      });
    }
    clearTimeout(this.landing);
    this.landing = setTimeout(() => {
      this.flight.set(null);
      this.land(item);
    }, FLIGHT_MS);
  }

  private land(item: (typeof FEED)[number]): void {
    const app = this.apps.find((a) => a.id === item.app)!;
    // Newest on top; the oldest one drops off the bottom.
    this.notifications.update((list) => [{ key: this.next * 10 + list.length, app, message: item.message }, ...list].slice(0, MAX_SHOWN));
  }
}
