/*********************************************************************
 * PORT · MoonRendererPort
 * -------------------------------------------------------------------
 * Contrato de saída: qualquer apresentação capaz de exibir o estado
 * da lua e o nome da fase.
 *********************************************************************/

export class MoonRendererPort {
  /**
   * @param {import("../domain/moon-state.js").MoonState} moon estado da lua no ponto do ciclo
   * @param {string} phaseName nome puro da fase (ex.: "Lua Cheia")
   */
  render(moon, phaseName) {
    throw new Error("Método render() não implementado.");
  }
}
