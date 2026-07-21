import test from "node:test";
import assert from "node:assert/strict";

import { CalculadoraDaLua } from "../../src/dominio/calculadora-da-lua.js";
import { RenderizadorDaLuaDOM } from "../../src/adaptadores/renderizador-da-lua-dom.js";
import { elementoFalso } from "../auxiliares/dubles.js";

// A decisão visual é testada no núcleo (geometria-da-fase.teste.js);
// aqui, só a TRADUÇÃO: cada tipo de geometria vira o gradiente certo.

const calculadora = new CalculadoraDaLua();

test("tradução: escura vira véu opaco e cheia vira transparente", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());

  assert.equal(
    renderizador.sombraPara(calculadora.calcular(0)),
    "rgba(0, 0, 0, 0.92)",
  );
  assert.equal(renderizador.sombraPara(calculadora.calcular(0.5)), "transparent");
});

test("tradução: crescente vira elipse de luz ancorada no limbo iluminado", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());
  const g = renderizador.sombraPara(calculadora.calcular(0.25));

  assert.match(g, /ellipse 50\.00% 250%/);
  assert.match(g, /at 0% 50%/);
  assert.match(g, /transparent 98\.5%/);
});

test("tradução: gibosa vira elipse de sombra ancorada no limbo escuro", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());
  const g = renderizador.sombraPara(calculadora.calcular(0.375));

  assert.match(g, /ellipse 14\.64% 250%/);
  assert.match(g, /at 100% 50%/);
  assert.match(g, /rgba\(0, 0, 0, 0\.92\) 98\.5%/);
});

test("renderizar() aplica sombra e rótulo nos elementos", () => {
  const sombra = elementoFalso();
  const rotulo = elementoFalso();
  const renderizador = new RenderizadorDaLuaDOM(sombra, rotulo);

  renderizador.renderizar(calculadora.calcular(0.5), "Lua Cheia");

  assert.equal(sombra.style.background, "transparent");
  assert.equal(rotulo.textContent, "🌕 Lua Cheia · dia 14 de 29");
});

test("definirHemisferio() troca o espelhamento em tempo de execução", () => {
  const renderizador = new RenderizadorDaLuaDOM(elementoFalso(), elementoFalso());

  assert.match(renderizador.sombraPara(calculadora.calcular(0.25)), /at 0% 50%/);

  renderizador.definirHemisferio("norte");

  assert.match(renderizador.sombraPara(calculadora.calcular(0.25)), /at 100% 50%/);
});
