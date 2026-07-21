/*********************************************************************
 * DOMAIN · MoonState
 * -------------------------------------------------------------------
 * Value object: o estado da lua em um ponto do ciclo.
 * O domínio não conhece HTML, CSS ou DOM.
 *********************************************************************/

export class MoonState {
  constructor(illuminatedFraction, waxing, cycleDay) {
    this.illuminatedFraction = illuminatedFraction;
    this.waxing = waxing;
    this.cycleDay = cycleDay;
  }
}
