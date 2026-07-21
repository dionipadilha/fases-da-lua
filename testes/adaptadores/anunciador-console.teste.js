import test from "node:test";
import assert from "node:assert/strict";

import { AnunciadorConsole } from "../../src/adaptadores/anunciador-console.js";

test("AnunciadorConsole narra apenas transições de fase", () => {
  const mensagens = [];
  const anunciador = new AnunciadorConsole((m) => mensagens.push(m));

  anunciador.anunciar("Lua Cheia");
  anunciador.anunciar("Lua Cheia");
  anunciador.anunciar("Gibosa Minguante");
  anunciador.anunciar("Gibosa Minguante");
  anunciador.anunciar("Lua Cheia");

  assert.deepEqual(mensagens, [
    "🌙 Fase: Lua Cheia",
    "🌙 Fase: Gibosa Minguante",
    "🌙 Fase: Lua Cheia",
  ]);
});
