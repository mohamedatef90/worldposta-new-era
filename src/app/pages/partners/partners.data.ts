import {
  faBuilding, faCalendarDays, faClipboardCheck, faFileInvoiceDollar, faFingerprint, faHeadset, faRotate, faScrewdriverWrench, faShieldHalved, faShuffle, faTag, faUsers, faUserTie,
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

const ASSETS = '/worldposta-assets';

interface Picture { readonly src: string; readonly width: number; readonly height: number; readonly alt: string; }
interface Benefit { readonly id: string; readonly icon: IconDefinition; readonly tone: string; readonly title: string; readonly text: string; }

/** One tab in "What you sell". `screens` overlap in one stage; `light`/`dark` swap with the theme. */
interface PartnerProduct {
  readonly id: string;
  readonly title: string;
  readonly text: string;
  readonly logo?: { readonly src: string; readonly width: number; readonly height: number };
  readonly icon?: IconDefinition;
  readonly screens?: readonly Picture[];
  readonly light?: Picture;
  readonly dark?: Picture;
}

export const VENDOR_LOGOS: readonly { readonly name: string; readonly src: string; readonly width: number; readonly height: number }[] = [
  { name: 'Microsoft', src: `${ASSETS}/brand-logos/partners/microsoft.svg`, width: 28, height: 28 },
  { name: 'Google', src: `${ASSETS}/brand-logos/providers/google-cloud.svg`, width: 35, height: 28 },
  { name: 'AWS', src: `${ASSETS}/brand-logos/providers/aws.svg`, width: 47, height: 28 },
];

/** The first benefit (margin) has its own large tile with the gauge. */
export const MARGIN = { title: '25% to 50% margin', text: 'Your discount depends on volume, product and plan. You set the selling price.' } as const;

export const BENEFITS: readonly Benefit[] = [
  { id: 'customer', icon: faUsers, tone: 'blue', title: 'You own the customer', text: 'You bill, you price and you hold the relationship.' },
  { id: 'exclusivity', icon: faShuffle, tone: 'purple', title: 'No exclusivity', text: 'Keep your current vendors. Use WorldPosta for overflow, hybrid setups and customers who want an alternative.' },
  { id: 'brand', icon: faTag, tone: 'teal', title: 'Your brand', text: 'Sell under your own name. White-label is available.' },
  { id: 'services', icon: faScrewdriverWrench, tone: 'amber', title: 'Your services, your fees', text: 'Add migration, integration, support and operations at your own price, and keep all of it.' },
  { id: 'manager', icon: faUserTie, tone: 'blue', title: 'A partner manager and training', text: 'Every partner gets a named partner manager and training for its team.' },
];

export const WORKSPACE_APPS = ['mail', 'drive', 'link', 'office', 'form', 'calendar'].map((app) => `${ASSETS}/app-launcher/posta-${app}.webp`);

export const PRODUCTS: readonly PartnerProduct[] = [
  {
    id: 'workspace', title: 'Posta Workspace', text: 'Mail, Drive, Link, Office, Forms and Calendar',
    logo: { src: `${ASSETS}/product-logos/posta-admin.png`, width: 439, height: 421 },
    screens: [
      { src: `${ASSETS}/partners/screen-mail.webp`, width: 1720, height: 1027, alt: 'Posta Mail screen' },
      { src: `${ASSETS}/partners/screen-drive.webp`, width: 960, height: 656, alt: 'Posta Drive screen' },
      { src: `${ASSETS}/partners/screen-link.webp`, width: 1040, height: 621, alt: 'Posta Link screen' },
    ],
  },
  {
    id: 'cloudedge', title: 'CloudEdge', text: 'Cloud servers, on contract or pay-as-you-go',
    logo: { src: `${ASSETS}/product-logos/cloudedge-icon.png`, width: 96, height: 96 },
    light: { src: `${ASSETS}/hero/cloudedge/console-dashboard.avif`, width: 1600, height: 900, alt: 'CloudEdge screen' },
    dark: { src: `${ASSETS}/hero/cloudedge/console-dashboard-dark.avif`, width: 1600, height: 900, alt: 'CloudEdge screen' },
  },
  {
    id: 'gate', title: 'Posta Gate', text: 'Email security gateway', icon: faShieldHalved,
    light: { src: `${ASSETS}/partners/gate-light.webp`, width: 1344, height: 958, alt: 'Posta Gate screen' },
    dark: { src: `${ASSETS}/partners/gate-dark.webp`, width: 1344, height: 958, alt: 'Posta Gate screen' },
  },
  {
    id: 'identity', title: 'Identity', text: 'Single sign-on across every product', icon: faFingerprint,
    light: { src: `${ASSETS}/partners/identity-light.webp`, width: 1332, height: 780, alt: 'Identity screen' },
    dark: { src: `${ASSETS}/partners/identity-dark.webp`, width: 1332, height: 780, alt: 'Identity screen' },
  },
];

/** Figures supplied with the partner program brief. */
export const FIGURES: readonly { readonly value: number; readonly suffix: string; readonly label: string; readonly icon: IconDefinition }[] = [
  { value: 9, suffix: ' years', label: 'in the market', icon: faCalendarDays },
  { value: 1500, suffix: '', label: 'business customers', icon: faUsers },
  { value: 97, suffix: '%', label: 'renewal rate', icon: faRotate },
];

export const STEPS: readonly { readonly id: string; readonly icons: readonly IconDefinition[]; readonly title: string; readonly text: string }[] = [
  { id: 'apply', icons: [], title: '1. Apply', text: 'Fill in the short form below.' },
  { id: 'review', icons: [faBuilding, faUsers, faHeadset], title: '2. We review', text: 'We accept registered companies with business customers and staff for billing and first-line support.' },
  { id: 'sell', icons: [faTag, faFileInvoiceDollar, faClipboardCheck, faUserTie], title: '3. Start selling', text: 'Accepted partners receive the price list, the agreement, deal registration and their partner manager.' },
];

export const BUSINESS_TYPES = ['Reseller', 'Managed service provider', 'System integrator', 'Software company', 'Hosting provider'] as const;
export const VENDORS = ['Microsoft', 'Google', 'AWS', 'Other'] as const;
