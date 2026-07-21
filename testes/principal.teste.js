import test from "node:test";
import assert from "node:assert/strict";

// Duble mínimo do DOM: o suficiente para a raiz de composição rodar.
// Este teste existe porque um erro de conexão (método com nome errado
// num adaptador) só explodiria no navegador — aqui ele explode em Node.
const elementoFalso = () => ({
  style: {},
  textContent: "",
  value: "50",
  addEventListener() {},
  setAttribute() {},
  remove() {},
});

test("raiz de composição conecta todas as camadas sem erro", async () => {
  const elementos = {};
  globalThis.window = {};
  globalThis.requestAnimationFrame = () => {};
  globalThis.document = {
    getElementById: (id) => (elementos[id] ??= elementoFalso()),
    querySelector: () => elementoFalso(),
    querySelectorAll: () => [],
    addEventListener() {},
  };

  await import("../src/principal.js");

  assert.equal(globalThis.window.__luaIniciada, true);
});
