/*********************************************************************
 * DOMINIO · CalculadoraDaLua
 * -------------------------------------------------------------------
 * Único ponto do sistema que interpreta a posição bruta do ciclo
 * (0-1) e a converte em estado do domínio.
 *********************************************************************/

import { EstadoDaLua } from "./estado-da-lua.js";

// Duração média do ciclo lunar (mês sinódico), em dias.
export const DIAS_SINODICOS = 29.5;

// Fração iluminada vista da Terra: o ângulo de fase avança uniforme
// no tempo (θ = 2πv) e a fração é a projeção do hemisfério iluminado
// — muda devagar perto da lua nova e cheia, rápido nos quartos.
export const fracaoIluminadaEm = (posicao) =>
  (1 - Math.cos(2 * Math.PI * posicao)) / 2;

export class CalculadoraDaLua {
  calcular(posicao) {
    // 0 e 1 = lua nova (fração 0); 0.5 = lua cheia (fração 1)
    const fracaoIluminada = fracaoIluminadaEm(posicao);
    const crescente = posicao < 0.5;
    const diaDoCiclo = Math.floor(posicao * DIAS_SINODICOS);

    return new EstadoDaLua(fracaoIluminada, crescente, diaDoCiclo);
  }
}
