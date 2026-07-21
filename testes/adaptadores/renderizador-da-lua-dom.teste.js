import test from "node:test";
import assert from "node:assert/strict";

import { CalculadoraDaLua } from "../../src/dominio/calculadora-da-lua.js";
import { RenderizadorDaLuaDOM } from "../../src/adaptadores/renderizador-da-lua-dom.js";

const elementoFalso = () => ({ style: {}, textContent: "", addEventListener() {} });
const calculadora = new CalculadoraDaLua();

test("regressão: extremos ficam totalmente escuros (bug original: ~69% iluminado)", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());

  assert.equal(renderizador.sombraPara(calculadora.calcular(0)), "rgba(0, 0, 0, 0.92)");
  assert.equal(renderizador.sombraPara(calculadora.calcular(1)), "rgba(0, 0, 0, 0.92)");
});

test("lua cheia fica sem sombra", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());

  assert.equal(renderizador.sombraPara(calculadora.calcular(0.5)), "transparent");
});

test("sul (padrão): quarto crescente ilumina à esquerda", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());
  const g = renderizador.sombraPara(calculadora.calcular(0.25));

  assert.match(g, /ellipse 50\.00% 250%/);
  assert.match(g, /at 0% 50%/);
  assert.match(g, /transparent 98\.5%/);
});

test("sul (padrão): quarto minguante ilumina à direita", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());
  const g = renderizador.sombraPara(calculadora.calcular(0.75));

  assert.match(g, /ellipse 50\.00% 250%/);
  assert.match(g, /at 100% 50%/);
});

test("sul (padrão): gibosa tem sombra fina ancorada no limbo escuro", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());
  const g = renderizador.sombraPara(calculadora.calcular(0.375));

  // Sob o cosseno, v=0.375 dá fração ≈0.8536 → sombra de ≈14.64%
  // (a onda triangular antiga dava 0.75 → 25%).
  assert.match(g, /ellipse 14\.64% 250%/);
  assert.match(g, /at 100% 50%/);
  assert.match(g, /rgba\(0,0,0,\.92\) 98\.5%/);
});

test("norte espelha: quarto crescente ilumina à direita", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso(), "norte");
  const g = renderizador.sombraPara(calculadora.calcular(0.25));

  assert.match(g, /at 100% 50%/);
});

test("definirHemisferio() troca o espelhamento em tempo de execução", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());

  assert.match(renderizador.sombraPara(calculadora.calcular(0.25)), /at 0% 50%/);

  renderizador.definirHemisferio("norte");

  assert.match(renderizador.sombraPara(calculadora.calcular(0.25)), /at 100% 50%/);
});

test("renderizar() aplica sombra, glifo, nome da fase e dia do ciclo", () => {
  const sombra = elementoFalso();
  const rotulo = elementoFalso();
  const renderizador = new RenderizadorDaLuaDOM(sombra, rotulo);

  renderizador.renderizar(calculadora.calcular(0.5), "Lua Cheia");

  assert.equal(sombra.style.background, "transparent");
  assert.equal(rotulo.textContent, "🌕 Lua Cheia · dia 14 de 29");
});

test("glifo é apresentação: no sul o quarto crescente vira 🌗", () => {
  const rotulo = elementoFalso();
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), rotulo);

  renderizador.renderizar(calculadora.calcular(0.25), "Quarto Crescente");

  assert.match(rotulo.textContent, /^🌗 Quarto Crescente/);
});

test("glifo é apresentação: no norte o quarto crescente mantém 🌓", () => {
  const rotulo = elementoFalso();
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), rotulo, "norte");

  renderizador.renderizar(calculadora.calcular(0.25), "Quarto Crescente");

  assert.match(rotulo.textContent, /^🌓 Quarto Crescente/);
});
