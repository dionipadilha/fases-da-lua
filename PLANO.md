# PLAN — Coexistência CSS + Canvas sobre um núcleo geométrico comum

**Status:** executado em 21/07/2026 — 6 commits, suíte verde em todos; ver lição 11 do APRENDIZADOS.
**Origem:** evolução do plano de migração para canvas — a decisão mudou de
*substituir* para *coexistir*, porque a comparação lado a lado demonstra mais
conceitos do que a troca.

---

## Contexto e justificativa

O projeto foi declarado terminado pela lição 10 do [APRENDIZADOS](APRENDIZADOS.md):
domínio fechado + arquitetura convergida. Esta mudança **reabre o projeto de
forma consciente**, com a seguinte resolução da tensão: o domínio *lunar*
continua fechado — o que pede esta mudança é o outro domínio do projeto, o
verdadeiro: **o currículo**. Núcleo funcional com dois consumidores reais,
strategy visível ao usuário e declarativo×imperativo lado a lado são forças
novas *do que o projeto ensina*, não do que ele simula. Quando o produto é a
aula, o backlog é o currículo. (Isto deve virar a lição 11 ao final.)

## Decisões de escopo (já tomadas)

1. **Coexistência permanente** — os dois renderizadores ficam; um toggle na
   página alterna entre eles.
2. **Padrão inicial: CSS/Gradiente** (status quo, risco zero); canvas como
   opt-in convida à exploração. *Revisto após o checklist visual da Fase 4:*
   o canvas venceu de olho — "fica muito mais real" — e virou o padrão; o
   gradiente permanece a um clique.
3. **O canvas substitui apenas a camada de sombra.** Disco, brilho e crateras
   continuam CSS. O `<canvas>` convive com o `div.sombra` (o inativo fica
   oculto), com `aria-hidden` — o significado já viaja pelos anunciadores.
4. **O rótulo continua DOM** (glifo + nome + dia não viram pixels).
5. **Borda do terminador**: decidida de olho na Fase 4 — e a diferença
   (gradiente suave × path exato) é parte da demonstração, não um defeito.

## Critérios de sucesso

- Suíte verde em **todo** commit; domínio, portas, aplicação e os
  adaptadores existentes intocados (a previsão hexagonal, pela quarta vez).
  *Errata pós-execução: eram 9 os adaptadores existentes, mas 8 ficaram
  intocados — o `RenderizadorDaLuaDOM` foi refatorado na Fase 1, como a
  própria fase descreve. A afirmação original superestimava o cumprimento.*
- Paridade visual verificada nos 9 pontos de fase × 2 hemisférios × 2
  renderizadores.
- Zero dependências novas (canvas 2D é plataforma).
- Acessibilidade intocada (anunciadores não sabem que a mudança existiu).

## Conceitos que a mudança demonstra

1. **Núcleo funcional / casca imperativa** — `geometriaDaFase()` com dois
   consumidores reais; decisão testada uma vez, tradução N vezes.
2. **Strategy ao vivo** — trocar a implementação da porta com o mouse e ver
   que nada mais pisca.
3. **Paridade por construção** — uma fonte de verdade geométrica; os
   renderizadores não têm *como* divergir na decisão, só na tradução.
4. **Declarativo × imperativo** — a mesma geometria virando string CSS num
   arquivo e chamadas de `ctx` no outro (~40 linhas cada).
5. **Aproximação × exatidão** — o gradiente aproxima o terminador; o canvas
   desenha a elipse exata (`b = R·|1 − 2·fracao|`). O flip mostra a diferença.
6. **Simetria de padrões sobre portas** — `AnunciadorComposto` (todos ao
   mesmo tempo) ganha o primo `RenderizadorAlternavel` (um de cada vez).

---

## Fases (cada uma termina verde e commitada)

### Fase 1 — Núcleo geométrico (~1h, risco baixo)

- Criar `src/adaptadores/geometria-da-fase.js`: função pura
  `geometriaDaFase(lua, hemisferio)` → `{ tipo: "escura"|"cheia"|"crescente"|"gibosa",
  largura, lado }`, absorvendo os limiares (0.02/0.98), o ramo em f = 0.5, o
  espelhamento por hemisfério e o arredondamento anti-ruído.
- Extrair `rotuloDaFase(lua, nomeDaFase, hemisferio)` (glifo + texto), puro e
  compartilhável.
