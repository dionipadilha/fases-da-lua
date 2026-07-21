import test from "node:test";
import assert from "node:assert/strict";

import { PortaEntradaDoCiclo } from "../../src/portas/porta-entrada-do-ciclo.js";

test("PortaEntradaDoCiclo exige implementação de aoMudar(), posicao() e mover()", () => {
  const porta = new PortaEntradaDoCiclo();

  assert.throws(() => porta.aoMudar(), /aoMudar\(\) não implementado/);
  assert.throws(() => porta.posicao(), /posicao\(\) não implementado/);
  assert.throws(() => porta.mover(), /mover\(\) não implementado/);
});
