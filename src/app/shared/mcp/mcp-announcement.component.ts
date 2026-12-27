import { NgOptimizedImage } from '@angular/common';
import { Component, DestroyRef, Injector, afterNextRender, inject, signal, viewChild, type ElementRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { McpAdPlayback } from './mcp-ad-playback.service';
import { MCP_ASSETS, mcpIcon } from './mcp-assets';

const STORAGE_KEY = 'posta-mcp-toast-dismissed';

/** Posta MCP announcement on every page: a floating bottom-left card that collapses to a "Connect MCP" pill for the session. */
@Component({
  selector: 'app-mcp-announcement',
  imports: [NgOptimizedImage, RouterLink],
  styleUrls: ['./mcp-tokens.css', './mcp-announcement.component.css'],
  host: {
    '[class.is-suppressed]': 'playback.playing()',
    '(document:keydown.escape)': "state() === 'card' && collapse()",
  },
  template: `
    @if (state() === 'card') {
      <aside class="toast" [class.show]="shown()" aria-label="Announcement">
        <div class="toast-top">
          <div class="toast-tag">
            <span class="pill">NEW</span>
            <span class="toast-logos">
              <i><img [ngSrc]="assets + '/claude.svg'" width="14" height="14" alt="Claude" /></i>
              <i><img [ngSrc]="assets + '/chatgpt.svg'" width="14" height="14" alt="ChatGPT" /></i>
            </span>
          </div>
          <button #closeButton class="toast-x" type="button" aria-label="Dismiss announcement" (click)="collapse()">
            <svg class="btn-ico" aria-hidden="true"><use [attr.href]="icon('close')" /></svg>
          </button>
        </div>
        <p>Posta now speaks MCP. Connect Claude to Posta Email, Posta Admin and CloudEdge.</p>
        <a routerLink="/posta-mcp" fragment="how" (click)="collapse(false)">See how it works →</a>
      </aside>
    } @else if (state() === 'pill') {
      <button #pill class="bubble" [class.show]="shown()" type="button" (click)="expand()">
        <span class="dot"><svg class="btn-ico" aria-hidden="true"><use [attr.href]="icon('plug')" /></svg></span>Connect MCP
      </button>
    }
  `,
})
export class McpAnnouncement {
  protected readonly playback = inject(McpAdPlayback);
  protected readonly assets = MCP_ASSETS;
  protected readonly icon = mcpIcon;
  protected readonly state = signal<'none' | 'card' | 'pill'>('none');
  protected readonly shown = signal(false);

  private readonly injector = inject(Injector);
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');
  private readonly pill = viewChild<ElementRef<HTMLButtonElement>>('pill');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const timer = setTimeout(() => this.present(this.dismissed() ? 'pill' : 'card', false), 1400);
      destroyRef.onDestroy(() => clearTimeout(timer));
    });
  }

  protected collapse(moveFocus = true): void {
    this.remember('1');
    this.present('pill', moveFocus);
  }

  protected expand(): void {
    this.remember('0');
    this.present('card', true);
  }

  /** Render the new state hidden, then let the next frame transition it in. */
  private present(state: 'card' | 'pill', moveFocus: boolean): void {
    this.shown.set(false);
    this.state.set(state);
    afterNextRender(
      () => {
        requestAnimationFrame(() => requestAnimationFrame(() => this.shown.set(true)));
        if (moveFocus) (this.closeButton() ?? this.pill())?.nativeElement.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  private dismissed(): boolean {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false; // Storage blocked: show the card.
    }
  }

  private remember(value: '0' | '1'): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage blocked: the choice lasts until the page is left.
    }
  }
}
