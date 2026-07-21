/*********************************************************************
 * PORT · PhaseAnnouncerPort
 * -------------------------------------------------------------------
 * Contrato de saída: anunciar o nome da fase a quem não vê a lua
 * renderizada (ex.: tecnologias assistivas). É a única porta de
 * entrada/saída de fase que o caso de uso consome além do renderer.
 *********************************************************************/

export class PhaseAnnouncerPort {
  /** @param {string} phaseName nome puro da fase (ex.: "Lua Cheia") */
  announce(phaseName) {
    throw new Error("Método announce() não implementado.");
  }
}
