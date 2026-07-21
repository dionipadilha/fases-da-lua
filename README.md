# 🌕 Fases da Lua

> Pequeno o suficiente para caber inteiro na cabeça; denso o suficiente para que
> tudo que importa em software esteja dentro dele.

Um slider, uma lua, um nome de fase. Parece trivial — e essa impressão é o ponto
de partida: **complexidade de superfície e profundidade de problema são eixos
independentes**. Este repositório é um laboratório de engenharia de software em
JavaScript puro, zero dependências, onde as mesmas forças que atuam em sistemas
grandes — acoplamento, fronteiras, ponto flutuante, concorrência de intenção,
acessibilidade, modos de falha — aparecem isoladas, visíveis e testadas.

O vocabulário canônico do projeto — termos, invariantes e convenções de
nomenclatura — vive no [GLOSSARY.md](GLOSSARY.md); os nomes do código derivam
de lá.

## Executar

```bash
npm start          # servidor estático em node:http — abra http://localhost:8000
npm test           # 36 testes com node:test — sem navegador, sem bibliotecas
```

ES modules não carregam via `file://`; por isso o servidor. Na página: arraste o
controle; `[` e `]` saltam entre fases; `R` volta à lua cheia; ▶ anima o ciclo
(~12 s por mês sinódico); o hemisfério espelha o lado iluminado (padrão **Sul**,
como se vê do Brasil).

## O que parece × o que é

| Parece | É |
|--------|---|
| Uma fórmula de uma linha | **Modelagem de domínio — e física.** O valor bruto do controle (0–100) e o estado da lua (`MoonState`: fração, lado, dia) são coisas diferentes — um único ponto (`MoonCalculator`) interpreta o cru. E a fração segue a física real, `(1 − cos(2πv)) / 2`: muda devagar perto da lua nova e cheia, rápido nos quartos — a primeira versão usava uma onda triangular, e a troca custou uma linha no domínio. |
| Oito nomes de fase | **Fronteiras sob IEEE 754.** `Math.cos(π/2)` não é zero — é `~6e-17` — então os quartos produzem fração `0.49999999999999994`. Sem tolerância no domínio e arredondamento na apresentação, fases e geometria oscilariam. Um teste varre os 101 valores possíveis do slider contra a tabela histórica como oráculo de regressão — foi ele que provou que a troca de fórmula não moveu nenhuma fronteira. |
| Uma sombra bonita | **Geometria aplicada.** Crescente e gibosa exigem estratégias de gradiente opostas (elipse de luz no limbo iluminado × elipse de sombra no limbo escuro), trocando na metade do ciclo. O bug original — extremos ~69% iluminados — vive como teste de regressão. |
| Um toggle Sul/Norte | **Correção que depende do observador.** A crescente ilumina lados opostos conforme o hemisfério — requisito invisível até perguntar *quem olha*. A feature ainda expôs um defeito latente de camadas: os emojis (apresentação) moravam no domínio e contradiziam a lua espelhada. |
| Um botão ▶ | **Dois atores, um estado.** Relógio e usuário dirigem a mesma posição: arrastar pausa, saltos de teclado realocam a animação. O `requestAnimationFrame` é injetado — o tempo roda em Node com um agendador falso. |
| Um rótulo de texto | **Interface dupla.** A página tem duas UIs: a visual e a anunciada (`aria-live`, `aria-valuetext` com o nome puro, sem glifo verbalizado; `prefers-reduced-motion` oculta a animação). Mantê-las coerentes é o mesmo problema de manter dois clientes de uma API. |
| Uma página estática | **Modos de falha.** Módulos falham em silêncio via `file://`: a página nasce com conteúdo estático coerente e um aviso, revelado por CSS após 2 s, transforma falha muda em diagnóstico acionável (`npm start`). |

## Arquitetura

Hexagonal (Ports & Adapters). Dependências apontam sempre para dentro; o domínio
não conhece HTML, CSS ou DOM. Um conceito por arquivo, uma pasta por camada,
testes espelhando `src/`:

