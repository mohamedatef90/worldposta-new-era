import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { SiteFooterComponent } from '@/shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@/shared/site-header/site-header.component';
import { MobileAppShowcase } from './app-showcase/app-showcase.component';
import { MobileAppsLock } from './hero-lock/hero-lock.component';
import { POSTA_APPS } from './mobile-apps.data';

interface BackLink {
  readonly label: string;
  readonly path: string;
  readonly fragment: string;
}

/** Where "Back to ..." returns, keyed by the `from` query parameter. */
const BACK_LINKS: Record<string, BackLink> = {
  posta: { label: 'Back to Posta Mail', path: '/posta', fragment: 'mobile-app' },
  drive: { label: 'Back to Posta Drive', path: '/drive', fragment: 'drive-mobile-app' },
  link: { label: 'Back to Posta Link', path: '/link', fragment: 'link-mobile-app' },
};

/**
 * Mobile Apps page: Posta Mail, Posta Drive and Posta Link, one section each,
 * one after another. Reached from "Show all apps" on /posta, /drive and /link.
 */
@Component({
  imports: [FaIconComponent, MobileAppShowcase, MobileAppsLock, RouterLink, SiteFooterComponent, SiteHeaderComponent],
  templateUrl: './mobile-apps.component.html',
  styleUrl: './mobile-apps.component.css',
})
export class MobileApps {
  private readonly from = inject(ActivatedRoute).snapshot.queryParamMap.get('from');
  protected readonly back = this.from ? BACK_LINKS[this.from] ?? null : null;
  protected readonly apps = POSTA_APPS;
  protected readonly icons = { back: faArrowLeft };
}
