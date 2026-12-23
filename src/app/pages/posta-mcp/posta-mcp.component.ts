import { NgOptimizedImage } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { McpAdVideo } from './ad-video/ad-video.component';
import { McpAnnouncement } from './announcement/announcement.component';
import { McpChatDemo } from './chat-demo/chat-demo.component';
import { MCP_ASSETS, MCP_FAQ, MCP_PRODUCTS, MCP_SECURITY, mcpIcon } from './posta-mcp.data';
import { McpProductCard } from './product-card/product-card.component';
import { McpSetupJourney } from './setup-journey/setup-journey.component';

/** Posta MCP: connect Claude and other AI apps to Posta Email, Posta Admin and CloudEdge. */
@Component({
  imports: [
    McpAdVideo, McpAnnouncement, McpChatDemo, McpProductCard, McpSetupJourney,
    NgOptimizedImage, RouterLink, SiteFooterComponent, SiteHeaderComponent,
  ],
  templateUrl: './posta-mcp.component.html',
  styleUrls: ['./posta-mcp.shared.css', './posta-mcp.component.css'],
})
export class PostaMcp {
  protected readonly assets = MCP_ASSETS;
  protected readonly icon = mcpIcon;
  protected readonly products = MCP_PRODUCTS;
  protected readonly security = MCP_SECURITY;
  protected readonly faq = MCP_FAQ;
  protected readonly adPlaying = signal(false);
}
