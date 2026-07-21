import test from "node:test";
import assert from "node:assert/strict";

import { AnunciadorAria } from "../../src/adaptadores/anunciador-aria.js";

test("AnunciadorAria.anunciar() expõe o nome da fase em aria-valuetext", () => {
  const atributos = {};
  const elemento = {
    setAttribute(name, value) {
      atributos[name] = value;
    },
  };
  const anunciador = new AnunciadorAria(elemento);

  anunciador.anunciar("Lua Cheia");

  assert.equal(atributos["aria-valuetext"], "Lua Cheia");
});
