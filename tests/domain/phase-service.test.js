import test from "node:test";
import assert from "node:assert/strict";

import { MoonCalculator } from "../../src/domain/moon-calculator.js";
import { PhaseService } from "../../src/domain/phase-service.js";

test("PhaseService: limites das 8 fases + ciclo fechando em lua nova", () => {
  const calc = new MoonCalculator();
  const phases = new PhaseService();

  const expected = [
    [0.0, "🌑 Lua Nova"],
    [0.049, "🌑 Lua Nova"],
    [0.1, "🌒 Lua Crescente"],
    [0.3, "🌓 Quarto Crescente"],
    [0.4, "🌔 Gibosa Crescente"],
    [0.5, "🌕 Lua Cheia"],
    [0.6, "🌖 Gibosa Minguante"],
    [0.7, "🌗 Quarto Minguante"],
    [0.9, "🌘 Lua Minguante"],
    [0.96, "🌑 Lua Nova"],
    [1.0, "🌑 Lua Nova"],
  ];

  for (const [value, name] of expected) {
    assert.equal(phases.getName(calc.calculate(value)), name, `value=${value}`);
  }
});

test("PhaseService: os 101 valores do slider batem com a tabela original", () => {
  const calc = new MoonCalculator();
  const phases = new PhaseService();

  // Tabela histórica indexada pelo valor bruto do controle, mantida
  // aqui apenas como oráculo de regressão da refatoração.
  const original = (value) => {
    const table = [
      [0.05, "🌑 Lua Nova"],
      [0.22, "🌒 Lua Crescente"],
      [0.35, "🌓 Quarto Crescente"],
      [0.48, "🌔 Gibosa Crescente"],
      [0.52, "🌕 Lua Cheia"],
      [0.65, "🌖 Gibosa Minguante"],
      [0.8, "🌗 Quarto Minguante"],
      [0.95, "🌘 Lua Minguante"],
    ];
    for (const [limit, name] of table) {
      if (value < limit) return name;
    }
    return "🌑 Lua Nova";
  };

  for (let step = 0; step <= 100; step++) {
    const value = step / 100;
    assert.equal(
      phases.getName(calc.calculate(value)),
      original(value),
      `value=${value}`,
    );
  }
});
