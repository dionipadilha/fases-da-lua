/*********************************************************************
 * ADAPTADOR · AnunciadorComposto
 * -------------------------------------------------------------------
 * Entrega o mesmo anúncio a vários anunciadores (aria, console, …).
 * O caso de uso continua conhecendo uma única PortaAnunciadorDeFase.
 *********************************************************************/

import { PortaAnunciadorDeFase } from "../portas/porta-anunciador-de-fase.js";

export class AnunciadorComposto extends PortaAnunciadorDeFase {
  constructor(anunciadores) {
    super();

    this.anunciadores = anunciadores;
  }

  anunciar(nomeDaFase) {
    for (const anunciador of this.anunciadores) {
      anunciador.anunciar(nomeDaFase);
    }
  }
}
