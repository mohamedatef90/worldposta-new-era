import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProductLandingComponent } from '@/shared/product-landing/product-landing.component';
import { POSTA_NOTE } from './posta-note.data';

/** Posta Note product page. The words live in `posta-note.data.ts`; the layout in the shared product landing. */
@Component({
  selector: 'app-posta-note',
  imports: [ProductLandingComponent],
  templateUrl: './posta-note.component.html',
  styleUrl: './posta-note.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostaNote {
  protected readonly page = POSTA_NOTE;
}
