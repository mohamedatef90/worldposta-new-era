import { Service, signal } from '@angular/core';

/** Lets the site-wide announcement step aside while the MCP ad plays, so it never covers the player controls. */
@Service()
export class McpAdPlayback {
  readonly playing = signal(false);
}
