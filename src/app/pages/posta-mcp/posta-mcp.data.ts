export const MCP_ASSETS = '/worldposta-assets/posta-mcp';

/** Line icon in the page's sprite; use with `<svg class="ico"><use [attr.href]="icon('lock')" /></svg>`. */
export const mcpIcon = (id: string): string => `${MCP_ASSETS}/icons.svg#${id}`;

export interface McpProduct {
  readonly id: 'mail' | 'admin' | 'edge';
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly connector: string;
  readonly directoryUrl: string;
}

export const MCP_PRODUCTS: readonly McpProduct[] = [
  {
    id: 'mail',
    name: 'Posta Email',
    title: 'Posta Business Email',
    description: 'Find relevant conversations, summarize important updates and prepare responses with your AI assistant.',
    connector: 'Posta Mail',
    directoryUrl: 'https://claude.ai/directory/worldposta-mail',
  },
  {
    id: 'admin',
    name: 'Posta Admin',
    title: 'Posta Administration',
    description:
      'View supported email resources including mailboxes, domains and distribution lists. Configure additional create/change or delete permissions when required.',
    connector: 'Posta Admin',
    directoryUrl: 'https://claude.ai/directory/posta-admin-worldposta',
  },
  {
    id: 'edge',
    name: 'CloudEdge',
    title: 'CloudEdge',
    description:
      'Connect your AI application to CloudEdge and interact with supported cloud resources using natural-language requests.',
    connector: 'CloudEdge Admin',
    directoryUrl: 'https://claude.ai/directory/worldposta-cloudedge',
  },
];

export interface McpCard {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
}

export const MCP_STEPS: readonly McpCard[] = [
  { icon: 'portal', title: 'Access the Admin Portal', description: 'Sign in to the WorldPosta Admin Portal and open AI Apps (MCP).' },
  { icon: 'select', title: 'Select your product', description: 'Choose Posta or CloudEdge.' },
  { icon: 'sliders', title: 'Configure your connection', description: 'Select your preferred AI application and configure the required access permissions.' },
  { icon: 'plug', title: 'Connect and get started', description: 'Authorize access through WorldPosta sign-in and start interacting with your business resources using natural-language requests.' },
];

export const MCP_SECURITY: readonly McpCard[] = [
  { icon: 'lock', title: 'WorldPosta Sign-in', description: 'Authorize access through WorldPosta without sharing your password with the AI application.' },
  { icon: 'sliders', title: 'Access Permissions', description: 'Define what connected AI applications can access and what actions they are authorized to perform, based on the permissions available for each WorldPosta service.' },
  { icon: 'clock', title: 'Session Lifetime', description: 'Configure when connected applications must sign in again.' },
  { icon: 'grid', title: 'Connected Apps', description: 'Review authorized applications, their permissions and last-used information, including company AI connections.' },
];

export const MCP_FAQ: readonly { readonly question: string; readonly answer: string }[] = [
  { question: 'What is MCP?', answer: 'Model Context Protocol (MCP) is an open standard that connects compatible AI applications to tools and information.' },
  { question: 'Which AI applications can I connect?', answer: 'Supported clients include Claude and Claude Code. Availability depends on the selected service.' },
  { question: 'Can I connect Posta and CloudEdge together?', answer: 'Yes. Configure and authorize each connection separately.' },
  { question: 'Do I need to share my WorldPosta password with an AI application?', answer: 'No. Authorize access through WorldPosta sign-in without sharing your password with the AI application.' },
  { question: 'Can I control what the AI application can do?', answer: 'The Posta client-ID setup provides separate resource-view, create/change and delete permissions. Available permissions depend on the connection.' },
  { question: 'Where can I review my AI connections?', answer: 'Open Connected Apps in the WorldPosta Admin Portal to review authorized applications, permissions and usage information.' },
  { question: 'Which WorldPosta plans include MCP?', answer: 'Contact WorldPosta to confirm eligibility and availability.' },
];
