import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faEnvelopeOpenText } from '@fortawesome/free-solid-svg-icons';
import { subscribeByEmail } from '@/shared/utils/newsletter';

/** Newsletter sign-up, the last section before the footer. */
@Component({
  selector: 'app-newsletter',
  imports: [FaIconComponent, RouterLink],
  templateUrl: './newsletter.component.html',
  styleUrl: './newsletter.component.css',
})
export class NewsletterComponent {
  protected readonly icons = { arrow: faArrowRight, mail: faEnvelopeOpenText };
  protected readonly status = signal('');
  private readonly view = inject(DOCUMENT).defaultView;

  protected subscribe(event: Event): void {
    this.status.set(subscribeByEmail(event, this.view));
  }
}
