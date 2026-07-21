import test from "node:test";
import assert from "node:assert/strict";

import { ControleDeslizanteDOM } from "../../src/adaptadores/controle-deslizante-dom.js";

test("ControleDeslizanteDOM normaliza 0-100 para 0-1 e propaga eventos", () => {
  let manipulador;
  const elemento = {
    value: "37",
    addEventListener(_, fn) {
      manipulador = fn;
    },
  };
  const adaptador = new ControleDeslizanteDOM(elemento);

  assert.equal(adaptador.posicao(), 0.37);

  const recebidos = [];
  adaptador.aoMudar((v) => recebidos.push(v));
  elemento.value = "80";
  manipulador();

  assert.deepEqual(recebidos, [0.8]);
});

test("ControleDeslizanteDOM.mover() move o controle e dispara o mesmo fluxo", () => {
  const elemento = { value: "50", addEventListener() {} };
  const adaptador = new ControleDeslizanteDOM(elemento);

  const recebidos = [];
  adaptador.aoMudar((v) => recebidos.push(v));

  adaptador.mover(0.28);

  assert.equal(elemento.value, 28);
  assert.deepEqual(recebidos, [0.28]);
});
