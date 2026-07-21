/*********************************************************************
 * PORTA · PortaEntradaDoCiclo
 * -------------------------------------------------------------------
 * Contrato de entrada: qualquer controle capaz de informar e mover a
 * posição no ciclo lunar. Nomeada pelo papel, não pelo widget — um
 * controle, um campo de data ou um timer podem implementá-la.
 *********************************************************************/

export class PortaEntradaDoCiclo {
  /** @param {(posicao: number) => void} callback recebe a posição 0-1 a cada interação */
  aoMudar(callback) {
    throw new Error("Método aoMudar() não implementado.");
  }

  /** @returns {number} posição atual no ciclo, 0-1 */
  posicao() {
    throw new Error("Método posicao() não implementado.");
  }

  /** @param {number} posicao nova posição 0-1; dispara o mesmo fluxo do input manual */
  mover(posicao) {
    throw new Error("Método mover() não implementado.");
  }
}
