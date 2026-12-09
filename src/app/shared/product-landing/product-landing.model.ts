import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import type { ProductClip } from '@/shared/product-video/product-video.component';

/**
 * Data for the newer product pages (Edge IO, Posta Identity, Posta Form,
 * Posta Note, Posta Studio). Each page is an ordered list of sections; the
 * shared `<app-product-landing>` owns the markup and styling for every
 * section kind, so the pages only carry their words.
 */

/** A link. `href` starting with `#` is a section on the same page. */
export interface LandingLink {
  readonly label: string;
  readonly href: string;
  /** Opens in a new tab, with the site's "(opens in a new tab)" note. */
  readonly external?: boolean;
}

/** A heading in two parts; `accent` is shown in green, on its own line when `br` is set. */
export interface Heading {
  readonly lead: string;
  readonly accent?: string;
  readonly br?: boolean;
}

/** A line of text that may carry one inline link: `before [link] after`. */
export interface InlineNote {
  readonly before: string;
  readonly link?: LandingLink;
  readonly after?: string;
}

export interface TitledText {
  readonly title: string;
  readonly text: string;
}

export interface IconCard extends TitledText {
  readonly icon: IconDefinition;
}

/** One row in a static mock panel. Mocks are pictures: nothing in them is a control. */
export interface MockRow {
  readonly title: string;
  readonly meta?: string;
  readonly badge?: string;
  readonly tone?: 'green' | 'blue' | 'amber' | 'rose' | 'purple' | 'muted';
  /** Draw a switch in the on (true) or off (false) position. */
  readonly toggle?: boolean;
  /** Draw a tick box, ticked (true) or empty (false). */
  readonly tick?: boolean;
}

export interface CodeTab {
  readonly label: string;
  readonly lines: readonly string[];
  /** Index of the line holding the Edge IO endpoint, highlighted. */
  readonly highlight: readonly number[];
}

/** What sits in the visual slot of a section. */
export type Visual =
  | { readonly kind: 'clip'; readonly clip: ProductClip }
  | {
      readonly kind: 'mock';
      /** Read out in place of the picture. */
      readonly label: string;
      readonly title?: string;
      readonly rows: readonly MockRow[];
      readonly tags?: readonly string[];
      /** Draw a collage preview (one large picture, three beside it) above the rows. */
      readonly collage?: boolean;
      readonly lang?: string;
      readonly dir?: 'rtl' | 'ltr';
    }
  | { readonly kind: 'code'; readonly label: string; readonly tabs: readonly CodeTab[]; readonly caption: string }
  | { readonly kind: 'pair'; readonly label: string; readonly mocks: readonly Extract<Visual, { kind: 'mock' }>[] }
  /** A working copy of the WorldPosta sign-in page that opens a small SSO dashboard. Nothing is sent. */
  | { readonly kind: 'signin'; readonly label: string }
  /** Posta Studio: one photo, every tool, saved back to Drive. Animated. */
  | { readonly kind: 'studio-tools'; readonly label: string };

export type MockVisual = Extract<Visual, { kind: 'mock' }>;

export interface HeroSection {
  readonly kind: 'hero';
  /** Product logo shown above the eyebrow (Posta Workspace family pages). */
  readonly logo?: string;
  readonly tag: string;
  readonly eyebrow: string;
  readonly title: { readonly lead: string; readonly accent: string };
  readonly lead: string;
  readonly primary: LandingLink;
  readonly secondary: LandingLink;
  readonly chips: readonly string[];
  readonly visual: Visual;
}

export interface BannerSection {
  readonly kind: 'banner';
  readonly title: string;
  readonly text: string;
  readonly link: LandingLink;
}

export interface JumpSection {
  readonly kind: 'jump';
  readonly links: readonly LandingLink[];
}

export interface CardsSection {
  readonly kind: 'cards';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly intro: string;
  readonly items: readonly IconCard[];
}

export interface SplitSection {
  readonly kind: 'split';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly intro: string;
  /** Title + text points, or plain chips when the source lists names only. */
  readonly points?: readonly TitledText[];
  readonly chips?: readonly string[];
  readonly cta: LandingLink;
  readonly visual: Visual;
  readonly flip?: boolean;
}

export interface StepsSection {
  readonly kind: 'steps';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly intro: string;
  readonly items: readonly (TitledText & { readonly mock: MockVisual })[];
  readonly cta: LandingLink;
  readonly note: string;
}

export interface FeaturesSection {
  readonly kind: 'features';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly cta: LandingLink;
  readonly note: string;
  readonly groups: readonly { readonly title: string; readonly icon: IconDefinition; readonly items: readonly TitledText[] }[];
}

export interface DuoSection {
  readonly kind: 'duo';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly cards: readonly (TitledText & { readonly visual: Visual })[];
}

export interface UsesSection {
  readonly kind: 'uses';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly intro: string;
  readonly items: readonly (IconCard & { readonly bullets: readonly string[] })[];
  readonly band: { readonly heading: Heading; readonly text: string; readonly cta: LandingLink; readonly note: InlineNote };
}

export interface PanelsSection {
  readonly kind: 'panels';
  readonly id: string;
  readonly panels: readonly {
    readonly title: string;
    readonly text: string;
    readonly points?: readonly TitledText[];
    readonly visual?: Visual;
  }[];
}

export interface TemplatesSection {
  readonly kind: 'templates';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly intro: string;
  readonly items: readonly { readonly en: string; readonly ar: string; readonly icon: IconDefinition }[];
}

export interface FaqSection {
  readonly kind: 'faq';
  readonly id: string;
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly items: readonly { readonly q: string; readonly a: string }[];
}

export interface FinalSection {
  readonly kind: 'final';
  readonly eyebrow: string;
  readonly heading: Heading;
  readonly text: string;
  readonly primary: LandingLink;
  readonly secondary: LandingLink;
  readonly note: InlineNote;
  readonly checks: readonly string[];
}

export type LandingSection =
  | HeroSection
  | BannerSection
  | JumpSection
  | CardsSection
  | SplitSection
  | StepsSection
  | FeaturesSection
  | DuoSection
  | UsesSection
  | PanelsSection
  | TemplatesSection
  | FaqSection
  | FinalSection;

export interface ProductLanding {
  /** Route path without the slash, e.g. `edge-io`; also the prefix for section ids. */
  readonly slug: string;
  readonly product: string;
  readonly description: string;
  readonly sections: readonly LandingSection[];
}

/** Shared sign-up / sign-in / contact links, mapped from the source pages. */
export const SIGN_UP = 'https://admin.worldposta.com/auth/register';
export const SIGN_IN = 'https://admin.worldposta.com/auth/login?redirect=https:%2F%2Fwww.worldposta.com';
export const CONTACT = '/contact';

export const signUp = (label: string): LandingLink => ({ label, href: SIGN_UP, external: true });
export const signIn = (label: string): LandingLink => ({ label, href: SIGN_IN, external: true });
export const contact = (label: string): LandingLink => ({ label, href: CONTACT });

/** A Remotion clip from `public/worldposta-assets/product-videos` (1200 × 800, light and dark). */
export const clip = (name: string, label: string): Visual => ({
  kind: 'clip',
  clip: { base: `/worldposta-assets/product-videos/${name}`, width: 1200, height: 800, label },
});
