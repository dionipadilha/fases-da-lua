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
    const moon = this.calculator.calculate(value);

    const phase = this.phaseService.getName(value);

    this.renderer.render(moon, phase);
  }
}
