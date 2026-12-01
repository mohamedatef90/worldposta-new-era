import { PostaRegistrationSteps } from './registration-steps/posta-registration-steps.component';
import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, inject, signal, viewChild, type ElementRef } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faArrowRight,
  faAward,
  faBolt,
  faBoxArchive,
  faBrain,
  faBuilding,
  faBuildingColumns,
  faCalendar,
  faCalendarCheck,
  faCertificate,
  faChartColumn,
  faChartSimple,
  faCheck,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faCircleCheck,
  faCircleQuestion,
  faCircleXmark,
  faClock,
  faClockRotateLeft,
  faCloud,
  faCommentDots,
  faComments,
  faCreditCard,
  faDatabase,
  faDesktop,
  faEarthEurope,
  faEllipsis,
  faEnvelope,
  faEnvelopesBulk,
  faFile,
  faFileArrowUp,
  faFileExcel,
  faFileLines,
  faFilePdf,
  faGear,
  faGift,
  faGlobe,
  faHandHoldingDollar,
  faInbox,
  faLandmark,
  faLayerGroup,
  faListCheck,
  faLock,
  faMagnifyingGlass,
  faPaperPlane,
  faPaperclip,
  faPlane,
  faPlay,
  faPlus,
  faReply,
  faScaleBalanced,
  faServer,
  faShare,
  faShieldHalved,
  faSignal,
  faSitemap,
  faSquareCheck,
  faStar,
  faStopwatch,
  faTableCellsLarge,
  faTowerBroadcast,
  faTrashCan,
  faUpRightAndDownLeftFromCenter,
  faUser,
  faUserCheck,
  faUserGroup,
  faUserShield,
  faUserTie,
  faUsers,
  faVideo,
} from '@fortawesome/free-solid-svg-icons';
import { faGoogle } from '@fortawesome/free-brands-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { RevealDirective } from '@/shared/directives/reveal.directive';
import { scrollToFragmentOnClick } from '@/shared/utils';

import { PageJumpNavComponent } from '@/shared/page-jump-nav/page-jump-nav.component';
import { EcosystemTabsComponent } from '@/shared/ecosystem-tabs/ecosystem-tabs.component';
import { POSTA_CATALOGUE } from '@/shared/ecosystem-tabs/ecosystem-catalogues';


interface MigrationTile {
  readonly icon: IconDefinition;
  readonly tone: string;
  readonly num: string;
  readonly titleLines: readonly [string, string];
}

interface CertItem {
  readonly icon?: IconDefinition;
  readonly mark?: string;
  readonly tone: string;
  readonly name: string;
  readonly description: string;
  readonly pill: string;
}

interface Story {
  readonly photo: string;
  readonly photoAlt: string;
  readonly photoWidth: number;
  readonly photoHeight: number;
  readonly chipIcon: IconDefinition;
  readonly chipLabel: string;
  readonly logo: string;
  readonly logoAlt: string;
  readonly logoWidth: number;
  readonly logoHeight: number;
  readonly quote: string;
  readonly cite: string;
}

interface ResourceCard {
  readonly icon: IconDefinition;
  readonly tone: string;
  readonly cover: string;
  readonly coverAlt: string;
  readonly title: string;
  readonly description: string;
  readonly href?: string;
}

/**
 * Posta product marketing page. Reuses the shared header/footer chrome; the
 * sections below are specific to Posta and own their content + CSS.
 */
@Component({
  imports: [PostaRegistrationSteps, PageJumpNavComponent, EcosystemTabsComponent, FaIconComponent, NgOptimizedImage, RevealDirective, SiteFooterComponent, SiteHeaderComponent],
  // Plain `href="#id"` anchors resolve against `<base href="/">`, not this
  // route, so a bare click would navigate back to "/" instead of scrolling.
  host: {
    '(click)': 'onInPageAnchorClick($event)',
  },
  selector: 'app-posta',
  styleUrl: './posta.component.css',
  templateUrl: './posta.component.html',
})
export class PostaComponent {
  private readonly document = inject(DOCUMENT);

  protected onInPageAnchorClick(event: MouseEvent): void {
    scrollToFragmentOnClick(event, this.document);
  }

  /** Features section: the home ecosystem tabs, scoped to Posta. */
  protected readonly catalogue = POSTA_CATALOGUE;

