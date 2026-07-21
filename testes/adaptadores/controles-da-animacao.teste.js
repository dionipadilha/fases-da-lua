import test from "node:test";
import assert from "node:assert/strict";

import { ControlesDaAnimacao } from "../../src/adaptadores/controles-da-animacao.js";

const controleFalso = () => {
  const ouvintes = {};
  return {
    atributos: {},
    textContent: "",
    ouvintes,
    addEventListener(type, fn) {
      ouvintes[type] = fn;
    },
    setAttribute(name, value) {
      this.atributos[name] = value;
    },
  };
};

const animacaoFalsa = () => ({
  animando: false,
  alternar() {
    this.animando = !this.animando;
  },
  parar() {
    this.animando = false;
  },
});

test("botão alterna a animação e reflete o estado (texto + aria-pressed)", () => {
  const botao = controleFalso();
  const ciclo = controleFalso();
  const animacao = animacaoFalsa();
  new ControlesDaAnimacao(botao, ciclo, animacao).vincular();

  assert.equal(botao.textContent, "▶ Animar ciclo");
  assert.equal(botao.atributos["aria-pressed"], "false");

  botao.ouvintes.click();

  assert.equal(animacao.animando, true);
  assert.equal(botao.textContent, "⏸ Pausar");
  assert.equal(botao.atributos["aria-pressed"], "true");

  botao.ouvintes.click();

  assert.equal(animacao.animando, false);
  assert.equal(botao.textContent, "▶ Animar ciclo");
});

test("interação manual no controle do ciclo pausa e sincroniza o botão", () => {
  const botao = controleFalso();
  const ciclo = controleFalso();
  const animacao = animacaoFalsa();
  new ControlesDaAnimacao(botao, ciclo, animacao).vincular();

  botao.ouvintes.click();
  assert.equal(animacao.animando, true);

  ciclo.ouvintes.input();

  assert.equal(animacao.animando, false);
  assert.equal(botao.textContent, "▶ Animar ciclo");
  assert.equal(botao.atributos["aria-pressed"], "false");
});
