/*********************************************************************
 * SERVIDOR DE DESENVOLVIMENTO
 * -------------------------------------------------------------------
 * Servidor estático mínimo, sem dependências. ES modules não
 * carregam via file:// — sirva a pasta com: npm start
 *********************************************************************/

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

const PORTA = 8000;
const RAIZ = process.cwd();

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

createServer(async (requisicao, resposta) => {
  let pathname = requisicao.url;

  try {
    ({ pathname } = new URL(requisicao.url, `http://localhost:${PORTA}`));

    // normalize resolve "..", e o replace remove qualquer ".." restante
    // no início — impede acesso fora da pasta do projeto.
    const relativo = normalize(decodeURIComponent(pathname)).replace(
      /^(\.\.(\/|\\|$))+/,
      "",
    );
    const arquivo = join(
      RAIZ,
      relativo === sep ? "index.html" : relativo,
    );

    const conteudo = await readFile(arquivo);
    resposta.writeHead(200, {
      "Content-Type": TIPOS[extname(arquivo)] ?? "application/octet-stream",
    });
    resposta.end(conteudo);
  } catch (erro) {
    // decodeURIComponent lança URIError em percent-encoding malformado
    // (ex.: /%zz). Precisa estar DENTRO do try: numa função async, a
    // exceção fora dele vira rejeição não tratada e derruba o processo.
    if (erro instanceof URIError) {
      console.warn(`400: ${pathname} — URI malformada`);
      resposta.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      resposta.end("400 — URI malformada");
      return;
    }

    console.warn(`404: ${pathname} — arquivo não encontrado`);
    resposta.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    resposta.end("404 — arquivo não encontrado");
  }
}).listen(PORTA, () => {
  console.log(`Fases da Lua em http://localhost:${PORTA}`);
});
