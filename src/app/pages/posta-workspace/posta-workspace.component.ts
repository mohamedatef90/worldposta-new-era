import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowRight, faArrowTrendUp, faBolt, faCheck, 
  faGift, faHeadset,
  faKey, faLayerGroup, faLink, faLock, faMagnifyingGlass, faMobileScreen, faPause, faPlay, faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { PageJumpNavComponent } from '@/shared/page-jump-nav/page-jump-nav.component';
import { RevealDirective } from '@/shared/directives/reveal.directive';
import { scrollToFragmentOnClick } from '@/shared/utils';

const ASSET = '/worldposta-assets/app-launcher';

interface AppLogo { readonly name: string; readonly logo: string; readonly href: string; }
/** One app window in the hero; its places are in the stylesheet, under .hero-win--<id>. */
interface HeroWindow { readonly id: string; readonly name: string; readonly src: string; readonly width: number; readonly height: number; }
interface HubItem { readonly name: string; readonly text: string; readonly app: AppCard; }
interface Benefit { readonly icon: IconDefinition; readonly tone: string; readonly title: string; readonly text: string; }
interface AppCard { readonly name: string; readonly text: string; readonly logo?: string; readonly icon?: IconDefinition; readonly href: string; /** The app's screen; apps with one join the showcase, the others get a small card. */ readonly thumb?: string; readonly thumbWidth?: number; readonly thumbHeight?: number; readonly free?: boolean; }
interface Step { readonly title: string; readonly text: string; readonly thumb: string; readonly thumbAlt: string; }
interface MigrationItem { readonly num: string; readonly title: string; readonly text: string; }
interface Plan {
  readonly name: string; readonly recommended?: boolean;
  readonly forWhom: string; readonly priceAnnual: number; readonly priceMonthly: number; readonly billedAnnually: string;
  readonly apps: readonly string[]; readonly features: readonly string[];
}
interface Trust { readonly icon: IconDefinition; readonly tone: string; readonly title: string; readonly text: string; }
interface FaqItem { readonly q: string; readonly a: string; }

/**
 * Posta Workspace overview page: the whole suite (email, files, chat,
 * meetings, forms and notes) under one sign-in. Posta Mail's own story stays
 * on `/posta`; this page is the ecosystem, apps, migration and plans summary.
 */
@Component({
  selector: 'app-posta-workspace',
  imports: [FaIconComponent, NgOptimizedImage, PageJumpNavComponent, RevealDirective, RouterLink, SiteFooterComponent, SiteHeaderComponent],
  host: { '(click)': 'onInPageAnchorClick($event)' },
  templateUrl: './posta-workspace.component.html',
  styleUrl: './posta-workspace.component.css',
})
export class PostaWorkspace {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Hero animation: 0 = windows scattered, 1 = in place, 2 = "One sign-in" shown.
   * Starts at 2, the finished picture, which is also what visitors who prefer
   * reduced motion keep.
   */
  protected readonly heroStage = signal<0 | 1 | 2>(2);
  protected readonly heroLive = signal(false);
  protected readonly heroPaused = signal(false);
  private heroVisible = false;
  private heroTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    effect((onCleanup) => {
      const index = this.hubIndex();
      if (!this.hubRunning()) return;
      const timer = setTimeout(() => this.hubIndex.set((index + 1) % this.hubItems.length), 3500);
      onCleanup(() => clearTimeout(timer));
    });
    afterNextRender(() => {
      const visual = this.host.nativeElement.querySelector('.hero-visual');
      if (!visual || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.heroStage.set(0);
      // Transitions switch on a moment later, so the page opens on the scattered windows.
      setTimeout(() => this.heroLive.set(true), 100);
      // Plays only while the hero is on screen.
      const observer = new IntersectionObserver(([entry]) => {
        this.heroVisible = entry.isIntersecting;
        this.scheduleHero();
      }, { threshold: 0.2 });
      observer.observe(visual);
      destroyRef.onDestroy(() => { observer.disconnect(); clearTimeout(this.heroTimer); });

      const hub = this.host.nativeElement.querySelector('.hub');
      if (hub) {
        const hubObserver = new IntersectionObserver(([entry]) => this.hubVisible.set(entry.isIntersecting), { threshold: 0.25 });
        hubObserver.observe(hub);
        destroyRef.onDestroy(() => hubObserver.disconnect());
      }

      const arc = this.host.nativeElement.querySelector('.arc');
      if (!arc) return;
      const arcObserver = new IntersectionObserver(([entry]) => {
        this.arcVisible = entry.isIntersecting;
        this.scheduleArc();
      }, { threshold: 0.3 });
      arcObserver.observe(arc);
      destroyRef.onDestroy(() => { arcObserver.disconnect(); clearTimeout(this.arcTimer); });
    });
  }

