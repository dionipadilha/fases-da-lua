import test from "node:test";
import assert from "node:assert/strict";

import { CalculadoraDaLua } from "../../src/dominio/calculadora-da-lua.js";
import { ServicoDeFases } from "../../src/dominio/servico-de-fases.js";

test("ServicoDeFases: limites das 8 fases + ciclo fechando em lua nova", () => {
  const calculadora = new CalculadoraDaLua();
  const servicoDeFases = new ServicoDeFases();

  const esperados = [
    [0.0, "Lua Nova"],
    [0.049, "Lua Nova"],
    [0.1, "Lua Crescente"],
    [0.3, "Quarto Crescente"],
    [0.4, "Gibosa Crescente"],
    [0.5, "Lua Cheia"],
    [0.6, "Gibosa Minguante"],
    [0.7, "Quarto Minguante"],
    [0.9, "Lua Minguante"],
    [0.96, "Lua Nova"],
    [1.0, "Lua Nova"],
  ];

  for (const [posicao, nome] of esperados) {
    assert.equal(
      servicoDeFases.nomear(calculadora.calcular(posicao)),
      nome,
      `posicao=${posicao}`,
    );
  }
});

test("ServicoDeFases: os 101 valores do controle batem com a tabela original", () => {
  const calculadora = new CalculadoraDaLua();
  const servicoDeFases = new ServicoDeFases();

  // Tabela histórica indexada pelo valor bruto do controle, mantida
  // aqui apenas como oráculo de regressão da refatoração.
  const original = (posicao) => {
    const tabela = [
      [0.05, "Lua Nova"],
      [0.22, "Lua Crescente"],
      [0.35, "Quarto Crescente"],
      [0.48, "Gibosa Crescente"],
      [0.52, "Lua Cheia"],
      [0.65, "Gibosa Minguante"],
      [0.8, "Quarto Minguante"],
      [0.95, "Lua Minguante"],
    ];
    for (const [limite, nome] of tabela) {
      if (posicao < limite) return nome;
    }
    return "Lua Nova";
  };

  for (let avancar = 0; avancar <= 100; avancar++) {
    const posicao = avancar / 100;
    assert.equal(
      servicoDeFases.nomear(calculadora.calcular(posicao)),
      original(posicao),
      `posicao=${posicao}`,
    );
  }
});
