import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
  faEllipsis,
  faEnvelope,
  faMagnifyingGlass,
  faPenToSquare,
} from '@fortawesome/free-solid-svg-icons';

interface InboxMail {
  readonly id: number;
  readonly initials: string;
  readonly color: string;
  readonly sender: string;
  readonly subject: string;
  readonly preview: string;
  readonly time: string;
  readonly unread: boolean;
}

type MailSeed = Omit<InboxMail, 'id' | 'time' | 'unread'>;

interface Point {
  x: number;
  y: number;
}

const VISIBLE_ROWS = 8;

/**
 * Posta on iPhone, live: mail flies in and lands at the top of a recreated
 * Posta inbox, pushing the older messages down. Decorative: the section
 * around it carries the message in text. All names are fictional.
 */
@Component({
  selector: 'app-posta-desk-to-pocket',
  imports: [FaIconComponent],
  templateUrl: './posta-desk-to-pocket.component.html',
  styleUrl: './posta-desk-to-pocket.component.css',
})
export class PostaDeskToPocket {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly target = viewChild.required<ElementRef<HTMLElement>>('target');
  private readonly envelope = viewChild.required<ElementRef<HTMLElement>>('envelope');

  protected readonly icons = {
    back: faChevronLeft,
    chevron: faChevronRight,
    more: faEllipsis,
    envelope: faEnvelope,
    search: faMagnifyingGlass,
    compose: faPenToSquare,
  };

  /** The inbox as it looks in the App Store screenshots. */
  protected readonly inbox = signal<InboxMail[]>([
    { id: 1, initials: 'LH', color: '#2f7d6d', sender: 'Layla Haddad', subject: 'Q4 roadmap review: slides attached', preview: 'Hi, attached are the slides for tomorrow’s roadmap review.', time: '5:11 pm', unread: true },
    { id: 2, initials: 'OF', color: '#e0662d', sender: 'Omar Farouk', subject: 'Lunch on Friday?', preview: 'Are you free for lunch on Friday? There’s a new place near the office.', time: '4:26 pm', unread: true },
    { id: 3, initials: 'SM', color: '#e2553b', sender: 'Sara Mitchell', subject: 'Design feedback on the new onboarding', preview: 'I went through the new onboarding flow this morning.', time: '1:56 pm', unread: true },
    { id: 4, initials: 'CA', color: '#e8932c', sender: 'Cedar & Pine Accounting', subject: 'Invoice INV-2041 for October', preview: 'Please find the summary of invoice INV-2041 below.', time: '12:36 pm', unread: false },
    { id: 5, initials: 'DO', color: '#d23b3b', sender: 'Daniel Okafor', subject: 'Re: Client workshop agenda', preview: 'Thanks, the agenda looks good. I’ve added a 15-minute slot.', time: '10 Nov', unread: true },
    { id: 6, initials: 'TU', color: '#24456e', sender: 'Team Updates', subject: 'Your weekly team summary', preview: 'Here’s what happened this week: 12 tasks completed.', time: '10 Nov', unread: false },
    { id: 7, initials: 'FM', color: '#7b5cc4', sender: 'Facilities', subject: 'Office move: new desk assignments', preview: 'The move to the 4th floor happens next Monday.', time: '9 Nov', unread: false },
    { id: 8, initials: 'HR', color: '#0f766e', sender: 'People Team', subject: 'Holiday calendar for 2027', preview: 'The 2027 public holiday calendar is now available.', time: '8 Nov', unread: false },
  ]);

  /** Mail that arrives while the visitor watches. */
  private readonly incoming: readonly MailSeed[] = [
    { initials: 'NS', color: '#1f8a5b', sender: 'Nadia Saleh', subject: 'Contract renewal for 2027', preview: 'Sharing the renewal draft so we can review it before Thursday.' },
    { initials: 'KA', color: '#3a6fd8', sender: 'Karim Adel', subject: 'Updated pricing deck', preview: 'I’ve updated the deck with the new tiers. Let me know what you think.' },
    { initials: 'MF', color: '#c2417a', sender: 'Mona Fathy', subject: 'Team offsite next week', preview: 'Here’s the agenda and the venue details for the offsite.' },
    { initials: 'IT', color: '#4b5563', sender: 'IT Helpdesk', subject: 'Your mailbox storage report', preview: 'You are using 38% of your mailbox storage this month.' },
    { initials: 'YN', color: '#b7791f', sender: 'Youssef Nabil', subject: 'Re: Q1 hiring plan', preview: 'Agreed on the two new roles. I’ll draft the job posts today.' },
  ];

