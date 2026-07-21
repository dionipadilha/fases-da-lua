/*********************************************************************
 * DOMAIN · MoonCalculator
 * -------------------------------------------------------------------
 * Único ponto do sistema que interpreta a posição bruta do ciclo
 * (0-1) e a converte em estado do domínio.
 *********************************************************************/

import { MoonState } from "./moon-state.js";

// Duração média do ciclo lunar (mês sinódico), em dias.
export const SYNODIC_DAYS = 29.5;

export class MoonCalculator {
  calculate(value) {
    // 0 e 1 = lua nova (fração 0); 0.5 = lua cheia (fração 1)
    const illuminatedFraction = 1 - Math.abs(value - 0.5) * 2;
    const waxing = value < 0.5;
    const cycleDay = Math.floor(value * SYNODIC_DAYS);

    return new MoonState(illuminatedFraction, waxing, cycleDay);
  }
}
