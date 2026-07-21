/*********************************************************************
 * ADAPTERS
 * -------------------------------------------------------------------
 * Implementações concretas para navegador.
 *********************************************************************/

import { MoonRendererPort, SliderInputPort } from "./ports.js";
import { SYNODIC_DAYS } from "./domain.js";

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

export class DOMSliderAdapter extends SliderInputPort {
  constructor(sliderElement) {
    super();

    this.slider = sliderElement;
  }

  bind(callback) {
    this.callback = callback;

    this.slider.addEventListener("input", () => {
      callback(this.value());
    });
  }

  value() {
    return this.slider.value / 100;
  }

  // Move o controle programaticamente e dispara o mesmo fluxo do input.
  set(fraction) {
    this.slider.value = Math.round(fraction * 100);

    if (this.callback) {
      this.callback(this.value());
    }
  }

  // Leitores de tela anunciam o nome da fase em vez do número bruto.
  describe(text) {
    this.slider.setAttribute("aria-valuetext", text);
  }
}

// Adapter de entrada que compõe com o DOMSliderAdapter (não fala com a
// aplicação): [ e ] saltam entre fases, R volta à lua cheia.
export class KeyboardShortcutsAdapter {
  constructor(sliderAdapter, snapPoints, target) {
    this.sliderAdapter = sliderAdapter;
    this.snapPoints = snapPoints;
    this.target = target;
  }

  bind() {
    this.target.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      this.handle(event.key);
    });
  }

  handle(key) {
    if (key === "]") {
      this.jump(+1);
    } else if (key === "[") {
      this.jump(-1);
    } else if (key === "r" || key === "R") {
      this.sliderAdapter.set(0.5);
    }
  }

  jump(direction) {
    // Tolerância evita repetir o ponto atual por ruído de float.
    const current = this.sliderAdapter.value();

    const target =
      direction > 0
        ? this.snapPoints.find((p) => p > current + 1e-6)
        : [...this.snapPoints].reverse().find((p) => p < current - 1e-6);

    if (target !== undefined) {
      this.sliderAdapter.set(target);
    }
  }
}
