import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProductLandingComponent } from '@/shared/product-landing/product-landing.component';
import { POSTA_FORM } from './posta-form.data';

/** Posta Form product page. The words live in `posta-form.data.ts`; the layout in the shared product landing. */
@Component({
  selector: 'app-posta-form',
  imports: [ProductLandingComponent],
  templateUrl: './posta-form.component.html',
  styleUrl: './posta-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostaForm {
  protected readonly page = POSTA_FORM;
}
