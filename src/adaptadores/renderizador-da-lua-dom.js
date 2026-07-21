/*********************************************************************
 * ADAPTADOR · RenderizadorDaLuaDOM
 * -------------------------------------------------------------------
 * Implementação da PortaRenderizadorDaLua para navegador.
 *********************************************************************/

import { PortaRenderizadorDaLua } from "../portas/porta-renderizador-da-lua.js";
import { DIAS_SINODICOS } from "../dominio/calculadora-da-lua.js";

// Glifo é apresentação: os emojis de fase são desenhados na convenção
// do norte; no sul, os pares assimétricos espelham (🌒↔🌘, 🌓↔🌗, 🌔↔🌖)
// para o ícone concordar com a lua renderizada.
const GLIFOS_DAS_FASES = {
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

export class RenderizadorDaLuaDOM extends PortaRenderizadorDaLua {
  // O hemisfério é decisão de apresentação (o EstadoDaLua é o mesmo nos
  // dois): no norte a crescente ilumina à direita; no sul, espelhada.
  // Padrão sul — o público desta página.
  constructor(shadowElement, labelElement, hemisferio = "sul") {
    super();

    this.sombra = shadowElement;
    this.rotulo = labelElement;
    this.hemisferio = hemisferio;
  }

  definirHemisferio(hemisferio) {
    this.hemisferio = hemisferio;
  }

  renderizar(lua, nomeDaFase) {
    this.sombra.style.background = this.sombraPara(lua);

    const glifos = GLIFOS_DAS_FASES[this.hemisferio] ?? GLIFOS_DAS_FASES.sul;
    const glifo = glifos[nomeDaFase];

    this.rotulo.textContent = `${glifo ? `${glifo} ` : ""}${nomeDaFase} · dia ${lua.diaDoCiclo} de ${Math.floor(DIAS_SINODICOS)}`;
  }

  // Tradução da fração iluminada (domínio) para gradiente CSS (apresentação).
  sombraPara(lua) {
    // Arredondar estabiliza a escolha de ramo contra ruído de float
    // (ex.: fração 0.5000000000000001 num quarto exato).
    const f = Math.round(lua.fracaoIluminada * 1e6) / 1e6;

    if (f <= 0.02) return "rgba(0, 0, 0, 0.92)";
    if (f >= 0.98) return "transparent";

    const iluminadaADireita =
      this.hemisferio === "norte" ? lua.crescente : !lua.crescente;

    const bordaIluminada = iluminadaADireita ? 100 : 0;
    const bordaEscura = 100 - bordaIluminada;

    if (f <= 0.5) {
      // Crescente: elipse de luz ancorada no limbo iluminado.
      return `
        radial-gradient(
            ellipse ${(f * 100).toFixed(2)}% 250%
            at ${bordaIluminada}% 50%,
            transparent 98.5%,
            rgba(0,0,0,.92) 100%
        )
      `;
    }

    // Gibosa: elipse de sombra ancorada no limbo escuro.
    return `
      radial-gradient(
          ellipse ${((1 - f) * 100).toFixed(2)}% 250%
          at ${bordaEscura}% 50%,
          rgba(0,0,0,.92) 98.5%,
          transparent 100%
      )
    `;
  }
}
