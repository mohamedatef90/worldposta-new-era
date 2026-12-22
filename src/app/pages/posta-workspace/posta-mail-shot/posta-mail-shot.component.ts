import { Component } from '@angular/core';

/**
 * Posta Mail inbox drawn as one vector on a 1400 x 836 canvas. It scales as a
 * whole, so no part of the window is ever cropped. Like the product
 * screenshots, it stays light in both themes.
 */
@Component({
  selector: 'app-posta-mail-shot',
  templateUrl: './posta-mail-shot.component.html',
  styles: `
    :host { display: block; }
    svg { display: block; width: 100%; height: auto; font-family: Inter, 'Helvetica Neue', Arial, sans-serif; text-rendering: geometricPrecision; }
  `,
})
export class PostaMailShotComponent {}
