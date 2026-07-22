import test from "node:test";
import assert from "node:assert/strict";

import { CalculadoraDaLua } from "../../src/dominio/calculadora-da-lua.js";

test("CalculadoraDaLua: extremos são lua nova (fração 0)", () => {
  const calculadora = new CalculadoraDaLua();

  assert.equal(calculadora.calcular(0).fracaoIluminada, 0);
  assert.equal(calculadora.calcular(1).fracaoIluminada, 0);
});

test("CalculadoraDaLua: centro é lua cheia (fração 1)", () => {
  const calculadora = new CalculadoraDaLua();

  assert.equal(calculadora.calcular(0.5).fracaoIluminada, 1);
});

test("CalculadoraDaLua: quartos têm fração 0.5 e lado correto", () => {
  const calculadora = new CalculadoraDaLua();

  // Tolerância: Math.cos(π/2) não é zero (é ~6e-17), então os quartos
  // produzem 0.49999999999999994 / 0.5000000000000001.
  const crescente = calculadora.calcular(0.25);
  assert.ok(Math.abs(crescente.fracaoIluminada - 0.5) < 1e-9);
  assert.equal(crescente.crescente, true);

  const minguante = calculadora.calcular(0.75);
  assert.ok(Math.abs(minguante.fracaoIluminada - 0.5) < 1e-9);
  assert.equal(minguante.crescente, false);
});

test("CalculadoraDaLua: dia do ciclo acompanha o mês sinódico", () => {
  const calculadora = new CalculadoraDaLua();

  assert.equal(calculadora.calcular(0).diaDoCiclo, 0);
  assert.equal(calculadora.calcular(0.5).diaDoCiclo, 14);
  assert.equal(calculadora.calcular(1).diaDoCiclo, 29);
});

test("CalculadoraDaLua: fração cresce monotonicamente de 0 a 0.5", () => {
  const calculadora = new CalculadoraDaLua();

  let anterior = -1;
  for (let v = 0; v <= 0.5001; v += 0.05) {
    const f = calculadora.calcular(v).fracaoIluminada;
    assert.ok(f >= anterior, `não monotônica em v=${v}`);
    anterior = f;
  }
});
