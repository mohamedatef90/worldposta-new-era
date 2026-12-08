import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ProductLandingComponent } from '@/shared/product-landing/product-landing.component';
import { EDGE_IO } from './edge-io.data';

/** Edge IO product page. The words live in `edge-io.data.ts`; the layout in the shared product landing. */
@Component({
  selector: 'app-edge-io',
  imports: [ProductLandingComponent],
  templateUrl: './edge-io.component.html',
  styleUrl: './edge-io.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EdgeIo {
  protected readonly page = EDGE_IO;
}
