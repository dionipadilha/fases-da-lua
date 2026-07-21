/*********************************************************************
 * NÚCLEO GEOMÉTRICO · geometriaDaFase / rotuloDaFase
 * -------------------------------------------------------------------
 * Funções puras: EstadoDaLua + hemisfério → descrição agnóstica de
 * substrato. Toda a DECISÃO visual mora aqui — limiares, ramo
 * crescente/gibosa, espelhamento por hemisfério, glifos. Os
 * renderizadores (gradiente CSS, canvas) apenas TRADUZEM o dado.
 * Uma fonte de verdade, N tradutores: paridade por construção.
 *********************************************************************/

import { DIAS_SINODICOS } from "../dominio/calculadora-da-lua.js";
import { CONFIGURACAO } from "../configuracao.js";

// Verdade visual compartilhada pelos renderizadores (vinda do painel).
export const COR_DA_SOMBRA = CONFIGURACAO.sombra.cor;

// Glifo é apresentação: os emojis de fase são desenhados na convenção
// do norte; no sul, os pares assimétricos espelham (🌒↔🌘, 🌓↔🌗, 🌔↔🌖)
// para o ícone concordar com a lua renderizada.
const GLIFOS_DAS_FASES = {
  norte: {
    "Lua Nova": "🌑",
    "Lua Crescente": "🌒",
    "Quarto Crescente": "🌓",
    "Gibosa Crescente": "🌔",
    "Lua Cheia": "🌕",
    "Gibosa Minguante": "🌖",
    "Quarto Minguante": "🌗",
    "Lua Minguante": "🌘",
  },
  sul: {
    "Lua Nova": "🌑",
    "Lua Crescente": "🌘",
    "Quarto Crescente": "🌗",
    "Gibosa Crescente": "🌖",
    "Lua Cheia": "🌕",
    "Gibosa Minguante": "🌔",
    "Quarto Minguante": "🌓",
    "Lua Minguante": "🌒",
  },
};

/**
 * @returns {{tipo: "escura"|"cheia"} |
 *           {tipo: "crescente"|"gibosa", largura: number, ladoIluminado: "esquerda"|"direita"}}
 *   Em "crescente", largura é a da elipse de LUZ; em "gibosa", a da
 *   elipse de SOMBRA — ambas como fração do disco (0-0.5].
 */
export const geometriaDaFase = (lua, hemisferio) => {
  // Arredondar estabiliza a escolha de ramo contra ruído de float
  // (ex.: fração 0.5000000000000001 num quarto exato).
  const fracao = Math.round(lua.fracaoIluminada * 1e6) / 1e6;

  if (fracao <= CONFIGURACAO.sombra.limiarEscura) return { tipo: "escura" };
  if (fracao >= CONFIGURACAO.sombra.limiarCheia) return { tipo: "cheia" };

  // No norte a crescente ilumina à direita; no sul, espelhada.
  const iluminadaADireita =
    hemisferio === "norte" ? lua.crescente : !lua.crescente;
  const ladoIluminado = iluminadaADireita ? "direita" : "esquerda";

  if (fracao <= 0.5) {
    return { tipo: "crescente", largura: fracao, ladoIluminado };
  }

  return { tipo: "gibosa", largura: 1 - fracao, ladoIluminado };
};

export const rotuloDaFase = (lua, nomeDaFase, hemisferio) => {
  const glifos = GLIFOS_DAS_FASES[hemisferio] ?? GLIFOS_DAS_FASES.sul;
  const glifo = glifos[nomeDaFase];

  return `${glifo ? `${glifo} ` : ""}${nomeDaFase} · dia ${lua.diaDoCiclo} de ${Math.floor(DIAS_SINODICOS)}`;
};
