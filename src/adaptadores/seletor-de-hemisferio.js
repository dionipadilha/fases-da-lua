/*********************************************************************
 * ADAPTADOR · SeletorDeHemisferio
 * -------------------------------------------------------------------
 * Traduz o grupo de radios em uma escolha de hemisfério. O que fazer
 * com a escolha é decisão de quem compõe (aoEscolher injetado).
 *********************************************************************/

export class SeletorDeHemisferio {
  /** @param {(hemisferio: string) => void} aoEscolher recebe "sul" ou "norte" */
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
