/*********************************************************************
 * ADAPTADOR · ControleDeslizanteDOM
 * -------------------------------------------------------------------
 * Implementação da PortaEntradaDoCiclo para o <input type="range">.
 * Traduz o vocabulário do widget (value 0-100) para o do domínio
 * (posição no ciclo 0-1).
 *********************************************************************/

import { PortaEntradaDoCiclo } from "../portas/porta-entrada-do-ciclo.js";

export class ControleDeslizanteDOM extends PortaEntradaDoCiclo {
  constructor(elementoDoControle) {
    super();

    this.controle = elementoDoControle;
  }

  aoMudar(callback) {
    this.callback = callback;

    this.controle.addEventListener("input", () => {
      callback(this.posicao());
    });
  }

  posicao() {
    return this.controle.value / 100;
  }

  // Move o controle programaticamente e dispara o mesmo fluxo do input.
  mover(posicao) {
    this.controle.value = Math.round(posicao * 100);

    if (this.callback) {
      this.callback(this.posicao());
    }
  }
}
