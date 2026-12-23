import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { mcpIcon } from '@/shared/mcp/mcp-assets';
import { MCP_STEPS } from '../posta-mcp.data';

/** Four setup steps on a line that draws itself in, then a highlight walks from step 1 to 4. */
@Component({
  selector: 'app-mcp-setup-journey',
  styleUrls: ['../posta-mcp.shared.css', './setup-journey.component.css'],
  template: `
    <ol class="journey" [class.in]="drawn()" aria-label="Set up in four steps">
      @for (step of steps; track step.title) {
        <li class="jstep" [style.--i]="$index" [class.active]="active() === $index" [class.travel]="travelling() === $index"
          (pointerenter)="hold($index)" (pointerleave)="release()">
          @if (!$last) { <span class="bead" aria-hidden="true"></span> }
          <span class="jdot" aria-hidden="true">{{ $index + 1 }}</span>
          <div class="jcard">
            <div class="tile"><svg class="ico" aria-hidden="true"><use [attr.href]="icon(step.icon)" /></svg></div>
            <span class="jlabel">Step {{ $index + 1 }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.description }}</p>
          </div>
        </li>
      }
    </ol>
  `,
})
export class McpSetupJourney {
  protected readonly steps = MCP_STEPS;
  protected readonly icon = mcpIcon;
  protected readonly drawn = signal(false);
  protected readonly active = signal(-1);
  protected readonly travelling = signal(-1);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private visible = false;
  private animated = false;
  private walk: ReturnType<typeof setTimeout> | undefined;
  private arrive: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.animated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const observer = new IntersectionObserver(
        ([entry]) => {
          this.visible = entry.isIntersecting;
          if (this.visible) {
            this.drawn.set(true);
            this.schedule(2200);
          } else this.stop();
        },
        { threshold: 0.2 },
      );
      observer.observe(this.host);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        this.stop();
      });
    });
  }

  protected hold(index: number): void {
    this.stop();
    this.active.set(index);
  }

  protected release(): void {
    this.schedule(2200);
  }

  private schedule(delay: number): void {
    this.stop();
    if (this.animated && this.visible) this.walk = setTimeout(() => this.next(), delay);
  }

  private next(): void {
    const from = this.active();
    const to = (from + 1) % this.steps.length;
    if (to > from && from >= 0) {
      this.travelling.set(from);
      this.arrive = setTimeout(() => {
        this.travelling.set(-1);
        this.active.set(to);
      }, 900);
    } else this.active.set(to);
    this.walk = setTimeout(() => this.next(), 2600);
  }

  private stop(): void {
    clearTimeout(this.walk);
    clearTimeout(this.arrive);
    this.travelling.set(-1);
  }
}
