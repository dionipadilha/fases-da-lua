import test from "node:test";
import assert from "node:assert/strict";

import { MoonCalculator } from "../../src/domain/moon-calculator.js";
import { PhaseService } from "../../src/domain/phase-service.js";
import { UpdateMoonUseCase } from "../../src/application/update-moon-use-case.js";
// Fakes das portas: provam que o caso de uso roda sem navegador.
import { FakeRenderer, FakeAnnouncer } from "../helpers/fakes.js";

test("UpdateMoonUseCase orquestra cálculo, nome e renderização", () => {
  const renderer = new FakeRenderer();
  const useCase = new UpdateMoonUseCase(
    new MoonCalculator(),
    new PhaseService(),
    renderer,
  );

  useCase.execute(0.5);

  assert.equal(renderer.moon.illuminatedFraction, 1);
  assert.equal(renderer.phase, "Lua Cheia");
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
  assert.equal(renderer.phase, "Lua Nova");
});

test("UpdateMoonUseCase anuncia a fase pela PhaseAnnouncerPort", () => {
  const announcer = new FakeAnnouncer();
  const useCase = new UpdateMoonUseCase(
    new MoonCalculator(),
    new PhaseService(),
    new FakeRenderer(),
    announcer,
  );

  useCase.execute(0.5);

  // Leitores de tela recebem o nome limpo, sem glifo a verbalizar.
  assert.equal(announcer.description, "Lua Cheia");
});
