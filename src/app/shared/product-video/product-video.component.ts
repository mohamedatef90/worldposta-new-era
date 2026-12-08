import { NgOptimizedImage } from '@angular/common';
import { Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { ThemeService } from '@/shared/services/theme.service';

/** One rendered clip: a webm and an mp4, plus the still frame shown before and instead of them. */
export interface ProductClip {
  /** Path without the theme suffix or extension, e.g. `/worldposta-assets/product-videos/edge-io-hero`. */
  readonly base: string;
  readonly width: number;
  readonly height: number;
  /** What the clip shows, read out in place of the picture. */
  readonly label: string;
}

/**
 * A short, silent product animation rendered ahead of time with Remotion.
 *
 * - The poster is a normal image, so the frame is never empty and the page
 *   still works when video is blocked or fails to load.
 * - The video element is only created once the frame nears the viewport. It
 *   plays muted, looped and inline, and pauses when scrolled away.
 * - Under `prefers-reduced-motion` the video is never created: poster only.
 * - Light and dark themes each have their own render, swapped on `ThemeService.isDark()`.
 */
@Component({
  selector: 'app-product-video',
  imports: [NgOptimizedImage],
  host: { class: 'product-video', role: 'img', '[attr.aria-label]': 'clip().label' },
  templateUrl: './product-video.component.html',
  styleUrl: './product-video.component.css',
})
export class ProductVideoComponent {
  readonly clip = input.required<ProductClip>();
  /** The hero clip is the largest thing above the fold, so its poster loads eagerly. */
  readonly priority = input(false);

  readonly #theme = inject(ThemeService);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #document = inject(DOCUMENT);
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');

  protected readonly playing = signal(false);
  readonly #suffix = computed(() => (this.#theme.isDark() ? 'dark' : 'light'));
  protected readonly poster = computed(() => `${this.clip().base}-${this.#suffix()}.webp`);
  protected readonly webm = computed(() => `${this.clip().base}-${this.#suffix()}.webm`);
  protected readonly mp4 = computed(() => `${this.clip().base}-${this.#suffix()}.mp4`);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = this.#document.defaultView;
      if (!win || !('IntersectionObserver' in win)) return;
      if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const observer = new win.IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            this.playing.set(true);
            void this.video()?.nativeElement.play().catch(() => undefined);
          } else {
            this.video()?.nativeElement.pause();
          }
        },
        { rootMargin: '200px 0px' },
      );
      observer.observe(this.#host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** A failed source falls back to the poster. */
  protected onError(): void {
    this.playing.set(false);
  }
}
