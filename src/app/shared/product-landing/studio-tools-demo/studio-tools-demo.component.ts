import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal } from '@angular/core';

/** The tools shown one after another, in order. */
const TOOLS = [
  { id: 'crop', label: 'Crop', glyph: '⌗' },
  { id: 'light', label: 'Light', glyph: '☀' },
  { id: 'retouch', label: 'Retouch', glyph: '✦' },
  { id: 'text', label: 'Text', glyph: 'T' },
  { id: 'watermark', label: 'Watermark', glyph: '©' },
  { id: 'hide', label: 'Hide', glyph: '▦' },
] as const;

const TEXT = 'Autumn Sale';

/**
 * Posta Studio hero: one photo, every tool. Each tool lights up in turn and
 * works on the picture (crop, light, retouch, text, watermark, hide), then the
 * picture is saved back to Posta Drive as a new version. Decorative and
 * looping; it pauses off screen and shows the finished picture, still, for
 * visitors who prefer reduced motion.
 */
@Component({
  selector: 'app-studio-tools-demo',
  templateUrl: './studio-tools-demo.component.html',
  styleUrl: './studio-tools-demo.component.css',
})
export class StudioToolsDemoComponent {
  /** Describes the animation for screen readers. */
  readonly label = input.required<string>();

  protected readonly tools = TOOLS;
  /** Index of the active tool; 6 is "saved", -1 is none. */
  protected readonly step = signal(-1);
  protected readonly cropOn = signal(false);
  protected readonly cropTight = signal(false);
  protected readonly zoomed = signal(false);
  protected readonly edited = signal(false);
  protected readonly brush = signal(false);
  protected readonly stainGone = signal(false);
  protected readonly text = signal('');
  protected readonly watermark = signal(false);
  protected readonly redactBox = signal(false);
  protected readonly blurred = signal(false);
  protected readonly pressing = signal(false);
  protected readonly toast = signal(false);

  private run = 0;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.showFinished();
        return;
      }
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) this.play();
        else this.run++; // stops the running loop
      }, { threshold: 0.2 });
      observer.observe(host);
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        this.run++;
      });
    });
  }


  private reset(): void {
    this.step.set(-1);
    this.cropOn.set(false);
    this.cropTight.set(false);
    this.zoomed.set(false);
    this.edited.set(false);
    this.brush.set(false);
    this.stainGone.set(false);
    this.text.set('');
    this.watermark.set(false);
    this.redactBox.set(false);
    this.blurred.set(false);
    this.pressing.set(false);
    this.toast.set(false);
  }

  private showFinished(): void {
    this.zoomed.set(true);
    this.edited.set(true);
    this.stainGone.set(true);
    this.text.set(TEXT);
    this.watermark.set(true);
    this.blurred.set(true);
    this.step.set(6);
    this.toast.set(true);
  }

  private async play(): Promise<void> {
    const run = ++this.run;
    const live = () => run === this.run;
    const wait = (ms: number) => new Promise<boolean>(done => setTimeout(() => done(live()), ms));

    while (live()) {
      this.reset();
      if (!(await wait(700))) return;

      this.step.set(0);
      this.cropOn.set(true);
      if (!(await wait(500))) return;
      this.cropTight.set(true);
      if (!(await wait(900))) return;
      this.zoomed.set(true);
      this.cropOn.set(false);
      this.cropTight.set(false);
      if (!(await wait(600))) return;

      this.step.set(1);
      this.edited.set(true);
      if (!(await wait(1400))) return;

      this.step.set(2);
      this.brush.set(true);
      if (!(await wait(500))) return;
      this.stainGone.set(true);
      if (!(await wait(800))) return;
      this.brush.set(false);
      if (!(await wait(300))) return;

      this.step.set(3);
      for (let i = 1; i <= TEXT.length; i++) {
        this.text.set(TEXT.slice(0, i));
        if (!(await wait(70))) return;
      }
      if (!(await wait(500))) return;

      this.step.set(4);
      this.watermark.set(true);
      if (!(await wait(1000))) return;

      this.step.set(5);
      this.redactBox.set(true);
      if (!(await wait(500))) return;
      this.blurred.set(true);
      if (!(await wait(700))) return;
      this.redactBox.set(false);
      if (!(await wait(300))) return;

      this.step.set(6);
      this.pressing.set(true);
      if (!(await wait(180))) return;
      this.pressing.set(false);
      this.toast.set(true);
      if (!(await wait(3200))) return;
    }
  }
}
