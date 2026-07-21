/*********************************************************************
 * ADAPTER · AnimationAdapter
 * -------------------------------------------------------------------
 * Adapter de entrada dirigido pelo tempo: a cada frame avança a
 * posição no ciclo e a entrega à CycleInputPort — o mesmo caminho
 * do arrasto manual e dos atalhos, então sombra, nome, dia e
 * acessibilidade permanecem sincronizados de graça.
 *
 * O agendador é injetado (requestAnimationFrame no navegador, um
 * falso nos testes), então o adapter roda em Node puro.
 *********************************************************************/

export class AnimationAdapter {
  constructor(cycleInput, schedule, cycleMs) {
    this.cycleInput = cycleInput;
    this.schedule = schedule;
    this.cycleMs = cycleMs;
    this.playing = false;
  }

  start() {
    if (this.playing) {
      return;
    }

    this.playing = true;
    this.position = this.cycleInput.position();
    this.lastSet = null;
    this.lastTime = null;

    const frame = (time) => {
      if (!this.playing) {
        return;
      }

      if (this.lastTime !== null) {
        this.step(time - this.lastTime);
      }

      this.lastTime = time;
      this.schedule(frame);
    };

    this.schedule(frame);
  }

  stop() {
    this.playing = false;
  }

  toggle() {
    if (this.playing) {
      this.stop();
    } else {
      this.start();
    }
  }

  step(delta) {
    // Se o controle foi movido por fora (arrasto, atalhos), adota a
    // nova posição e continua o ciclo a partir dela.
    const external = this.cycleInput.position();
    if (this.lastSet !== null && external !== this.lastSet) {
      this.position = external;
    }

    this.position = (this.position + delta / this.cycleMs) % 1;

    // Só repinta quando a posição visível (centésimos) muda.
    const next = Math.round(this.position * 100) / 100;
    if (next !== this.lastSet) {
      this.cycleInput.set(this.position);
      this.lastSet = this.cycleInput.position();
    }
  }
}
