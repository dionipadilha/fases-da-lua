/*********************************************************************
 * ADAPTER · DOMSliderAdapter
 * -------------------------------------------------------------------
 * Implementação da CycleInputPort para o <input type="range">.
 *********************************************************************/

import { CycleInputPort } from "../ports/cycle-input-port.js";

export class DOMSliderAdapter extends CycleInputPort {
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
}
