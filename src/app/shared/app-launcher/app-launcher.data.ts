import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faBookOpen, faCreditCard, faHeadset } from '@fortawesome/free-solid-svg-icons';

/**
 * Apps shown in the header's app launcher.
 *
 * Order is deliberate: the four portals people sign in to every day come
 * first, then the Posta Workspace apps, then the Posta Office editors, then
 * account and help links.
 */
export interface LauncherApp {
  readonly name: string;
  /** Short descriptor read by screen readers after the name. */
  readonly description: string;
  /** Mark image, or omitted when the tile draws an icon instead (Dashboard). */
  readonly logo?: string;
  /** Intrinsic size of `logo`; the launcher exports are 96 × 96. */
  readonly logoWidth?: number;
  readonly logoHeight?: number;
  /**
   * Absolute URL for another WorldPosta app, or a route on this site.
   * Omitted while an app has no public address yet: the tile shows but is not a link.
   */
  readonly href?: string;
}

export interface LauncherLink {
  readonly name: string;
  readonly href: string;
  readonly icon: IconDefinition;
}

const ASSETS = '/worldposta-assets/app-launcher';

export const LAUNCHER_PORTALS: readonly LauncherApp[] = [
  { name: 'Dashboard', description: 'Your WorldPosta account', href: 'https://admin.worldposta.com' },
  { name: 'WorldPosta', description: 'WorldPosta home', logo: '/worldposta-assets/brand-logos/wp-symbol.svg', logoWidth: 1232, logoHeight: 1024, href: '/' },
  { name: 'CloudEdge', description: 'Cloud console', logo: `${ASSETS}/cloudedge.webp`, href: 'https://console.worldposta.com' },
  { name: 'Posta Admin', description: 'Workspace administration', logo: `${ASSETS}/posta-admin.webp`, href: 'https://tools.worldposta.com' },
];

export const LAUNCHER_WORKSPACE: readonly LauncherApp[] = [
  { name: 'Posta Mail', description: 'Business email', logo: `${ASSETS}/posta-mail.webp`, href: 'https://posta.worldposta.com' },
  { name: 'Posta Link', description: 'Team chat and meetings', logo: `${ASSETS}/posta-link.webp`, href: 'https://link.worldposta.com' },
  { name: 'Posta Drive', description: 'Files and sharing', logo: `${ASSETS}/posta-drive.webp`, href: 'https://drive.worldposta.com' },
  { name: 'Posta Calendar', description: 'Schedules and meetings', logo: `${ASSETS}/posta-calendar.webp`, href: 'https://drive.worldposta.com/drive/calendar' },
  { name: 'Posta Note', description: 'Notes', logo: `${ASSETS}/posta-note.webp`, href: 'https://drive.worldposta.com/home' },
  { name: 'Posta Form', description: 'Online forms', logo: `${ASSETS}/posta-form.webp`, href: 'https://forms.worldposta.com' },
  { name: 'Posta Studio', description: 'Photo and logo design', logo: `${ASSETS}/posta-studio.webp`, href: 'https://drive.worldposta.com/photo/new' },
];

/** Posta Office: its own group, headed by the Office mark, holding the three editors. */
export const LAUNCHER_OFFICE_LOGO = `${ASSETS}/posta-office.webp`;
const OFFICE_HREF = 'https://drive.worldposta.com/drive/my';

export const LAUNCHER_OFFICE: readonly LauncherApp[] = [
  { name: 'Posta Word', description: 'Documents', logo: `${ASSETS}/posta-word.webp`, logoWidth: 192, logoHeight: 192, href: OFFICE_HREF },
  { name: 'Posta Excel', description: 'Spreadsheets', logo: `${ASSETS}/posta-excel.webp`, logoWidth: 192, logoHeight: 192, href: OFFICE_HREF },
  { name: 'Posta PowerPoint', description: 'Presentations', logo: `${ASSETS}/posta-powerpoint.webp`, logoWidth: 192, logoHeight: 192, href: OFFICE_HREF },
];

export const LAUNCHER_LINKS: readonly LauncherLink[] = [
  { name: 'Subscriptions', href: 'https://billing.worldposta.com', icon: faCreditCard },
  { name: 'Support Center', href: 'https://ticket.worldposta.com', icon: faHeadset },
  { name: 'Knowledge Base', href: 'https://knowledge.worldposta.com/', icon: faBookOpen },
];
