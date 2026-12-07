import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faApple, faGooglePlay } from '@fortawesome/free-brands-svg-icons';
import {
  faChevronLeft,
  faMicrophone,
  faPhone,
  faPlus,
  faVideo,
} from '@fortawesome/free-solid-svg-icons';

interface ChatMessage {
  readonly id: number;
  readonly from: 'jane' | 'me';
  readonly text: string;
  readonly time?: string;
  readonly reaction?: string;
}

type ScriptStep =
  | { readonly kind: 'message'; readonly from: 'jane' | 'me'; readonly text: string; readonly time?: string }
  | { readonly kind: 'typing' }
  | { readonly kind: 'react'; readonly emoji: string }
  | { readonly kind: 'pause' }
  | { readonly kind: 'reset' };

const VISIBLE_MESSAGES = 6;

/**
 * Posta Link mobile app section, "Live chat": a conversation plays out on a
 * recreated Posta Link iPhone chat screen. Jane types, her message arrives,
 * you reply and she reacts; the chat scrolls up like the real app.
 * Names are fictional, taken from the App Store screenshots.
 */
@Component({
  selector: 'app-link-mobile-app',
  imports: [FaIconComponent],
  templateUrl: './link-mobile-app.component.html',
  styleUrl: './link-mobile-app.component.css',
})
export class LinkMobileApp {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly appStoreUrl = 'https://apps.apple.com/eg/app/posta-link/id6816936667';

  protected readonly icons = {
    apple: faApple,
    googlePlay: faGooglePlay,
    back: faChevronLeft,
    call: faPhone,
    video: faVideo,
    attach: faPlus,
    mic: faMicrophone,
  };

  private readonly opening: readonly Omit<ChatMessage, 'id'>[] = [
    { from: 'jane', text: 'Hi John, quick one before the presentation 👋', time: '8:40 am' },
    { from: 'me', text: 'Hi Jane! Sure, go ahead.' },
  ];

  private readonly script: readonly ScriptStep[] = [
    { kind: 'typing' },
    { kind: 'message', from: 'jane', text: 'Good morning John! Are we still on for the client presentation today?', time: '8:53 am' },
    { kind: 'message', from: 'me', text: 'Morning Jane! Yes, 11:00 in the big meeting room, and on Link for the London team.' },
    { kind: 'typing' },
    { kind: 'message', from: 'jane', text: 'Great. I updated the slides with the new pricing.', time: '8:56 am' },
    { kind: 'message', from: 'me', text: 'Thanks! Could you also add the delivery timeline?' },
    { kind: 'typing' },
    { kind: 'message', from: 'jane', text: 'Done ✅ I put it on slide 7', time: '9:29 am' },
    { kind: 'react', emoji: '👍' },
    { kind: 'message', from: 'me', text: 'Perfect, see you at 11' },
    { kind: 'pause' },
    { kind: 'pause' },
    { kind: 'reset' },
  ];

  private nextId = 0;
  protected readonly messages = signal<ChatMessage[]>(this.start());
  protected readonly typing = signal(false);
  protected readonly freshId = signal(-1);

  private step = 0;
  private loop?: ReturnType<typeof setInterval>;

  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view || view.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const host = this.document.getElementById('link-mobile-app');
      if (!host) return;
      const onScreen = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? this.play() : this.pause()),
        { threshold: 0.3 },
      );
      onScreen.observe(host);
      this.destroyRef.onDestroy(() => {
        onScreen.disconnect();
        this.pause();
      });
    });
  }

  private start(): ChatMessage[] {
    return this.opening.map(m => ({ ...m, id: this.nextId++ }));
  }

  private play(): void {
    if (this.loop) return;
    this.loop = setInterval(() => this.advance(), 1500);
  }

  private pause(): void {
    if (this.loop) clearInterval(this.loop);
    this.loop = undefined;
  }

  private advance(): void {
    const s = this.script[this.step % this.script.length];
    this.step++;
    switch (s.kind) {
      case 'typing':
        this.typing.set(true);
        return;
      case 'pause':
        return;
      case 'reset':
        this.typing.set(false);
        this.freshId.set(-1);
        this.messages.set(this.start());
        return;
      case 'react':
        this.typing.set(false);
        this.messages.update(list => {
          const i = list.map(m => m.from).lastIndexOf('jane');
          return i < 0 ? list : list.map((m, k) => (k === i ? { ...m, reaction: s.emoji } : m));
        });
        return;
      case 'message': {
        this.typing.set(false);
        const id = this.nextId++;
        this.messages.update(list => [...list, { id, from: s.from, text: s.text, time: s.time }].slice(-VISIBLE_MESSAGES));
        this.freshId.set(id);
      }
    }
  }
}
