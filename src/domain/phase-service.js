/*********************************************************************
 * DOMAIN · PhaseService
 * -------------------------------------------------------------------
 * Nomeia a fase a partir do estado da lua (não do valor bruto do
 * controle — essa interpretação pertence ao MoonCalculator).
 * Devolve o conceito puro, sem glifos: como a fase aparece (emoji,
 * espelhamento por hemisfério) é decisão da apresentação.
 *********************************************************************/

import { illuminatedFractionAt } from "./moon-calculator.js";

// Tolerância para ruído de ponto flutuante nas fronteiras de fase
// (ex.: Math.cos(π/2) não é zero — é ~6e-17).
const EPSILON = 1e-9;

export class PhaseService {
  constructor() {
    // Limites em fração iluminada, derivados das fronteiras históricas
    // do ciclo (posições 0-1) pela mesma função do calculator — as
    // fases trocam nos mesmos pontos do controle desde a 1ª versão.
    this.waxingPhases = [
      { limit: illuminatedFractionAt(0.05), name: "Lua Nova" },
      { limit: illuminatedFractionAt(0.22), name: "Lua Crescente" },
      { limit: illuminatedFractionAt(0.35), name: "Quarto Crescente" },
      { limit: illuminatedFractionAt(0.48), name: "Gibosa Crescente" },
    ];

    // No lado minguante a fração decresce, então a comparação inverte.
    this.waningPhases = [
      { limit: illuminatedFractionAt(0.52), name: "Lua Cheia" },
      { limit: illuminatedFractionAt(0.65), name: "Gibosa Minguante" },
      { limit: illuminatedFractionAt(0.8), name: "Quarto Minguante" },
      { limit: illuminatedFractionAt(0.95), name: "Lua Minguante" },
    ];
  }

  getName(moon) {
    const f = moon.illuminatedFraction;

    if (moon.waxing) {
      for (const phase of this.waxingPhases) {
        if (f < phase.limit - EPSILON) {
          return phase.name;
        }
      }

      return "Lua Cheia";
    }

    for (const phase of this.waningPhases) {
      if (f > phase.limit + EPSILON) {
        return phase.name;
      }
    }

    return "Lua Nova";
  }
}
