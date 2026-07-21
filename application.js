/*********************************************************************
 * APPLICATION
 * -------------------------------------------------------------------
 * Caso de uso.
 *********************************************************************/

export class UpdateMoonUseCase {
  constructor(calculator, phaseService, renderer) {
    this.calculator = calculator;
    this.phaseService = phaseService;
    this.renderer = renderer;
  }

  execute(value) {
    // O calculator é o único ponto que interpreta o valor bruto do
    // controle; daqui para baixo circula apenas o estado do domínio.
    const moon = this.calculator.calculate(value);

    const phase = this.phaseService.getName(moon);

    this.renderer.render(moon, phase);
  }
}
