/*********************************************************************
 * ADAPTADOR · AnunciadorConsole
 * -------------------------------------------------------------------
 * Segunda implementação da PortaAnunciadorDeFase: narra as fases no
 * console do navegador. Anuncia apenas transições — lembra o último
 * nome anunciado para não repetir a cada movimento do controle.
 * O registrador é injetado (console.log por padrão), então o filtro
 * é testável em Node puro.
 *********************************************************************/

import { PortaAnunciadorDeFase } from "../portas/porta-anunciador-de-fase.js";

export class AnunciadorConsole extends PortaAnunciadorDeFase {
  constructor(registrar = (mensagem) => console.log(mensagem)) {
    super();

    this.registrar = registrar;
    this.ultimoNome = null;
  }

  anunciar(nomeDaFase) {
    if (nomeDaFase === this.ultimoNome) {
      return;
    }

    this.ultimoNome = nomeDaFase;
    this.registrar(`🌙 Fase: ${nomeDaFase}`);
  }
}
