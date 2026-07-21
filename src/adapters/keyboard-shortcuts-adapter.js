/*********************************************************************
 * ADAPTER · KeyboardShortcutsAdapter
 * -------------------------------------------------------------------
 * Adapter de entrada que dirige qualquer SliderInputPort (recebida
 * por injeção — não importa nenhuma implementação concreta):
 * [ e ] saltam entre fases, R volta à lua cheia.
 *********************************************************************/

export class KeyboardShortcutsAdapter {
  constructor(sliderInput, snapPoints, target) {
    this.sliderInput = sliderInput;
    this.snapPoints = snapPoints;
    this.target = target;
  }

  bind() {
    this.target.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      this.handle(event.key);
    });
  }

  handle(key) {
    if (key === "]") {
      this.jump(+1);
    } else if (key === "[") {
      this.jump(-1);
    } else if (key === "r" || key === "R") {
      this.sliderInput.set(0.5);
    }
  }

  jump(direction) {
    // Tolerância evita repetir o ponto atual por ruído de float.
    const current = this.sliderInput.value();

    const target =
      direction > 0
        ? this.snapPoints.find((p) => p > current + 1e-6)
        : [...this.snapPoints].reverse().find((p) => p < current - 1e-6);

    if (target !== undefined) {
      this.sliderInput.set(target);
    }
  }
}