  protected toggleHero(): void {
    this.heroPaused.update((paused) => !paused);
    // Paused always rests on the finished picture.
    if (this.heroPaused()) this.heroStage.set(2);
    this.scheduleHero();
  }

  /** Shows an app in the middle; on small screens, where the middle sits above the list, it brings it back into view. */
  protected showHub(index: number, core: HTMLElement): void {
    this.hubIndex.set(index);
    if (core.getBoundingClientRect().top < 0) core.scrollIntoView({ block: 'start' });
  }

  /** Living hub: the apps take turns in the middle, unless someone is using or has paused them. */
  protected readonly hubIndex = signal(0);
  private readonly hubVisible = signal(false);
  protected readonly hubHeld = signal(false);
  protected readonly hubPaused = signal(false);
  protected readonly hubRunning = computed(() => this.heroLive() && this.hubVisible() && !this.hubHeld() && !this.hubPaused());

  /** App showcase: the app in front, moving on by itself while on screen and not in use. */
  protected readonly arcIndex = signal(0);
  protected readonly arcPaused = signal(false);
  private arcVisible = false;
  private arcHeld = false;
  private arcTimer: ReturnType<typeof setTimeout> | undefined;

  /** Steps from the front app: negative to the left, positive to the right, the short way round. */
  protected arcOffset(index: number): number {
    const count = this.arcApps.length;
    const steps = (index - this.arcIndex() + count) % count;
    return steps > count / 2 ? steps - count : steps;
  }
  protected arcDepth(index: number): number { return Math.abs(this.arcOffset(index)); }

  protected showArc(index: number): void {
    this.arcIndex.set(index);
    this.scheduleArc();
  }

  /** A side window comes to the front; the front one opens its app page. */
  protected openArc(index: number): void {
    if (this.arcOffset(index) === 0) void this.router.navigateByUrl(this.arcApps[index].href);
    else this.showArc(index);
  }

  protected toggleArc(): void {
    this.arcPaused.update((paused) => !paused);
    this.scheduleArc();
  }

  /** Waits while someone is pointing at the showcase or has focus in it. */
  protected holdArc(held: boolean): void {
    this.arcHeld = held;
    this.scheduleArc();
  }

  private scheduleArc(): void {
    clearTimeout(this.arcTimer);
    if (!this.arcVisible || this.arcHeld || this.arcPaused()) return;
    this.arcTimer = setTimeout(() => this.showArc((this.arcIndex() + 1) % this.arcApps.length), 3500);
  }

  private scheduleHero(): void {
    clearTimeout(this.heroTimer);
    if (!this.heroVisible || this.heroPaused()) return;
    const hold = [2200, 2300, 4500][this.heroStage()];
    this.heroTimer = setTimeout(() => {
      this.heroStage.update((stage) => ((stage + 1) % 3) as 0 | 1 | 2);
      this.scheduleHero();
    }, hold);
  }

  protected onInPageAnchorClick(event: MouseEvent): void {
    scrollToFragmentOnClick(event, this.document);
  }

  protected readonly icons = {
    arrowRight: faArrowRight,
    check: faCheck,
    pause: faPause,
    play: faPlay,
    shield: faShieldHalved,
  };

