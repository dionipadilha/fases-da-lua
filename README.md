# 🌕 Fases da Lua

Simulador interativo de fases da lua em **JavaScript puro, zero dependências**,
construído como demonstração didática de **arquitetura hexagonal (Ports & Adapters)**.

Mova o slider e a lua muda de fase — sombra desenhada com gradientes CSS, nome
da fase e dia do ciclo sinódico na tela, tudo anunciado também a leitores de
tela (`aria-live` + `aria-valuetext`).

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

```
index.html / style.css            apresentação estática
        │
     main.js                      composition root — única cola
        │
  adapters.js ── implementa ──▶  ports.js  ◀── usa ── application.js
  (DOM/navegador)                (contratos)               │
                                                      domain.js
                                                    (núcleo puro)
```

| Camada | Arquivo | Responsabilidade |
|--------|---------|------------------|
| Domínio | `domain.js` | `MoonState` (value object), `MoonCalculator` (posição do ciclo → estado), `PhaseService` (estado → nome da fase) |
| Portas | `ports.js` | `MoonRendererPort`, `SliderInputPort` — os contratos que a aplicação enxerga |
| Aplicação | `application.js` | `UpdateMoonUseCase` — orquestra cálculo, nome e renderização |
| Adapters | `adapters.js` | `DOMMoonRenderer` (fração iluminada → gradiente CSS), `DOMSliderAdapter` (slider 0–100 → ciclo 0–1, `aria-valuetext`), `KeyboardShortcutsAdapter` (atalhos `[` `]` `R`) |
| Composição | `main.js` | Instancia e conecta tudo; nenhuma outra camada usa `new` entre camadas |

### Fluxo de dados

1. Evento `input` do slider → `DOMSliderAdapter` normaliza `0–100` para `0–1`
2. `UpdateMoonUseCase.execute(value)` → `MoonCalculator.calculate()` produz `MoonState { illuminatedFraction, waxing }`
3. `PhaseService.getName(moon)` resolve o nome ("🌓 Quarto Crescente", …)
4. `DOMMoonRenderer.render()` pinta a camada `.sombra` e atualiza `#nome`
5. O caso de uso ainda descreve a fase no controle (`aria-valuetext`)

### Por que hexagonal?

Os testes provam o benefício: `tests/application.test.js` roda o caso de uso
completo com um `FakeRenderer` — **sem navegador, sem jsdom** — e
`tests/adapters.test.js` testa até a geometria CSS com elementos falsos de
três linhas. Trocar o renderer DOM por canvas (ou terminal) não toca domínio
nem aplicação.

## Testes

```
tests/domain.test.js        matemática do ciclo, limites das 8 fases,
                            varredura de equivalência dos 101 valores do slider
tests/application.test.js   orquestração com fakes (prova da hexagonalidade)
tests/adapters.test.js      geometria CSS, normalização, contratos das portas,
                            regressão do bug original (~69% iluminado nos extremos)
```
