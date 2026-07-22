/*********************************************************************
 * FERRAMENTA · auditar-afirmacoes
 * -------------------------------------------------------------------
 * Fitness function das afirmações: o que o projeto diz sobre si
 * mesmo, verificado pela máquina — o par da auditoria de fronteiras
 * do grafo, apontado para o discurso. Afirmações autorreferentes são
 * defeitos latentes invisíveis ao auditor interno (a lição 4, na
 * camada do discurso); este script fecha a classe do problema.
 *
 * Quatro checagens; sai com erro se qualquer uma falhar:
 *   1. Idioma — identificadores em src/ obedecem ao glossário
 *      ("português em tudo"). Regra: palavras da denylist como
 *      identificadores *bare* ou em `this.palavra =`; acesso
 *      `.propriedade` é uso de API, permitido.
 *   2. Contagem de testes — o número no README e no comentário do
 *      ci.yml é o que `node --test` de fato executa (de quebra,
 *      elimina o falso-verde de um glob que não casa nada: 0 ≠ N).
 *   3. Hashes — todo commit citado em crases nos .md da raiz
 *      resolve no repositório.
 *   4. Contagens da composição — "N portas, M adaptadores" narrado
 *      no console de principal.js contra os arquivos e instâncias
 *      reais (adaptadores = classes instanciadas na composição).
 *
 * Node puro, zero dependências — roda em qualquer CI (o job precisa
 * de fetch-depth: 0 para os hashes antigos existirem no clone).
 *********************************************************************/

import { readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { join, extname } from "node:path";

const RAIZ = process.cwd();

// Termos do glossário que já tiveram versão inglesa no código — a
// migração pt-BR (efcbb44) provou que resíduos sobrevivem a refactors
// mecânicos; esta lista os caça para sempre.
const DENYLIST = [
  "limit",
  "name",
  "phase",
  "calculator",
  "next",
  "fraction",
  "describe",
  "waxing",
  "waning",
];

const falhas = [];

/* ---------------------------------------------------------------- */
/* Auxiliares                                                        */
/* ---------------------------------------------------------------- */

const arquivosJs = (pasta) => {
  const achados = [];
  for (const nome of readdirSync(pasta)) {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) {
      achados.push(...arquivosJs(caminho));
    } else if (extname(nome) === ".js") {
      achados.push(caminho);
    }
  }
  return achados;
};

// Remove strings e comentários com um mini-autômato de caracteres —
// regex não distingue `// dentro de string` de comentário real.
const soCodigo = (fonte) => {
  let saida = "";
  let estado = "codigo"; // codigo | linha | bloco | aspas | apóstrofo | crase
  for (let i = 0; i < fonte.length; i++) {
    const c = fonte[i];
    const par = fonte[i + 1];

    if (estado === "codigo") {
      if (c === "/" && par === "/") estado = "linha";
      else if (c === "/" && par === "*") estado = "bloco";
      else if (c === '"') estado = "aspas";
      else if (c === "'") estado = "apóstrofo";
      else if (c === "`") estado = "crase";
      else saida += c;
      continue;
    }
    if (estado === "linha" && c === "\n") {
      estado = "codigo";
      saida += c;
      continue;
    }
    if (estado === "bloco" && c === "*" && par === "/") {
      estado = "codigo";
      i++;
      continue;
    }
    if (estado === "aspas" || estado === "apóstrofo" || estado === "crase") {
      if (c === "\\") i++;
      else if (
        (estado === "aspas" && c === '"') ||
        (estado === "apóstrofo" && c === "'") ||
        (estado === "crase" && c === "`")
      ) {
        estado = "codigo";
        saida += " ";
      }
    }
  }
  return saida;
};

/* ---------------------------------------------------------------- */
/* 1. Idioma dos identificadores em src/                             */
/* ---------------------------------------------------------------- */

const violacoesDeIdioma = [];
for (const caminho of arquivosJs(join(RAIZ, "src"))) {
  const codigo = soCodigo(readFileSync(caminho, "utf8"));
  for (const palavra of DENYLIST) {
    const bare = new RegExp(`(?<![.\\w$])${palavra}(?![\\w$])`, "g");
    const atribuicaoEmThis = new RegExp(`\\bthis\\.${palavra}\\s*=(?!=)`, "g");
    const ocorrencias =
      (codigo.match(bare)?.length ?? 0) +
      (codigo.match(atribuicaoEmThis)?.length ?? 0);
    if (ocorrencias > 0) {
      violacoesDeIdioma.push(
        `${caminho.replace(RAIZ + "/", "")}: "${palavra}" ×${ocorrencias}`,
      );
    }
  }
}
if (violacoesDeIdioma.length > 0) {
  falhas.push(
    `Idioma — o glossário promete português nos identificadores, mas:\n` +
      violacoesDeIdioma.map((v) => `     ${v}`).join("\n"),
  );
}

