# PLANO — Correções da auditoria externa + fitness function das afirmações

**Status:** executado em 22/07/2026 — 10 commits, suíte e auditor verdes ao
fim de cada fase; ver lição 16 do APRENDIZADOS.
**Origem:** auditoria externa de 22/07/2026 (9 dimensões, verificação
adversarial, achados reproduzidos empiricamente antes de aceitos).

---

## Contexto e justificativa

O projeto está terminado por critério (lição 10) e a reabertura exige nomear a
força real (lição 11). Aqui são **duas**, nenhuma decorativa:

1. **Correção** — a auditoria confirmou defeitos observáveis: um crash
   reproduzível no servidor de dev (`GET /%zz` derruba o processo), 5 posições
   do slider (46, 47, 52, 53, 54) com rótulo "Gibosa" sobre disco desenhado
   totalmente cheio, o glifo verbalizado pelo canal `aria-live`, e
   identificadores em inglês no núcleo puro. Defeito confirmado não é
   decoração.
2. **Curricular** — a lição que o repositório ainda não tem: **afirmações
   autorreferentes são defeitos latentes invisíveis ao auditor interno** — o
   mesmo fenômeno da lição 4 ("dado na camada errada"), em outra camada: a do
   discurso. "Português em tudo" e "9 adaptadores intocados" sobreviveram a
   três passadas de conformidade porque nenhuma máquina as lia. A resposta
   estrutural (lição 9: fechar a classe, não a instância) é uma **fitness
   function das afirmações** — o discurso auditado no CI, como as fronteiras
   já são.

## Decisões de escopo (já tomadas)

1. **Canal de anúncio único** — `#nome` ganha `aria-hidden="true"`; o
   `aria-valuetext` (nome puro, sem glifo) vira o único canal anunciado —
   exatamente o que o README já declarava. Custo assumido: "dia X de 29" sai
   do anúncio; enriquecer o `valuetext` tocaria a porta do anunciador
   (recusado).
2. **Limiares de sombra alinhados às fronteiras de nome** — novos valores
   logo *aquém* das fronteiras (`0.0244` / `0.9961`), e a paridade garantida
   por **teste de varredura** (os 101 valores: `cheia ⇒ "Lua Cheia"`,
   `escura ⇒ "Lua Nova"`), não por import — o painel continua folha.
   Alinhamento perfeito é impossível com um único limiar: as fronteiras de
   nome são estritas de um lado só (sliders 48 e 52 têm a mesma fração e
   nomes diferentes). O resíduo aceito é uma lasca sub-pixel de sombra no
   slider 48 sob "Lua Cheia" — na fronteira, invisível; o contrário do
   defeito original (disco cheio sob "Gibosa"), que desaparece.
3. **Escopo real do idioma** — a varredura sistemática achou mais do que a
   análise: além de `limit`/`name`/`phase` no domínio, `calculator` na
   aplicação, `next` na animação, `phase` no dublê compartilhado, `prev` e os
   locais do oráculo nos testes. Tudo entra na correção; o auditor (v1) cobre
   `src/` — os testes são corrigidos juntos e protegidos pela própria suíte.
4. **Auditor em Node puro, zero dependências** — ao contrário do grafo
   (Python + graphifyy), roda em qualquer CI só com Node. Regra de detecção:
   identificadores *bare* e declarações `this.palavra =`, após remover
   strings e comentários — acesso `.propriedade` é uso de API, permitido.
5. **Lição 16 no APRENDIZADOS** — o ponto cego autorreferente, redigida ao
   final, citando os commits desta branch (que o próprio auditor então
   valida).

## Fases (cada uma termina verde e commitada)

### Fase 1 — O auditor de afirmações, nascendo vermelho (~1h30)

`ferramentas/auditar-afirmacoes.js` + `npm run afirmacoes` + terceiro job no
CI (com `fetch-depth: 0` — hashes antigos não existem em checkout raso).
Quatro checagens:

| # | Checagem | Hoje |
|---|----------|------|
| 1 | Identificadores em português em `src/` (denylist curada) | 🔴 `limit`/`name`/`phase`/`calculator`/`next` |
| 2 | Contagem de testes no README **e no comentário do ci.yml** == saída real de `node --test` | 🟢 49 == 49 — e mata o falso-verde: glob sem match → 0 ≠ 49 |
| 3 | Todo hash citado nos `.md` da raiz resolve (`git cat-file`) | 🟢 19/19 |
| 4 | "3 portas, N adaptadores" do console == contagens reais (adaptadores = classes instanciadas na composição) | 🟢 3 e 12 |

