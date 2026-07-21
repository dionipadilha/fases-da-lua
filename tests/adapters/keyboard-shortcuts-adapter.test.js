import test from "node:test";
import assert from "node:assert/strict";

import { SliderInputPort } from "../../src/ports/slider-input-port.js";
import { KeyboardShortcutsAdapter } from "../../src/adapters/keyboard-shortcuts-adapter.js";

// Implementação mínima da porta: prova que o adapter de atalhos dirige
// o contrato, não o DOMSliderAdapter concreto.
class FakeSlider extends SliderInputPort {
  constructor(initial) {
    super();
    this.current = initial;
  }

  value() {
    return this.current;
  }

  set(fraction) {
    this.current = fraction;
  }
}

test("KeyboardShortcutsAdapter salta entre fases com [ e ] sem passar dos extremos", () => {
  const points = [0, 0.28, 0.5, 0.72, 1];
  const slider = new FakeSlider(0.5);
  const atalhos = new KeyboardShortcutsAdapter(slider, points, null);

  atalhos.handle("]");
  assert.equal(slider.current, 0.72);

  atalhos.handle("]");
  atalhos.handle("]");
  assert.equal(slider.current, 1, "não passa do último ponto");

  atalhos.handle("[");
  assert.equal(slider.current, 0.72);
});

test("KeyboardShortcutsAdapter: R volta à lua cheia", () => {
  const slider = new FakeSlider(0.1);
  const atalhos = new KeyboardShortcutsAdapter(slider, [0, 0.5, 1], null);

  atalhos.handle("r");

  assert.equal(slider.current, 0.5);
});
