import test from "node:test";
import assert from "node:assert/strict";

import { MoonCalculator } from "../../src/domain/moon-calculator.js";
import { DOMMoonRenderer } from "../../src/adapters/dom-moon-renderer.js";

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

test("sul (padrão): quarto crescente ilumina à esquerda", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());
  const g = renderer.shadowFor(calc.calculate(0.25));

  assert.match(g, /ellipse 50% 250%/);
  assert.match(g, /at 0% 50%/);
  assert.match(g, /transparent 98\.5%/);
});

test("sul (padrão): quarto minguante ilumina à direita", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());
  const g = renderer.shadowFor(calc.calculate(0.75));

  assert.match(g, /ellipse 50% 250%/);
  assert.match(g, /at 100% 50%/);
});

test("sul (padrão): gibosa tem sombra fina ancorada no limbo escuro", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());
  const g = renderer.shadowFor(calc.calculate(0.375));

  assert.match(g, /ellipse 25% 250%/);
  assert.match(g, /at 100% 50%/);
  assert.match(g, /rgba\(0,0,0,\.92\) 98\.5%/);
});

test("norte espelha: quarto crescente ilumina à direita", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl(), "norte");
  const g = renderer.shadowFor(calc.calculate(0.25));

  assert.match(g, /at 100% 50%/);
});

test("setHemisphere() troca o espelhamento em tempo de execução", () => {
  const renderer = new DOMMoonRenderer(fakeEl(), fakeEl());

  assert.match(renderer.shadowFor(calc.calculate(0.25)), /at 0% 50%/);

  renderer.setHemisphere("norte");

  assert.match(renderer.shadowFor(calc.calculate(0.25)), /at 100% 50%/);
});

test("render() aplica sombra, nome da fase e dia do ciclo nos elementos", () => {
  const shadow = fakeEl();
  const label = fakeEl();
  const renderer = new DOMMoonRenderer(shadow, label);

  renderer.render(calc.calculate(0.5), "🌕 Lua Cheia");

  assert.equal(shadow.style.background, "transparent");
  assert.equal(label.textContent, "🌕 Lua Cheia · dia 14 de 29");
});