```
public/                           apresentação estática (index.html, style.css)
src/
  main.js                         composition root — só instancia e conecta
  domain/                         núcleo puro: moon-state, moon-calculator, phase-service
  ports/                          contratos (com JSDoc): moon-renderer-port,
                                  cycle-input-port, phase-announcer-port
  application/                    update-moon-use-case (zero imports — tudo injetado)
  adapters/                       um por responsabilidade: renderer, slider, aria,
                                  teclado, animação, botão da animação, hemisfério
server.js                         servidor de desenvolvimento (fora da arquitetura)
tests/                            espelho de src/ + helpers/ (fakes compartilhados)
```

| Camada | Pasta | Responsabilidade |
|--------|-------|------------------|
| Domínio | `src/domain/` | `MoonState` (value object), `MoonCalculator` (posição do ciclo → estado), `PhaseService` (estado → nome puro da fase; o emoji é decisão da apresentação) |
| Portas | `src/ports/` | `MoonRendererPort` e `PhaseAnnouncerPort` (saída — o que o caso de uso consome), `CycleInputPort` (entrada — o que os drivers dirigem); nomeadas pelo papel, não pelo widget |
| Aplicação | `src/application/` | `UpdateMoonUseCase` — orquestra cálculo, nome, renderização e anúncio; **zero imports**, tudo por injeção |
| Adapters | `src/adapters/` | `DOMMoonRenderer` (fração → gradiente CSS; hemisfério e emoji — espelhado no Sul: 🌒↔🌘 — como apresentação), `DOMSliderAdapter`, `AriaAnnouncerAdapter`, `KeyboardShortcutsAdapter` e `AnimationAdapter` (dirigem a **porta** `CycleInputPort`, não o adapter concreto), `AnimationControlsAdapter` e `HemisphereSelectorAdapter` (UI dos controles secundários) |
| Composição | `src/main.js` | Instancia e conecta tudo; nenhuma outra camada usa `new` entre camadas |

### Fluxo de dados

1. Evento `input` do slider → `DOMSliderAdapter` normaliza `0–100` para `0–1`
2. `UpdateMoonUseCase.execute(value)` → `MoonCalculator.calculate()` produz `MoonState { illuminatedFraction, waxing, cycleDay }`
3. `PhaseService.getName(moon)` resolve o nome puro ("Quarto Crescente")
4. `DOMMoonRenderer.render()` escolhe o glifo pelo hemisfério, pinta a camada `.sombra` e atualiza `#nome`
5. `AriaAnnouncerAdapter.describe()` expõe o nome em `aria-valuetext`

### A arquitetura faz previsões — e elas são testáveis

O valor do hexagonal não é estético; é **falsificável**. Este projeto fez duas
previsões e as cumpriu: o hemisfério e a animação — features de naturezas bem
diferentes — entraram cada uma como *um adapter novo + wiring*, com diff zero em
domínio, portas e aplicação. E a suíte inteira roda **sem navegador e sem
jsdom**: o caso de uso é testado com fakes de três linhas, a geometria CSS com
elementos falsos, o tempo com um agendador falso. Quando a arquitetura é real,
os testes ficam baratos; quando é decorativa, o mock vira arqueologia.

## Testes

```
tests/domain/         matemática do ciclo, dia sinódico, fronteiras das 8 fases,
                      varredura de equivalência dos 101 valores do slider
tests/ports/          contratos exigem implementação (métodos lançam erro)
tests/application/    orquestração com fakes (a prova da hexagonalidade)
tests/adapters/       geometria dos gradientes, glifos por hemisfério, atalhos,
                      animação com relógio falso, controles de UI,
                      regressão do bug original (~69% iluminado nos extremos)
tests/helpers/        fakes compartilhados das portas e do DOM
```

## A história como currículo

O git deste repositório registra o argumento central: cada commit removeu um
problema *real* de uma base que "já funcionava" — duplicação semântica no
domínio, fronteira instável por ponto flutuante, convenção de hemisfério
errada para o público, apresentação vazada no domínio, contrato de porta
misturando dois papéis, lógica sem teste no composition root. Nenhum desses
defeitos era visível na tela. Todos estavam lá.

É isso que este projeto quer demonstrar: a distância entre "funciona na demo" e
"é correto, testável e evolui sem medo" — a distância que constitui a
engenharia de software — não depende do tamanho do projeto.
