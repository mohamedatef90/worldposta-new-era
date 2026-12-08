import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProductLandingComponent } from '@/shared/product-landing/product-landing.component';
import { POSTA_STUDIO } from './posta-studio.data';

/** Posta Studio product page. The words live in `posta-studio.data.ts`; the layout in the shared product landing. */
@Component({
  selector: 'app-posta-studio',
  imports: [ProductLandingComponent],
  templateUrl: './posta-studio.component.html',
  styleUrl: './posta-studio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostaStudio {
  protected readonly page = POSTA_STUDIO;
}
