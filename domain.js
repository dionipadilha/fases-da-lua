/*********************************************************************
 * DOMAIN
 * -------------------------------------------------------------------
 * O domínio não conhece HTML, CSS ou DOM.
 *********************************************************************/

export class MoonState {
  constructor(illuminatedFraction, waxing) {
    this.illuminatedFraction = illuminatedFraction;
    this.waxing = waxing;
  }
}

export class MoonCalculator {
  calculate(value) {
    // 0 e 1 = lua nova (fração 0); 0.5 = lua cheia (fração 1)
    const illuminatedFraction = 1 - Math.abs(value - 0.5) * 2;
    const waxing = value < 0.5;

    return new MoonState(illuminatedFraction, waxing);
  }
}

export class PhaseService {
  constructor() {
    this.phases = [
      { limit: 0.05, name: "🌑 Lua Nova" },
      { limit: 0.22, name: "🌒 Lua Crescente" },
      { limit: 0.35, name: "🌓 Quarto Crescente" },
      { limit: 0.48, name: "🌔 Gibosa Crescente" },
      { limit: 0.52, name: "🌕 Lua Cheia" },
      { limit: 0.65, name: "🌖 Gibosa Minguante" },
      { limit: 0.8, name: "🌗 Quarto Minguante" },
      { limit: 0.95, name: "🌘 Lua Minguante" },
    ];
  }

  getName(value) {
    for (const phase of this.phases) {
      if (value < phase.limit) {
        return phase.name;
      }
    }

    return "🌑 Lua Nova";
  }
}
