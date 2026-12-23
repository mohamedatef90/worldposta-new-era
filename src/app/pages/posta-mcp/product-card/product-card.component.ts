import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, signal, viewChild, type ElementRef } from '@angular/core';
import { MCP_ASSETS, mcpIcon } from '@/shared/mcp/mcp-assets';
import type { McpProduct } from '../posta-mcp.data';

/** Product card that flips to a QR code of its Claude directory link. */
@Component({
  selector: 'app-mcp-product-card',
  imports: [NgOptimizedImage],
  templateUrl: './product-card.component.html',
  styleUrls: ['../posta-mcp.shared.css', './product-card.component.css'],
  host: { '(keydown.escape)': 'flipped() && flip(false)' },
})
export class McpProductCard {
  readonly product = input.required<McpProduct>();
  protected readonly assets = MCP_ASSETS;
  protected readonly icon = mcpIcon;
  protected readonly flipped = signal(false);
  protected readonly shortUrl = computed(() => this.product().directoryUrl.replace('https://', ''));

  private readonly showButton = viewChild.required<ElementRef<HTMLButtonElement>>('showButton');
  private readonly backButton = viewChild.required<ElementRef<HTMLButtonElement>>('backButton');

  protected flip(on: boolean): void {
    this.flipped.set(on);
    // The other face is inert until the view updates, so focus follows a beat later.
    setTimeout(() => (on ? this.backButton() : this.showButton()).nativeElement.focus({ preventScroll: true }), 350);
  }
}
