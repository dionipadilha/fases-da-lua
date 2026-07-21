import test from "node:test";
import assert from "node:assert/strict";

import { KeyboardShortcutsAdapter } from "../../src/adapters/keyboard-shortcuts-adapter.js";
// Fake da porta: prova que o adapter de atalhos dirige o contrato
// CycleInputPort, não o DOMSliderAdapter concreto.
import { FakeCycleInput } from "../helpers/fakes.js";

test("KeyboardShortcutsAdapter salta entre fases com [ e ] sem passar dos extremos", () => {
  const points = [0, 0.28, 0.5, 0.72, 1];
  const cycle = new FakeCycleInput(0.5);
  const atalhos = new KeyboardShortcutsAdapter(cycle, points, null);

  atalhos.handle("]");
  assert.equal(cycle.current, 0.72);

  atalhos.handle("]");
  atalhos.handle("]");
  assert.equal(cycle.current, 1, "não passa do último ponto");

  atalhos.handle("[");
  assert.equal(cycle.current, 0.72);
});

test("KeyboardShortcutsAdapter: R volta à lua cheia", () => {
  const cycle = new FakeCycleInput(0.1);
  const atalhos = new KeyboardShortcutsAdapter(cycle, [0, 0.5, 1], null);

  atalhos.handle("r");

  assert.equal(cycle.current, 0.5);
});
