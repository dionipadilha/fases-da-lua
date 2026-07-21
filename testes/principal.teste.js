import test from "node:test";
import assert from "node:assert/strict";

// Duble mínimo do DOM: o suficiente para a raiz de composição rodar.
// Este teste existe porque um erro de conexão (método com nome errado
// num adaptador) só explodiria no navegador — aqui ele explode em Node.
const contextoFalso = {
  clearRect() {},
  beginPath() {},
  closePath() {},
  arc() {},
  ellipse() {},
  fill() {},
  scale() {},
};

const elementoFalso = () => ({
  style: {},
  textContent: "",
  value: "50",
  width: 280,
  height: 280,
  hidden: false,
  addEventListener() {},
  setAttribute() {},
  remove() {},
  appendChild() {},
  getContext: () => contextoFalso,
});

test("raiz de composição conecta todas as camadas sem erro", async () => {
  const elementos = {};
  globalThis.window = {};
  globalThis.requestAnimationFrame = () => {};
  globalThis.document = {
    getElementById: (id) => (elementos[id] ??= elementoFalso()),
    createElement: () => elementoFalso(),
    // Os radios `checked` são a fonte do estado inicial da UI.
    querySelector: (seletor) =>
      seletor.includes("renderizador")
        ? { value: "canvas" }
        : seletor.includes("hemisferio")
          ? { value: "sul" }
          : elementoFalso(),
    querySelectorAll: () => [],
    addEventListener() {},
  };

  await import("../src/principal.js");

  assert.equal(globalThis.window.__luaIniciada, true);
});
