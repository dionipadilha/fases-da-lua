/*********************************************************************
 * DUBLES COMPARTILHADOS
 * -------------------------------------------------------------------
 * Implementações mínimas das portas e do DOM para os testes rodarem
 * em Node puro — a prova viva da arquitetura hexagonal.
 *********************************************************************/

import { PortaRenderizadorDaLua } from "../../src/portas/porta-renderizador-da-lua.js";
import { PortaEntradaDoCiclo } from "../../src/portas/porta-entrada-do-ciclo.js";
import { PortaAnunciadorDeFase } from "../../src/portas/porta-anunciador-de-fase.js";

export const elementoFalso = () => ({
  style: {},
  textContent: "",
  addEventListener() {},
});

export class RenderizadorFalso extends PortaRenderizadorDaLua {
  renderizar(lua, nomeDaFase) {
    this.lua = lua;
    this.nomeDaFase = nomeDaFase;
  }

  definirHemisferio(hemisferio) {
    this.hemisferio = hemisferio;
  }
}

export class AnunciadorFalso extends PortaAnunciadorDeFase {
  anunciar(nomeDaFase) {
    this.anunciado = nomeDaFase;
  }
}

export class EntradaDoCicloFalsa extends PortaEntradaDoCiclo {
  constructor(inicial = 0) {
    super();
    this.atual = inicial;
  }

  posicao() {
    return this.atual;
  }

  mover(posicao) {
    // Espelha a quantização do adaptador real: o <input type="range">
    // só guarda inteiros 0-100, então ControleDeslizanteDOM arredonda.
    // Um dublê mais liso que o real esconderia exatamente a interação
    // que os dirigentes precisam sobreviver.
    this.atual = Math.round(posicao * 100) / 100;
  }
}

// Contexto 2D dublê: grava a sequência de chamadas para os testes de
// fumaça da tradução canvas.
export const contextoFalso = () => {
  const chamadas = [];
  const registra =
    (nome) =>
    (...args) => {
      chamadas.push([nome, ...args]);
    };

  return {
    chamadas,
    fillStyle: "",
    clearRect: registra("clearRect"),
    beginPath: registra("beginPath"),
    closePath: registra("closePath"),
    arc: registra("arc"),
    ellipse: registra("ellipse"),
    fill: registra("fill"),
    scale: registra("scale"),
  };
};

export const canvasFalso = (contexto, lado = 280) => ({
  width: lado,
  height: lado,
  getContext: () => contexto,
});

// Agendador falso: entrega os quadros sob demanda, com timestamps
// controlados.
export class AgendadorFalso {
  constructor() {
    this.fila = [];
  }

  agendar = (cb) => {
    this.fila.push(cb);
  };

  disparar(tempo) {
    const cb = this.fila.shift();
    if (cb) cb(tempo);
  }
}
