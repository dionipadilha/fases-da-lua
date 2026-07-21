/*********************************************************************
 * ADAPTER · DOMSliderAdapter
 * -------------------------------------------------------------------
 * Implementação da SliderInputPort para o <input type="range">.
 *********************************************************************/

import { SliderInputPort } from "../ports/slider-input-port.js";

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