  protected readonly icons = {
    arrowRight: faArrowRight,
    award: faAward,
    bolt: faBolt,
    boxArchive: faBoxArchive,
    brain: faBrain,
    building: faBuilding,
    buildingColumns: faBuildingColumns,
    calendar: faCalendar,
    calendarCheck: faCalendarCheck,
    certificate: faCertificate,
    chartColumn: faChartColumn,
    chartSimple: faChartSimple,
    check: faCheck,
    chevronDown: faChevronDown,
    chevronLeft: faChevronLeft,
    chevronRight: faChevronRight,
    circleCheck: faCircleCheck,
    circleQuestion: faCircleQuestion,
    circleXmark: faCircleXmark,
    clock: faClock,
    clockRotateLeft: faClockRotateLeft,
    cloud: faCloud,
    commentDots: faCommentDots,
    comments: faComments,
    creditCard: faCreditCard,
    database: faDatabase,
    desktop: faDesktop,
    earthEurope: faEarthEurope,
    ellipsis: faEllipsis,
    envelope: faEnvelope,
    envelopesBulk: faEnvelopesBulk,
    file: faFile,
    fileArrowUp: faFileArrowUp,
    fileExcel: faFileExcel,
    fileLines: faFileLines,
    filePdf: faFilePdf,
    gear: faGear,
    gift: faGift,
    globe: faGlobe,
    google: faGoogle,
    handHoldingDollar: faHandHoldingDollar,
    inbox: faInbox,
    landmark: faLandmark,
    layerGroup: faLayerGroup,
    listCheck: faListCheck,
    lock: faLock,
    magnifyingGlass: faMagnifyingGlass,
    paperPlane: faPaperPlane,
    paperclip: faPaperclip,
    plane: faPlane,
    play: faPlay,
    plus: faPlus,
    reply: faReply,
    scaleBalanced: faScaleBalanced,
    server: faServer,
    share: faShare,
    shieldHalved: faShieldHalved,
    signal: faSignal,
    sitemap: faSitemap,
    squareCheck: faSquareCheck,
    star: faStar,
    stopwatch: faStopwatch,
    tableCellsLarge: faTableCellsLarge,
    towerBroadcast: faTowerBroadcast,
    trashCan: faTrashCan,
    upRightAndDownLeftFromCenter: faUpRightAndDownLeftFromCenter,
    user: faUser,
    userCheck: faUserCheck,
    userGroup: faUserGroup,
    userShield: faUserShield,
    userTie: faUserTie,
    users: faUsers,
    video: faVideo,
  };

  private readonly storiesTrack = viewChild<ElementRef<HTMLElement>>('storiesTrack');

  protected scrollStories(direction: 1 | -1): void {
    const track = this.storiesTrack()?.nativeElement;
    const card = track?.querySelector<HTMLElement>('.story');
    const step = card ? card.getBoundingClientRect().width + 24 : 300;
    track?.scrollBy({ left: step * direction, behavior: 'smooth' });
  }

  /** The signup/contact forms in this mockup have no backend yet. */
  protected onMockSubmit(event: Event): void {
    event.preventDefault();
  }

  /** Starting prices (annual billing) for the Pricing CTA; full plans and comparison live on /pricing/posta-workspace. */
  protected readonly planPrices: readonly { readonly name: string; readonly price: string; readonly recommended?: boolean }[] = [
    { name: 'Posta Light', price: '$1.5' },
    { name: 'Posta Business', price: '$3.5', recommended: true },
    { name: 'Posta Pro', price: '$5' },
    { name: 'Posta Enterprise', price: '$10' },
  ];

  protected readonly migrationTiles: readonly MigrationTile[] = [
    { icon: faStopwatch, tone: 'green', num: '01', titleLines: ['Zero', 'Downtime'] },
    { icon: faHandHoldingDollar, tone: 'blue', num: '02', titleLines: ['Completely', 'Free'] },
    { icon: faListCheck, tone: 'blue', num: '03', titleLines: ['Easy-to-Use', 'Migration Tool'] },
    { icon: faUserShield, tone: 'green', num: '04', titleLines: ['Secure', 'Process'] },
    { icon: faFileArrowUp, tone: 'purple', num: '05', titleLines: ['Upload PST', 'Files to Cloud'] },
    { icon: faDesktop, tone: 'pink', num: '06', titleLines: ['RDP', 'Support'] },
    { icon: faUserTie, tone: 'leaf', num: '07', titleLines: ['Dedicated', 'Project Manager'] },
  ];

