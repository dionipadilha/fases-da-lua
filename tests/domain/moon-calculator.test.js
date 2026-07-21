import test from "node:test";
import assert from "node:assert/strict";

import { MoonCalculator } from "../../src/domain/moon-calculator.js";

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

  // Tolerância: Math.cos(π/2) não é zero (é ~6e-17), então os quartos
  // produzem 0.49999999999999994 / 0.5000000000000001.
  const crescente = calc.calculate(0.25);
  assert.ok(Math.abs(crescente.illuminatedFraction - 0.5) < 1e-9);
  assert.equal(crescente.waxing, true);

  const minguante = calc.calculate(0.75);
  assert.ok(Math.abs(minguante.illuminatedFraction - 0.5) < 1e-9);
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
