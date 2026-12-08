/**
 * Privacy Policy and Terms of Service.
 *
 * The wording is carried over from worldposta.com/privacy-policy and
 * worldposta.com/terms. Change it only with the legal owner's sign-off.
 */

/** A run of text, or a link inside a paragraph. */
export type Inline = string | { readonly text: string; readonly href: string };

export type LegalBlock =
  | { readonly kind: 'p'; readonly text: readonly Inline[] }
  | { readonly kind: 'h'; readonly text: string }
  | { readonly kind: 'ul'; readonly items: readonly string[] };

export interface LegalSection {
  readonly id: string;
  readonly title: string;
  readonly blocks: readonly LegalBlock[];
}

export interface LegalDoc {
  readonly eyebrow: string;
  readonly title: string;
  readonly crumb: string;
  readonly lead: readonly Inline[][];
  readonly effective?: string;
  readonly sections: readonly LegalSection[];
}

const p = (...text: Inline[]): LegalBlock => ({ kind: 'p', text });
const h = (text: string): LegalBlock => ({ kind: 'h', text });
const ul = (...items: string[]): LegalBlock => ({ kind: 'ul', items });

export const PRIVACY_POLICY: LegalDoc = {
  eyebrow: 'LEGAL',
  title: 'WorldPosta Privacy Policy',
  crumb: 'Privacy Policy',
  effective: 'January 1, 2025',
  lead: [
    ['Welcome to WorldPosta! At WorldPosta, we are committed to protecting the privacy and security of your personal information. This Privacy Policy explains how we collect, use, disclose, and protect your data when you visit our website, use our CloudEdge platform, or interact with our online applications and services.'],
    ['By accessing our website and using our services, you agree to the terms of this Privacy Policy. For Posta Drive, see the ', { text: 'Posta Drive Privacy Policy', href: 'https://www.worldposta.com/privacy-policy/drive' }, '.'],
  ],
  sections: [
    {
      id: 'data-we-collect',
      title: 'Data We Collect',
      blocks: [
        h('Personal Information'),
        p('We may collect the following types of personal information:'),
        ul(
          'Contact Information: Name, email address, phone number, and company name.',
          'Account Information: Usernames, passwords, and security questions for account access.',
          'Health Information (if applicable): For users utilizing our services for health data management, we may collect Protected Health Information (PHI) in compliance with GDPR and HIPAA regulations.',
        ),
        h('Usage Data'),
        ul(
          'Technical Information: IP address, browser type, device information, operating system, and internet service provider.',
          'Cookies and Tracking Technologies: Information about your browsing behavior, preferences, and interactions with our website and services.',
        ),
        h('Sensitive Data'),
        p('We may collect sensitive data, such as health information, only with your explicit consent and for specific purposes. Such data is processed in compliance with GDPR, HIPAA, and other relevant laws.'),
      ],
    },
    {
      id: 'how-we-use-your-data',
      title: 'How We Use Your Data',
      blocks: [
        p('We use your data for the following purposes:'),
        ul(
          'To provide and maintain our services, including our CloudEdge platform.',
          'To process your requests and respond to inquiries.',
          'To ensure compliance with legal obligations, including GDPR and HIPAA.',
          'To improve our services through analytics and research.',
          'To send you notifications, updates, and marketing communications (with your consent).',
        ),
        h('Legal Basis for Processing'),
        ul(
          'Consent: When you provide explicit consent for processing.',
          'Contract: To fulfill our contractual obligations.',
          'Legitimate Interests: For improving services and ensuring security.',
          'Legal Obligations: Compliance with GDPR, HIPAA, and other applicable regulations.',
        ),
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and Tracking Technologies',
      blocks: [
        p('We use cookies and similar tracking technologies to enhance your experience on our website.'),
        h('Types of Cookies We Use'),
        ul(
          'Essential Cookies: Necessary for website functionality.',
          'Analytical Cookies: For tracking website performance and usage statistics.',
          'Marketing Cookies: To deliver personalized content and advertisements.',
        ),
        h('Managing Cookies'),
        p('You can manage your cookie preferences through your browser settings or by using the cookie consent tool on our website.'),
      ],
    },
    {
      id: 'data-sharing',
      title: 'Data Sharing and Disclosure',
      blocks: [
        p('We do not sell or share your personal data with third parties, except in the following situations:'),
        ul(
          'Service Providers: Trusted partners who assist in providing our services.',
          'Legal Compliance: When required by law.',
          'Health Information: Any sharing of health data will comply with HIPAA and GDPR regulations.',
        ),
      ],
    },
    {
      id: 'international-transfers',
      title: 'International Data Transfers',
      blocks: [p('We may transfer your personal data to countries outside of the European Economic Area (EEA). Appropriate safeguards, such as Standard Contractual Clauses (SCCs), are in place.')],
    },
    {
      id: 'data-security',
      title: 'Data Security',
      blocks: [
        p('We protect your data with measures including encryption, access controls, and regular security audits.'),
        p('WorldPosta does not store, process, or access your credit card information at any point. When you enter your card details during a transaction, the data is securely transmitted directly to Stripe, where it is encrypted and processed.'),
      ],
    },
    {
      id: 'data-retention',
      title: 'Data Retention',
      blocks: [p('We retain your personal data only for as long as necessary to fulfill the purposes outlined in this Privacy Policy or to comply with legal obligations.')],
    },
    {
      id: 'your-rights',
      title: 'Your Rights Under GDPR',
      blocks: [
        ul(
          'Right to Access',
          'Right to Rectification',
          'Right to Erasure',
          'Right to Restrict Processing',
          'Right to Data Portability',
          'Right to Object',
          'Right to Withdraw Consent',
        ),
      ],
    },
    {
      id: 'hipaa',
      title: 'Health Information Privacy (HIPAA Compliance)',
      blocks: [p('For users who use our CloudEdge platform to store health data, we comply with the Health Insurance Portability and Accountability Act (HIPAA).')],
    },
    {
      id: 'third-party-links',
      title: 'Third-Party Links',
      blocks: [p('Our website may contain links to third-party websites. We are not responsible for the privacy practices of these external sites.')],
    },
    {
      id: 'changes',
      title: 'Changes to This Privacy Policy',
      blocks: [p('We may update this Privacy Policy to reflect changes in our practices. We will notify you of significant changes.')],
    },
    {
      id: 'contact',
      title: 'Contact Us',
      blocks: [
        p('If you have any questions, please contact us at Email: ', { text: 'report@worldposta.com', href: 'mailto:report@worldposta.com' }),
        p('For more information about how we protect your privacy, please visit our website at ', { text: 'www.worldposta.com', href: '/' }, '.'),
      ],
    },
  ],
};

export const TERMS_OF_SERVICE: LegalDoc = {
  eyebrow: 'LEGAL',
  title: 'WorldPosta Terms of Service',
  crumb: 'Terms of Service',
  lead: [
    ['We value your business and appreciate your trust in our services. These Terms and Conditions outline the rules and guidelines for using our website and services. By accessing or using this website, you agree to comply with and be bound by these Terms and Conditions. Please read them carefully, as they describe your rights, responsibilities, and limitations while using our platform.'],
  ],
  sections: [
    {
      id: 'how-we-protect-your-information',
      title: 'How We Protect Your Information',
      blocks: [p('The security of your personal information is very important to us. When you enter sensitive information such as a credit card number on our registration or order forms, we encrypt that information using Secure Socket Layer technology (SSL). For purchases made online with credit cards, we store your credit card number in encrypted form for a limited amount of time, and our employees do not have access to this information. We do not store PIN data or 3-digit security codes. We follow generally accepted industry standards to protect the personal information submitted to us from unauthorized access or disclosure, both during transmission and once we receive it. However, no method of transmission over the Internet, or method of electronic storage, is 100% secure. Therefore, while we strive to use commercially acceptable means to protect your personal information, we cannot guarantee its absolute security. We assume no liability for any disclosure of data due to errors in transmission, unauthorized third-party access or other acts of third parties, or other acts or omissions.')],
    },
    {
      id: 'how-and-when-we-collect-information',
      title: 'How and When We Collect Information',
      blocks: [p('When you register for an account, purchase a product or service from us, correspond with us by email, or otherwise communicate with us through the WorldPosta website and other sources, we may collect certain personal information from you.')],
    },
    {
      id: 'what-we-do-with-your-information',
      title: 'What We Do With Your Information',
      blocks: [p('We will never sell, trade, or share your contact information without your consent. Your contact information is used for the purposes of processing and sending updates about our company, and special offers we think you’ll find valuable. If you do not wish to receive these communications, you may remove yourself from our mailing list by clicking on the unsubscribe link at the bottom of any email we send you. We also use your personal information for our own internal purposes, such as providing customer support or providing, maintaining, evaluating, and improving our products and services.')],
    },
    {
      id: 'credit-card-information',
      title: 'Does WorldPosta store my credit card information?',
      blocks: [p('No. WorldPosta does not store, process, or access your credit card information. All payments are handled securely through Stripe, our trusted and PCI-DSS-compliant payment processor. Stripe encrypts your data and replaces it with a secure token, so even we can’t access your actual card details. This ensures maximum security and privacy for all transactions.')],
    },
    {
      id: 'privacy-protection',
      title: 'Privacy Protection',
      blocks: [p('We protect our databases with various physical, technical, and procedural measures that restrict access to your information by unauthorized persons.')],
    },
    {
      id: 'security',
      title: 'Security',
      blocks: [p('As a user of this website, you are responsible for maintaining the confidentiality of your account and password, and for restricting access to your computer. You agree to accept responsibility for all activities that occur under your account and password.')],
    },
    {
      id: 'opt-out',
      title: 'Your Choice to Opt Out of Certain Communications',
      blocks: [p('If you are no longer interested in receiving our newsletter and other marketing information, please e-mail your request to ', { text: 'info@worldposta.com', href: 'mailto:info@worldposta.com' }, '. Please include your complete name, e-mail address, and mailing address.')],
    },
    {
      id: 'updating-your-information',
      title: 'Updating Your Personal Information',
      blocks: [p('If your personal information changes, you may correct, update or remove personal information previously provided to us by contacting our team.')],
    },
    {
      id: 'changes',
      title: 'Changes To Our Privacy Policy',
      blocks: [p('If we change our Privacy Policy, we will post a new version on our Website, which will become effective when posted. The new policy will apply to all current and past users of the Website and will replace any prior policies that are inconsistent with it.')],
    },
    {
      id: 'contact',
      title: 'Contact Us',
      blocks: [p('If you have any questions regarding these Terms, please ', { text: 'contact us', href: '/contact' }, '.')],
    },
  ],
};
