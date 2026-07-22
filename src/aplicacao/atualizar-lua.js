/*********************************************************************
 * APLICACAO · AtualizarLua
 * -------------------------------------------------------------------
 * Caso de uso. Não importa nada: recebe domínio e portas por injeção
 * — o desacoplamento máximo que a camada permite.
 *********************************************************************/

export class AtualizarLua {
  // anunciador é opcional: nem toda interface tem onde anunciar a fase.
  constructor(calculadora, servicoDeFases, renderizador, anunciador = null) {
    this.calculadora = calculadora;
    this.servicoDeFases = servicoDeFases;
    this.renderizador = renderizador;
    this.anunciador = anunciador;
  }

  executar(posicao) {
    // A calculadora é o único ponto que interpreta a posição bruta do
    // controle; daqui para baixo circula apenas o estado do domínio.
    const lua = this.calculadora.calcular(posicao);

    const nomeDaFase = this.servicoDeFases.nomear(lua);

    this.renderizador.renderizar(lua, nomeDaFase);

    if (this.anunciador) {
      this.anunciador.anunciar(nomeDaFase);
    }
  }
}