  /** Billing period for the plan cards; annual is the default, matching the plan cards elsewhere on the site. */
  protected readonly billing = signal<'monthly' | 'annual'>('annual');
  protected setBilling(period: 'monthly' | 'annual'): void { this.billing.set(period); }

  protected readonly heroApps: readonly AppLogo[] = [
    { name: 'Posta Mail', logo: `${ASSET}/posta-mail.webp`, href: '/posta' },
    { name: 'Posta Calendar', logo: `${ASSET}/posta-calendar.webp`, href: '/posta' },
    { name: 'Posta Drive', logo: `${ASSET}/posta-drive.webp`, href: '/drive' },
    { name: 'Posta Office', logo: `${ASSET}/posta-office.webp`, href: '/drive' },
    { name: 'Posta Link', logo: `${ASSET}/posta-link.webp`, href: '/link' },
    { name: 'Posta Studio', logo: `${ASSET}/posta-studio.webp`, href: '/posta-studio' },
    { name: 'Posta Form', logo: `${ASSET}/posta-form.webp`, href: '/posta-form' },
    { name: 'Posta Note', logo: `${ASSET}/posta-note.webp`, href: '/posta-note' },
  ];

  protected readonly heroWindows: readonly HeroWindow[] = [
    { id: 'mail', name: 'Posta Mail', src: '/worldposta-assets/workspace/hero-mail.webp', width: 1280, height: 764 },
    { id: 'drive', name: 'Posta Drive', src: '/worldposta-assets/workspace/hero-drive.webp', width: 960, height: 656 },
    { id: 'studio', name: 'Posta Studio', src: '/worldposta-assets/workspace/hero-studio.webp', width: 960, height: 598 },
    { id: 'link', name: 'Posta Link', src: '/worldposta-assets/workspace/hero-link.webp', width: 960, height: 573 },
    { id: 'form', name: 'Posta Form', src: '/worldposta-assets/workspace/hero-form.webp', width: 960, height: 504 },
    { id: 'note', name: 'Posta Note', src: '/worldposta-assets/workspace/hero-note.webp', width: 960, height: 565 },
  ];

  protected readonly benefits: readonly Benefit[] = [
    { icon: faKey, tone: 'green', title: 'One sign-in', text: 'Passkeys, MFA and Active Directory sign-in.' },
    { icon: faLink, tone: 'blue', title: 'Apps that connect', text: 'Share Drive files in Link, open pictures in Studio.' },
    { icon: faMagnifyingGlass, tone: 'purple', title: 'No more searching', text: 'Files and conversations stay together.' },
    { icon: faMobileScreen, tone: 'amber', title: 'Work anywhere', text: 'Browser, desktop and mobile apps.' },
  ];

  private readonly appCards: readonly AppCard[] = [
    { name: 'Posta Mail', text: 'Secure business email with anti-spam and anti-malware protection and full admin control.', logo: `${ASSET}/posta-mail.webp`, href: '/posta', thumb: '/worldposta-assets/workspace/app-mail-new.webp', thumbWidth: 2800, thumbHeight: 1672 },
    { name: 'Posta Drive', text: "Store, organize, sync and share your team's files in one place.", logo: `${ASSET}/posta-drive.webp`, href: '/drive', thumb: '/worldposta-assets/workspace/app-drive-hero.webp', thumbWidth: 2076, thumbHeight: 1419 },
    { name: 'Posta Link', text: 'Chat 1:1 or in groups, organize by project and meet by video.', logo: `${ASSET}/posta-link.webp`, href: '/link', thumb: '/worldposta-assets/workspace/app-link-home.webp', thumbWidth: 2800, thumbHeight: 1672 },
    { name: 'Posta Studio', text: 'Crop, fix the light, retouch and watermark pictures in Drive.', logo: `${ASSET}/posta-studio.webp`, href: '/posta-studio', thumb: '/worldposta-assets/workspace/app-studio-hero.webp', thumbWidth: 2010, thumbHeight: 1251, free: true },
    { name: 'Posta Form', text: 'Create forms, surveys and quizzes and see answers arrive live.', logo: `${ASSET}/posta-form.webp`, href: '/posta-form', thumb: '/worldposta-assets/workspace/app-form-templates.webp', thumbWidth: 2800, thumbHeight: 1470 },
    { name: 'Posta Note', text: 'Notes, checklists and reminders, plus notebooks the team writes together.', logo: `${ASSET}/posta-note.webp`, href: '/posta-note', thumb: '/worldposta-assets/workspace/shot-note.svg', thumbWidth: 560, thumbHeight: 330 },
    { name: 'Posta Calendar', text: 'Manage schedules and meetings, and share calendars with your team.', logo: `${ASSET}/posta-calendar.webp`, href: '/posta' },
    { name: 'Posta Office', text: 'Create and edit documents, spreadsheets and presentations together.', logo: `${ASSET}/posta-office.webp`, href: '/drive' },
    { name: 'Posta Identity', text: 'One secure sign-in for every app, with users and permissions in one console.', icon: faShieldHalved, href: '/posta-identity' },
  ];

