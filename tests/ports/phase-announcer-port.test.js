import test from "node:test";
import assert from "node:assert/strict";

import { PhaseAnnouncerPort } from "../../src/ports/phase-announcer-port.js";

test("PhaseAnnouncerPort exige implementação de announce()", () => {
  const port = new PhaseAnnouncerPort();

  assert.throws(() => port.announce(), /announce\(\) não implementado/);
});
