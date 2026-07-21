/*********************************************************************
 * APPLICATION · UpdateMoonUseCase
 * -------------------------------------------------------------------
 * Caso de uso. Não importa nada: recebe domínio e portas por injeção
 * — o desacoplamento máximo que a camada permite.
 *********************************************************************/

export class UpdateMoonUseCase {
  // sliderInput é opcional: nem toda interface tem um controle a descrever.
  constructor(calculator, phaseService, renderer, sliderInput = null) {
    this.calculator = calculator;
    this.phaseService = phaseService;
    this.renderer = renderer;
    this.sliderInput = sliderInput;
  }

  execute(value) {
    // O calculator é o único ponto que interpreta o valor bruto do
    // controle; daqui para baixo circula apenas o estado do domínio.
    const moon = this.calculator.calculate(value);

    const phase = this.phaseService.getName(moon);

    this.renderer.render(moon, phase);

    if (this.sliderInput) {
      this.sliderInput.describe(phase);
    }
  }
}
