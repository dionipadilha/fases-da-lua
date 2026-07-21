/*********************************************************************
 * RAIZ DE COMPOSIÇÃO
 * -------------------------------------------------------------------
 * Ponto único onde todas as dependências são conectadas — a única
 * parte do sistema que conhece todas as camadas. Também é quem narra
 * a partida no console (console é infraestrutura).
 *********************************************************************/

import { CalculadoraDaLua } from "./dominio/calculadora-da-lua.js";
import { ServicoDeFases } from "./dominio/servico-de-fases.js";
import { AtualizarLua } from "./aplicacao/atualizar-lua.js";
import { RenderizadorDaLuaDOM } from "./adaptadores/renderizador-da-lua-dom.js";
import { RenderizadorCanvasDaLua } from "./adaptadores/renderizador-canvas-da-lua.js";
import { ControleDeslizanteDOM } from "./adaptadores/controle-deslizante-dom.js";
import { AnunciadorAria } from "./adaptadores/anunciador-aria.js";
import { AnunciadorConsole } from "./adaptadores/anunciador-console.js";
import { AnunciadorComposto } from "./adaptadores/anunciador-composto.js";
import { AtalhosDeTeclado } from "./adaptadores/atalhos-de-teclado.js";
import { AnimacaoDoCiclo } from "./adaptadores/animacao-do-ciclo.js";
import { ControlesDaAnimacao } from "./adaptadores/controles-da-animacao.js";
import { SeletorDeHemisferio } from "./adaptadores/seletor-de-hemisferio.js";

console.info("🌙 Fases da Lua — iniciando…");

// Pontos representativos das 8 fases (espelhados no datalist #fases).
const PONTOS_DAS_FASES = [0, 0.13, 0.28, 0.41, 0.5, 0.58, 0.72, 0.87, 1];

const calculadora = new CalculadoraDaLua();

const servicoDeFases = new ServicoDeFases();

const elementoDaSombra = document.querySelector(".sombra");
const elementoDoCanvas = document.getElementById("sombra-canvas");
const elementoDoNome = document.getElementById("nome");

const renderizadorGradiente = new RenderizadorDaLuaDOM(
  elementoDaSombra,
  elementoDoNome,
);

const renderizadorCanvas = new RenderizadorCanvasDaLua(
  elementoDoCanvas,
  elementoDoNome,
);

// Chave provisória (Fase 4 do PLANO.md): ?renderizador=canvas para A/B.
const usarCanvas =
  new URLSearchParams(globalThis.location?.search ?? "").get("renderizador") ===
  "canvas";

const renderizador = usarCanvas ? renderizadorCanvas : renderizadorGradiente;
elementoDaSombra.hidden = usarCanvas;
elementoDoCanvas.hidden = !usarCanvas;

const elementoDoControle = document.getElementById("fase");

const controle = new ControleDeslizanteDOM(elementoDoControle);

// Dois canais de anúncio pela mesma porta: leitores de tela e console.
const anunciador = new AnunciadorComposto([
  new AnunciadorAria(elementoDoControle),
  new AnunciadorConsole(),
]);

const atualizarLua = new AtualizarLua(
  calculadora,
  servicoDeFases,
  renderizador,
  anunciador,
);

/*********************************************************************
 * PARTIDA
 *********************************************************************/

controle.aoMudar((posicao) => {
  atualizarLua.executar(posicao);
});

const atalhos = new AtalhosDeTeclado(controle, PONTOS_DAS_FASES, document);
atalhos.vincular();

// Hemisfério é configuração do renderizador (apresentação), não do domínio.
const seletorDeHemisferio = new SeletorDeHemisferio(
  document.querySelectorAll('input[name="hemisferio"]'),
  (hemisferio) => {
    console.info(
      `Hemisfério: ${hemisferio} — lado iluminado e glifos espelhados`,
    );
    renderizador.definirHemisferio(hemisferio);
    atualizarLua.executar(controle.posicao());
  },
);
seletorDeHemisferio.vincular();

// Animação do ciclo: ~12s por mês sinódico.
const animacao = new AnimacaoDoCiclo(
  controle,
  (cb) => requestAnimationFrame(cb),
  12000,
);

const controlesDaAnimacao = new ControlesDaAnimacao(
  document.getElementById("animar"),
  elementoDoControle,
  animacao,
);
controlesDaAnimacao.vincular();

console.info("Composição concluída: domínio puro, 3 portas, 9 adaptadores");
console.table(
  PONTOS_DAS_FASES.map((posicao) => {
    const lua = calculadora.calcular(posicao);
    return {
      posicao,
      fase: servicoDeFases.nomear(lua),
      dia: lua.diaDoCiclo,
      "fração iluminada": Number(lua.fracaoIluminada.toFixed(3)),
    };
  }),
);

atualizarLua.executar(controle.posicao());

// O simulador iniciou: o aviso de falha não é mais necessário, e o
// script inline do index.html usa esta marca para diagnosticar falhas.
window.__luaIniciada = true;
document.getElementById("aviso")?.remove();
