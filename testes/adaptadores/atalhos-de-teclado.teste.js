import test from "node:test";
import assert from "node:assert/strict";

import { AtalhosDeTeclado } from "../../src/adaptadores/atalhos-de-teclado.js";
// Duble da porta: prova que o adaptador de atalhos dirige o contrato
// PortaEntradaDoCiclo, não o ControleDeslizanteDOM concreto.
import { EntradaDoCicloFalsa } from "../auxiliares/dubles.js";

test("AtalhosDeTeclado salta entre fases com [ e ] sem passar dos extremos", () => {
  const pontos = [0, 0.28, 0.5, 0.72, 1];
  const ciclo = new EntradaDoCicloFalsa(0.5);
  const atalhos = new AtalhosDeTeclado(ciclo, pontos, null);

  atalhos.tratar("]");
  assert.equal(ciclo.atual, 0.72);

  atalhos.tratar("]");
  atalhos.tratar("]");
  assert.equal(ciclo.atual, 1, "não passa do último ponto");

  atalhos.tratar("[");
  assert.equal(ciclo.atual, 0.72);
});

test("AtalhosDeTeclado: R volta à lua cheia", () => {
  const ciclo = new EntradaDoCicloFalsa(0.1);
  const atalhos = new AtalhosDeTeclado(ciclo, [0, 0.5, 1], null);

  atalhos.tratar("r");

  assert.equal(ciclo.atual, 0.5);
});
