import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faApple, faGooglePlay } from '@fortawesome/free-brands-svg-icons';
import {
  faBars,
  faBell,
  faGear,
  faLink,
  faMagnifyingGlass,
  faRotateRight,
  faShareNodes,
  faUserPlus,
} from '@fortawesome/free-solid-svg-icons';

interface Person {
  readonly initials: string;
  readonly name: string;
  readonly role: string;
  readonly tone: string;
}

/**
 * Posta Drive mobile app section, "Share in seconds": team members fly in
 * from around the phone and join a file one by one, then a public link is
 * created. Recreates the share screen from the App Store listing.
 * All names are fictional.
 */
@Component({
  selector: 'app-drive-mobile-app',
  imports: [FaIconComponent],
  templateUrl: './drive-mobile-app.component.html',
  styleUrl: './drive-mobile-app.component.css',
})
export class DriveMobileApp {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly flyer = viewChild.required<ElementRef<HTMLElement>>('flyer');
  private readonly orbs = viewChildren<ElementRef<HTMLElement>>('orb');

  protected readonly appStoreUrl = 'https://apps.apple.com/gb/app/posta-drive/id6761299357';
  protected readonly googlePlayUrl = 'https://play.google.com/store/apps/details?id=com.worldposta.postadrive';

  protected readonly icons = {
    apple: faApple,
    googlePlay: faGooglePlay,
    bars: faBars,
    search: faMagnifyingGlass,
    refresh: faRotateRight,
    bell: faBell,
    gear: faGear,
    share: faShareNodes,
    addPerson: faUserPlus,
    link: faLink,
  };

  protected readonly people: readonly Person[] = [
    { initials: 'SJ', name: 'Sarah Johnson', role: 'Editor', tone: 'blue' },
    { initials: 'MC', name: 'Michael Chen', role: 'Editor', tone: 'pink' },
    { initials: 'ED', name: 'Emily Davis', role: 'Viewer', tone: 'amber' },
    { initials: 'KA', name: 'Karim Adel', role: 'Commenter', tone: 'teal' },
  ];

  /** How many people have joined the file so far. */
  protected readonly joined = signal(0);
  protected readonly linkCopied = signal(false);
  protected readonly flying = signal<Person>(this.people[0]);

  private step = 0;
  private loop?: ReturnType<typeof setInterval>;
  private frame = 0;

  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;

      if (view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.joined.set(3);
        return;
      }

      const onScreen = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? this.play() : this.pause()),
        { threshold: 0.3 },
      );
      onScreen.observe(this.stage().nativeElement);
      this.destroyRef.onDestroy(() => {
        onScreen.disconnect();
        this.pause();
      });
    });
  }

  private play(): void {
    if (this.loop) return;
    this.loop = setInterval(() => this.tick(), 1500);
  }

  private pause(): void {
    if (this.loop) clearInterval(this.loop);
    this.loop = undefined;
    cancelAnimationFrame(this.frame);
    this.flyer().nativeElement.style.opacity = '0';
  }

  private tick(): void {
    if (this.step < this.people.length) {
      this.fly(this.step);
      this.step++;
    } else if (this.step === this.people.length) {
      this.linkCopied.set(true);
      this.step++;
    } else {
      this.joined.set(0);
      this.linkCopied.set(false);
      this.step = 0;
    }
  }

  /** An avatar leaves its spot around the phone and joins the access list. */
  private fly(index: number): void {
    const orb = this.orbs()[index]?.nativeElement;
    if (!orb) return;
    const s = this.stage().nativeElement.getBoundingClientRect();
    const o = orb.getBoundingClientRect();
    if (!o.width) {
      // Avatars around the phone are hidden on small screens: just add the person.
      this.joined.set(index + 1);
      return;
    }
    const l = this.list().nativeElement.getBoundingClientRect();
    const from = { x: o.left - s.left + o.width / 2, y: o.top - s.top + o.height / 2 };
    const to = { x: l.left - s.left + l.width * 0.3, y: l.bottom - s.top };
    const via = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 70 };

    this.flying.set(this.people[index]);
    const el = this.flyer().nativeElement;
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / 900);
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const u = 1 - e;
      const x = u * u * from.x + 2 * u * e * via.x + e * e * to.x;
      const y = u * u * from.y + 2 * u * e * via.y + e * e * to.y;
      el.style.opacity = String(t > 0.85 ? (1 - t) * 6 : 1);
      el.style.transform = `translate(${x - 22}px, ${y - 22}px) scale(${1 - e * 0.5})`;
      if (t < 1) this.frame = requestAnimationFrame(step);
      else {
        el.style.opacity = '0';
        this.joined.set(index + 1);
      }
    };
    this.frame = requestAnimationFrame(step);
  }
}