  /** In playing order: the turns go left, right, left, right. */
  protected readonly hubItems: readonly HubItem[] = [
    { name: 'Posta Mail & Calendar', text: 'Business email on your own domain, with calendars for meetings and plans.', app: this.app('Posta Mail') },
    { name: 'Posta Studio', text: 'Edit pictures right where they live in Drive and save straight back.', app: this.app('Posta Studio') },
    { name: 'Posta Drive & Office', text: 'Store and share files, then edit documents, spreadsheets and presentations together.', app: this.app('Posta Drive') },
    { name: 'Posta Form', text: 'Forms, surveys and quizzes, with answers and files landing in Drive.', app: this.app('Posta Form') },
    { name: 'Posta Link', text: 'Team channels, direct messages, calls and video meetings.', app: this.app('Posta Link') },
    { name: 'Posta Note', text: 'Quick notes, checklists and shared notebooks for the whole team.', app: this.app('Posta Note') },
  ];
  protected readonly hubLeft = [0, 2, 4];
  protected readonly hubRight = [1, 3, 5];
  private app(name: string): AppCard { return this.appCards.find((card) => card.name === name)!; }

  protected readonly arcApps = this.appCards.filter((app) => app.thumb);
  protected readonly moreApps = this.appCards.filter((app) => !app.thumb);

  protected readonly steps: readonly Step[] = [
    { title: 'The request arrives in Posta Mail', text: 'A customer asks for the new catalogue cover.', thumb: '/worldposta-assets/workspace/app-mail-new.webp', thumbAlt: "Posta Mail with the customer's email open" },
    { title: 'The photo is already in Posta Drive', text: "The team's files are organized in shared folders.", thumb: '/worldposta-assets/workspace/shot-drive.svg', thumbAlt: 'Posta Drive showing the shared Marketing folder' },
    { title: 'One click on Auto in Posta Studio', text: 'The picture opens from Drive and saves back to it.', thumb: '/worldposta-assets/workspace/app-studio.webp', thumbAlt: 'Posta Studio with the Auto light settings applied' },
    { title: 'The team approves it in Posta Link', text: 'A quick yes in the project channel.', thumb: '/worldposta-assets/workspace/app-link-channel.webp', thumbAlt: 'Posta Link channel where the team approves the cover' },
    { title: 'Customers give feedback in Posta Form', text: 'Answers and charts arrive live.', thumb: '/worldposta-assets/workspace/app-form-results.webp', thumbAlt: 'Posta Form summary of responses' },
    { title: 'The plan is kept in Posta Note', text: 'Ideas and next steps, shared with the team.', thumb: '/worldposta-assets/workspace/shot-note.svg', thumbAlt: 'Posta Note with the campaign plan pinned' },
  ];

  /** 29-second product tour; the captions are part of the picture. */
  protected readonly tourVideo = '/worldposta-assets/workspace/workspace-tour.mp4';
  protected readonly tourPoster = '/worldposta-assets/workspace/workspace-tour-poster.webp';

