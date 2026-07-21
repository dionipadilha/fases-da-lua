/*********************************************************************
 * PORTA · PortaAnunciadorDeFase
 * -------------------------------------------------------------------
 * Contrato de saída: anunciar o nome da fase a quem não vê a lua
 * renderizada (ex.: tecnologias assistivas). É a única porta de
 * entrada/saída de fase que o caso de uso consome além do renderizador.
 *********************************************************************/

export class PortaAnunciadorDeFase {
  /** @param {string} nomeDaFase nome puro da fase (ex.: "Lua Cheia") */
  anunciar(nomeDaFase) {
    throw new Error("Método anunciar() não implementado.");
  }
}
