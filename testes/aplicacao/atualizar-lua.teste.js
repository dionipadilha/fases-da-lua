import test from "node:test";
import assert from "node:assert/strict";

import { CalculadoraDaLua } from "../../src/dominio/calculadora-da-lua.js";
import { ServicoDeFases } from "../../src/dominio/servico-de-fases.js";
import { AtualizarLua } from "../../src/aplicacao/atualizar-lua.js";
// Dubles das portas: provam que o caso de uso roda sem navegador.
import { RenderizadorFalso, AnunciadorFalso } from "../auxiliares/dubles.js";

test("AtualizarLua orquestra cálculo, nome e renderização", () => {
  const renderizador = new RenderizadorFalso();
  const casoDeUso = new AtualizarLua(
    new CalculadoraDaLua(),
    new ServicoDeFases(),
    renderizador,
  );

  casoDeUso.executar(0.5);

  assert.equal(renderizador.lua.fracaoIluminada, 1);
  assert.equal(renderizador.nomeDaFase, "Lua Cheia");
});

test("AtualizarLua nos extremos entrega lua nova escura", () => {
  const renderizador = new RenderizadorFalso();
  const casoDeUso = new AtualizarLua(
    new CalculadoraDaLua(),
    new ServicoDeFases(),
    renderizador,
  );

  casoDeUso.executar(0);

  assert.equal(renderizador.lua.fracaoIluminada, 0);
  assert.equal(renderizador.nomeDaFase, "Lua Nova");
});

test("AtualizarLua anuncia a fase pela PortaAnunciadorDeFase", () => {
  const anunciador = new AnunciadorFalso();
  const casoDeUso = new AtualizarLua(
    new CalculadoraDaLua(),
    new ServicoDeFases(),
    new RenderizadorFalso(),
    anunciador,
  );

  casoDeUso.executar(0.5);

  // Leitores de tela recebem o nome limpo, sem glifo a verbalizar.
  assert.equal(anunciador.anunciado, "Lua Cheia");
});
