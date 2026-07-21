/*********************************************************************
 * ADAPTADOR · AtalhosDeTeclado
 * -------------------------------------------------------------------
 * Adaptador de entrada que dirige qualquer PortaEntradaDoCiclo (recebida
 * por injeção — não importa nenhuma implementação concreta):
 * [ e ] saltam entre fases, R volta à lua cheia.
 *********************************************************************/

export class AtalhosDeTeclado {
  constructor(entradaDoCiclo, pontosDeFase, alvo) {
    this.entradaDoCiclo = entradaDoCiclo;
    this.pontosDeFase = pontosDeFase;
    this.alvo = alvo;
  }

  vincular() {
    this.alvo.addEventListener("keydown", (evento) => {
      if (evento.ctrlKey || evento.metaKey || evento.altKey) {
        return;
      }

      this.tratar(evento.key);
    });
  }

  tratar(tecla) {
    if (tecla === "]") {
      this.saltar(+1);
    } else if (tecla === "[") {
      this.saltar(-1);
    } else if (tecla === "r" || tecla === "R") {
      console.log("[Teclado] R → de volta à lua cheia");
      this.entradaDoCiclo.mover(0.5);
    }
  }

  saltar(direcao) {
    // Tolerância evita repetir o ponto atual por ruído de float.
    const atual = this.entradaDoCiclo.posicao();

    const alvo =
      direcao > 0
        ? this.pontosDeFase.find((p) => p > atual + 1e-6)
        : [...this.pontosDeFase].reverse().find((p) => p < atual - 1e-6);

    if (alvo !== undefined) {
      console.log(`[Teclado] salto de fase → posição ${alvo}`);
      this.entradaDoCiclo.mover(alvo);
    }
  }
}
