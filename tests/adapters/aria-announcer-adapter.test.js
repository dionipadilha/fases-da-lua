import test from "node:test";
import assert from "node:assert/strict";

import { AriaAnnouncerAdapter } from "../../src/adapters/aria-announcer-adapter.js";

test("AriaAnnouncerAdapter.announce() expõe o nome da fase em aria-valuetext", () => {
  const attrs = {};
  const el = {
    setAttribute(name, value) {
      attrs[name] = value;
    },
  };
  const announcer = new AriaAnnouncerAdapter(el);

  announcer.announce("Lua Cheia");

  assert.equal(attrs["aria-valuetext"], "Lua Cheia");
});
