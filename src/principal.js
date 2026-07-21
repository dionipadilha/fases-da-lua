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
import { RenderizadorAlternavel } from "./adaptadores/renderizador-alternavel.js";
import { SeletorDeRenderizador } from "./adaptadores/seletor-de-renderizador.js";
import { ControleDeslizanteDOM } from "./adaptadores/controle-deslizante-dom.js";
import { AnunciadorAria } from "./adaptadores/anunciador-aria.js";
import { AnunciadorConsole } from "./adaptadores/anunciador-console.js";
import { AnunciadorComposto } from "./adaptadores/anunciador-composto.js";
import { AtalhosDeTeclado } from "./adaptadores/atalhos-de-teclado.js";
import { AnimacaoDoCiclo } from "./adaptadores/animacao-do-ciclo.js";
import { ControlesDaAnimacao } from "./adaptadores/controles-da-animacao.js";
import { SeletorDeHemisferio } from "./adaptadores/seletor-de-hemisferio.js";
import { CONFIGURACAO } from "./configuracao.js";

console.info("🌙 Fases da Lua — iniciando…");

// Pontos representativos das 8 fases — vindos do painel de ajustes.
const PONTOS_DAS_FASES = CONFIGURACAO.fases.pontos;

const calculadora = new CalculadoraDaLua();

const servicoDeFases = new ServicoDeFases();

const elementoDaSombra = document.querySelector(".sombra");
const elementoDoCanvas = document.getElementById("sombra-canvas");
const elementoDoNome = document.getElementById("nome");

// O datalist do controle nasce dos mesmos pontos — fim do espelho
// manual com o HTML.
const datalist = document.getElementById("fases");
for (const posicao of PONTOS_DAS_FASES) {
  const opcao = document.createElement("option");
  opcao.value = Math.round(posicao * 100);
  const rotuloDaEscala = CONFIGURACAO.fases.rotulosDaEscala[posicao];
  if (rotuloDaEscala) {
    opcao.label = rotuloDaEscala;
  }
  datalist.appendChild(opcao);
}

// Estado inicial da UI lido do HTML (radios `checked`) — fonte única:
// trocar o padrão custa um atributo, não dois arquivos.
const hemisferioInicial =
  document.querySelector('input[name="hemisferio"]:checked')?.value ?? "sul";
const renderizadorInicial =
  document.querySelector('input[name="renderizador"]:checked')?.value ??
  "canvas";

const renderizadorGradiente = new RenderizadorDaLuaDOM(
  elementoDaSombra,
  elementoDoNome,
  hemisferioInicial,
);

const renderizadorCanvas = new RenderizadorCanvasDaLua(
  elementoDoCanvas,
  elementoDoNome,
  hemisferioInicial,
);

// Strategy: um renderizador ativo por vez, trocável na página. O
// padrão vem do radio `checked` no HTML (hoje: canvas — decisão
// tomada de olho no A/B da Fase 4 do PLANO).
const renderizador = new RenderizadorAlternavel(
  { gradiente: renderizadorGradiente, canvas: renderizadorCanvas },
  renderizadorInicial,
);
elementoDaSombra.hidden = renderizadorInicial !== "gradiente";
elementoDoCanvas.hidden = renderizadorInicial !== "canvas";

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

// Renderizador é estratégia de apresentação: gradiente (declarativo,
// aproximação suave) ou canvas (imperativo, terminador exato).
const seletorDeRenderizador = new SeletorDeRenderizador(
  document.querySelectorAll('input[name="renderizador"]'),
  (nome) => {
    console.info(`Renderizador: ${nome}`);
    renderizador.usar(nome);
    elementoDaSombra.hidden = nome !== "gradiente";
    elementoDoCanvas.hidden = nome !== "canvas";
    atualizarLua.executar(controle.posicao());
  },
);
seletorDeRenderizador.vincular();

// Animação do ciclo — duração no painel de ajustes.
const animacao = new AnimacaoDoCiclo(
  controle,
  (cb) => requestAnimationFrame(cb),
  CONFIGURACAO.animacao.duracaoDoCicloMs,
);

const controlesDaAnimacao = new ControlesDaAnimacao(
  document.getElementById("animar"),
  elementoDoControle,
  animacao,
);
controlesDaAnimacao.vincular();

console.info("Composição concluída: domínio puro, 3 portas, 12 adaptadores");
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
