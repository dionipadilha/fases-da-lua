/*********************************************************************
 * PORTA · PortaRenderizadorDaLua
 * -------------------------------------------------------------------
 * Contrato de saída: qualquer apresentação capaz de exibir o estado
 * da lua e o nome da fase.
 *********************************************************************/

export class PortaRenderizadorDaLua {
  /**
   * @param {import("../dominio/estado-da-lua.js").EstadoDaLua} lua estado da lua no ponto do ciclo
   * @param {string} nomeDaFase nome puro da fase (ex.: "Lua Cheia")
   */
  renderizar(lua, nomeDaFase) {
    throw new Error("Método renderizar() não implementado.");
  }
}
