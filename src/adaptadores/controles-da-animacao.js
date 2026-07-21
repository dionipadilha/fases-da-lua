/*********************************************************************
 * ADAPTADOR · ControlesDaAnimacao
 * -------------------------------------------------------------------
 * UI da animação: o botão alterna play/pause e reflete o estado
 * (texto + aria-pressed); interação manual no controle do ciclo
 * pausa — o usuário assume o comando.
 *********************************************************************/

export class ControlesDaAnimacao {
  constructor(buttonElement, elementoDoCiclo, animacao) {
    this.botao = buttonElement;
    this.elementoDoCiclo = elementoDoCiclo;
    this.animacao = animacao;
  }

  vincular() {
    this.botao.addEventListener("click", () => {
      this.animacao.alternar();
      this.sincronizar();
    });

    this.elementoDoCiclo.addEventListener("input", () => {
      this.animacao.parar("o usuário assumiu pelo arrasto");
      this.sincronizar();
    });

    this.sincronizar();
  }

  sincronizar() {
    this.botao.setAttribute("aria-pressed", String(this.animacao.animando));
    this.botao.textContent = this.animacao.animando
      ? "⏸ Pausar"
      : "▶ Animar ciclo";
  }
}
