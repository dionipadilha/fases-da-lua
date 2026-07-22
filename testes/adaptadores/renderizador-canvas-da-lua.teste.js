import test from "node:test";
import assert from "node:assert/strict";

import { CalculadoraDaLua } from "../../src/dominio/calculadora-da-lua.js";
import { geometriaDaFase } from "../../src/adaptadores/geometria-da-fase.js";
import { RenderizadorCanvasDaLua } from "../../src/adaptadores/renderizador-canvas-da-lua.js";
import {
  contextoFalso,
  canvasFalso,
  elementoFalso,
} from "../auxiliares/dubles.js";

// Fumaça de tradução: a decisão vive no núcleo; aqui só conferimos
// que cada tipo de geometria vira os caminhos certos de canvas.

const calculadora = new CalculadoraDaLua();

const montar = () => {
  const contexto = contextoFalso();
  const rotulo = elementoFalso();
  const renderizador = new RenderizadorCanvasDaLua(
    canvasFalso(contexto),
    rotulo,
  );
  return { contexto, rotulo, renderizador };
};

const chamadasDe = (contexto, nome) =>
  contexto.chamadas.filter((c) => c[0] === nome);

test("cheia limpa o canvas e não pinta nada", () => {
  const { contexto, renderizador } = montar();

  renderizador.renderizar(calculadora.calcular(0.5), "Lua Cheia");

  assert.equal(chamadasDe(contexto, "clearRect").length, 1);
  assert.equal(chamadasDe(contexto, "fill").length, 0);
});

test("escura pinta o disco inteiro", () => {
  const { contexto, renderizador } = montar();

  renderizador.renderizar(calculadora.calcular(0), "Lua Nova");

  const [arco] = chamadasDe(contexto, "arc");
  assert.deepEqual(arco.slice(1, 4), [140, 140, 140]);
  assert.equal(chamadasDe(contexto, "fill").length, 1);
});

test("gibosa desenha o terminador com o semieixo do núcleo", () => {
  const { contexto, renderizador } = montar();
  const lua = calculadora.calcular(0.375);

  renderizador.renderizar(lua, "Gibosa Crescente");

  const g = geometriaDaFase(lua, "sul");
  const esperado = 140 * (1 - 2 * g.largura);

  const [elipse] = chamadasDe(contexto, "ellipse");
  assert.ok(Math.abs(elipse[3] - esperado) < 1e-9, `b=${elipse[3]}`);
  assert.equal(chamadasDe(contexto, "fill").length, 1);
});

test("crescente sul: limbo escuro à direita, bojo da sombra à esquerda", () => {
  const { contexto, renderizador } = montar();
  const lua = calculadora.calcular(0.125);

  renderizador.renderizar(lua, "Lua Crescente");

  const g = geometriaDaFase(lua, "sul");
  assert.equal(g.tipo, "crescente");

  // Arco pelo limbo escuro (direita): de π/2 a −π/2, anti-horário.
  const [arco] = chamadasDe(contexto, "arc");
  assert.deepEqual(arco.slice(4), [Math.PI / 2, -Math.PI / 2, true]);

  // Meia-elipse do terminador: semieixo do núcleo e bojo virando para
  // o lado ILUMINADO (esquerda ⇒ anticlockwise) — nas crescentes a
  // sombra cobre mais de meio disco. O flag errado desenharia a fase
  // oposta; até aqui nenhum teste o observava.
  const [elipse] = chamadasDe(contexto, "ellipse");
  assert.ok(Math.abs(elipse[3] - 140 * (1 - 2 * g.largura)) < 1e-9);
  assert.equal(elipse[8], true, "bojo deve virar para o lado iluminado");
});

test("crescente norte espelha: limbo escuro à esquerda, bojo à direita", () => {
  const contexto = contextoFalso();
  const renderizador = new RenderizadorCanvasDaLua(
    canvasFalso(contexto),
    elementoFalso(),
    "norte",
  );

  renderizador.renderizar(calculadora.calcular(0.125), "Lua Crescente");

  const [arco] = chamadasDe(contexto, "arc");
  assert.deepEqual(arco.slice(4), [Math.PI / 2, (3 * Math.PI) / 2, false]);

  const [elipse] = chamadasDe(contexto, "ellipse");
  assert.equal(elipse[8], false, "no norte o bojo espelha para a direita");
});

test("renderizar() escreve o rótulo com glifo do hemisfério", () => {
  const { rotulo, renderizador } = montar();

  renderizador.renderizar(calculadora.calcular(0.5), "Lua Cheia");

  assert.equal(rotulo.textContent, "🌕 Lua Cheia · dia 14 de 29");
});
