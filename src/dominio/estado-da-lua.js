/*********************************************************************
 * DOMINIO · EstadoDaLua
 * -------------------------------------------------------------------
 * Value object: o estado da lua em um ponto do ciclo.
 * O domínio não conhece HTML, CSS ou DOM.
 *********************************************************************/

export class EstadoDaLua {
  constructor(fracaoIluminada, crescente, diaDoCiclo) {
    this.fracaoIluminada = fracaoIluminada;
    this.crescente = crescente;
    this.diaDoCiclo = diaDoCiclo;
  }
}