- `RenderizadorDaLuaDOM` vira consumidor: a decisão sai; a serialização em
  gradiente fica.
- **Prova da fase:** os testes de string existentes passam sem alteração
  (refactor puro protegido pelo que já existe).

### Fase 2 — Testes migram para o núcleo (~45min, risco baixo)

- `testes/adaptadores/geometria-da-fase.teste.js`: os cenários geométricos
  (extremos, cheia, quartos × 2 hemisférios, gibosa 0.375, regressão dos
  ~69%) como asserções sobre **dados** — mais fortes que regex.
- O teste do renderizador DOM encolhe para fumaça de tradução (cada `tipo`
  vira o gradiente certo).

### Fase 3 — `RenderizadorCanvasDaLua` (~2h, risco médio — a fase crítica)

- Mesma forma de construção (`canvasElement, labelElement, hemisferio="sul"`).
- Sombra = semicírculo do lado escuro ± elipse do terminador (regra
  `evenodd`): soma da elipse nas crescentes, subtração nas gibosas.
- `devicePixelRatio` tratado uma vez na criação (disco fixo de 280px).
- Testes: 2–3 fumaças com contexto 2D dublê — aceitável porque a camada é
  tabela de tradução, não lógica.
- Atualizar `testes/auxiliares/dubles.js` e o **teste de composição**
  (`elementoFalso` ganha `getContext()` devolvendo contexto dublê) — o teste
  que pegou o bug do `vincular` precisa cobrir a nova fiação.

### Fase 4 — Verificação A/B visual (~45min, risco baixo)

- Chave provisória na raiz de composição (ex.: `?renderizador=canvas`).
- Checklist manual: 9 pontos × 2 hemisférios × 2 renderizadores; animação
  (▶, suavidade, adoção de saltos); `prefers-reduced-motion`; zoom/DPR.
- Decidir a política da borda do terminador (nítida realista × suavizada).

### Fase 5 — Toggle permanente + documentação (~1h30, risco baixo)

- `RenderizadorAlternavel`: implementa a `PortaRenderizadorDaLua`, delega ao
  renderizador ativo, expõe `usar(nome)`.
- `SeletorDeRenderizador` + radios discretos no HTML ("Sombra: Gradiente /
  Canvas"), no mesmo estilo do seletor de hemisfério; troca → re-render com a
  posição atual.
- Os dois elementos de sombra empilhados em `.lua`; classe CSS oculta o
  inativo.
- Remover a chave provisória da Fase 4.
- **Documentação como parte da entrega:** README (nova linha na tabela
  "parece × é": declarativo × imperativo; lista de adaptadores; contagem de
  testes), GLOSSARIO ("Núcleo geométrico", "Renderizador alternável"),
  APRENDIZADOS (lição 11: a reabertura pelo currículo + "facilitar ≠
  justificar" + paridade por construção).
- `graphify update` e verificação final.

---

## Riscos e mitigações

| Risco | Mitigação |
|-------|-----------|
| Diferença visual de borda entre os renderizadores | É demonstração, não defeito — decidir política na Fase 4 e documentar |
| Testes de canvas fracos (fumaça com dublê) | Toda a lógica vive no núcleo, testado como dado; a casca é tabela |
| Fiação nova quebrar só no navegador (déjà-vu do `vincular`) | Teste de composição atualizado na Fase 3, antes do toggle existir |
| Orçamento "cabe na cabeça" (+5 conceitos) | Preço aceito conscientemente pela justificativa curricular — registrado na lição 11 |

## Esforço estimado

| Fase | Conteúdo | Esforço |
|------|----------|---------|
| 1 | Núcleo geométrico | ~1h |
| 2 | Testes em dados | ~45min |
| 3 | Renderizador canvas + dublês | ~2h |
| 4 | A/B visual + borda | ~45min |
| 5 | Alternável + seletor + docs | ~1h30 |
| **Total** | 6 commits, todos verdes | **~6h** |

## O que não muda (a previsão, pela quarta vez)

`src/dominio/`, `src/portas/`, `src/aplicacao/`, e os adaptadores de entrada,
anúncio e controles. Se qualquer fase tocar essas camadas, a arquitetura
mentiu — e isso deve ser tratado como achado, não como ajuste.
