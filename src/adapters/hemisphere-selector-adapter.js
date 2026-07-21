/*********************************************************************
 * ADAPTER · HemisphereSelectorAdapter
 * -------------------------------------------------------------------
 * Traduz o grupo de radios em uma escolha de hemisfério. O que fazer
 * com a escolha é decisão de quem compõe (onSelect injetado).
 *********************************************************************/

export class HemisphereSelectorAdapter {
  /** @param {(hemisphere: string) => void} onSelect recebe "sul" ou "norte" */
  constructor(radios, onSelect) {
    this.radios = radios;
    this.onSelect = onSelect;
  }

  bind() {
    for (const radio of this.radios) {
      radio.addEventListener("change", () => {
        this.onSelect(radio.value);
      });
    }
  }
}
