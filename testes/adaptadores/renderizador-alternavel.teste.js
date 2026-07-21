import test from "node:test";
import assert from "node:assert/strict";

import { RenderizadorAlternavel } from "../../src/adaptadores/renderizador-alternavel.js";

const renderizadorDuble = () => ({
  renderizar(lua, nomeDaFase) {
    this.nomeDaFase = nomeDaFase;
  },
  definirHemisferio(hemisferio) {
    this.hemisferio = hemisferio;
  },
});

test("delega ao renderizador ativo e usar() troca a estratégia", () => {
  const gradiente = renderizadorDuble();
  const canvas = renderizadorDuble();
  const alternavel = new RenderizadorAlternavel(
    { gradiente, canvas },
    "gradiente",
  );

  alternavel.renderizar(null, "Lua Cheia");

  assert.equal(gradiente.nomeDaFase, "Lua Cheia");
  assert.equal(canvas.nomeDaFase, undefined);

  alternavel.usar("canvas");
  alternavel.renderizar(null, "Lua Nova");

  assert.equal(canvas.nomeDaFase, "Lua Nova");
  assert.equal(gradiente.nomeDaFase, "Lua Cheia", "o antigo não recebe mais");
});

test("usar() ignora nome desconhecido", () => {
  const gradiente = renderizadorDuble();
  const alternavel = new RenderizadorAlternavel({ gradiente }, "gradiente");

  alternavel.usar("webgl");
  alternavel.renderizar(null, "Lua Cheia");

  assert.equal(gradiente.nomeDaFase, "Lua Cheia");
});

test("definirHemisferio propaga a todos — o inativo não acorda defasado", () => {
  const gradiente = renderizadorDuble();
  const canvas = renderizadorDuble();
  const alternavel = new RenderizadorAlternavel(
    { gradiente, canvas },
    "gradiente",
  );

  alternavel.definirHemisferio("norte");

  assert.equal(gradiente.hemisferio, "norte");
  assert.equal(canvas.hemisferio, "norte");
});
