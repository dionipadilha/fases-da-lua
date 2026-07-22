/*********************************************************************
 * ADAPTADOR · AnimacaoDoCiclo
 * -------------------------------------------------------------------
 * Adaptador de entrada dirigido pelo tempo: a cada quadro avança a
 * posição no ciclo e a entrega à PortaEntradaDoCiclo — o mesmo caminho
 * do arrasto manual e dos atalhos, então sombra, nome, dia e
 * acessibilidade permanecem sincronizados de graça.
 *
 * O agendador é injetado (requestAnimationFrame no navegador, um
 * falso nos testes), então o adaptador roda em Node puro.
 *********************************************************************/

export class AnimacaoDoCiclo {
  constructor(entradaDoCiclo, agendar, duracaoDoCicloMs) {
    this.entradaDoCiclo = entradaDoCiclo;
    this.agendar = agendar;
    this.duracaoDoCicloMs = duracaoDoCicloMs;
    this.animando = false;
  }

  iniciar() {
    if (this.animando) {
      return;
    }

    this.animando = true;
    console.info(`▶ Animação iniciada — ciclo de ${this.duracaoDoCicloMs / 1000} s`);
    this.posicao = this.entradaDoCiclo.posicao();
    // Referência para detectar movimento externo. Nascer null deixava
    // o primeiro quadro cego a saltos entre o play e o 1º avanço — e
    // forçava uma repintura redundante na largada.
    this.ultimaAplicada = this.posicao;
    this.ultimoTempo = null;

    const quadro = (tempo) => {
      if (!this.animando) {
        return;
      }

      if (this.ultimoTempo !== null) {
        this.avancar(tempo - this.ultimoTempo);
      }

      this.ultimoTempo = tempo;
      this.agendar(quadro);
    };

    this.agendar(quadro);
  }

  parar(motivo = "") {
    if (!this.animando) {
      return;
    }

    this.animando = false;
    console.info(`⏸ Animação pausada${motivo ? ` — ${motivo}` : ""}`);
  }

  alternar() {
    if (this.animando) {
      this.parar();
    } else {
      this.iniciar();
    }
  }

  avancar(delta) {
    // Se o controle foi movido por fora (arrasto, atalhos), adota a
    // nova posição e continua o ciclo a partir dela.
    const externa = this.entradaDoCiclo.posicao();
    if (this.ultimaAplicada !== null && externa !== this.ultimaAplicada) {
      console.log(`Animação adotou movimento externo (posição ${externa})`);
      this.posicao = externa;
    }

    this.posicao = (this.posicao + delta / this.duracaoDoCicloMs) % 1;

    // Só repinta quando a posição visível (centésimos) muda.
    const proxima = Math.round(this.posicao * 100) / 100;
    if (proxima !== this.ultimaAplicada) {
      this.entradaDoCiclo.mover(this.posicao);
      this.ultimaAplicada = this.entradaDoCiclo.posicao();
    }
  }
}
