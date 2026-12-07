import { QR_CODES } from './qr-codes';

export type Platform = 'ios' | 'android';

export interface QrCode {
  readonly size: number;
  readonly path: string;
}

export interface PostaApp {
  readonly id: 'mail' | 'drive' | 'link';
  readonly name: string;
  readonly short: string;
  readonly description: string;
  readonly features: readonly string[];
  readonly icon: string;
  readonly screen: string;
  readonly page: string;
  readonly appStore: { readonly url: string; readonly qr: QrCode };
  /** Null until the app is published on Google Play. */
  readonly googlePlay: { readonly url: string; readonly qr: QrCode } | null;
}

const ASSETS = '/worldposta-assets/mobile-apps';

export const POSTA_APPS: readonly PostaApp[] = [
  {
    id: 'mail',
    name: 'Posta Mail',
    short: 'Mail',
    description: 'Email, calendar and contacts for your WorldPosta mailbox, locked with Face ID, Touch ID or a passcode.',
    features: ['Rich-text mail with attachments', 'Accept or decline calendar invites', 'Several mailboxes in one app'],
    icon: `${ASSETS}/icon-mail.avif`,
    screen: `${ASSETS}/screen-mail.avif`,
    page: '/posta',
    appStore: { url: 'https://apps.apple.com/eg/app/posta-email/id6835133419', qr: QR_CODES.mailAppStore },
    googlePlay: null,
  },
  {
    id: 'drive',
    name: 'Posta Drive',
    short: 'Drive',
    description: 'All your work files in one place. Share with your team, edit Office documents and keep folders in sync.',
    features: ['Upload files of any size', 'Share with view, comment or edit access', 'Version history on every file'],
    icon: `${ASSETS}/icon-drive.avif`,
    screen: `${ASSETS}/screen-drive.avif`,
    page: '/drive',
    appStore: { url: 'https://apps.apple.com/gb/app/posta-drive/id6761299357', qr: QR_CODES.driveAppStore },
    googlePlay: { url: 'https://play.google.com/store/apps/details?id=com.worldposta.postadrive', qr: QR_CODES.driveGooglePlay },
  },
  {
    id: 'link',
    name: 'Posta Link',
    short: 'Link',
    description: 'Chat, call and meet with your colleagues, and with the companies you work with, from one app.',
    features: ['Chats, groups and channels', 'HD calls that ring like a phone call', 'Meetings in one tap'],
    icon: `${ASSETS}/icon-link.avif`,
    screen: `${ASSETS}/screen-link.avif`,
    page: '/link',
    appStore: { url: 'https://apps.apple.com/eg/app/posta-link/id6816936667', qr: QR_CODES.linkAppStore },
    googlePlay: null,
  },
];
