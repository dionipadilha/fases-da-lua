/*********************************************************************
 * COMPOSITION ROOT
 * -------------------------------------------------------------------
 * Ponto único onde todas as dependências são conectadas — a única
 * parte do sistema que conhece todas as camadas.
 *********************************************************************/

import { CalculadoraDaLua } from "./dominio/calculadora-da-lua.js";
import { ServicoDeFases } from "./dominio/servico-de-fases.js";
import { AtualizarLua } from "./aplicacao/atualizar-lua.js";
import { RenderizadorDaLuaDOM } from "./adaptadores/renderizador-da-lua-dom.js";
import { ControleDeslizanteDOM } from "./adaptadores/controle-deslizante-dom.js";
import { AnunciadorAria } from "./adaptadores/anunciador-aria.js";
import { AtalhosDeTeclado } from "./adaptadores/atalhos-de-teclado.js";
import { AnimacaoDoCiclo } from "./adaptadores/animacao-do-ciclo.js";
import { ControlesDaAnimacao } from "./adaptadores/controles-da-animacao.js";
import { SeletorDeHemisferio } from "./adaptadores/seletor-de-hemisferio.js";

// Pontos representativos das 8 fases (espelhados no datalist #fases).
const PONTOS_DAS_FASES = [0, 0.13, 0.28, 0.41, 0.5, 0.58, 0.72, 0.87, 1];

const calculator = new CalculadoraDaLua();

const servicoDeFases = new ServicoDeFases();

const renderizador = new RenderizadorDaLuaDOM(
  document.querySelector(".sombra"),
  document.getElementById("nome"),
);

const elementoDoControle = document.getElementById("fase");

const controle = new ControleDeslizanteDOM(elementoDoControle);

const anunciador = new AnunciadorAria(elementoDoControle);

const atualizarLua = new AtualizarLua(
  calculator,
  servicoDeFases,
  renderizador,
  anunciador,
);

/*********************************************************************
 * STARTUP
 *********************************************************************/

controle.vincular((posicao) => {
  atualizarLua.executar(posicao);
});

const atalhos = new AtalhosDeTeclado(controle, PONTOS_DAS_FASES, document);
atalhos.vincular();

// Hemisfério é configuração do renderizador (apresentação), não do domínio.
const seletorDeHemisferio = new SeletorDeHemisferio(
  document.querySelectorAll('input[name="hemisferio"]'),
  (hemisferio) => {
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

atualizarLua.executar(controle.posicao());

// O simulador iniciou: o aviso de falha não é mais necessário.
document.getElementById("aviso")?.remove();
