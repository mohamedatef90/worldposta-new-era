import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faArrowRight, faBrain, faBuilding, faCalendar, faChartSimple, faChevronDown, faCircleCheck, faClock, faCloud, faComments, faEnvelope, faFileLines, faGear, faGift, faGlobe, faPaperclip, faShare, faShieldHalved, faUpRightAndDownLeftFromCenter, faUsers, faVideo } from '@fortawesome/free-solid-svg-icons';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';

interface ComparisonRow { readonly label: string; readonly icon: IconDefinition; readonly values: readonly [string, string, string, string]; }
interface ComparisonGroup { readonly title: string; readonly rows: readonly ComparisonRow[]; }

interface Plan {
  readonly name: string; readonly icon?: IconDefinition; readonly flag?: string; readonly tone?: string;
  readonly featured?: boolean; readonly free?: boolean; readonly price: { readonly monthly: string; readonly annual: string };
  readonly priceSuffix: string; readonly description?: string; readonly features: readonly string[];
  readonly cta: { readonly label: string; readonly href: string; readonly variant: 'primary' | 'outline' | 'blue' };
}

@Component({
  imports: [FaIconComponent, NgOptimizedImage, SiteHeaderComponent, SiteFooterComponent],
  templateUrl: './posta-pricing.component.html',
  styleUrl: './posta-pricing.component.css',
})
export class PostaPricing {
  private readonly document = inject(DOCUMENT);
  protected readonly icons = { gift: faGift, circleCheck: faCircleCheck, arrowRight: faArrowRight, upRightAndDownLeftFromCenter: faUpRightAndDownLeftFromCenter, envelope: faEnvelope, cloud: faCloud, clock: faClock, paperclip: faPaperclip, gear: faGear, shieldHalved: faShieldHalved, globe: faGlobe, comments: faComments, video: faVideo, fileLines: faFileLines, share: faShare, brain: faBrain, chevronDown: faChevronDown, building: faBuilding, calendar: faCalendar, chart: faChartSimple };
  protected readonly apps = [
    { name: 'Posta Mail', image: '/worldposta-assets/product-logos/posta-mail.png', width: 440, height: 336 },
    { name: 'Posta Drive', image: '/worldposta-assets/product-logos/posta-drive.png', width: 440, height: 318 },
    { name: 'Posta Link', image: '/worldposta-assets/product-logos/posta-link.png', width: 439, height: 419 },
    { name: 'Posta Calendar', image: '/worldposta-assets/product-logos/posta-calendar.png', width: 416, height: 421 },
    { name: 'Posta Notes', image: '/worldposta-assets/product-logos/posta-note.png', width: 440, height: 414 },
    { name: 'Office online', image: '/worldposta-assets/product-logos/posta-office.png', width: 420, height: 421 },
    { name: 'Posta Form', image: '/worldposta-assets/product-logos/posta-form.png', width: 126, height: 160 },
  ] as const;
  protected readonly billing = signal<'monthly' | 'annual'>('annual');
  protected setBilling(period: 'monthly' | 'annual'): void { this.billing.set(period); }
  protected showPlans(): void {
    const reduced = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? true;
    this.document.getElementById('pricing')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  }
  protected showComparison(): void {
    const reduced = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? true;
    this.document.getElementById('comparison')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  }
  protected readonly comparisonGroups: readonly ComparisonGroup[] = [
    { title: 'Email and calendar', rows: [
      { label: 'Mailbox storage', icon: faEnvelope, values: ['10 GB / mailbox', '100 GB / mailbox', '200 GB / mailbox', '1 TB / mailbox'] },
      { label: 'Email access', icon: faEnvelope, values: ['Webmail only', 'Webmail, mobile & Outlook', 'Included', 'Included'] },
      { label: 'Identity and user management access', icon: faUsers, values: ['Core identity', 'Standard identity', 'Advanced identity', 'Enterprise identity'] },
      { label: 'Maximum email attachment size', icon: faPaperclip, values: ['20 MB', '50 MB', '150 MB', '150 MB'] },
      { label: 'Restore deleted items', icon: faClock, values: ['20 days', '60 days', '60 days', '100 days'] },
      { label: 'Posta Calendar', icon: faCalendar, values: ['Included', 'Included', 'Included', 'Included'] },
    ] },
    { title: 'Files and productivity', rows: [
      { label: 'Posta Drive storage', icon: faCloud, values: ['2 GB', '100 GB', '1 TB', '5 TB'] },
      { label: 'Office online', icon: faFileLines, values: ['Included', 'Included', 'Included', 'Included'] },
      { label: 'Document sharing', icon: faShare, values: ['Included', 'Included', 'Included', 'Included'] },
      { label: 'Posta Notes', icon: faFileLines, values: ['Included', 'Included', 'Included', 'Included'] },
      { label: 'Posta Form', icon: faFileLines, values: ['Included', 'Included', 'Included', 'Included'] },
    ] },
    { title: 'Chat and meetings', rows: [
      { label: 'Posta Link chat', icon: faComments, values: ['Included', 'Included', 'Included', 'Included'] },
      { label: 'Video meeting attendees', icon: faVideo, values: ['Included with limits', 'Up to 200', 'Up to 1,000', 'Up to 1,000'] },
    ] },
    { title: 'Security and administration', rows: [
      { label: 'Security', icon: faShieldHalved, values: ['Standard security', 'Standard Posta Gate', 'Advanced Posta Gate', 'Enterprise Posta Gate'] },
      { label: 'Hosted domains', icon: faGlobe, values: ['2', '5', '10', 'Unlimited'] },
      { label: 'Exchange rules (mail approval, monitoring & tracking)', icon: faGear, values: ['Not included', 'Included', 'Included', 'Included'] },
      { label: 'Posta Admin', icon: faShieldHalved, values: ['Included', 'Included', 'Included', 'Included'] },
      { label: 'Direct support', icon: faClock, values: ['24/7', '24/7', '24/7', '24/7'] },
    ] },
    { title: 'AI', rows: [
      { label: 'AI integration', icon: faBrain, values: ['Standard', 'Advanced', 'Advanced', 'Enterprise'] },
    ] },
  ];
  protected readonly plans: readonly Plan[] = [
    {
      name: 'Posta Light',
      icon: faEnvelope,
      tone: 'green',
      price: { monthly: '$1.9', annual: '$1.5' },
      priceSuffix: '/user/month',
      features: ['10 GB per mailbox', '2 GB Posta Drive storage', 'Posta Link: chat & video', '20 MB attachments', 'Webmail access only', 'Core identity', 'Restore deleted items for 20 days', 'Standard security', 'Standard AI integration'],
      cta: { label: 'Buy now', href: '#contact', variant: 'outline' },
    },
    {
      name: 'Posta Business',
      icon: faUsers,
      featured: true,
      price: { monthly: '$4.4', annual: '$3.5' },
      priceSuffix: '/user/month',
      features: [
        '100 GB per mailbox',
        '100 GB Posta Drive storage',
        'Posta Link: up to 200 attendees',
        '50 MB attachments',
        'Webmail, mobile and Outlook',
        'Standard identity',
        'Restore deleted items for 60 days',
        'Standard Posta Gate',
        'Advanced AI integration',
      ],
      cta: { label: 'Buy now', href: '#contact', variant: 'blue' },
    },
    {
      name: 'Posta Pro',
      icon: faChartSimple,
      tone: 'blue',
      price: { monthly: '$6.3', annual: '$5' },
      priceSuffix: '/user/month',
      features: ['200 GB per mailbox', '1 TB Posta Drive storage', 'Posta Link: up to 1,000 attendees', '150 MB attachments', 'Email access included', 'Advanced identity', 'Restore deleted items for 60 days', 'Advanced Posta Gate', 'Advanced AI integration'],
      cta: { label: 'Buy now', href: '#contact', variant: 'outline' },
    },
    {
      name: 'Posta Enterprise',
      icon: faBuilding,
      tone: 'teal',
      price: { monthly: '$12.5', annual: '$10' },
      priceSuffix: '/user/month',
      features: [
        '1 TB per mailbox',
        '5 TB Posta Drive storage',
        'Posta Link: up to 1,000 attendees',
        '150 MB attachments',
        'Email access included',
        'Enterprise identity',
        'Restore deleted: 100 days',
        'Enterprise Posta Gate',
        'Enterprise AI integration',
      ],
      cta: { label: 'Buy now', href: '#contact', variant: 'outline' },
    },
  ];

}
