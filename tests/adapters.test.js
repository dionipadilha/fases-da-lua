import test from "node:test";
import assert from "node:assert/strict";

import { MoonCalculator } from "../domain.js";
import { SliderInputPort } from "../ports.js";
import {
  DOMMoonRenderer,
  DOMSliderAdapter,
  KeyboardShortcutsAdapter,
} from "../adapters.js";

const fakeEl = () => ({ style: {}, textContent: "", addEventListener() {} });
const calc = new MoonCalculator();

test("regressão: extremos ficam totalmente escuros (bug original: ~69% iluminado)", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());

  assert.equal(renderer.shadowFor(calc.calculate(0)), "rgba(0, 0, 0, 0.92)");
  assert.equal(renderer.shadowFor(calc.calculate(1)), "rgba(0, 0, 0, 0.92)");
});

test("lua cheia fica sem sombra", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());

  assert.equal(renderer.shadowFor(calc.calculate(0.5)), "transparent");
});

test("quarto crescente: luz ancorada à direita", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());
  const g = renderer.shadowFor(calc.calculate(0.25));

  assert.match(g, /ellipse 50% 250%/);
  assert.match(g, /at 100% 50%/);
  assert.match(g, /transparent 98\.5%/);
});

test("quarto minguante: luz ancorada à esquerda", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());
  const g = renderer.shadowFor(calc.calculate(0.75));

  assert.match(g, /ellipse 50% 250%/);
  assert.match(g, /at 0% 50%/);
});

test("gibosa: sombra fina ancorada no limbo escuro", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());
  const g = renderer.shadowFor(calc.calculate(0.375));

  assert.match(g, /ellipse 25% 250%/);
  assert.match(g, /at 0% 50%/);
  assert.match(g, /rgba\(0,0,0,\.92\) 98\.5%/);
});

test("render() aplica sombra, nome da fase e dia do ciclo nos elementos", () => {
  const shadow = fakeEl();
  const label = fakeEl();
  const renderer = new DOMMoonRenderer(shadow, label);

  renderer.render(calc.calculate(0.5), "🌕 Lua Cheia");

  assert.equal(shadow.style.background, "transparent");
  assert.equal(label.textContent, "🌕 Lua Cheia · dia 14 de 29");
});

test("SliderInputPort exige implementação de bind(), value() e describe()", () => {
  const port = new SliderInputPort();

  assert.throws(() => port.bind(), /bind\(\) não implementado/);
  assert.throws(() => port.value(), /value\(\) não implementado/);
  assert.throws(() => port.describe(), /describe\(\) não implementado/);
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

test("KeyboardShortcutsAdapter salta entre fases com [ e ] sem passar dos extremos", () => {
  const points = [0, 0.28, 0.5, 0.72, 1];
  const fake = {
    current: 0.5,
    value() {
      return this.current;
    },
    set(v) {
      this.current = v;
    },
  };
  const atalhos = new KeyboardShortcutsAdapter(fake, points, null);

  atalhos.handle("]");
  assert.equal(fake.current, 0.72);

  atalhos.handle("]");
  atalhos.handle("]");
  assert.equal(fake.current, 1, "não passa do último ponto");

  atalhos.handle("[");
  assert.equal(fake.current, 0.72);
});

test("KeyboardShortcutsAdapter: R volta à lua cheia", () => {
  const fake = {
    current: 0.1,
    value() {
      return this.current;
    },
    set(v) {
      this.current = v;
    },
  };
  const atalhos = new KeyboardShortcutsAdapter(fake, [0, 0.5, 1], null);

  atalhos.handle("r");

  assert.equal(fake.current, 0.5);
});
