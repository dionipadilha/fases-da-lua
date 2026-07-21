import test from "node:test";
import assert from "node:assert/strict";

import { DOMSliderAdapter } from "../../src/adapters/dom-slider-adapter.js";

test("DOMSliderAdapter normaliza 0-100 para 0-1 e propaga eventos", () => {
  let handler;
  const el = {
    value: "37",
    addEventListener(_, fn) {
      handler = fn;
    },
  };
  const adapter = new DOMSliderAdapter(el);

  assert.equal(adapter.value(), 0.37);

  const received = [];
  adapter.bind((v) => received.push(v));
  el.value = "80";
  handler();

  assert.deepEqual(received, [0.8]);
});

test("DOMSliderAdapter.set() move o controle e dispara o mesmo fluxo", () => {
  const el = { value: "50", addEventListener() {} };
  const adapter = new DOMSliderAdapter(el);

  const received = [];
  adapter.bind((v) => received.push(v));

  adapter.set(0.28);

  assert.equal(el.value, 28);
  assert.deepEqual(received, [0.28]);
});

test("DOMSliderAdapter.describe() expõe o texto em aria-valuetext", () => {
  const attrs = {};
  const el = {
    setAttribute(name, value) {
      attrs[name] = value;
    },
  };
  const adapter = new DOMSliderAdapter(el);

  adapter.describe("🌕 Lua Cheia");

  assert.equal(attrs["aria-valuetext"], "🌕 Lua Cheia");
});
