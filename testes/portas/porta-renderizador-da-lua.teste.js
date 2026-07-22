import test from "node:test";
import assert from "node:assert/strict";

import { PortaRenderizadorDaLua } from "../../src/portas/porta-renderizador-da-lua.js";

test("PortaRenderizadorDaLua exige implementação de renderizar()", () => {
  const porta = new PortaRenderizadorDaLua();

  assert.throws(() => porta.renderizar(), /renderizar\(\) não implementado/);
});

test("PortaRenderizadorDaLua exige implementação de definirHemisferio()", () => {
  const porta = new PortaRenderizadorDaLua();

  assert.throws(
    () => porta.definirHemisferio("sul"),
    /definirHemisferio\(\) não implementado/,
  );
});
