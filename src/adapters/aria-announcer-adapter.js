/*********************************************************************
 * ADAPTER · AriaAnnouncerAdapter
 * -------------------------------------------------------------------
 * Implementação da PhaseAnnouncerPort para navegador: expõe o nome
 * da fase como aria-valuetext do controle, para leitores de tela
 * anunciarem "Lua Cheia" em vez do número bruto.
 *********************************************************************/

import { PhaseAnnouncerPort } from "../ports/phase-announcer-port.js";

export class AriaAnnouncerAdapter extends PhaseAnnouncerPort {
  constructor(element) {
    super();

    this.element = element;
  }

  announce(phaseName) {
    this.element.setAttribute("aria-valuetext", phaseName);
  }
}
