/*********************************************************************
 * DOMINIO · EstadoDaLua
 * -------------------------------------------------------------------
 * Value object: o estado da lua em um ponto do ciclo.
 * O domínio não conhece HTML, CSS ou DOM.
 *********************************************************************/

export class EstadoDaLua {
  constructor(fracaoIluminada, waxing, diaDoCiclo) {
    this.fracaoIluminada = fracaoIluminada;
    this.waxing = waxing;
    this.diaDoCiclo = diaDoCiclo;
  }
}
