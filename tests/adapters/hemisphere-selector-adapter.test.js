import test from "node:test";
import assert from "node:assert/strict";

import { HemisphereSelectorAdapter } from "../../src/adapters/hemisphere-selector-adapter.js";

const fakeRadio = (value) => {
  const radio = { value, listeners: {} };
  radio.addEventListener = (type, fn) => {
    radio.listeners[type] = fn;
  };
  return radio;
};

test("HemisphereSelectorAdapter entrega o valor do radio escolhido", () => {
  const sul = fakeRadio("sul");
  const norte = fakeRadio("norte");
  const received = [];

  new HemisphereSelectorAdapter([sul, norte], (h) => received.push(h)).bind();

  norte.listeners.change();
  sul.listeners.change();

  assert.deepEqual(received, ["norte", "sul"]);
});
