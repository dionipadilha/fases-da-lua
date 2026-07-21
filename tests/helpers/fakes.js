/*********************************************************************
 * FAKES COMPARTILHADOS
 * -------------------------------------------------------------------
 * Implementações mínimas das portas e do DOM para os testes rodarem
 * em Node puro — a prova viva da arquitetura hexagonal.
 *********************************************************************/

import { MoonRendererPort } from "../../src/ports/moon-renderer-port.js";
import { CycleInputPort } from "../../src/ports/cycle-input-port.js";
import { PhaseAnnouncerPort } from "../../src/ports/phase-announcer-port.js";

export const fakeEl = () => ({
  style: {},
  textContent: "",
  addEventListener() {},
});

export class FakeRenderer extends MoonRendererPort {
  render(moon, phaseName) {
    this.moon = moon;
    this.phase = phaseName;
  }
}

export class FakeAnnouncer extends PhaseAnnouncerPort {
  announce(phaseName) {
    this.announced = phaseName;
  }
}

export class FakeCycleInput extends CycleInputPort {
  constructor(initial = 0) {
    super();
    this.current = initial;
  }

  position() {
    return this.current;
  }

  set(position) {
    this.current = position;
  }
}

// Agendador falso: entrega os frames sob demanda, com timestamps
// controlados.
export class FakeScheduler {
  constructor() {
    this.queue = [];
  }

  schedule = (cb) => {
    this.queue.push(cb);
  };

  fire(time) {
    const cb = this.queue.shift();
    if (cb) cb(time);
  }
}
