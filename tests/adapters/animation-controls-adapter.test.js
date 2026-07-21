import test from "node:test";
import assert from "node:assert/strict";

import { AnimationControlsAdapter } from "../../src/adapters/animation-controls-adapter.js";

const fakeControl = () => {
  const listeners = {};
  return {
    attrs: {},
    textContent: "",
    listeners,
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
  };
};

const fakeAnimation = () => ({
  playing: false,
  toggle() {
    this.playing = !this.playing;
  },
  stop() {
    this.playing = false;
  },
});

test("botão alterna a animação e reflete o estado (texto + aria-pressed)", () => {
  const button = fakeControl();
  const cycle = fakeControl();
  const animation = fakeAnimation();
  new AnimationControlsAdapter(button, cycle, animation).bind();

  assert.equal(button.textContent, "▶ Animar ciclo");
  assert.equal(button.attrs["aria-pressed"], "false");

  button.listeners.click();

  assert.equal(animation.playing, true);
  assert.equal(button.textContent, "⏸ Pausar");
  assert.equal(button.attrs["aria-pressed"], "true");

  button.listeners.click();

  assert.equal(animation.playing, false);
  assert.equal(button.textContent, "▶ Animar ciclo");
});

test("interação manual no controle do ciclo pausa e sincroniza o botão", () => {
  const button = fakeControl();
  const cycle = fakeControl();
  const animation = fakeAnimation();
  new AnimationControlsAdapter(button, cycle, animation).bind();

  button.listeners.click();
  assert.equal(animation.playing, true);

  cycle.listeners.input();

  assert.equal(animation.playing, false);
  assert.equal(button.textContent, "▶ Animar ciclo");
  assert.equal(button.attrs["aria-pressed"], "false");
});
