import test from "node:test";
import assert from "node:assert/strict";

import { AnimationAdapter } from "../../src/adapters/animation-adapter.js";
// FakeScheduler entrega frames sob demanda, com timestamps controlados
// — a prova de que o adapter roda sem navegador.
import { FakeCycleInput, FakeScheduler } from "../helpers/fakes.js";

test("AnimationAdapter avança proporcionalmente ao tempo decorrido", () => {
  const cycle = new FakeCycleInput(0);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(cycle, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  scheduler.fire(250);

  assert.ok(Math.abs(cycle.current - 0.25) < 1e-9, `atual=${cycle.current}`);
});

test("AnimationAdapter fecha o ciclo: de 0.9 passa por 1 e volta ao início", () => {
  const cycle = new FakeCycleInput(0.9);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(cycle, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  scheduler.fire(200);

  assert.ok(Math.abs(cycle.current - 0.1) < 1e-9, `atual=${cycle.current}`);
});

test("AnimationAdapter.stop() interrompe: frame pendente não repinta nem reagenda", () => {
  const cycle = new FakeCycleInput(0);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(cycle, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  animation.stop();
  scheduler.fire(500);

  assert.equal(cycle.current, 0);
  assert.equal(scheduler.queue.length, 0, "não deve reagendar após stop()");
});

test("AnimationAdapter adota movimentos externos e continua dali", () => {
  const cycle = new FakeCycleInput(0);
  const scheduler = new FakeScheduler();
  const animation = new AnimationAdapter(cycle, scheduler.schedule, 1000);

  animation.start();
  scheduler.fire(0);
  scheduler.fire(250);

  // Atalho de teclado salta para a lua cheia no meio da animação.
  cycle.current = 0.5;
  scheduler.fire(350);

  assert.ok(Math.abs(cycle.current - 0.6) < 1e-9, `atual=${cycle.current}`);
});

test("AnimationAdapter.toggle() alterna playing", () => {
  const animation = new AnimationAdapter(
    new FakeCycleInput(0),
    new FakeScheduler().schedule,
    1000,
  );

  animation.toggle();
  assert.equal(animation.playing, true);

  animation.toggle();
  assert.equal(animation.playing, false);
});
