import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProductLandingComponent } from '@/shared/product-landing/product-landing.component';
import { POSTA_IDENTITY } from './posta-identity.data';

/** Posta Identity product page. The words live in `posta-identity.data.ts`; the layout in the shared product landing. */
@Component({
  selector: 'app-posta-identity',
  imports: [ProductLandingComponent],
  templateUrl: './posta-identity.component.html',
  styleUrl: './posta-identity.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostaIdentity {
  protected readonly page = POSTA_IDENTITY;
}
