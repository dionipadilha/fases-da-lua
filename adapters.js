/*********************************************************************
 * ADAPTERS
 * -------------------------------------------------------------------
 * Implementações concretas para navegador.
 *********************************************************************/

import { MoonRendererPort, SliderInputPort } from "./ports.js";

export class DOMMoonRenderer extends MoonRendererPort {
  constructor(shadowElement, labelElement) {
    super();

    this.shadow = shadowElement;
    this.label = labelElement;
  }

  render(moon, phase) {
    this.shadow.style.background = this.shadowFor(moon);
    this.label.textContent = phase;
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

export class DOMSliderAdapter extends SliderInputPort {
  constructor(sliderElement) {
    super();

    this.slider = sliderElement;
  }

  bind(callback) {
    this.slider.addEventListener("input", () => {
      callback(this.value());
    });
  }

  value() {
    return this.slider.value / 100;
  }

  // Leitores de tela anunciam o nome da fase em vez do número bruto.
  describe(text) {
    this.slider.setAttribute("aria-valuetext", text);
  }
}
