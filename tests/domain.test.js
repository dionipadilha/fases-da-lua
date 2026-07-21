import test from "node:test";
import assert from "node:assert/strict";

import { MoonCalculator, PhaseService } from "../domain.js";

test("MoonCalculator: extremos são lua nova (fração 0)", () => {
  const calc = new MoonCalculator();

  assert.equal(calc.calculate(0).illuminatedFraction, 0);
  assert.equal(calc.calculate(1).illuminatedFraction, 0);
});

test("MoonCalculator: centro é lua cheia (fração 1)", () => {
  const calc = new MoonCalculator();

  assert.equal(calc.calculate(0.5).illuminatedFraction, 1);
});

test("MoonCalculator: quartos têm fração 0.5 e lado correto", () => {
  const calc = new MoonCalculator();

  const crescente = calc.calculate(0.25);
  assert.equal(crescente.illuminatedFraction, 0.5);
  assert.equal(crescente.waxing, true);

  const minguante = calc.calculate(0.75);
  assert.equal(minguante.illuminatedFraction, 0.5);
  assert.equal(minguante.waxing, false);
});

test("MoonCalculator: dia do ciclo acompanha o mês sinódico", () => {
  const calc = new MoonCalculator();

  assert.equal(calc.calculate(0).cycleDay, 0);
  assert.equal(calc.calculate(0.5).cycleDay, 14);
  assert.equal(calc.calculate(1).cycleDay, 29);
});

test("MoonCalculator: fração cresce monotonicamente de 0 a 0.5", () => {
  const calc = new MoonCalculator();

  let prev = -1;
  for (let v = 0; v <= 0.5001; v += 0.05) {
    const f = calc.calculate(v).illuminatedFraction;
    assert.ok(f >= prev, `não monotônica em v=${v}`);
    prev = f;
  }
});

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
