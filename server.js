/*********************************************************************
 * SERVIDOR DE DESENVOLVIMENTO
 * -------------------------------------------------------------------
 * Servidor estático mínimo, sem dependências. ES modules não
 * carregam via file:// — sirva a pasta com: npm start
 *********************************************************************/

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

const PORT = 8000;
const ROOT = process.cwd();

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://localhost:${PORT}`);

  // normalize resolve "..", e o replace remove qualquer ".." restante
  // no início — impede acesso fora da pasta do projeto.
  const relative = normalize(decodeURIComponent(pathname)).replace(
    /^(\.\.(\/|\\|$))+/,
    "",
  );
  const file = join(
    ROOT,
    relative === sep ? join("public", "index.html") : relative,
  );

  try {
    const content = await readFile(file);
    res.writeHead(200, {
      "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
    });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 — arquivo não encontrado");
  }
}).listen(PORT, () => {
  console.log(`Fases da Lua em http://localhost:${PORT}`);
});
