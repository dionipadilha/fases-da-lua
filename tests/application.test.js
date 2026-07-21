import test from "node:test";
import assert from "node:assert/strict";

import { MoonCalculator, PhaseService } from "../domain.js";
import { MoonRendererPort, SliderInputPort } from "../ports.js";
import { UpdateMoonUseCase } from "../application.js";

// Renderer falso: prova que o caso de uso roda sem navegador (hexagonal).
class FakeRenderer extends MoonRendererPort {
  render(moon, phase) {
    this.moon = moon;
    this.phase = phase;
  }
}

class FakeSlider extends SliderInputPort {
  describe(text) {
    this.description = text;
  }
}

test("UpdateMoonUseCase orquestra cálculo, nome e renderização", () => {
  const renderer = new FakeRenderer();
  const useCase = new UpdateMoonUseCase(
    new MoonCalculator(),
    new PhaseService(),
    renderer,
  );

  useCase.execute(0.5);

  assert.equal(renderer.moon.illuminatedFraction, 1);
  assert.equal(renderer.phase, "🌕 Lua Cheia");
});

test("UpdateMoonUseCase nos extremos entrega lua nova escura", () => {
  const renderer = new FakeRenderer();
  const useCase = new UpdateMoonUseCase(
    new MoonCalculator(),
    new PhaseService(),
    renderer,
  );

  useCase.execute(0);

  assert.equal(renderer.moon.illuminatedFraction, 0);
  assert.equal(renderer.phase, "🌑 Lua Nova");
});

test("UpdateMoonUseCase descreve a fase no controle de entrada", () => {
  const slider = new FakeSlider();
  const useCase = new UpdateMoonUseCase(
    new MoonCalculator(),
    new PhaseService(),
    new FakeRenderer(),
    slider,
  );

  useCase.execute(0.5);

  assert.equal(slider.description, "🌕 Lua Cheia");
});
