import test from "node:test";
import assert from "node:assert/strict";

import { SliderInputPort } from "../../src/ports/slider-input-port.js";

test("SliderInputPort exige implementação de bind(), value(), set() e describe()", () => {
  const port = new SliderInputPort();

  assert.throws(() => port.bind(), /bind\(\) não implementado/);
  assert.throws(() => port.value(), /value\(\) não implementado/);
  assert.throws(() => port.set(), /set\(\) não implementado/);
  assert.throws(() => port.describe(), /describe\(\) não implementado/);
});
