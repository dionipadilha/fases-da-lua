import test from "node:test";
import assert from "node:assert/strict";

import { CycleInputPort } from "../../src/ports/cycle-input-port.js";

test("CycleInputPort exige implementação de bind(), position() e set()", () => {
  const port = new CycleInputPort();

  assert.throws(() => port.bind(), /bind\(\) não implementado/);
  assert.throws(() => port.position(), /position\(\) não implementado/);
  assert.throws(() => port.set(), /set\(\) não implementado/);
});
