import test from "node:test";
import assert from "node:assert/strict";

import { AnunciadorComposto } from "../../src/adaptadores/anunciador-composto.js";
import { AnunciadorFalso } from "../auxiliares/dubles.js";

test("AnunciadorComposto entrega o anúncio a todos os anunciadores", () => {
  const aria = new AnunciadorFalso();
  const console_ = new AnunciadorFalso();
  const composto = new AnunciadorComposto([aria, console_]);

  composto.anunciar("Quarto Crescente");

  assert.equal(aria.anunciado, "Quarto Crescente");
  assert.equal(console_.anunciado, "Quarto Crescente");
});
