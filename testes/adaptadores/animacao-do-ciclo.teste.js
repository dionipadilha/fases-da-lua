import test from "node:test";
import assert from "node:assert/strict";

import { AnimacaoDoCiclo } from "../../src/adaptadores/animacao-do-ciclo.js";
// AgendadorFalso entrega frames sob demanda, com timestamps controlados
// — a prova de que o adaptador roda sem navegador.
import { EntradaDoCicloFalsa, AgendadorFalso } from "../auxiliares/dubles.js";

test("AnimacaoDoCiclo avança proporcionalmente ao tempo decorrido", () => {
  const ciclo = new EntradaDoCicloFalsa(0);
  const agendador = new AgendadorFalso();
  const animacao = new AnimacaoDoCiclo(ciclo, agendador.agendar, 1000);

  animacao.iniciar();
  agendador.disparar(0);
  agendador.disparar(250);

  assert.ok(Math.abs(ciclo.atual - 0.25) < 1e-9, `atual=${ciclo.atual}`);
});

test("AnimacaoDoCiclo fecha o ciclo: de 0.9 passa por 1 e volta ao início", () => {
  const ciclo = new EntradaDoCicloFalsa(0.9);
  const agendador = new AgendadorFalso();
  const animacao = new AnimacaoDoCiclo(ciclo, agendador.agendar, 1000);

  animacao.iniciar();
  agendador.disparar(0);
  agendador.disparar(200);

  assert.ok(Math.abs(ciclo.atual - 0.1) < 1e-9, `atual=${ciclo.atual}`);
});

test("AnimacaoDoCiclo.parar() interrompe: quadro pendente não repinta nem reagenda", () => {
  const ciclo = new EntradaDoCicloFalsa(0);
  const agendador = new AgendadorFalso();
  const animacao = new AnimacaoDoCiclo(ciclo, agendador.agendar, 1000);

  animacao.iniciar();
  agendador.disparar(0);
  animacao.parar();
  agendador.disparar(500);

  assert.equal(ciclo.atual, 0);
  assert.equal(agendador.fila.length, 0, "não deve reagendar após parar()");
});

test("AnimacaoDoCiclo adota movimentos externos e continua dali", () => {
  const ciclo = new EntradaDoCicloFalsa(0);
  const agendador = new AgendadorFalso();
  const animacao = new AnimacaoDoCiclo(ciclo, agendador.agendar, 1000);

  animacao.iniciar();
  agendador.disparar(0);
  agendador.disparar(250);

  // Atalho de teclado salta para a lua cheia no meio da animação.
  ciclo.atual = 0.5;
  agendador.disparar(350);

  assert.ok(Math.abs(ciclo.atual - 0.6) < 1e-9, `atual=${ciclo.atual}`);
});

test("AnimacaoDoCiclo adota salto externo já no primeiro quadro", () => {
  const ciclo = new EntradaDoCicloFalsa(0);
  const agendador = new AgendadorFalso();
  const animacao = new AnimacaoDoCiclo(ciclo, agendador.agendar, 1000);

  animacao.iniciar();
  // O salto acontece entre o play e o primeiro avanço de tempo —
  // a janela que ultimaAplicada = null deixava cega.
  ciclo.atual = 0.5;
  agendador.disparar(0);
  agendador.disparar(100);

  assert.ok(Math.abs(ciclo.atual - 0.6) < 1e-9, `atual=${ciclo.atual}`);
});

test("AnimacaoDoCiclo.alternar() alterna animando", () => {
  const animacao = new AnimacaoDoCiclo(
    new EntradaDoCicloFalsa(0),
    new AgendadorFalso().agendar,
    1000,
  );

  animacao.alternar();
  assert.equal(animacao.animando, true);

  animacao.alternar();
  assert.equal(animacao.animando, false);
});
