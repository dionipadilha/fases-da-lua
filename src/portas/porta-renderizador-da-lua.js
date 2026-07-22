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

  /**
   * Configuração de apresentação: o ponto de vista do observador,
   * exigido de todo renderizador desde a feature de hemisfério — mas
   * até aqui fora do contrato, invisível à rede de segurança.
   * @param {"sul"|"norte"} hemisferio
   */
  definirHemisferio(hemisferio) {
    throw new Error("Método definirHemisferio() não implementado.");
  }
}
