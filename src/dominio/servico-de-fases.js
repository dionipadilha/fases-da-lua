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
    // do ciclo (posições 0-1) pela mesma função da calculadora — as
    // fases trocam nos mesmos pontos do controle desde a 1ª versão.
    // Nota: 0.22↔0.8 não se espelham (o espelho físico de 0.22 seria
    // 0.78) — resíduo do ajuste manual original, preservado de
    // propósito pelo oráculo; cada banda de quarto contém seu quarto.
    this.fasesCrescentes = [
      { limite: fracaoIluminadaEm(0.05), nome: "Lua Nova" },
      { limite: fracaoIluminadaEm(0.22), nome: "Lua Crescente" },
      { limite: fracaoIluminadaEm(0.35), nome: "Quarto Crescente" },
      { limite: fracaoIluminadaEm(0.48), nome: "Gibosa Crescente" },
    ];

    // No lado minguante a fração decresce, então a comparação inverte.
    this.fasesMinguantes = [
      { limite: fracaoIluminadaEm(0.52), nome: "Lua Cheia" },
      { limite: fracaoIluminadaEm(0.65), nome: "Gibosa Minguante" },
      { limite: fracaoIluminadaEm(0.8), nome: "Quarto Minguante" },
      { limite: fracaoIluminadaEm(0.95), nome: "Lua Minguante" },
    ];
  }

  nomear(lua) {
    const f = lua.fracaoIluminada;

    if (lua.crescente) {
      for (const fase of this.fasesCrescentes) {
        if (f < fase.limite - EPSILON) {
          return fase.nome;
        }
      }

      return "Lua Cheia";
    }

    for (const fase of this.fasesMinguantes) {
      if (f > fase.limite + EPSILON) {
        return fase.nome;
      }
    }

    return "Lua Nova";
  }
}
