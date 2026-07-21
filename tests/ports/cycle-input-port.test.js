import test from "node:test";
import assert from "node:assert/strict";

import { CycleInputPort } from "../../src/ports/cycle-input-port.js";

test("CycleInputPort exige implementação de bind(), value() e set()", () => {
  const port = new CycleInputPort();

  assert.throws(() => port.bind(), /bind\(\) não implementado/);
  assert.throws(() => port.value(), /value\(\) não implementado/);
  assert.throws(() => port.set(), /set\(\) não implementado/);
});
