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
import { KeyboardShortcutsAdapter } from "./adapters/keyboard-shortcuts-adapter.js";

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

// Hemisfério é configuração do renderer (apresentação), não do domínio:
// espelha o lado iluminado e repinta com o valor atual.
for (const radio of document.querySelectorAll('input[name="hemisferio"]')) {
  radio.addEventListener("change", () => {
    renderer.setHemisphere(radio.value);
    updateMoon.execute(slider.value());
  });
}

updateMoon.execute(slider.value());

// O simulador iniciou: o aviso de falha não é mais necessário.
document.getElementById("aviso")?.remove();
