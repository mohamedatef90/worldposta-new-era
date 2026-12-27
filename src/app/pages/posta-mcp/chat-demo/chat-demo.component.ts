import { NgOptimizedImage } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChildren } from '@angular/core';
import { MCP_ASSETS, mcpIcon } from '@/shared/mcp/mcp-assets';
import { MCP_PRODUCTS } from '../posta-mcp.data';
import { CHAT_SCENES } from './chat-demo.data';

type Stage = 'idle' | 'typing' | 'asked' | 'calling' | 'called' | 'answered';
const STAGES: readonly Stage[] = ['idle', 'typing', 'asked', 'calling', 'called', 'answered'];

interface Step { readonly after: number; readonly do: () => void; }

/** Example conversations, one tab per product. Plays on its own until paused. */
@Component({
  selector: 'app-mcp-chat-demo',
  imports: [NgOptimizedImage],
  templateUrl: './chat-demo.component.html',
  styleUrls: ['../posta-mcp.shared.css', './chat-demo.component.css'],
})
export class McpChatDemo {
  protected readonly assets = MCP_ASSETS;
  protected readonly icon = mcpIcon;
  protected readonly products = MCP_PRODUCTS;

  protected readonly tab = signal(0);
  protected readonly paused = signal(false);
  private readonly sceneIndex = signal(0);
  private readonly stage = signal<Stage>('idle');
  private readonly typed = signal(0);

  protected readonly product = computed(() => MCP_PRODUCTS[this.tab()]);
  private readonly scenes = computed(() => CHAT_SCENES[this.product().id]);
  protected readonly scene = computed(() => this.scenes()[this.sceneIndex()]);
  protected readonly question = computed(() =>
    this.stage() === 'typing' ? this.scene().question.slice(0, this.typed()) : this.scene().question,
  );
  protected readonly typing = computed(() => this.stage() === 'typing');

  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.pause();
      else this.play(0, 0);
    });
  }

  protected reached(stage: Stage): boolean {
    return STAGES.indexOf(this.stage()) >= STAGES.indexOf(stage);
  }

  /** Splits `**bold**` markers into segments: odd ones are bold. */
  protected segments(text: string): readonly string[] {
    return text.split('**');
  }

  protected select(tab: number): void {
    if (this.paused()) {
      this.tab.set(tab);
      this.sceneIndex.set(0);
    } else this.play(tab, 0);
  }

  protected onKey(event: KeyboardEvent, index: number): void {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + this.products.length) % this.products.length;
    this.tabButtons()[next].nativeElement.focus();
    this.select(next);
  }

  protected toggle(): void {
    if (this.paused()) {
      this.paused.set(false);
      this.play(this.tab(), this.sceneIndex());
    } else this.pause();
  }

  /** Stop on the finished answer, so a paused demo is always readable. */
  private pause(): void {
    clearTimeout(this.timer);
    this.paused.set(true);
    this.stage.set('answered');
  }

  private play(tab: number, scene: number): void {
    clearTimeout(this.timer);
    this.tab.set(tab);
    this.sceneIndex.set(scene);
    this.stage.set('idle');
    this.typed.set(0);
    this.run([{ after: 500, do: () => { this.stage.set('typing'); this.type(); } }]);
  }

  private type(): void {
    if (this.typed() < this.scene().question.length) {
      this.typed.update((count) => count + 1);
      this.run([{ after: 28, do: () => this.type() }]);
      return;
    }
    this.stage.set('asked');
    this.run([
      { after: 400, do: () => this.stage.set('calling') },
      { after: 1200, do: () => this.stage.set('called') },
      { after: 500, do: () => this.stage.set('answered') },
      { after: 5500, do: () => this.advance() },
    ]);
  }

  private advance(): void {
    if (this.sceneIndex() + 1 < this.scenes().length) this.play(this.tab(), this.sceneIndex() + 1);
    else this.play((this.tab() + 1) % this.products.length, 0);
  }

  /** Runs the steps in order on one timer, so clearing it always stops the whole sequence. */
  private run([step, ...rest]: readonly Step[]): void {
    this.timer = setTimeout(() => {
      step.do();
      if (rest.length) this.run(rest);
    }, step.after);
  }
}