  protected readonly freshId = signal(0);
  protected readonly unread = signal(4);
  protected readonly badgePop = signal(false);
  protected readonly trail = signal('');

  private start: Point = { x: 0, y: 0 };
  private end: Point = { x: 0, y: 0 };
  private control: Point = { x: 0, y: 0 };
  private next = 0;
  private nextId = 100;
  private visible = false;
  private loop?: ReturnType<typeof setInterval>;
  private frame = 0;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;

      const resize = new ResizeObserver(() => this.measure());
      resize.observe(this.stage().nativeElement);
      this.measure();

      if (view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.destroyRef.onDestroy(() => resize.disconnect());
        return;
      }

      const onScreen = new IntersectionObserver(
        ([entry]) => {
          this.visible = entry.isIntersecting;
          if (this.visible) this.play();
          else this.pause();
        },
        { threshold: 0.25 },
      );
      onScreen.observe(this.stage().nativeElement);

      this.destroyRef.onDestroy(() => {
        resize.disconnect();
        onScreen.disconnect();
        this.pause();
      });
    });
  }

  private play(): void {
    if (this.loop) return;
    this.later(() => this.send(), 600);
    this.loop = setInterval(() => this.send(), 3200);
  }

  private pause(): void {
    if (this.loop) clearInterval(this.loop);
    this.loop = undefined;
    cancelAnimationFrame(this.frame);
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.envelope().nativeElement.style.opacity = '0';
  }

  private later(fn: () => void, ms: number): void {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }

  /** Curve from the left of the stage into the top of the inbox list. */
  private measure(): void {
    const s = this.stage().nativeElement.getBoundingClientRect();
    const p = this.target().nativeElement.getBoundingClientRect();
    if (!s.width) return;
    this.end = { x: p.left - s.left + p.width * 0.5, y: p.top - s.top + 14 };
    this.start = { x: Math.max(18, this.end.x - s.width * 0.46), y: s.height * 0.66 };
    this.control = {
      x: (this.start.x + this.end.x) / 2 - s.width * 0.08,
      y: Math.min(this.start.y, this.end.y) - s.height * 0.2,
    };
    const { start: a, control: c, end: b } = this;
    this.trail.set(`M${a.x},${a.y} Q${c.x},${c.y} ${b.x},${b.y}`);
  }

  private pointAt(t: number): Point {
    const u = 1 - t;
    return {
      x: u * u * this.start.x + 2 * u * t * this.control.x + t * t * this.end.x,
      y: u * u * this.start.y + 2 * u * t * this.control.y + t * t * this.end.y,
    };
  }

  private send(): void {
    if (!this.visible) return;
    const seed = this.incoming[this.next % this.incoming.length];
    this.next++;

    const el = this.envelope().nativeElement;
    const began = performance.now();
    const duration = 1200;
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const pt = this.pointAt(eased);
      el.style.opacity = String(t < 0.1 ? t * 10 : t > 0.9 ? (1 - t) * 10 : 1);
      el.style.transform = `translate(${pt.x - 15}px, ${pt.y - 15}px) rotate(${(eased - 0.5) * 30}deg) scale(${1 - eased * 0.4})`;
      if (t < 1) this.frame = requestAnimationFrame(step);
      else this.arrive(seed);
    };
    this.frame = requestAnimationFrame(step);
  }

  /** New mail goes to the top; everything else slides down one row. */
  private arrive(seed: MailSeed): void {
    const id = ++this.nextId;
    this.inbox.update(list =>
      [
        { ...seed, id, time: 'now', unread: true },
        ...list
          .filter(mail => mail.sender !== seed.sender)
          .map(mail => (mail.time === 'now' ? { ...mail, time: '1m' } : mail)),
      ].slice(0, VISIBLE_ROWS),
    );
    this.freshId.set(id);
    this.unread.update(n => (n >= 15 ? 5 : n + 1));
    this.badgePop.set(true);
    this.later(() => this.badgePop.set(false), 250);
  }
}
