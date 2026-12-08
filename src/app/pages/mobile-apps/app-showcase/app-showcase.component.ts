import { NgOptimizedImage } from '@angular/common';
import { Component, type ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faAndroid, faApple, faGooglePlay } from '@fortawesome/free-brands-svg-icons';
import {
  faArrowRight,
  faCircleCheck,
  faClock,
  faMagnifyingGlass,
  faQrcode,
  faRotateLeft,
} from '@fortawesome/free-solid-svg-icons';
import { POSTA_APPS, type Platform, type PostaApp } from '../mobile-apps.data';

/**
 * One app on the Mobile Apps page: a phone with an iPhone / Android switch
 * (the app is open on it; the home bar goes to the home screen and the app's
 * icon opens it again) beside a flip card with store buttons and QR codes.
 * Nothing moves on its own.
 */
@Component({
  selector: 'app-mobile-app-showcase',
  imports: [FaIconComponent, NgOptimizedImage],
  templateUrl: './app-showcase.component.html',
  styleUrl: './app-showcase.component.css',
  host: { '[attr.data-reverse]': 'reverse()', '[attr.id]': 'app().id' },
})
export class MobileAppShowcase {
  readonly app = input.required<PostaApp>();
  /** Put the card first and the phone second, to alternate sections. */
  readonly reverse = input(false);

  /** Every Posta app, so each home screen shows the whole workspace. */
  protected readonly apps = POSTA_APPS;
  protected readonly icons = {
    apple: faApple,
    android: faAndroid,
    googlePlay: faGooglePlay,
    more: faArrowRight,
    check: faCircleCheck,
    soon: faClock,
    search: faMagnifyingGlass,
    qr: faQrcode,
    flipBack: faRotateLeft,
  };

  protected readonly platform = signal<Platform>('ios');
  protected readonly appOpen = signal(true);
  protected readonly flipped = signal(false);

  /** Where the app's icon sits in the dock, so it opens from (and closes into) its icon. */
  protected readonly iconSpot = computed(() => 20 + this.apps.findIndex(a => a.id === this.app().id) * 30);
  protected readonly comingSoonOnPhone = computed(() => this.platform() === 'android' && !this.app().googlePlay);

  protected readonly homeDate = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  protected readonly homeDateShort = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

  private readonly scanBtn = viewChild.required<ElementRef<HTMLButtonElement>>('scanBtn');
  private readonly backBtn = viewChild.required<ElementRef<HTMLButtonElement>>('backBtn');

  private timer?: ReturnType<typeof setTimeout>;
  private focusFrame = 0;

  protected openApp(): void {
    this.appOpen.set(true);
  }

  protected goHome(): void {
    this.appOpen.set(false);
  }

  /** Switch phone; if the app was open it opens again on the new phone. */
  protected setPlatform(platform: Platform): void {
    if (platform === this.platform()) return;
    const wasOpen = this.appOpen();
    this.appOpen.set(false);
    this.platform.set(platform);
    clearTimeout(this.timer);
    if (wasOpen) this.timer = setTimeout(() => this.appOpen.set(true), 500);
  }

  /** Flip the card and move focus to the button on the face that is now shown. */
  protected toggleFlip(): void {
    this.flipped.update(v => !v);
    const target = this.flipped() ? this.backBtn() : this.scanBtn();
    // The new face turns visible halfway through the flip (see the card CSS); keep trying each frame until it can take focus.
    cancelAnimationFrame(this.focusFrame);
    let tries = 60;
    const focus = () => {
      const el = target.nativeElement;
      el.focus({ preventScroll: true });
      if (el.ownerDocument.activeElement !== el && --tries > 0) this.focusFrame = requestAnimationFrame(focus);
    };
    this.focusFrame = requestAnimationFrame(focus);
  }
}
