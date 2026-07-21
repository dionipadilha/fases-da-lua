import test from "node:test";
import assert from "node:assert/strict";

import { PortaAnunciadorDeFase } from "../../src/portas/porta-anunciador-de-fase.js";

test("PortaAnunciadorDeFase exige implementação de anunciar()", () => {
  const porta = new PortaAnunciadorDeFase();

  assert.throws(() => porta.anunciar(), /anunciar\(\) não implementado/);
});
