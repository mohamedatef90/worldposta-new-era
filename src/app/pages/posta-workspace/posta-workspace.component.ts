import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowRight, faArrowTrendUp, faBolt, faCheck, 
  faGift, faHeadset,
  faKey, faLayerGroup, faLink, faLock, faMagnifyingGlass, faMobileScreen, faShieldHalved, 
} from '@fortawesome/free-solid-svg-icons';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { PageJumpNavComponent } from '@/shared/page-jump-nav/page-jump-nav.component';
import { RevealDirective } from '@/shared/directives/reveal.directive';
import { PostaMailShotComponent } from './posta-mail-shot/posta-mail-shot.component';
import { scrollToFragmentOnClick } from '@/shared/utils';

const ASSET = '/worldposta-assets/app-launcher';

interface AppLogo { readonly name: string; readonly logo: string; readonly href: string; }
interface HubNode { readonly name: string; readonly text: string; readonly logo: string; readonly href: string; }
interface Benefit { readonly icon: IconDefinition; readonly tone: string; readonly title: string; readonly text: string; }
interface AppCard { readonly name: string; readonly text: string; readonly logo?: string; readonly icon?: IconDefinition; readonly href: string; readonly thumb?: string; readonly mailShot?: boolean; readonly free?: boolean; }
interface Step { readonly title: string; readonly text: string; /** Left out for Posta Mail, which uses the inline inbox drawing. */ readonly thumb?: string; readonly thumbAlt?: string; }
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
  imports: [FaIconComponent, NgOptimizedImage, PageJumpNavComponent, PostaMailShotComponent, RevealDirective, RouterLink, SiteFooterComponent, SiteHeaderComponent],
  host: { '(click)': 'onInPageAnchorClick($event)' },
  templateUrl: './posta-workspace.component.html',
  styleUrl: './posta-workspace.component.css',
})
export class PostaWorkspace {
  private readonly document = inject(DOCUMENT);

  protected onInPageAnchorClick(event: MouseEvent): void {
    scrollToFragmentOnClick(event, this.document);
  }

