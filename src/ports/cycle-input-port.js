/*********************************************************************
 * PORT · CycleInputPort
 * -------------------------------------------------------------------
 * Contrato de entrada: qualquer controle capaz de informar e mover a
 * posição no ciclo lunar. Nomeada pelo papel, não pelo widget — um
 * slider, um campo de data ou um timer podem implementá-la.
 *********************************************************************/

export class CycleInputPort {
  /** @param {(position: number) => void} callback recebe a posição 0-1 a cada interação */
  bind(callback) {
    throw new Error("Método bind() não implementado.");
  }

  /** @returns {number} posição atual no ciclo, 0-1 */
  position() {
    throw new Error("Método position() não implementado.");
  }

  /** @param {number} position nova posição 0-1; dispara o mesmo fluxo do input manual */
  set(position) {
    throw new Error("Método set() não implementado.");
  }
}
