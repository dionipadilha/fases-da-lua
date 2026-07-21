/*********************************************************************
 * ADAPTADOR · AnunciadorAria
 * -------------------------------------------------------------------
 * Implementação da PortaAnunciadorDeFase para navegador: expõe o nome
 * da fase como aria-valuetext do controle, para leitores de tela
 * anunciarem "Lua Cheia" em vez do número bruto.
 *********************************************************************/

import { PortaAnunciadorDeFase } from "../portas/porta-anunciador-de-fase.js";

export class AnunciadorAria extends PortaAnunciadorDeFase {
  constructor(element) {
    super();

    this.element = element;
  }

  anunciar(nomeDaFase) {
    this.element.setAttribute("aria-valuetext", nomeDaFase);
  }
}
