/*********************************************************************
 * ADAPTER · DOMSliderAdapter
 * -------------------------------------------------------------------
 * Implementação da CycleInputPort para o <input type="range">.
 * Traduz o vocabulário do widget (value 0-100) para o do domínio
 * (posição no ciclo 0-1).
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
      callback(this.position());
    });
  }

  position() {
    return this.slider.value / 100;
  }

  // Move o controle programaticamente e dispara o mesmo fluxo do input.
  set(position) {
    this.slider.value = Math.round(position * 100);

    if (this.callback) {
      this.callback(this.position());
    }
  }
}
