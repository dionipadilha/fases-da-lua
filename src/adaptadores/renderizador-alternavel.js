/*********************************************************************
 * ADAPTADOR · RenderizadorAlternavel
 * -------------------------------------------------------------------
 * Strategy sobre a PortaRenderizadorDaLua: delega ao renderizador
 * ativo e permite trocá-lo em tempo de execução. Primo do
 * AnunciadorComposto — lá, todos ao mesmo tempo; aqui, um por vez.
 * O caso de uso continua conhecendo um único renderizador.
 *********************************************************************/

import { PortaRenderizadorDaLua } from "../portas/porta-renderizador-da-lua.js";

export class RenderizadorAlternavel extends PortaRenderizadorDaLua {
  constructor(renderizadores, inicial) {
    super();

    this.renderizadores = renderizadores;
    this.ativo = inicial;
  }

  usar(nome) {
    if (this.renderizadores[nome]) {
      this.ativo = nome;
    }
  }

  renderizar(lua, nomeDaFase) {
    this.renderizadores[this.ativo].renderizar(lua, nomeDaFase);
  }

  // O hemisfério vale para todos — o inativo não pode acordar defasado.
  definirHemisferio(hemisferio) {
    for (const renderizador of Object.values(this.renderizadores)) {
      renderizador.definirHemisferio(hemisferio);
    }
  }
}
