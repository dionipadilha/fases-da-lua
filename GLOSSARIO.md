# Glossário — a língua ubíqua do Fases da Lua

Este documento é a **fonte de verdade do vocabulário**. Os nomes no código
derivam daqui; divergência entre código e glossário é bug de nomenclatura.
O projeto fala **português em tudo** — código, testes, comentários e
documentação; só ficam em inglês as palavras-chave da linguagem
(`class`, `const`, …) e as APIs do navegador e do Node
(`addEventListener`, `setAttribute`, `aria-valuetext`, …).

## Conceitos do domínio

| Termo | No código | Definição |
|-------|-----------|-----------|
| **Posição no ciclo** | `posicao` | Tempo normalizado do mês sinódico: `0` = lua nova, `0.5` = lua cheia, `1` = lua nova de novo. É o que o controle deslizante move e a animação avança. *Nunca* chamar de "fração" (colide com fração iluminada). |
| **Fração iluminada** | `fracaoIluminada` | Porção do disco visível que está iluminada, `(1 − cos(2π·posicao)) / 2`. Derivada da posição, muda devagar perto de nova/cheia e rápido nos quartos. Termo reservado: "fração" refere-se sempre a ela. |
| **Crescente / Minguante** | `crescente` (`true`/`false`) | Metade do ciclo: a iluminação está aumentando ou diminuindo. Decide o lado iluminado na apresentação. |
| **Dia do ciclo** | `diaDoCiclo` | Dia inteiro dentro do mês sinódico, `floor(posicao · DIAS_SINODICOS)`, de 0 a 29. |
| **Mês sinódico** | `DIAS_SINODICOS` = 29.5 | Duração média do ciclo lunar em dias. Única constante astronômica do projeto. |
| **Estado da lua** | `EstadoDaLua` | Value object com a posição já interpretada: fração iluminada + lado + dia. É o que circula pelas camadas — a posição bruta não passa da calculadora. |
| **Fase** | — | Um dos 8 segmentos nomeados do ciclo (Lua Nova, Lua Crescente, Quarto Crescente, Gibosa Crescente, Lua Cheia, Gibosa Minguante, Quarto Minguante, Lua Minguante). |
| **Nome da fase** | `nomeDaFase` | A string pura (ex.: `"Lua Cheia"`), sem glifo — como a fase aparece é decisão da apresentação. |

## Papéis (portas)

| Termo | No código | Definição |
|-------|-----------|-----------|
| **Entrada do ciclo** | `PortaEntradaDoCiclo` | Contrato de quem informa e move a posição: `aoMudar(callback)`, `posicao()`, `mover(posicao)`. Nomeada pelo papel, não pelo widget. |
| **Renderizador** | `PortaRenderizadorDaLua` | Contrato de quem exibe o estado da lua: `renderizar(lua, nomeDaFase)`. |
| **Anunciador** | `PortaAnunciadorDeFase` | Contrato de quem anuncia a fase a quem não vê a lua: `anunciar(nomeDaFase)`. O verbo é o papel. |
| **Dirigente** | — | Qualquer adaptador que *dirige* a entrada do ciclo em vez de implementá-la: teclado, animação. Dependem da porta, nunca do adaptador concreto. |

## Apresentação

