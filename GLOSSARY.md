# Glossário — a língua ubíqua do Fases da Lua

Este documento é a **fonte de verdade do vocabulário**. Os nomes no código
derivam daqui; divergência entre código e glossário é bug de nomenclatura.
Cada conceito tem exatamente um termo em português (conversa, testes,
comentários) e um identificador em inglês (código).

## Conceitos do domínio

| Termo | No código | Definição |
|-------|-----------|-----------|
| **Posição no ciclo** | `position` | Tempo normalizado do mês sinódico: `0` = lua nova, `0.5` = lua cheia, `1` = lua nova de novo. É o que o controle deslizante move e a animação avança. *Nunca* chamar de "fração" (colide com fração iluminada) nem de "value" (não diz nada). |
| **Fração iluminada** | `illuminatedFraction` | Porção do disco visível que está iluminada, `(1 − cos(2π·position)) / 2`. Derivada da posição, muda devagar perto de nova/cheia e rápido nos quartos. Termo reservado: "fração" refere-se sempre a ela. |
| **Crescente / Minguante** | `waxing` (`true`/`false`) | Metade do ciclo: a iluminação está aumentando ou diminuindo. Decide o lado iluminado na apresentação. |
| **Dia do ciclo** | `cycleDay` | Dia inteiro dentro do mês sinódico, `floor(position · SYNODIC_DAYS)`, de 0 a 29. |
| **Mês sinódico** | `SYNODIC_DAYS` = 29.5 | Duração média do ciclo lunar em dias. Única constante astronômica do projeto. |
| **Estado da lua** | `MoonState` | Value object com a posição já interpretada: fração iluminada + lado + dia. É o que circula pelas camadas — a posição bruta não passa do calculator. |
| **Fase** | — | Um dos 8 segmentos nomeados do ciclo (Lua Nova, Lua Crescente, Quarto Crescente, Gibosa Crescente, Lua Cheia, Gibosa Minguante, Quarto Minguante, Lua Minguante). |
| **Nome da fase** | `phaseName` | A string pura em português (ex.: `"Lua Cheia"`), sem glifo — como a fase aparece é decisão da apresentação. |

## Papéis (portas)

| Termo | No código | Definição |
|-------|-----------|-----------|
| **Entrada do ciclo** | `CycleInputPort` | Contrato de quem informa e move a posição: `bind(callback)`, `position()`, `set(position)`. Nomeada pelo papel, não pelo widget. |
| **Renderer** | `MoonRendererPort` | Contrato de quem exibe o estado da lua: `render(moon, phaseName)`. |
| **Anunciador** | `PhaseAnnouncerPort` | Contrato de quem anuncia a fase a quem não vê a lua: `announce(phaseName)`. O verbo é o papel. |
| **Driver** | — | Qualquer adapter que *dirige* a entrada do ciclo em vez de implementá-la: teclado, animação. Dependem da porta, nunca do adapter concreto. |

## Apresentação

| Termo | No código | Definição |
|-------|-----------|-----------|
| **Hemisfério** | `hemisphere` (`"sul"`/`"norte"`) | Ponto de vista do observador; espelha o lado iluminado e os glifos. Padrão `"sul"`. Configuração do renderer — o domínio não o conhece. |
| **Glifo** | `PHASE_GLYPHS` | O emoji da fase, escolhido pela apresentação conforme o hemisfério (no Sul: 🌒↔🌘, 🌓↔🌗, 🌔↔🌖). |
| **Sombra** | `.sombra` / `shadowFor()` | A camada que pinta a fase sobre o disco: gradientes de elipse ancorados no limbo. |
| **Limbo** | `litEdge` / `darkEdge` | A borda do disco lunar; a elipse de luz ancora no limbo iluminado (crescentes) e a de sombra no escuro (gibosas). |
| **Pontos de fase** | `PHASE_SNAP_POINTS` | Posições representativas das 8 fases (0, 0.13, …, 1) — os saltos de `[`/`]` e as marcas do `datalist#fases`. Espelhados manualmente entre `main.js` e o HTML. |
| **Escala** | `.escala` | A linha 🌑 🌕 🌑 sob o controle: a forma do ciclo em relance. |
| **Aviso** | `.aviso` | Mensagem de diagnóstico revelada só quando os módulos falham (ex.: `file://`). |

## Convenções transversais

- **Bilinguismo deliberado**: identificadores de código em inglês; tudo que é
  voltado a pessoas em português — strings do domínio, ids/classes de HTML e
  CSS, nomes de teste, comentários e este glossário.
- **Tolerâncias numéricas** (três políticas, três camadas):
  `EPSILON = 1e-9` nas fronteiras de fase (domínio); `1e-6` nos saltos de
  teclado (driver); arredondamento a 6 casas + `toFixed(2)` nos gradientes
  (apresentação). Motivo permanente: IEEE 754 — `Math.cos(π/2) ≈ 6e-17`.
- **Um interpretador só**: apenas o `MoonCalculator` lê a posição bruta;
  todas as outras camadas recebem `MoonState` ou `phaseName`.
