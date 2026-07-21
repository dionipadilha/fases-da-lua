import test from "node:test";
import assert from "node:assert/strict";

import { MoonRendererPort } from "../../src/ports/moon-renderer-port.js";

test("MoonRendererPort exige implementação de render()", () => {
  const port = new MoonRendererPort();

  assert.throws(() => port.render(), /render\(\) não implementado/);
});
