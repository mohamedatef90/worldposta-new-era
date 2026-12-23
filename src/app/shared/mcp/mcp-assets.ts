export const MCP_ASSETS = '/worldposta-assets/posta-mcp';

/** Line icon in the MCP sprite; use with `<svg><use [attr.href]="icon('lock')" /></svg>`. */
export const mcpIcon = (id: string): string => `${MCP_ASSETS}/icons.svg#${id}`;
