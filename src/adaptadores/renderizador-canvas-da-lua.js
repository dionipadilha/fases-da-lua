/*********************************************************************
 * ADAPTADOR · RenderizadorCanvasDaLua
 * -------------------------------------------------------------------
 * Implementação da PortaRenderizadorDaLua com canvas 2D (imperativo).
 * Consome a MESMA geometria do núcleo que o renderizador de
 * gradiente — paridade por construção — mas desenha o terminador
 * EXATO: a fronteira luz/sombra do disco lunar é uma meia-elipse de
 * semieixo menor b = r·(1 − 2·largura).
 *********************************************************************/

import { PortaRenderizadorDaLua } from "../portas/porta-renderizador-da-lua.js";
import {
  geometriaDaFase,
  rotuloDaFase,
  COR_DA_SOMBRA,
} from "./geometria-da-fase.js";

export class RenderizadorCanvasDaLua extends PortaRenderizadorDaLua {
  constructor(elementoCanvas, elementoDoRotulo, hemisferio = "sul") {
    super();

    this.canvas = elementoCanvas;
    this.rotulo = elementoDoRotulo;
    this.hemisferio = hemisferio;

    // Nitidez em telas de alta densidade: buffer em pixels físicos,
    // desenho em coordenadas lógicas (width/height do HTML).
    const dpr = globalThis.devicePixelRatio ?? 1;
    this.lado = this.canvas.width;
    this.canvas.width = this.lado * dpr;
    this.canvas.height = this.lado * dpr;
    this.contexto = this.canvas.getContext("2d");
    this.contexto.scale(dpr, dpr);
  }

  definirHemisferio(hemisferio) {
    this.hemisferio = hemisferio;
  }

  renderizar(lua, nomeDaFase) {
    this.rotulo.textContent = rotuloDaFase(lua, nomeDaFase, this.hemisferio);
    this.pintar(geometriaDaFase(lua, this.hemisferio));
  }

  // Tradução: geometria do núcleo → caminhos de canvas.
  pintar(geometria) {
    const ctx = this.contexto;
    const r = this.lado / 2;

    ctx.clearRect(0, 0, this.lado, this.lado);

    if (geometria.tipo === "cheia") {
      return;
    }

    ctx.fillStyle = COR_DA_SOMBRA;
    ctx.beginPath();

    if (geometria.tipo === "escura") {
      ctx.arc(r, r, r, 0, 2 * Math.PI);
      ctx.fill();
      return;
    }

    const ladoEscuro =
      geometria.ladoIluminado === "direita" ? "esquerda" : "direita";

    // A sombra boja para o lado iluminado nas crescentes (cobre mais
    // de meio disco) e para o escuro nas gibosas (cobre menos).
    const ladoDoBojo =
      geometria.tipo === "crescente" ? geometria.ladoIluminado : ladoEscuro;

    // Semieixo menor do terminador.
    const b = r * (1 - 2 * geometria.largura);

    // Arco do círculo pelo limbo escuro, de baixo para cima…
    if (ladoEscuro === "esquerda") {
      ctx.arc(r, r, r, Math.PI / 2, (3 * Math.PI) / 2, false);
    } else {
      ctx.arc(r, r, r, Math.PI / 2, -Math.PI / 2, true);
    }

    // …e a meia-elipse do terminador de volta ao ponto de partida.
    ctx.ellipse(
      r,
      r,
      b,
      r,
      0,
      -Math.PI / 2,
      Math.PI / 2,
      ladoDoBojo === "esquerda",
    );

    ctx.closePath();
    ctx.fill();
  }
}