  /** When each app comes on in the video, in seconds, with the video's own captions. Update these if the video changes. */
  protected readonly tourChapters: readonly { readonly name: string; readonly caption: string; readonly logo: string; readonly start: number; readonly end: number; readonly label: string }[] = [
    { name: 'Posta Mail', caption: 'A customer asks for a photo.', logo: `${ASSET}/posta-mail.webp`, start: 8.3, end: 10.3, label: '0:08' },
    { name: 'Posta Drive', caption: "It's in Drive.", logo: `${ASSET}/posta-drive.webp`, start: 10.3, end: 11.8, label: '0:10' },
    { name: 'Posta Studio', caption: 'Fix the light in one tap.', logo: `${ASSET}/posta-studio.webp`, start: 11.8, end: 13.6, label: '0:11' },
    { name: 'Posta Link', caption: 'The team says yes, in Link.', logo: `${ASSET}/posta-link.webp`, start: 13.6, end: 15.6, label: '0:13' },
    { name: 'Posta Form', caption: 'Ask your customers.', logo: `${ASSET}/posta-form.webp`, start: 15.6, end: 17.1, label: '0:15' },
    { name: 'Posta Note', caption: 'Keep every idea.', logo: `${ASSET}/posta-note.webp`, start: 17.1, end: 18.4, label: '0:17' },
  ];
  protected readonly tourStarted = signal(false);
  protected readonly tourTime = signal(0);
  protected readonly tourChapter = computed(() => this.tourChapters.findIndex((c) => this.tourTime() >= c.start && this.tourTime() < c.end));
  protected readonly tourProgress = computed(() => {
    const chapter = this.tourChapters[this.tourChapter()];
    return chapter ? (this.tourTime() - chapter.start) / (chapter.end - chapter.start) : 0;
  });

  /** Plays the tour, from a chapter when one is given. The video only loads on the first play. */
  protected playTour(video: HTMLVideoElement, start?: number): void {
    const play = () => {
      if (start !== undefined) video.currentTime = start;
      // A refused play leaves the video's own controls showing, so there is nothing to handle.
      video.play().catch(() => undefined);
    };
    this.tourStarted.set(true);
    if (video.readyState > 0) return play();
    video.addEventListener('loadedmetadata', play, { once: true });
    video.preload = 'auto';
    video.load();
  }
  protected readonly tourChecks: readonly string[] = [
    'Real apps, real screens',
    'One account from email to approval',
    'No downloads, no switching tools',
  ];

  protected readonly migrationItems: readonly MigrationItem[] = [
    { num: '01', title: 'We move your email for free', text: 'Every mailbox, folder and file, moved by a dedicated team with zero downtime.' },
    { num: '02', title: 'Move at your own pace', text: 'Keep some users on Microsoft 365 or Google Workspace while others start on Posta Mail, on the same domain.' },
    { num: '03', title: 'Bring your forms', text: 'Move your Google Forms and past responses into Posta Form in a few clicks.' },
    { num: '04', title: 'Bring your notes', text: 'Import Google Keep and OneNote exports into Posta Note, with labels, colors, notebooks and pictures.' },
  ];

  protected readonly migrationStats: readonly { readonly strong: string; readonly span: string }[] = [
    { strong: 'Zero', span: 'Downtime' },
    { strong: 'Completely', span: 'Free' },
    { strong: 'Easy-to-use', span: 'Migration tool' },
    { strong: 'Dedicated', span: 'Support' },
  ];

