/*********************************************************************
 * PORT · SliderInputPort
 * -------------------------------------------------------------------
 * Contrato de entrada: qualquer controle capaz de informar, mover e
 * descrever a posição no ciclo (0-1).
 *********************************************************************/

export class SliderInputPort {
  bind(callback) {
    throw new Error("Método bind() não implementado.");
  }

  value() {
    throw new Error("Método value() não implementado.");
  }

  set(fraction) {
    throw new Error("Método set() não implementado.");
  }

  describe(text) {
    throw new Error("Método describe() não implementado.");
  }
}