| Termo | No código | Definição |
|-------|-----------|-----------|
| **Hemisfério** | `hemisferio` (`"sul"`/`"norte"`) | Ponto de vista do observador; espelha o lado iluminado e os glifos. Padrão `"sul"`. Configuração do renderizador — o domínio não o conhece. |
| **Glifo** | `GLIFOS_DAS_FASES` | O emoji da fase, escolhido pela apresentação conforme o hemisfério (no Sul: 🌒↔🌘, 🌓↔🌗, 🌔↔🌖). |
| **Sombra** | `.sombra` / `#sombra-canvas` | A camada que pinta a fase sobre o disco — em canvas (terminador exato, padrão) ou em gradiente CSS, conforme o renderizador ativo. |
| **Núcleo geométrico** | `geometriaDaFase()` / `rotuloDaFase()` | Funções puras que decidem *o que* desenhar (`tipo`, `largura`, `ladoIluminado`; glifo + texto). Uma fonte de verdade, N tradutores: paridade por construção. |
| **Renderizador alternável** | `RenderizadorAlternavel` | Strategy sobre a porta do renderizador: delega ao ativo, `usar(nome)` troca. Primo do `AnunciadorComposto` (todos) — aqui, um por vez. |
| **Limbo** | `bordaIluminada` / `bordaEscura` | A borda do disco lunar; a elipse de luz ancora no limbo iluminado (crescentes) e a de sombra no escuro (gibosas). |
| **Pontos das fases** | `CONFIGURACAO.fases.pontos` | Posições representativas das 8 fases (0, 0.13, …, 1) — os saltos de `[`/`]` e as marcas do `datalist#fases`, que é **gerado** deles no boot (fim do espelho manual). |
| **Canal anunciado** | `aria-valuetext` | O único canal falado a leitores de tela: o nome puro da fase, sem glifo. O rótulo visível `#nome` é `aria-hidden` — um segundo canal falado verbalizaria o emoji e duplicaria cada anúncio. |
| **Escala** | `.escala` | A linha 🌑 🌕 🌑 sob o controle: a forma do ciclo em relance. |
| **Aviso** | `.aviso` | Mensagem de diagnóstico revelada só quando os módulos falham (ex.: `file://`). |

## Convenções transversais

- **Português em tudo**: identificadores, arquivos, pastas, testes (sufixo
  `.teste.js`), comentários e documentação. Identificadores **sem acentos**
  (`posicao`, `hemisferio`) — limitação pragmática de tooling; a grafia
  correta vive nos comentários e neste glossário. Termos de API permanecem
  como são (`callback`, `aria`, `DOM`).
- **Dublês de teste** (`testes/auxiliares/dubles.js`): implementações mínimas
  das portas para os testes rodarem em Node puro — `RenderizadorFalso`,
  `AnunciadorFalso`, `EntradaDoCicloFalsa`, `AgendadorFalso`.
- **Tolerâncias numéricas** (três políticas, três camadas):
  `EPSILON = 1e-9` nas fronteiras de fase (domínio); `1e-6` nos saltos de
  teclado (dirigente); arredondamento a 6 casas + `toFixed(2)` nos gradientes
  (apresentação). Motivo permanente: IEEE 754 — `Math.cos(π/2) ≈ 6e-17`.
- **Um interpretador só**: apenas a `CalculadoraDaLua` lê a posição bruta;
  todas as outras camadas recebem `EstadoDaLua` ou `nomeDaFase`.
- **Três painéis de configuração**, cada um no seu meio nativo:
  `src/configuracao.js` (comportamento — arquivo **folha**, o domínio nunca o
  lê; física não é ajuste, tolerâncias de correção não são ajuste), o `:root`
  do `estilo.css` (identidade visual estática) e o HTML (estado inicial da UI
  — os radios `checked`, lidos pela composição no boot). Espelho residual
  aceito e documentado: o atraso de 2 s do aviso vive no CSS e no script
  inline, que não pode importar módulos.
- **Console é infraestrutura**: só a raiz de composição, os adaptadores e o
  servidor falam com o console — domínio e aplicação, nunca. As mensagens
  narram **transições** (fase mudou, animação pausada, hemisfério trocado),
  não fluxo contínuo. O `AnunciadorConsole` entra pela mesma
  `PortaAnunciadorDeFase` do aria, combinado pelo `AnunciadorComposto`.
- **Afirmações auditadas**: o que o projeto afirma sobre si — idioma dos
  identificadores, contagem de testes, hashes citados, "N portas, M
  adaptadores" — é verificado por `ferramentas/auditar-afirmacoes.js`
  (`npm run afirmacoes`), no CI a cada push. Afirmação autorreferente sem
  guarda é defeito latente: nenhum auditor interno a lê, porque ela mora no
  quadro que ele habita.