  protected readonly icons = {
    arrowRight: faArrowRight,
    check: faCheck,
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

  protected readonly heroTags = [
    { logo: `${ASSET}/posta-mail.webp`, title: 'Business Email', text: 'On your own domain' },
    { logo: `${ASSET}/posta-drive.webp`, title: 'Files & Documents', text: 'Store, share, edit' },
    { logo: `${ASSET}/posta-link.webp`, title: 'Chat & Meetings', text: 'Channels and video calls' },
    { logo: `${ASSET}/posta-form.webp`, title: 'Forms & Notes', text: 'Ask, capture, organize' },
  ];

  protected readonly hubLeft: readonly HubNode[] = [
    { name: 'Posta Mail & Calendar', text: 'Business email on your own domain, with calendars for meetings and plans.', logo: `${ASSET}/posta-mail.webp`, href: '/posta' },
    { name: 'Posta Drive & Office', text: 'Store and share files, then edit documents, spreadsheets and presentations together.', logo: `${ASSET}/posta-drive.webp`, href: '/drive' },
    { name: 'Posta Link', text: 'Team channels, direct messages, calls and video meetings.', logo: `${ASSET}/posta-link.webp`, href: '/link' },
  ];

  protected readonly hubRight: readonly HubNode[] = [
    { name: 'Posta Studio', text: 'Edit pictures right where they live in Drive and save straight back.', logo: `${ASSET}/posta-studio.webp`, href: '/posta-studio' },
    { name: 'Posta Form', text: 'Forms, surveys and quizzes, with answers and files landing in Drive.', logo: `${ASSET}/posta-form.webp`, href: '/posta-form' },
    { name: 'Posta Note', text: 'Quick notes, checklists and shared notebooks for the whole team.', logo: `${ASSET}/posta-note.webp`, href: '/posta-note' },
  ];

  protected readonly hubCore = this.heroApps;

  protected readonly benefits: readonly Benefit[] = [
    { icon: faKey, tone: 'green', title: 'One sign-in', text: 'Passkeys, MFA and Active Directory sign-in.' },
    { icon: faLink, tone: 'blue', title: 'Apps that connect', text: 'Share Drive files in Link, open pictures in Studio.' },
    { icon: faMagnifyingGlass, tone: 'purple', title: 'No more searching', text: 'Files and conversations stay together.' },
    { icon: faMobileScreen, tone: 'amber', title: 'Work anywhere', text: 'Browser, desktop and mobile apps.' },
  ];

  protected readonly appCards: readonly AppCard[] = [
    { name: 'Posta Mail', text: 'Secure business email with anti-spam and anti-malware protection and full admin control.', logo: `${ASSET}/posta-mail.webp`, href: '/posta', mailShot: true },
    { name: 'Posta Drive', text: "Store, organize, sync and share your team's files in one place.", logo: `${ASSET}/posta-drive.webp`, href: '/drive', thumb: '/worldposta-assets/workspace/shot-drive-list.svg' },
    { name: 'Posta Link', text: 'Chat 1:1 or in groups, organize by project and meet by video.', logo: `${ASSET}/posta-link.webp`, href: '/link', thumb: '/worldposta-assets/workspace/shot-link.svg' },
    { name: 'Posta Studio', text: 'Crop, fix the light, retouch and watermark pictures in Drive.', logo: `${ASSET}/posta-studio.webp`, href: '/posta-studio', thumb: '/worldposta-assets/workspace/app-studio.webp', free: true },
    { name: 'Posta Form', text: 'Create forms, surveys and quizzes and see answers arrive live.', logo: `${ASSET}/posta-form.webp`, href: '/posta-form', thumb: '/worldposta-assets/workspace/shot-form.svg' },
    { name: 'Posta Note', text: 'Notes, checklists and reminders, plus notebooks the team writes together.', logo: `${ASSET}/posta-note.webp`, href: '/posta-note', thumb: '/worldposta-assets/workspace/shot-note.svg' },
    { name: 'Posta Calendar', text: 'Manage schedules and meetings, and share calendars with your team.', logo: `${ASSET}/posta-calendar.webp`, href: '/posta' },
    { name: 'Posta Office', text: 'Create and edit documents, spreadsheets and presentations together.', logo: `${ASSET}/posta-office.webp`, href: '/drive' },
    { name: 'Posta Identity', text: 'One secure sign-in for every app, with users and permissions in one console.', icon: faShieldHalved, href: '/posta-identity' },
  ];

  protected readonly steps: readonly Step[] = [
    { title: 'The request arrives in Posta Mail', text: 'A customer asks for the new catalogue cover.' },
    { title: 'The photo is already in Posta Drive', text: "The team's files are organized in shared folders.", thumb: '/worldposta-assets/workspace/shot-drive.svg', thumbAlt: 'Posta Drive showing the shared Marketing folder' },
    { title: 'One click on Auto in Posta Studio', text: 'The picture opens from Drive and saves back to it.', thumb: '/worldposta-assets/workspace/app-studio.webp', thumbAlt: 'Posta Studio with the Auto light settings applied' },
    { title: 'The team approves it in Posta Link', text: 'A quick yes in the project channel.', thumb: '/worldposta-assets/workspace/shot-link.svg', thumbAlt: 'Posta Link channel where the team approves the cover' },
    { title: 'Customers give feedback in Posta Form', text: 'Answers and charts arrive live.', thumb: '/worldposta-assets/workspace/shot-form.svg', thumbAlt: 'Posta Form summary of responses' },
    { title: 'The plan is kept in Posta Note', text: 'Ideas and next steps, shared with the team.', thumb: '/worldposta-assets/workspace/shot-note.svg', thumbAlt: 'Posta Note with the campaign plan pinned' },
  ];

  /** 29-second product tour; the captions are part of the picture. */
  protected readonly tourVideo = '/worldposta-assets/workspace/workspace-tour.mp4';
  protected readonly tourPoster = '/worldposta-assets/workspace/workspace-tour-poster.webp';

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
