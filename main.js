/*********************************************************************
 * COMPOSITION ROOT
 * -------------------------------------------------------------------
 * Ponto único onde todas as dependências são conectadas.
 *********************************************************************/

import { MoonCalculator, PhaseService } from "./domain.js";
import { UpdateMoonUseCase } from "./application.js";
import {
  DOMMoonRenderer,
  DOMSliderAdapter,
  KeyboardShortcutsAdapter,
} from "./adapters.js";

// Pontos representativos das 8 fases (espelhados no datalist #fases).
const FASE_PONTOS = [0, 0.13, 0.28, 0.41, 0.5, 0.58, 0.72, 0.87, 1];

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

const atalhos = new KeyboardShortcutsAdapter(slider, FASE_PONTOS, document);
atalhos.bind();

updateMoon.execute(slider.value());

// O simulador iniciou: o aviso de falha não é mais necessário.
document.getElementById("aviso")?.remove();
