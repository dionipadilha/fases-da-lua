/*********************************************************************
 * DOMINIO · ServicoDeFases
 * -------------------------------------------------------------------
 * Nomeia a fase a partir do estado da lua (não do valor bruto do
 * controle — essa interpretação pertence ao CalculadoraDaLua).
 * Devolve o conceito puro, sem glifos: como a fase aparece (emoji,
 * espelhamento por hemisfério) é decisão da apresentação.
 *********************************************************************/

import { fracaoIluminadaEm } from "./calculadora-da-lua.js";

// Tolerância para ruído de ponto flutuante nas fronteiras de fase
// (ex.: Math.cos(π/2) não é zero — é ~6e-17).
const EPSILON = 1e-9;

export class ServicoDeFases {
  constructor() {
    // Limites em fração iluminada, derivados das fronteiras históricas
    // do ciclo (posições 0-1) pela mesma função do calculator — as
    // fases trocam nos mesmos pontos do controle desde a 1ª versão.
    this.fasesCrescentes = [
      { limit: fracaoIluminadaEm(0.05), name: "Lua Nova" },
      { limit: fracaoIluminadaEm(0.22), name: "Lua Crescente" },
      { limit: fracaoIluminadaEm(0.35), name: "Quarto Crescente" },
      { limit: fracaoIluminadaEm(0.48), name: "Gibosa Crescente" },
    ];

    // No lado minguante a fração decresce, então a comparação inverte.
    this.fasesMinguantes = [
      { limit: fracaoIluminadaEm(0.52), name: "Lua Cheia" },
      { limit: fracaoIluminadaEm(0.65), name: "Gibosa Minguante" },
      { limit: fracaoIluminadaEm(0.8), name: "Quarto Minguante" },
      { limit: fracaoIluminadaEm(0.95), name: "Lua Minguante" },
    ];
  }

  nomear(lua) {
    const f = lua.fracaoIluminada;

    if (lua.crescente) {
      for (const phase of this.fasesCrescentes) {
        if (f < phase.limit - EPSILON) {
          return phase.name;
        }
      }

      return "Lua Cheia";
    }

    for (const phase of this.fasesMinguantes) {
      if (f > phase.limit + EPSILON) {
        return phase.name;
      }
    }

    return "Lua Nova";
  }
}
