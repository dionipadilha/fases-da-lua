# 🌕 Fases da Lua

Simulador interativo de fases da lua em **JavaScript puro, zero dependências**,
construído como demonstração didática de **arquitetura hexagonal (Ports & Adapters)**.

Mova o slider e a lua muda de fase — sombra desenhada com gradientes CSS, nome
da fase e dia do ciclo sinódico na tela, tudo anunciado também a leitores de
tela (`aria-live` + `aria-valuetext`). O hemisfério de observação é
configurável (padrão **Sul**: a crescente ilumina à esquerda, como se vê do
Brasil).

**Teclado:** setas ajustam aos poucos · `[` e `]` saltam entre as fases ·
`R` volta à lua cheia.

## Como executar

```bash
npm start          # servidor estático em node:http (ou: python -m http.server 8000)
```

Abra <http://localhost:8000>. ES modules não carregam via `file://`, por isso o servidor.

```bash
npm test           # testes com node:test — sem navegador, sem bibliotecas
```

## Arquitetura

Dependências apontam sempre para dentro; o domínio não conhece HTML, CSS ou DOM.
Um conceito por arquivo, uma pasta por camada, testes espelhando `src/`:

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
| Aplicação | `src/application/` | `UpdateMoonUseCase` — orquestra cálculo, nome e renderização; **zero imports**, tudo por injeção |
| Adapters | `src/adapters/` | `DOMMoonRenderer` (fração iluminada → gradiente CSS; hemisfério Sul/Norte e emoji da fase — espelhado no Sul: 🌒↔🌘 — como apresentação), `DOMSliderAdapter` (slider 0–100 → ciclo 0–1), `AriaAnnouncerAdapter` (`aria-valuetext`), `KeyboardShortcutsAdapter` e `AnimationAdapter` (dirigem a **porta** `CycleInputPort`, não o adapter concreto), `AnimationControlsAdapter` e `HemisphereSelectorAdapter` (UI dos controles secundários) |
| Composição | `src/main.js` | Instancia e conecta tudo; nenhuma outra camada usa `new` entre camadas |

### Fluxo de dados

1. Evento `input` do slider → `DOMSliderAdapter` normaliza `0–100` para `0–1`
2. `UpdateMoonUseCase.execute(value)` → `MoonCalculator.calculate()` produz `MoonState { illuminatedFraction, waxing }`
3. `PhaseService.getName(moon)` resolve o nome ("🌓 Quarto Crescente", …)
4. `DOMMoonRenderer.render()` pinta a camada `.sombra` e atualiza `#nome`
5. O caso de uso ainda descreve a fase no controle (`aria-valuetext`)

### Por que hexagonal?

Os testes provam o benefício: o caso de uso completo roda com um
`FakeRenderer` — **sem navegador, sem jsdom** — e até a geometria CSS é
testada com elementos falsos de três linhas. Trocar o renderer DOM por canvas
(ou terminal) não toca domínio nem aplicação.

## Testes

```
tests/domain/         matemática do ciclo, dia sinódico, limites das 8 fases,
                      varredura de equivalência dos 101 valores do slider
tests/ports/          contratos exigem implementação (métodos lançam erro)
tests/application/    orquestração com fakes (prova da hexagonalidade)
tests/adapters/       geometria CSS, normalização, set(), atalhos de teclado,
                      regressão do bug original (~69% iluminado nos extremos)
```