  protected readonly plans: readonly Plan[] = [
    {
      name: 'Posta Light',
      forWhom: 'Email, files and chat for small teams',
      priceAnnual: 1.52, priceMonthly: 1.90, billedAnnually: 'Billed annually ($18.24 per user)',
      apps: ['Posta Mail', 'Posta Drive', 'Posta Link'],
      features: ['10 GB mailbox', '2 GB file storage', 'Team chat and document sharing', 'Web access'],
    },
    {
      name: 'Posta Business', recommended: true,
      forWhom: 'The full workspace for growing teams',
      priceAnnual: 3.52, priceMonthly: 4.40, billedAnnually: 'Billed annually ($42.24 per user)',
      apps: ['Posta Mail', 'Posta Drive', 'Posta Link', 'Posta Calendar', 'Posta Office', 'Posta Note', 'Posta Form'],
      features: ['100 GB mailbox', '100 GB file storage', 'Web, mobile and Outlook', 'Chat and video conferences'],
    },
    {
      name: 'Posta Pro',
      forWhom: 'More room and bigger meetings',
      priceAnnual: 5.04, priceMonthly: 6.30, billedAnnually: 'Billed annually ($60.48 per user)',
      apps: ['Posta Mail', 'Posta Drive', 'Posta Link', 'Posta Calendar', 'Posta Office', 'Posta Note', 'Posta Form'],
      features: ['200 GB mailbox', '1 TB file storage', '1000-attendee video conferences', '10 hosted domains'],
    },
    {
      name: 'Posta Enterprise',
      forWhom: 'Maximum storage and archiving',
      priceAnnual: 10.00, priceMonthly: 12.50, billedAnnually: 'Billed annually ($120.00 per user)',
      apps: ['Posta Mail', 'Posta Drive', 'Posta Link', 'Posta Calendar', 'Posta Office', 'Posta Note', 'Posta Form'],
      features: ['1 TB mailbox', '5 TB file storage', 'Archiving', 'Unlimited domains'],
    },
  ];

  protected planAppLogo(name: string): string {
    return this.heroApps.find((a) => a.name === name)?.logo ?? '';
  }

  protected readonly trust: readonly Trust[] = [
    { icon: faArrowTrendUp, tone: 'green', title: '99.99% uptime SLA', text: 'on Posta Mail' },
    { icon: faLock, tone: 'blue', title: 'Encrypted everywhere', text: 'in transit and at rest' },
    { icon: faShieldHalved, tone: 'purple', title: 'Built-in protection', text: 'anti-spam and anti-malware' },
    { icon: faHeadset, tone: 'amber', title: '24/7 expert support', text: 'from the WorldPosta team' },
  ];

  protected readonly faqLeft: readonly FaqItem[] = [
    { q: 'What is Posta Workspace?', a: "WorldPosta's suite for communication and collaboration. It brings business email, calendars, files, documents, notes, forms, chat and meetings together, and your team signs in to all of it with one WorldPosta account." },
    { q: 'Do I need a credit card to start?', a: 'No. You get a 30-day free trial with no commitment, and no credit card is required.' },
    { q: 'Can you move our email from our current provider?', a: 'Yes, for free. A dedicated team moves every mailbox, folder and file to Posta with proven tools and zero downtime.' },
  ];

  protected readonly faqRight: readonly FaqItem[] = [
    { q: 'Do we have to move everyone at once?', a: 'No. Keep some users on Microsoft 365 or Google Workspace and others on Posta Mail within the same business domain, and move users gradually.' },
    { q: 'Which apps are in which plan?', a: 'Posta Light includes Mail, Drive and Link. Posta Business, Pro and Enterprise add Calendar, Office, Note, Form and Meetings. Posta Studio is free with your Posta account.' },
    { q: 'Does it work on phones?', a: 'Yes. Posta Mail, Posta Drive and Posta Link have free apps for iPhone and Android. Mobile and Outlook access come with Posta Business and higher; Posta Light is web only.' },
  ];

  protected readonly finalChecks: readonly { readonly icon: IconDefinition; readonly tone: string; readonly title: string; readonly text: string }[] = [
    { icon: faBolt, tone: 'green', title: 'Quick setup', text: 'Create your account and your business email in minutes.' },
    { icon: faGift, tone: 'blue', title: '30-day free trial', text: 'No credit card and no commitment.' },
    { icon: faLayerGroup, tone: 'purple', title: 'Free email migration', text: 'Our team moves your mail with zero downtime.' },
  ];
}
