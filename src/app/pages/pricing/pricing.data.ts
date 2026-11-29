/**
 * Pricing page content and catalogue, copied from the live page at
 * portal.worldposta.com/pricing. Prices are the list prices shown there;
 * the VDC unit rates were read from its calculator (8 GB RAM, 1 vCPU and
 * 100 GB storage come to $53.17 a month). Annual billing is 12 months less 20%.
 */
import {
  faArrowsRotate, faComments, faDatabase, faDesktop, faEnvelope, faServer, faShieldHalved, faSun,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';

export type Category = 'all' | 'cloudedge' | 'email';
export type ProductId = 'backup' | 'vdc' | 'posta-business' | 'posta-pro' | 'posta-enterprise';

export interface Product {
  readonly id: ProductId;
  readonly name: string;
  readonly icon: IconDefinition;
  readonly price: number;
  readonly unit?: string;
  readonly badge?: string;
  readonly categories: readonly Exclude<Category, 'all'>[];
  readonly intro?: string;
  readonly features: readonly string[];
  readonly note?: string;
}

/** Annual billing discount. */
export const ANNUAL_DISCOUNT = 0.2;

/** VDC unit rates per month, and the calculator's limits and starting values. */
export const VDC_RATES = { ramGb: 4.83, vcpu: 145 / 12, storageGb: 0.0245 } as const;
export const VDC_LIMITS = {
  ram: { min: 4, max: 512, start: 8, step: 1, label: 'RAM', unit: 'GB' },
  vcpu: { min: 0, max: 128, start: 1, step: 1, label: 'vCPU extra', unit: '' },
  storage: { min: 50, max: 24_576, start: 100, step: 1, label: 'Storage', unit: 'GB' },
} as const;
export type VdcResource = keyof typeof VDC_LIMITS;

export const VDC_INCLUDED: readonly string[] = [
  'Unlimited VMs within your resources',
  '1 Public IP Included',
  'Internal Network — 10 Gbps',
  'External (Internet) Network — 1 Gbps',
  'Unlimited Bandwidth',
  'CloudEdge Firewall',
  'Unlimited Snapshots',
  'Free Migration & Onboarding',
  'Dedicated Account Manager',
  'Quarterly Business Reviews',
  '24/7 Arabic & English Support',
  '30-Day Money-Back Guarantee',
];

export const PRODUCTS: readonly Product[] = [
  { id: 'backup', name: 'Backup', icon: faDatabase, price: 5, categories: ['cloudedge', 'email'], features: [] },
  {
    id: 'vdc',
    name: 'VDC',
    icon: faServer,
    price: VDC_RATES.ramGb,
    unit: 'per bundle',
    badge: 'Most flexible',
    categories: ['cloudedge'],
    intro: 'Virtual Datacenter — configure RAM, vCPU, Storage',
    features: [
      'Unlimited VMs within your resources',
      'Internal network 10 Gbps · 1 Public IP included',
      'Unlimited snapshots & bandwidth',
      'Free migration & onboarding',
    ],
    note: 'Configure RAM, vCPU, storage after adding to your plan.',
  },
  {
    id: 'posta-business',
    name: 'Posta Business Plan',
    icon: faEnvelope,
    price: 3.5,
    unit: 'per seat/mo',
    badge: 'Most popular',
    categories: ['email'],
    features: ['100 GB mailbox · 100 GB drive', 'Up to 5 domains · 35 MB attachments', 'Video conf 200 attendees · AI Copilot', '40 days deleted-item recovery'],
  },
  {
    id: 'posta-pro',
    name: 'Posta Pro Plan',
    icon: faEnvelope,
    price: 5,
    unit: 'per seat/mo',
    categories: ['email'],
    features: ['200 GB mailbox · 1 TB drive', 'Up to 10 domains · 100 MB attachments', 'Video conf 1,000 attendees · AI Copilot', '60 days deleted-item recovery'],
  },
  {
    id: 'posta-enterprise',
    name: 'Posta Enterprise Plan',
    icon: faEnvelope,
    price: 10,
    unit: 'per seat/mo',
    categories: ['email'],
    features: ['1 TB mailbox · 5 TB drive', 'Unlimited domains · 150 MB attachments', 'Video conf 1,000 attendees · AI Copilot', 'Mobile Device Management · 100 days recovery'],
  },
];

export const CATEGORIES: readonly { id: Category; label: string; heading: string }[] = [
  { id: 'all', label: 'All', heading: 'All products' },
  { id: 'cloudedge', label: 'CloudEdge', heading: 'CloudEdge' },
  { id: 'email', label: 'Email', heading: 'Email' },
];

export const HERO_TRUST = ['Transparent pricing', 'Zero-downtime migration', 'Direct engineering access', '30-day money-back guarantee'];

export const STATS: readonly { value: string; label: string }[] = [
  { value: '1M+', label: 'Active Users' },
  { value: '35', label: 'Countries' },
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '24/7', label: 'Multilingual Support' },
];

