/*********************************************************************
 * APPLICATION · UpdateMoonUseCase
 * -------------------------------------------------------------------
 * Caso de uso. Não importa nada: recebe domínio e portas por injeção
 * — o desacoplamento máximo que a camada permite.
 *********************************************************************/

export class UpdateMoonUseCase {
  // announcer é opcional: nem toda interface tem onde anunciar a fase.
  constructor(calculator, phaseService, renderer, announcer = null) {
    this.calculator = calculator;
    this.phaseService = phaseService;
    this.renderer = renderer;
    this.announcer = announcer;
  }

  execute(value) {
    // O calculator é o único ponto que interpreta o valor bruto do
    // controle; daqui para baixo circula apenas o estado do domínio.
    const moon = this.calculator.calculate(value);

    const phase = this.phaseService.getName(moon);

    this.renderer.render(moon, phase);

    if (this.announcer) {
      this.announcer.describe(phase);
    }
  }
}
