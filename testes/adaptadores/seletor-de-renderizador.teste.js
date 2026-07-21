import test from "node:test";
import assert from "node:assert/strict";

import { SeletorDeRenderizador } from "../../src/adaptadores/seletor-de-renderizador.js";

const radioFalso = (value) => {
  const radio = { value, ouvintes: {} };
  radio.addEventListener = (tipo, fn) => {
    radio.ouvintes[tipo] = fn;
  };
  return radio;
};

test("SeletorDeRenderizador entrega o valor do radio escolhido", () => {
  const gradiente = radioFalso("gradiente");
  const canvas = radioFalso("canvas");
  const recebidos = [];

  new SeletorDeRenderizador([gradiente, canvas], (nome) =>
    recebidos.push(nome),
  ).vincular();

  canvas.ouvintes.change();
  gradiente.ouvintes.change();

  assert.deepEqual(recebidos, ["canvas", "gradiente"]);
});
