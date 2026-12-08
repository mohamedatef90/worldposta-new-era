import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, effect, inject, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faGaugeHigh, faXmark } from '@fortawesome/free-solid-svg-icons';
import { LAUNCHER_LINKS, LAUNCHER_OFFICE, LAUNCHER_OFFICE_LOGO, LAUNCHER_PORTALS, LAUNCHER_WORKSPACE, type LauncherApp } from './app-launcher.data';

/**
 * The 9-dot app launcher beside Login: a disclosure button and a panel of
 * WorldPosta portals, Posta Workspace apps, Posta Office editors and help links.
 *
 * It is a disclosure, not a menu or a modal: the panel holds ordinary links,
 * so Tab moves through them in reading order, and Escape, a click outside or
 * tabbing past the last link closes it.
 */
@Component({
  selector: 'app-launcher',
  imports: [NgOptimizedImage, NgTemplateOutlet, RouterLink, FaIconComponent],
  templateUrl: './app-launcher.component.html',
  styleUrl: './app-launcher.component.css',
  host: {
    class: 'app-launcher',
    '(document:keydown.escape)': 'onEscape()',
    '(document:click)': 'onDocumentClick($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class AppLauncherComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  /** Lets the header close its mobile drawer, so only one overlay is open. */
  readonly opened = output<void>();

  protected readonly open = signal(false);
  protected readonly portals = LAUNCHER_PORTALS;
  protected readonly workspace = LAUNCHER_WORKSPACE;
  protected readonly office = LAUNCHER_OFFICE;
  protected readonly officeLogo = LAUNCHER_OFFICE_LOGO;
  protected readonly links = LAUNCHER_LINKS;
  protected readonly icons = { dashboard: faGaugeHigh, close: faXmark };

  protected toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }
    this.open.set(true);
    this.opened.emit();
  }

  constructor() {
    // The panel only exists while open, so it appearing means it just opened:
    // move focus to its first app, so keyboard users land inside what they opened.
    effect(() => {
      this.panel()?.nativeElement.querySelector<HTMLElement>('a')?.focus();
    });
  }

  /** Public: the header closes the launcher when its mobile drawer opens. */
  close(returnFocus = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (returnFocus) this.trigger().nativeElement.focus();
  }

  protected isExternal(app: LauncherApp): boolean {
    return !!app.href && /^https?:\/\//.test(app.href);
  }

  protected onEscape(): void {
    this.close(true);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) this.close();
  }
}
