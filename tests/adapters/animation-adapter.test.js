import test from "node:test";
import assert from "node:assert/strict";

import { SliderInputPort } from "../../src/ports/slider-input-port.js";
import { AnimationAdapter } from "../../src/adapters/animation-adapter.js";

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

// Agendador falso: entrega os frames sob demanda, com timestamps
// controlados — a prova de que o adapter roda sem navegador.
class FakeScheduler {
  constructor() {
    this.queue = [];
  }

  schedule = (cb) => {
    this.queue.push(cb);
  };

  fire(time) {
    const cb = this.queue.shift();
    if (cb) cb(time);
  }
}

test("AnimationAdapter avança proporcionalmente ao tempo decorrido", () => {
  const slider = new FakeSlider(0);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(slider, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  scheduler.fire(250);

  assert.ok(Math.abs(slider.current - 0.25) < 1e-9, `atual=${slider.current}`);
});

test("AnimationAdapter fecha o ciclo: de 0.9 passa por 1 e volta ao início", () => {
  const slider = new FakeSlider(0.9);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(slider, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  scheduler.fire(200);

  assert.ok(Math.abs(slider.current - 0.1) < 1e-9, `atual=${slider.current}`);
});

test("AnimationAdapter.stop() interrompe: frame pendente não repinta nem reagenda", () => {
  const slider = new FakeSlider(0);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(slider, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  animation.stop();
  scheduler.fire(500);

  assert.equal(slider.current, 0);
  assert.equal(scheduler.queue.length, 0, "não deve reagendar após stop()");
});

test("AnimationAdapter adota movimentos externos e continua dali", () => {
  const slider = new FakeSlider(0);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(slider, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  scheduler.fire(250);

  // Atalho de teclado salta para a lua cheia no meio da animação.
  slider.current = 0.5;
  scheduler.fire(350);

  assert.ok(Math.abs(slider.current - 0.6) < 1e-9, `atual=${slider.current}`);
});

test("AnimationAdapter.toggle() alterna playing", () => {
  const animation = new AnimationAdapter(
    new FakeSlider(0),
    new FakeScheduler().schedule,
    1000,
  );

  animation.toggle();
  assert.equal(animation.playing, true);

  animation.toggle();
  assert.equal(animation.playing, false);
});