/* ---------------------------------------------------------------- */
/* 2. Contagem de testes: prometida × executada                      */
/* ---------------------------------------------------------------- */

const suite = spawnSync(
  process.execPath,
  ["--test", "testes/**/*.teste.js"],
  { cwd: RAIZ, encoding: "utf8" },
);
const executados = Number(suite.stdout.match(/^# tests (\d+)$/m)?.[1] ?? NaN);

const ARQUIVOS_COM_CONTAGEM = ["README.md", ".github/workflows/ci.yml"];
const contagensPrometidas = [];
for (const arquivo of ARQUIVOS_COM_CONTAGEM) {
  const texto = readFileSync(join(RAIZ, arquivo), "utf8");
  for (const [, numero] of texto.matchAll(/\b(\d+) testes\b/g)) {
    contagensPrometidas.push({ arquivo, numero: Number(numero) });
  }
}

if (!Number.isFinite(executados)) {
  falhas.push("Contagem de testes — `node --test` não reportou `# tests`.");
} else if (contagensPrometidas.length === 0) {
  falhas.push("Contagem de testes — nenhuma promessa 'N testes' encontrada.");
} else {
  for (const { arquivo, numero } of contagensPrometidas) {
    if (numero !== executados) {
      falhas.push(
        `Contagem de testes — ${arquivo} promete ${numero}, ` +
          `a suíte executa ${executados}.`,
      );
    }
  }
}

/* ---------------------------------------------------------------- */
/* 3. Hashes citados nos .md da raiz                                 */
/* ---------------------------------------------------------------- */

const hashesCitados = new Set();
for (const nome of readdirSync(RAIZ)) {
  if (extname(nome) !== ".md") continue;
  const texto = readFileSync(join(RAIZ, nome), "utf8");
  // Só tokens em crases: hashes reais podem ser 7 dígitos puros
  // (ex.: 9408396), e sem a crase qualquer decimal de 7 casas viraria
  // falso positivo.
  for (const [, hash] of texto.matchAll(/`([0-9a-f]{7})`/g)) {
    hashesCitados.add(hash);
  }
}
for (const hash of hashesCitados) {
  try {
    execFileSync("git", ["cat-file", "-e", `${hash}^{commit}`], {
      cwd: RAIZ,
      stdio: "ignore",
    });
  } catch {
    falhas.push(`Hash — \`${hash}\` é citado na documentação e não resolve.`);
  }
}

/* ---------------------------------------------------------------- */
/* 4. "N portas, M adaptadores" da composição                        */
/* ---------------------------------------------------------------- */

const principal = readFileSync(join(RAIZ, "src/principal.js"), "utf8");
const narrado = principal.match(/(\d+) portas, (\d+) adaptadores/);

const portasReais = readdirSync(join(RAIZ, "src/portas")).filter(
  (nome) => extname(nome) === ".js",
).length;

const classesDeAdaptador = [
  ...principal.matchAll(/import \{ (\w+) \} from "\.\/adaptadores\//g),
].map(([, nome]) => nome);
const adaptadoresInstanciados = classesDeAdaptador.filter((nome) =>
  new RegExp(`new ${nome}\\b`).test(principal),
).length;

if (!narrado) {
  falhas.push('Composição — "N portas, M adaptadores" não encontrado.');
} else {
  const [, portasNarradas, adaptadoresNarrados] = narrado.map(Number);
  if (portasNarradas !== portasReais) {
    falhas.push(
      `Composição — narra ${portasNarradas} portas; src/portas tem ${portasReais}.`,
    );
  }
  if (adaptadoresNarrados !== adaptadoresInstanciados) {
    falhas.push(
      `Composição — narra ${adaptadoresNarrados} adaptadores; ` +
        `a composição instancia ${adaptadoresInstanciados}.`,
    );
  }
}

/* ---------------------------------------------------------------- */
/* Veredito                                                          */
/* ---------------------------------------------------------------- */

console.log("Auditoria das afirmações — o projeto contra o próprio discurso");
console.log(`  testes executados: ${executados}`);
console.log(`  hashes citados: ${hashesCitados.size}`);
console.log(`  portas: ${portasReais} · adaptadores: ${adaptadoresInstanciados}`);

if (falhas.length === 0) {
  console.log("✅ Todas as afirmações auditadas conferem.");
} else {
  console.error(`❌ ${falhas.length} afirmação(ões) não conferem:`);
  for (const falha of falhas) {
    console.error(`   - ${falha}`);
  }
  process.exit(1);
}
