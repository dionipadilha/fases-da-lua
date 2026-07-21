/*********************************************************************
 * DOMAIN · MoonCalculator
 * -------------------------------------------------------------------
 * Único ponto do sistema que interpreta a posição bruta do ciclo
 * (0-1) e a converte em estado do domínio.
 *********************************************************************/

import { MoonState } from "./moon-state.js";

// Duração média do ciclo lunar (mês sinódico), em dias.
export const SYNODIC_DAYS = 29.5;

// Fração iluminada vista da Terra: o ângulo de fase avança uniforme
// no tempo (θ = 2πv) e a fração é a projeção do hemisfério iluminado
// — muda devagar perto da lua nova e cheia, rápido nos quartos.
export const illuminatedFractionAt = (position) =>
  (1 - Math.cos(2 * Math.PI * position)) / 2;

export class MoonCalculator {
  calculate(position) {
    // 0 e 1 = lua nova (fração 0); 0.5 = lua cheia (fração 1)
    const illuminatedFraction = illuminatedFractionAt(position);
    const waxing = position < 0.5;
    const cycleDay = Math.floor(position * SYNODIC_DAYS);

    return new MoonState(illuminatedFraction, waxing, cycleDay);
  }
}
