/*********************************************************************
 * COMPOSITION ROOT
 * -------------------------------------------------------------------
 * Ponto único onde todas as dependências são conectadas.
 *********************************************************************/

import { MoonCalculator, PhaseService } from "./domain.js";
import { UpdateMoonUseCase } from "./application.js";
import { DOMMoonRenderer, DOMSliderAdapter } from "./adapters.js";

const calculator = new MoonCalculator();

const phaseService = new PhaseService();

const renderer = new DOMMoonRenderer(
  document.querySelector(".sombra"),
  document.getElementById("nome"),
);

const slider = new DOMSliderAdapter(document.getElementById("fase"));

const updateMoon = new UpdateMoonUseCase(
  calculator,
  phaseService,
  renderer,
  slider,
);

/*********************************************************************
 * STARTUP
 *********************************************************************/

slider.bind((value) => {
  updateMoon.execute(value);
});

updateMoon.execute(slider.value());
