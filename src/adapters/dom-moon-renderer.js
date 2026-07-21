/*********************************************************************
 * ADAPTER · DOMMoonRenderer
 * -------------------------------------------------------------------
 * Implementação da MoonRendererPort para navegador.
 *********************************************************************/

import { MoonRendererPort } from "../ports/moon-renderer-port.js";
import { SYNODIC_DAYS } from "../domain/moon-calculator.js";

// Glifo é apresentação: os emojis de fase são desenhados na convenção
// do norte; no sul, os pares assimétricos espelham (🌒↔🌘, 🌓↔🌗, 🌔↔🌖)
// para o ícone concordar com a lua renderizada.
const PHASE_GLYPHS = {
  norte: {
    "Lua Nova": "🌑",
    "Lua Crescente": "🌒",
    "Quarto Crescente": "🌓",
    "Gibosa Crescente": "🌔",
    "Lua Cheia": "🌕",
    "Gibosa Minguante": "🌖",
    "Quarto Minguante": "🌗",
    "Lua Minguante": "🌘",
  },
  sul: {
    "Lua Nova": "🌑",
    "Lua Crescente": "🌘",
    "Quarto Crescente": "🌗",
    "Gibosa Crescente": "🌖",
    "Lua Cheia": "🌕",
    "Gibosa Minguante": "🌔",
    "Quarto Minguante": "🌓",
    "Lua Minguante": "🌒",
  },
};

export class DOMMoonRenderer extends MoonRendererPort {
  // O hemisfério é decisão de apresentação (o MoonState é o mesmo nos
  // dois): no norte a crescente ilumina à direita; no sul, espelhada.
  // Padrão sul — o público desta página.
  constructor(shadowElement, labelElement, hemisphere = "sul") {
    super();

    this.shadow = shadowElement;
    this.label = labelElement;
    this.hemisphere = hemisphere;
  }

  setHemisphere(hemisphere) {
    this.hemisphere = hemisphere;
  }

  render(moon, phaseName) {
    this.shadow.style.background = this.shadowFor(moon);

    const glyphs = PHASE_GLYPHS[this.hemisphere] ?? PHASE_GLYPHS.sul;
    const glyph = glyphs[phaseName];

    this.label.textContent = `${glyph ? `${glyph} ` : ""}${phaseName} · dia ${moon.cycleDay} de ${Math.floor(SYNODIC_DAYS)}`;
  }

  // Tradução da fração iluminada (domínio) para gradiente CSS (apresentação).
  shadowFor(moon) {
    // Arredondar estabiliza a escolha de ramo contra ruído de float
    // (ex.: fração 0.5000000000000001 num quarto exato).
    const f = Math.round(moon.illuminatedFraction * 1e6) / 1e6;

    if (f <= 0.02) return "rgba(0, 0, 0, 0.92)";
    if (f >= 0.98) return "transparent";

    const litOnRight =
      this.hemisphere === "norte" ? moon.waxing : !moon.waxing;

    const litEdge = litOnRight ? 100 : 0;
    const darkEdge = 100 - litEdge;

    if (f <= 0.5) {
      // Crescente: elipse de luz ancorada no limbo iluminado.
      return `
        radial-gradient(
            ellipse ${(f * 100).toFixed(2)}% 250%
            at ${litEdge}% 50%,
            transparent 98.5%,
            rgba(0,0,0,.92) 100%
        )
      `;
    }

    // Gibosa: elipse de sombra ancorada no limbo escuro.
    return `
      radial-gradient(
          ellipse ${((1 - f) * 100).toFixed(2)}% 250%
          at ${darkEdge}% 50%,
          rgba(0,0,0,.92) 98.5%,
          transparent 100%
      )
    `;
  }
}