- **Commit A**: o auditor nasce e o vermelho observado fica registrado na
  mensagem — o fóssil.
- **Commit B**: renomeações (`limite`/`nome`/`fase`/`calculadora`/`proxima` +
  contrapartes nos testes e dublês); auditor verde. Push dos dois juntos.

### Fase 2 — Defeitos observáveis (~1h30)

- **Commit C**: `decodeURIComponent` para dentro do `try`; `URIError` → 400.
  Prova: repro manual no commit (`GET /%zz` → 400, servidor vivo). Teste
  automatizado exigiria refatorar o servidor — recusado (fora da
  arquitetura; elaboração, não fronteira).
- **Commit D**: `aria-hidden="true"` em `#nome`; README e GLOSSARIO passam a
  descrever o canal único.
- **Commit E**: limiares `0.0244`/`0.9961` no painel + teste de varredura
  nome↔sombra (os 101 valores) + contagens atualizadas.

### Fase 3 — Redes de segurança baratas (~1h30)

- **Commit F**: `definirHemisferio(hemisferio)` declarado na
  `PortaRenderizadorDaLua` (throw) + teste de contrato. Toca `src/portas/`
  deliberadamente — o PLANO anterior já deu o veredito para este caso: "se
  qualquer fase tocar essas camadas, deve ser tratado como achado". É o
  achado, sendo tratado: o contrato estava incompleto desde a feature de
  hemisfério.
- **Commit G**: `ultimaAplicada` inicializada com a posição atual em
  `iniciar()` — fecha a janela do primeiro quadro que ignora salto de
  teclado; dublê da entrada espelha a quantização em centésimos do adaptador
  real; testes correspondentes.
- **Commit H**: fumaça do ramo **crescente** no canvas — flag `anticlockwise`
  da elipse e direção do arco, nos dois hemisférios (a direção do bojo, hoje
  descoberta, fica travada).

### Fase 4 — Editorial + documentação como entrega (~45min)

- **Commit I**: errata no `PLANO.md` (9 → 8 adaptadores intocados);
  "ângulo de fase" → "elongação" no comentário da calculadora; uma linha
  documentando a assimetria `0.22↔0.8` como resíduo histórico; lição 16 no
  APRENDIZADOS.

## Critérios de sucesso

- Suíte verde em todo fim de fase; auditor verde ao final (nascendo vermelho
  na Fase 1, com o vermelho registrado).
- `GET /%zz` → 400 com o servidor vivo; sliders 46–54 com nome e desenho
  concordando; leitor de tela sem emoji e sem anúncio duplo.
- Zero dependências novas. Domínio e aplicação **sem mudança de
  comportamento** (renomeações internas, protegidas pelo oráculo e pela
  suíte); `src/portas/` tocada exatamente uma vez, como achado declarado.
- Cada commit narra o porquê.

## Riscos e mitigações

| Risco | Mitigação |
|-------|-----------|
| Denylist com falso positivo | Mínima e curada; acesso `.propriedade` é permitido; a falha imprime termo e arquivo |
| Limiar novo altera o visual das 5 posições | Lasca ~1,6% do disco, conferida de olho antes do commit (lição 13) |
| `aria-hidden` remove o "dia" do anúncio | Trade-off declarado; canal único é a promessa original do README |
| Hashes falham no CI por checkout raso | `fetch-depth: 0` no job do auditor |
| Editar um PLANO "status: executado" | Errata pontual e narrada — correção factual, não reescrita de história |

## O que não muda (recusas, lição 10)

Assimetria `0.22↔0.8` no código (só comentário — o oráculo a protege de
propósito); `EPSILON` (correto e barato, fica); "dia 0 de 29"; pico em
`posicao = 0.5` marcado minguante (inobservável); portas para os seletores de
rádio (decoração); TypeScript/lint externo (zero dependências é identidade);
`type`/`fn`/`callback` nos dublês que espelham assinaturas do DOM (vocabulário
de API, permitido pelo glossário).
