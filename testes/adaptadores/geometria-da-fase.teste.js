import test from "node:test";
import assert from "node:assert/strict";

import { CalculadoraDaLua } from "../../src/dominio/calculadora-da-lua.js";
import { ServicoDeFases } from "../../src/dominio/servico-de-fases.js";
import {
  geometriaDaFase,
  rotuloDaFase,
} from "../../src/adaptadores/geometria-da-fase.js";

const calculadora = new CalculadoraDaLua();

test("regressão: extremos são escuridão total (bug original: ~69% iluminado)", () => {
  assert.deepEqual(geometriaDaFase(calculadora.calcular(0), "sul"), {
    tipo: "escura",
  });
  assert.deepEqual(geometriaDaFase(calculadora.calcular(1), "sul"), {
    tipo: "escura",
  });
});

test("lua cheia não tem sombra", () => {
  assert.deepEqual(geometriaDaFase(calculadora.calcular(0.5), "sul"), {
    tipo: "cheia",
  });
});

test("sul: quarto crescente é elipse de luz de meia largura, à esquerda", () => {
  const g = geometriaDaFase(calculadora.calcular(0.25), "sul");

  assert.equal(g.tipo, "crescente");
  assert.ok(Math.abs(g.largura - 0.5) < 1e-6);
  assert.equal(g.ladoIluminado, "esquerda");
});

test("sul: quarto minguante ilumina à direita", () => {
  const g = geometriaDaFase(calculadora.calcular(0.75), "sul");

  assert.equal(g.tipo, "crescente");
  assert.equal(g.ladoIluminado, "direita");
});

test("norte espelha: quarto crescente ilumina à direita", () => {
  const g = geometriaDaFase(calculadora.calcular(0.25), "norte");

  assert.equal(g.ladoIluminado, "direita");
});

test("sul: gibosa é elipse de sombra fina, com luz à esquerda", () => {
  const g = geometriaDaFase(calculadora.calcular(0.375), "sul");

  assert.equal(g.tipo, "gibosa");
  assert.ok(Math.abs(g.largura - 0.146447) < 1e-4, `largura=${g.largura}`);
  assert.equal(g.ladoIluminado, "esquerda");
});

test("nome e sombra nunca se contradizem nos 101 valores do controle", () => {
  // Regressão da auditoria externa: com limiares de sombra escolhidos
  // à parte das fronteiras de nome, os sliders 46, 47, 52, 53 e 54
  // desenhavam disco totalmente cheio sob o rótulo "Gibosa". O snap
  // para escura/cheia só pode ocorrer dentro da fase de nome
  // correspondente — paridade por varredura, mantendo o painel folha.
  const servicoDeFases = new ServicoDeFases();

  for (let avancar = 0; avancar <= 100; avancar++) {
    const lua = calculadora.calcular(avancar / 100);
    const nome = servicoDeFases.nomear(lua);
    const geometria = geometriaDaFase(lua, "sul");

    if (geometria.tipo === "cheia") {
      assert.equal(nome, "Lua Cheia", `disco cheio sob "${nome}" no valor ${avancar}`);
    }
    if (geometria.tipo === "escura") {
      assert.equal(nome, "Lua Nova", `disco escuro sob "${nome}" no valor ${avancar}`);
    }
  }
});

test("rotuloDaFase compõe glifo (por hemisfério), nome e dia", () => {
  const cheia = calculadora.calcular(0.5);

  assert.equal(rotuloDaFase(cheia, "Lua Cheia", "sul"), "🌕 Lua Cheia · dia 14 de 29");

  const quarto = calculadora.calcular(0.25);

  assert.match(rotuloDaFase(quarto, "Quarto Crescente", "sul"), /^🌗 Quarto Crescente/);
  assert.match(rotuloDaFase(quarto, "Quarto Crescente", "norte"), /^🌓 Quarto Crescente/);
});
