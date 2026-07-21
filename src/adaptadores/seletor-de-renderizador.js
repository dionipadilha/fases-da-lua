/*********************************************************************
 * ADAPTADOR · SeletorDeRenderizador
 * -------------------------------------------------------------------
 * Traduz o grupo de radios em uma escolha de renderizador. Espelho
 * proposital do SeletorDeHemisferio — a simetria é didática: dois
 * controles secundários, a mesma forma.
 *********************************************************************/

export class SeletorDeRenderizador {
  /** @param {(nome: string) => void} aoEscolher recebe "gradiente" ou "canvas" */
  constructor(radios, aoEscolher) {
    this.radios = radios;
    this.aoEscolher = aoEscolher;
  }

  vincular() {
    for (const radio of this.radios) {
      radio.addEventListener("change", () => {
        this.aoEscolher(radio.value);
      });
    }
  }
}
