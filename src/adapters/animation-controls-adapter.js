/*********************************************************************
 * ADAPTER · AnimationControlsAdapter
 * -------------------------------------------------------------------
 * UI da animação: o botão alterna play/pause e reflete o estado
 * (texto + aria-pressed); interação manual no controle do ciclo
 * pausa — o usuário assume o comando.
 *********************************************************************/

export class AnimationControlsAdapter {
  constructor(buttonElement, cycleElement, animation) {
    this.button = buttonElement;
    this.cycleElement = cycleElement;
    this.animation = animation;
  }

  bind() {
    this.button.addEventListener("click", () => {
      this.animation.toggle();
      this.sync();
    });

    this.cycleElement.addEventListener("input", () => {
      this.animation.stop();
      this.sync();
    });

    this.sync();
  }

  sync() {
    this.button.setAttribute("aria-pressed", String(this.animation.playing));
    this.button.textContent = this.animation.playing
      ? "⏸ Pausar"
      : "▶ Animar ciclo";
  }
}
