/*********************************************************************
 * PORTS
 * -------------------------------------------------------------------
 * Interfaces utilizadas pela aplicação.
 *********************************************************************/

export class MoonRendererPort {
  render() {
    throw new Error("Método render() não implementado.");
  }
}

export class SliderInputPort {
  bind() {
    throw new Error("Método bind() não implementado.");
  }

  value() {
    throw new Error("Método value() não implementado.");
  }
}
