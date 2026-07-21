/*********************************************************************
 * ADAPTER · DOMMoonRenderer
 * -------------------------------------------------------------------
 * Implementação da MoonRendererPort para navegador.
 *********************************************************************/

import { MoonRendererPort } from "../ports/moon-renderer-port.js";
import { SYNODIC_DAYS } from "../domain/moon-calculator.js";

export class DOMMoonRenderer extends MoonRendererPort {
  constructor(shadowElement, labelElement) {
    super();

    this.shadow = shadowElement;
    this.label = labelElement;
  }

  render(moon, phase) {
    this.shadow.style.background = this.shadowFor(moon);
    this.label.textContent = `${phase} · dia ${moon.cycleDay} de ${Math.floor(SYNODIC_DAYS)}`;
  }

  // Tradução da fração iluminada (domínio) para gradiente CSS (apresentação).
  shadowFor(moon) {
    const f = moon.illuminatedFraction;

    if (f <= 0.02) return "rgba(0, 0, 0, 0.92)";
    if (f >= 0.98) return "transparent";

    const litEdge = moon.waxing ? 100 : 0;
    const darkEdge = 100 - litEdge;

    if (f <= 0.5) {
      // Crescente: elipse de luz ancorada no limbo iluminado.
      return `
        radial-gradient(
            ellipse ${f * 100}% 250%
            at ${litEdge}% 50%,
            transparent 98.5%,
            rgba(0,0,0,.92) 100%
        )
      `;
    }

    // Gibosa: elipse de sombra ancorada no limbo escuro.
    return `
      radial-gradient(
          ellipse ${(1 - f) * 100}% 250%
          at ${darkEdge}% 50%,
          rgba(0,0,0,.92) 98.5%,
          transparent 100%
      )
    `;
  }
}
