import test from "node:test";
import assert from "node:assert/strict";

import { SeletorDeHemisferio } from "../../src/adaptadores/seletor-de-hemisferio.js";

const radioFalso = (value) => {
  const radio = { value, ouvintes: {} };
  radio.addEventListener = (type, fn) => {
    radio.ouvintes[type] = fn;
  };
  return radio;
};

test("SeletorDeHemisferio entrega o valor do radio escolhido", () => {
  const sul = radioFalso("sul");
  const norte = radioFalso("norte");
  const recebidos = [];

  new SeletorDeHemisferio([sul, norte], (h) => recebidos.push(h)).vincular();

  norte.ouvintes.change();
  sul.ouvintes.change();

  assert.deepEqual(recebidos, ["norte", "sul"]);
});
