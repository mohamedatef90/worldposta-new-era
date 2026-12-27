import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, afterNextRender, inject, signal, viewChild, type ElementRef } from '@angular/core';
import { McpAdPlayback } from '@/shared/mcp/mcp-ad-playback.service';
import { MCP_ASSETS } from '@/shared/mcp/mcp-assets';

/** Spoken lines of the ad, offered as captions in the player's own menu. */
const CAPTIONS: readonly (readonly [start: number, end: number, text: string])[] = [
  [0.3, 3.6, 'One admin. Three portals. Forty-seven requests.'],
  [4, 6.7, 'What if IT was just a conversation?'],
  [7, 9, 'WorldPosta is now in Claude.'],
  [9, 10, 'So just ask!'],
  [10.2, 12.2, 'What needs me today? Found.'],
  [12.5, 14.9, 'How many mailboxes do we have? Counted.'],
  [15.1, 17.3, 'New hire? Mailbox, on the way.'],
  [17.5, 19.1, 'New server? Building.'],
  [19.2, 21.2, 'And that idle one? Off.'],
  [21.5, 24.2, "You ask. You approve. It's done."],
  [24.3, 27, 'Posta Email. Posta Admin. CloudEdge.'],
  [27.2, 28.6, 'Add them to Claude today!'],
];

/** The 30 second ad: loads and plays with sound on click, returns to its poster at the end. */
@Component({
  selector: 'app-mcp-ad-video',
  styleUrls: ['../posta-mcp.shared.css', './ad-video.component.css'],
  template: `
    <div class="vid">
      <video #player [src]="src" [poster]="poster" preload="none" playsinline [controls]="started()"
        aria-label="Posta MCP ad: an IT director handles email, mailboxes and servers by asking Claude"
        (play)="playback.playing.set(true)" (pause)="playback.playing.set(false)" (ended)="reset()"></video>
      @if (!started()) {
        <button class="vid-play" type="button" (click)="start()">
          <span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" /></svg></i>Watch in 30 seconds</span>
        </button>
      }
    </div>
  `,
})
export class McpAdVideo {
  protected readonly src = `${MCP_ASSETS}/posta-mcp-ad.mp4`;
  protected readonly poster = `${MCP_ASSETS}/posta-mcp-ad-poster.jpg`;
  protected readonly started = signal(false);

  protected readonly playback = inject(McpAdPlayback);
  private readonly document = inject(DOCUMENT);
  private readonly player = viewChild.required<ElementRef<HTMLVideoElement>>('player');

  constructor() {
    // Leaving the page mid-play removes the video without a pause event.
    inject(DestroyRef).onDestroy(() => this.playback.playing.set(false));
    afterNextRender(() => {
      const track = this.player().nativeElement.addTextTrack('captions', 'English', 'en');
      for (const [start, end, text] of CAPTIONS) track.addCue(new VTTCue(start, end, text));
      track.mode = 'disabled';
    });
  }

  protected start(): void {
    const video = this.player().nativeElement;
    this.started.set(true);
    video.play().catch(() => this.started.set(false));
    video.focus({ preventScroll: true });
  }

  protected reset(): void {
    if (this.document.fullscreenElement) void this.document.exitFullscreen();
    this.player().nativeElement.load();
    this.started.set(false);
    this.playback.playing.set(false);
  }
}
