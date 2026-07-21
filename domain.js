/*********************************************************************
 * DOMAIN
 * -------------------------------------------------------------------
 * O domínio não conhece HTML, CSS ou DOM.
 *********************************************************************/

// Duração média do ciclo lunar (mês sinódico), em dias.
export const SYNODIC_DAYS = 29.5;

export class MoonState {
  constructor(illuminatedFraction, waxing, cycleDay) {
    this.illuminatedFraction = illuminatedFraction;
    this.waxing = waxing;
    this.cycleDay = cycleDay;
  }
}

export class MoonCalculator {
  calculate(value) {
    // 0 e 1 = lua nova (fração 0); 0.5 = lua cheia (fração 1)
    const illuminatedFraction = 1 - Math.abs(value - 0.5) * 2;
    const waxing = value < 0.5;
    const cycleDay = Math.floor(value * SYNODIC_DAYS);

    return new MoonState(illuminatedFraction, waxing, cycleDay);
  }
}

// Tolerância para ruído de ponto flutuante nas fronteiras de fase
// (ex.: fração calculada em 0.95 dá 0.10000000000000009, não 0.1).
const EPSILON = 1e-9;

export class PhaseService {
  constructor() {
    // Limites em fração iluminada; o lado do ciclo vem de moon.waxing.
    this.waxingPhases = [
      { limit: 0.1, name: "🌑 Lua Nova" },
      { limit: 0.44, name: "🌒 Lua Crescente" },
      { limit: 0.7, name: "🌓 Quarto Crescente" },
      { limit: 0.96, name: "🌔 Gibosa Crescente" },
    ];

    // No lado minguante a fração decresce, então a comparação inverte.
    this.waningPhases = [
      { limit: 0.96, name: "🌕 Lua Cheia" },
      { limit: 0.7, name: "🌖 Gibosa Minguante" },
      { limit: 0.4, name: "🌗 Quarto Minguante" },
      { limit: 0.1, name: "🌘 Lua Minguante" },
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

      return "🌕 Lua Cheia";
    }

    for (const phase of this.waningPhases) {
      if (f > phase.limit + EPSILON) {
        return phase.name;
      }
    }

    return "🌑 Lua Nova";
  }
}