  protected readonly certs: readonly CertItem[] = [
    {
      mark: '/worldposta-assets/brand-logos/providers/Microsoft_Exchange_Server-Logo.wine.svg',
      tone: 'sky',
      name: 'Exchange',
      description: 'Enterprise-grade email platform',
      pill: 'Trusted Technology',
    },
    { icon: faCertificate, tone: 'indigo', name: 'ISO 27001', description: 'Information security management system', pill: 'Certified' },
    { icon: faAward, tone: 'sky', name: 'SOC 2 Type II', description: 'Trust services with 12-month window', pill: 'Attested' },
    { icon: faCreditCard, tone: 'green', name: 'PCI DSS', description: 'Card-handling workloads', pill: 'Level 1 Validated' },
    { icon: faEarthEurope, tone: 'blue', name: 'GDPR', description: 'Data processing addendum included', pill: 'Compliant' },
    { icon: faTowerBroadcast, tone: 'amber', name: 'TRA • UAE', description: 'Telecom regulatory authority registered', pill: 'Registered' },
    { icon: faLandmark, tone: 'teal', name: 'NCA • KSA', description: 'Aligned with national cybersecurity requirements', pill: 'Aligned' },
  ];

  protected readonly stories: readonly Story[] = [
    {
      photo: '/worldposta-assets/posta/story-bbva.avif',
      photoAlt: 'Bank operations team at work in an open-plan office',
      photoWidth: 1100,
      photoHeight: 502,
      chipIcon: faBuildingColumns,
      chipLabel: 'Banking',
      logo: '/worldposta-assets/brand-logos/customers/bbva.avif',
      logoAlt: 'BBVA',
      logoWidth: 214,
      logoHeight: 64,
      quote: 'WorldPosta helped us modernize our infrastructure and scale globally with confidence.',
      cite: 'IT Director, BBVA',
    },
    {
      photo: '/worldposta-assets/posta/story-iberia.avif',
      photoAlt: 'Airline operations centre with a passenger jet at the gate',
      photoWidth: 1100,
      photoHeight: 502,
      chipIcon: faPlane,
      chipLabel: 'Aviation',
      logo: '/worldposta-assets/brand-logos/customers/iberia.avif',
      logoAlt: 'Iberia',
      logoWidth: 288,
      logoHeight: 64,
      quote: 'Reliable, secure and flexible cloud infrastructure that supports our mission-critical operations.',
      cite: 'Head of Infrastructure, Iberia',
    },
    {
      photo: '/worldposta-assets/posta/story-government.avif',
      photoAlt: 'Capital markets team reviewing market data on screens',
      photoWidth: 1100,
      photoHeight: 502,
      chipIcon: faLandmark,
      chipLabel: 'Government',
      logo: '/worldposta-assets/brand-logos/customers/lseg.avif',
      logoAlt: 'LSEG',
      logoWidth: 148,
      logoHeight: 64,
      quote: 'WorldPosta provides the performance and security we need to serve our customers worldwide.',
      cite: 'CTO, LSEG',
    },
  ];

  protected readonly resources: readonly ResourceCard[] = [
    {
      icon: faEnvelope,
      tone: 'blue',
      cover: '/worldposta-assets/posta/datasheet-zoho.avif',
      coverAlt: 'Posta vs. Zoho datasheet cover',
      title: 'Posta Vs. Zoho',
      description: 'Compare key factors like security, integration, performance, and support.',
      href: '/worldposta-assets/legacy/datasheets/Posta vs zoho Datasheet.pdf',
    },
    {
      icon: faScaleBalanced,
      tone: 'purple',
      cover: '/worldposta-assets/posta/datasheet-zimbra.avif',
      coverAlt: 'Posta vs. Zimbra datasheet cover',
      title: 'Posta Vs. Zimbra',
      description: 'Find the right business email solution based on your specific needs.',
      href: '/worldposta-assets/legacy/datasheets/Posta vs. Zimbra Datasheet.pdf',
    },
    {
      icon: faShieldHalved,
      tone: 'green',
      cover: '/worldposta-assets/posta/datasheet-security.avif',
      coverAlt: 'Posta Security Framework datasheet cover',
      title: 'Posta Security Framework',
      description: 'Learn how Posta protects your business with advanced security.',
      href: '/worldposta-assets/legacy/datasheets/Posta_Security_Framework.pdf',
    },
    {
      icon: faFile,
      tone: 'amber',
      cover: '/worldposta-assets/posta/datasheet-comm-hub.avif',
      coverAlt: 'Posta Communication Hub datasheet cover',
      title: 'Posta Datasheet: Communication Hub',
      description: 'Explore enterprise-grade email and collaboration powered by Microsoft.',
    },
  ];
}
