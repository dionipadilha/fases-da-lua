/*********************************************************************
 * COMPOSITION ROOT
 * -------------------------------------------------------------------
 * Ponto único onde todas as dependências são conectadas — a única
 * parte do sistema que conhece todas as camadas.
 *********************************************************************/

import { MoonCalculator } from "./domain/moon-calculator.js";
import { PhaseService } from "./domain/phase-service.js";
import { UpdateMoonUseCase } from "./application/update-moon-use-case.js";
import { DOMMoonRenderer } from "./adapters/dom-moon-renderer.js";
import { DOMSliderAdapter } from "./adapters/dom-slider-adapter.js";
import { AriaAnnouncerAdapter } from "./adapters/aria-announcer-adapter.js";
import { KeyboardShortcutsAdapter } from "./adapters/keyboard-shortcuts-adapter.js";
import { AnimationAdapter } from "./adapters/animation-adapter.js";
import { AnimationControlsAdapter } from "./adapters/animation-controls-adapter.js";
import { HemisphereSelectorAdapter } from "./adapters/hemisphere-selector-adapter.js";

// Pontos representativos das 8 fases (espelhados no datalist #fases).
const PHASE_SNAP_POINTS = [0, 0.13, 0.28, 0.41, 0.5, 0.58, 0.72, 0.87, 1];

const calculator = new MoonCalculator();

const phaseService = new PhaseService();

const renderer = new DOMMoonRenderer(
  document.querySelector(".sombra"),
  document.getElementById("nome"),
);

const sliderElement = document.getElementById("fase");

const slider = new DOMSliderAdapter(sliderElement);

const announcer = new AriaAnnouncerAdapter(sliderElement);

const updateMoon = new UpdateMoonUseCase(
  calculator,
  phaseService,
  renderer,
  announcer,
);

/*********************************************************************
 * STARTUP
 *********************************************************************/

slider.bind((position) => {
  updateMoon.execute(position);
});

const atalhos = new KeyboardShortcutsAdapter(slider, PHASE_SNAP_POINTS, document);
atalhos.bind();

// Hemisfério é configuração do renderer (apresentação), não do domínio.
const hemisphereSelector = new HemisphereSelectorAdapter(
  document.querySelectorAll('input[name="hemisferio"]'),
  (hemisphere) => {
    renderer.setHemisphere(hemisphere);
    updateMoon.execute(slider.position());
  },
);
hemisphereSelector.bind();

// Animação do ciclo: ~12s por mês sinódico.
const animation = new AnimationAdapter(
  slider,
  (cb) => requestAnimationFrame(cb),
  12000,
);

const animationControls = new AnimationControlsAdapter(
  document.getElementById("animar"),
  sliderElement,
  animation,
);
animationControls.bind();

updateMoon.execute(slider.position());

// O simulador iniciou: o aviso de falha não é mais necessário.
document.getElementById("aviso")?.remove();
