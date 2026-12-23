import type { McpProduct } from '../posta-mcp.data';

/** `**double asterisks**` mark bold text in `intro` and `points`. */
export interface ChatScene {
  readonly question: string;
  readonly tool: string;
  readonly result: string;
  readonly icon: string;
  readonly intro: string;
  readonly points: readonly string[];
  readonly next: string;
}

/** Fictional conversations: names, servers and figures are made up. */
export const CHAT_SCENES: Record<McpProduct['id'], readonly ChatScene[]> = {
  mail: [
    {
      question: 'What did the finance team send me this week? Anything I need to reply to?',
      tool: 'posta · search_mail', result: '6 messages found', icon: 'mail',
      intro: 'You got 6 emails from finance. Two need a reply:',
      points: ['**Q4 budget sign-off**: needs your approval by Thursday.', '**Vendor invoice**: asks which cost centre to use.'],
      next: 'Want me to draft both replies?',
    },
    {
      question: 'Find 45 minutes with Sara and Omar next week for the Q4 review.',
      tool: 'posta · find_free_time', result: '3 slots available', icon: 'calendar',
      intro: 'All three of you are free on:',
      points: ['**Mon** 11:00 to 11:45', '**Tue** 14:30 to 15:15', '**Thu** 10:00 to 10:45'],
      next: 'Shall I send the invite for Tuesday?',
    },
    {
      question: 'Pull up the latest version of the client proposal.',
      tool: 'posta · search_drive', result: '1 file found', icon: 'drive',
      intro: 'Found it: **Client proposal v4.docx** in Drive › Sales, last edited yesterday.',
      points: [],
      next: 'Want a one-paragraph summary?',
    },
  ],
  admin: [
    {
      question: 'Turn on Posta MCP for the Sales team, read-only for now.',
      tool: 'posta_admin · set_mcp_policy', result: '14 users updated', icon: 'admin',
      intro: 'Done. Posta MCP is now on for **Sales (14 users)**:',
      points: ['Access: **read-only**, no drafts or sends', 'Every request is written to the audit log'],
      next: 'Want me to email the team the setup steps?',
    },
    {
      question: 'Who connected an AI assistant to Posta this week?',
      tool: 'posta_admin · audit_log', result: '23 sessions found', icon: 'log',
      intro: '**9 people** connected this week, all through Claude.',
      points: ['All sign-ins used OAuth', 'No denied requests'],
      next: 'Want the full log as a spreadsheet?',
    },
  ],
  edge: [
    {
      question: 'Is anything on CloudEdge running hot right now?',
      tool: 'cloudedge · get_metrics', result: '8 VMs checked', icon: 'cloud',
      intro: '7 of 8 VMs look healthy. One needs attention:',
      points: ['**web-prod-02**: CPU at 92% for the last 40 min', 'Memory and disk are fine'],
      next: 'Want me to resize it to 4 vCPU?',
    },
    {
      question: "Snapshot the database server before tonight's update.",
      tool: 'cloudedge · create_snapshot', result: 'snapshot ready', icon: 'snapshot',
      intro: 'Snapshot created: **db-prod-01 · before-update**.',
      points: ['Kept for 7 days', 'Restores in one click from the console'],
      next: 'Should I remind you to delete it after the update?',
    },
  ],
};
