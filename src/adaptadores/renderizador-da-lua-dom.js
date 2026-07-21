/*********************************************************************
 * ADAPTADOR · RenderizadorDaLuaDOM
 * -------------------------------------------------------------------
 * Implementação da PortaRenderizadorDaLua com gradientes CSS.
 * A decisão visual vem do núcleo geométrico; aqui só há tradução:
 * geometria → string de radial-gradient (declarativo).
 *********************************************************************/

import { PortaRenderizadorDaLua } from "../portas/porta-renderizador-da-lua.js";
import {
  geometriaDaFase,
  rotuloDaFase,
  COR_DA_SOMBRA,
} from "./geometria-da-fase.js";

export class RenderizadorDaLuaDOM extends PortaRenderizadorDaLua {
  // Padrão sul — o público desta página.
  constructor(elementoDaSombra, elementoDoRotulo, hemisferio = "sul") {
    super();

    this.sombra = elementoDaSombra;
    this.rotulo = elementoDoRotulo;
    this.hemisferio = hemisferio;
  }

  definirHemisferio(hemisferio) {
    this.hemisferio = hemisferio;
  }

  renderizar(lua, nomeDaFase) {
    this.sombra.style.background = this.sombraPara(lua);
    this.rotulo.textContent = rotuloDaFase(lua, nomeDaFase, this.hemisferio);
  }

  // Tradução: geometria do núcleo → gradiente CSS.
  sombraPara(lua) {
    const geometria = geometriaDaFase(lua, this.hemisferio);

    if (geometria.tipo === "escura") return COR_DA_SOMBRA;
    if (geometria.tipo === "cheia") return "transparent";

    const bordaIluminada = geometria.ladoIluminado === "direita" ? 100 : 0;
    const bordaEscura = 100 - bordaIluminada;

    if (geometria.tipo === "crescente") {
      // Elipse de luz ancorada no limbo iluminado.
      return `
        radial-gradient(
            ellipse ${(geometria.largura * 100).toFixed(2)}% 250%
            at ${bordaIluminada}% 50%,
            transparent 98.5%,
            ${COR_DA_SOMBRA} 100%
        )
      `;
    }

    // Gibosa: elipse de sombra ancorada no limbo escuro.
    return `
      radial-gradient(
          ellipse ${(geometria.largura * 100).toFixed(2)}% 250%
          at ${bordaEscura}% 50%,
          ${COR_DA_SOMBRA} 98.5%,
          transparent 100%
      )
    `;
  }
}