export const NEXT_STEPS: readonly { title: string; when: string; text: string }[] = [
  { title: 'Sales review', when: 'within 2 hours', text: 'A product expert reviews your configuration' },
  { title: 'Custom quote', when: 'within 24 hours', text: 'Tailored pricing with your maximum discount' },
  { title: 'Architecture call', when: '30 min', text: 'Our engineers design the setup with you' },
  { title: 'Risk-free trial', when: '30 days', text: 'Full money-back guarantee. No questions asked.' },
];

export const LIFECYCLE = ['Assess', 'Build', 'Deploy', 'Operate', 'Optimize'] as const;

/** "Why us" cards; `strong` is the phrase the live page sets in bold. */
export const WHY_US: readonly { icon: IconDefinition; title: string; before: string; strong: string; after: string }[] = [
  { icon: faArrowsRotate, title: 'Zero-downtime migration', before: "We've moved ", strong: 'thousands of mailboxes and VMs', after: " without a minute of planned downtime. Your users won't notice the change." },
  { icon: faDesktop, title: 'Test before you commit', before: 'Get a ', strong: '30-day pilot environment', after: ' to validate performance and compatibility before you sign anything binding.' },
  { icon: faComments, title: 'No resellers, no middlemen', before: 'You deal ', strong: 'directly with the engineers', after: ' who built the platform. No support tiers, no escalation chains, no markups.' },
  { icon: faShieldHalved, title: 'Security architecture by specialists', before: 'Dedicated security engineers review every deployment. ', strong: 'CloudEdge firewall and DDoS protection', after: ' included at no extra charge.' },
];

export const LIFECYCLE_ICON = faSun;

export const INCLUDED: readonly string[] = [
  'System & security engineering team',
  'Zero-downtime migration',
  'Architecture design & optimization',
  'Direct relationship — no resellers',
  'Project management & planning',
  '24/7 multilingual support',
  '99.9% uptime SLA',
  '30-day money-back guarantee',
];

export const CLIENTS = ['BBVA', 'endesa', 'DFM', 'LSEG', 'KBC', 'telenor', 'MICHELIN'];
export const COMPLIANCE = ['ISO 27001 certified', 'SOC 2 compliant', 'GDPR compliant', 'Regional compliance (NCA, NESA)'];

export interface Testimonial {
  readonly quote: string;
  readonly initials: string;
  readonly role: string;
  readonly org: string;
}

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    quote: 'Their engineering team designed our security architecture end-to-end and implemented it with us. No hyperscaler does that — not even for enterprise contracts.',
    initials: 'JM',
    role: 'CISO',
    org: 'Financial services, Europe',
  },
  {
    quote: 'Migrated 500 mailboxes and our Oracle workload with zero downtime. Their team ran it as if they were our IT department. We barely had to do anything.',
    initials: 'AM',
    role: 'CTO',
    org: 'Healthcare group',
  },
  {
    quote: 'Cut our cloud costs by 55% vs our previous provider. But the real difference is having engineers who actually pick up the phone and solve the problem.',
    initials: 'RS',
    role: 'VP of Infrastructure',
    org: 'Education group',
  },
];

export const FAQS: readonly { q: string; a: string }[] = [
  { q: 'How is WorldPosta different from AWS, Azure, or Google Cloud?', a: 'You get a named engineering team, not a console. When you hit a problem, a real engineer reviews your architecture and fixes it — no partner queue, no tier-1 script.' },
  { q: 'Can I really migrate production workloads with no downtime?', a: 'Yes. Our migration specialists plan cut-overs in advance, replicate data in parallel, validate integrity, and coordinate DNS switches. Users keep working.' },
  { q: 'What does a 30-day money-back guarantee actually mean?', a: 'If you are not satisfied within 30 days of signing, we refund in full. No questions. No contractual gotchas.' },
  { q: 'Do you charge for architecture design?', a: 'No. Architecture review, WAF rule design, and migration planning are included in every CloudEdge plan.' },
  { q: 'What compliance certifications do you have?', a: 'ISO 27001, SOC 2 Type II, GDPR-ready, NCA-compliant (KSA), NESA-aligned (UAE). Full audit reports available under NDA.' },
];

export const GUIDE_POINTS = [
  '15-point provider evaluation framework',
  'Architecture & security checklist',
  'Migration risk assessment template',
  'Cost comparison worksheet (hyperscalers included)',
];
