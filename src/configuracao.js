/*********************************************************************
 * CONFIGURAÇÃO — o painel de ajustes do simulador
 * -------------------------------------------------------------------
 * Regras de ouro:
 *   1. Este arquivo é FOLHA: não importa nada de ninguém.
 *   2. O DOMÍNIO nunca o lê — física não é ajuste (a lua não negocia
 *      o mês sinódico). Quem lê: a raiz de composição (que injeta) e
 *      o núcleo geométrico (verdades visuais compartilhadas).
 *   3. Só entra aqui o que se pode ajustar SEM entender as entranhas.
 *      Políticas de correção (tolerâncias numéricas) não são ajuste.
 *
 * Os outros dois painéis do projeto, cada um no seu meio nativo:
 *   - :root do estilo.css — identidade visual estática;
 *   - index.html — estado inicial da UI (radios `checked`).
 *********************************************************************/

export const CONFIGURACAO = {
  animacao: {
    // Duração de um mês sinódico completo na animação.
    duracaoDoCicloMs: 12000,
  },

  fases: {
    // Posições representativas das 8 fases (0-1): saltos de [ e ] e
    // marcas do datalist — que é gerado daqui no boot.
    pontos: [0, 0.13, 0.28, 0.41, 0.5, 0.58, 0.72, 0.87, 1],
    // Marcas com rótulo visível na régua do controle.
    rotulosDaEscala: { 0: "🌑", 0.5: "🌕", 1: "🌑" },
  },

  sombra: {
    // Cor/opacidade do véu de sombra — compartilhada pelos dois
    // renderizadores via núcleo geométrico (paridade por construção).
    cor: "rgba(0, 0, 0, 0.92)",
    // Abaixo/acima destas frações, o disco é tratado como totalmente
    // escuro/cheio (estética, não física) — logo AQUÉM das fronteiras
    // de nome (fracaoIluminadaEm(0.05) ≈ 0.024472 e
    // fracaoIluminadaEm(0.48) ≈ 0.996057), para o disco nunca ser
    // desenhado cheio sob "Gibosa" nem escuro fora de "Lua Nova".
    // A paridade nome↔sombra é garantida por teste de varredura, não
    // por import — este painel continua folha.
    limiarEscura: 0.0244,
    limiarCheia: 0.9961,
  },
};
