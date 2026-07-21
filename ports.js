/*********************************************************************
 * PORTS
 * -------------------------------------------------------------------
 * Interfaces utilizadas pela aplicação.
 *********************************************************************/

export class MoonRendererPort {
  render(moon, phase) {
    throw new Error("Método render() não implementado.");
  }
}

export class SliderInputPort {
  bind(callback) {
    throw new Error("Método bind() não implementado.");
  }

  value() {
    throw new Error("Método value() não implementado.");
  }

  describe(text) {
    throw new Error("Método describe() não implementado.");
  }
}
