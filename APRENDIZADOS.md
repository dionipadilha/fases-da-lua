# Aprendizados — o que este projeto ensina, commit a commit

Quarta peça da documentação: o [README](README.md) diz *por que* o projeto
importa, o [GLOSSARIO](GLOSSARIO.md) diz *como falar* sobre ele, os testes
dizem *o que é verdade* — e este documento diz **o que ficou de lição**.

Cada lição aponta os commits que a evidenciam. O histórico é o curso;
`git show <hash>` é o exercício de cada capítulo.

---

## 1. Profundidade ≠ superfície

Um slider e uma lua contêm ~15 assuntos genuínos: física, ponto flutuante,
geometria, ponto de vista do observador, concorrência de intenção, interface
dupla, modos de falha. Complexidade de superfície e profundidade de problema
são eixos independentes — e estimamos a segunda pela primeira por hábito.

- **Evidência:** o repositório inteiro; a tese formalizada em `775ab97`.
- **Como reconhecer:** você chamou um sistema de "simples" olhando para a tela
  dele, não para as forças que ele absorve.

## 2. Arquitetura de verdade faz previsões falsificáveis

"Feature nova = um adaptador + conexão, zero mudanças no núcleo" — prevista e
cumprida três vezes, com features de naturezas diferentes: ponto de vista
(hemisfério), tempo (animação) e observabilidade (console).

- **Evidência:** `1e45e12`, `1f7ffbe`, `fef7b3c` — confira o diff: domínio,
  portas e aplicação intocados nos três.
- **Como reconhecer:** se a sua arquitetura nunca fez uma previsão que pudesse
  falhar, ela é decoração.

## 3. Um bom oráculo de regressão paga vários refactors

O teste que varre os 101 valores do slider contra a tabela histórica foi
escrito para proteger uma refatoração — e depois protegeu, sem se mover, a
troca completa da física do domínio, provando que nenhuma fronteira de fase
se deslocou.

- **Evidência:** criado em `d5f42e8`; segundo pagamento em `b41a444`.
- **Como reconhecer:** antes de refatorar, pergunte "qual teste provaria que o
  comportamento observável não mudou?" — e escreva-o primeiro.

## 4. Dado na camada errada é bug latente

Os emojis de fase moravam no domínio e nunca doeram — até a feature de
hemisfério chegar e o glifo contradizer a lua espelhada. Defeitos de
estratificação ficam invisíveis até que a feature certa os exponha; o sintoma
é uma mudança puramente visual exigindo tocar o domínio.

- **Evidência:** exposto por `1e45e12`, corrigido em `51b3f1c`.
- **Como reconhecer:** uma mudança de apresentação está bloqueada por código
  que "não deveria ter nada a ver com isso".

## 5. IEEE 754 não respeita o tamanho do projeto

`Math.cos(π/2)` não é zero — é `~6e-17`. O projeto precisou de três políticas
de tolerância, uma por camada: `EPSILON = 1e-9` nas fronteiras de fase
(domínio), `1e-6` nos saltos de teclado (dirigente), arredondamento +
`toFixed(2)` nos gradientes (apresentação).

- **Evidência:** `d5f42e8` (EPSILON), `cbd397b` (estabilização da
  apresentação — *antes* da física chegar), `b41a444` (os quartos produzindo
  `0.49999999999999994`).
- **Como reconhecer:** qualquer comparação de igualdade ou fronteira sobre
  números derivados de aritmética real.

## 6. Nomear é projetar

A análise semântica achou colisões reais: `fraction` nomeava dois conceitos
diferentes (posição e fração iluminada), `describe` contradizia o papel da
porta anunciadora, e o conceito central do sistema tinha três nomes. Um
glossário como fonte de verdade — na língua do time, até nos identificadores
— remove um custo de tradução invisível e permanente.

- **Evidência:** `c90e5ce` (glossário), `635c271` (portas nomeadas pelo
  papel), `d347986` (código obedece ao glossário), `efcbb44` (pt-BR integral).
- **Como reconhecer:** dois arquivos usam a mesma palavra para conceitos
  diferentes, ou o conceito mais importante do sistema se chama `value`.

## 7. Refactor mecânico quebra onde os testes não alcançam

A migração pt-BR por busca-e-substituição introduziu `controle.vincular(...)`
onde o método era `aoMudar()` — e derrubou a página. Regex não entende
semântica, e o erro caiu exatamente no ponto cego clássico das suítes: a raiz
de composição, que nenhum teste importava.

- **Evidência:** o bug nasce em `efcbb44`; a correção e o teste que o teria
  pego (importar `principal.js` com DOM dublê) chegam em `fef7b3c`.
- **Como reconhecer:** você vai renomear em massa sem ferramenta semântica e
  há código de fronteira (composição, bootstrap, config) fora da suíte.

## 8. Resiliência paga em tempo de projeto, não só em produção

O aviso "o simulador não iniciou" foi construído pensando em `file://`.
Semanas depois, capturou um bug *nosso* — o do refactor mecânico — e o
mostrou ao usuário real com diagnóstico acionável. Mecanismos de falha
protegem contra o futuro desconhecido, incluindo você mesmo.

- **Evidência:** construído em `2e763be`; o resgate documentado em `fef7b3c`.
- **Como reconhecer:** "esse tratamento de falha nunca vai disparar" — vai, e
  o autor do bug será você.

## 9. Um incidente completo cabe em miniatura

Detecção (o aviso na tela) → diagnóstico inicial errado (`file://`) →
causa-raiz (método renomeado errado na composição) → correção → **resposta
estrutural** (o teste de composição, para a classe inteira do problema, não
só a instância). O ciclo que times de produção praticam existe aqui inteiro,
legível em um diff.

- **Evidência:** `fef7b3c` — a mensagem do commit narra o ciclo.
- **Como reconhecer:** sua correção de bug fecha só a instância; pergunte que
  guarda estrutural fecharia a classe.

## 10. Saber parar é competência técnica

Tão importante quanto o que o projeto tem é o que ele recusou: barrels,
pastas `driving/driven`, porta formal de entrada, TypeScript — e, ao final, a
próxima feature. O critério que encerrou o desenvolvimento: **domínio fechado
+ arquitetura convergida = terminado**. A partir daí, adições não modelam
nada novo; remodelam o que existe. Isso tem nome: decoração.

- **Evidência:** este documento encerrou o desenvolvimento por decisão — e a
  reabertura posterior (lição 11) seguiu as regras do próprio critério.
- **Como reconhecer:** a próxima feature do backlog não corresponde a nenhuma
  força nova do domínio.

## 11. Quando o produto é a aula, o backlog é o currículo

O projeto foi reaberto conscientemente para a coexistência gradiente + canvas
sobre um núcleo geométrico comum — não por força do domínio lunar (que
continua fechado), mas do outro domínio do projeto, o verdadeiro: **o que ele
ensina**. A mudança demonstrou núcleo funcional com dois consumidores reais,
strategy visível ao usuário, declarativo × imperativo lado a lado, paridade
por construção e aproximação × exatidão no flip do seletor. A regra que a
tornou legítima: *facilitar ≠ justificar* — a justificativa precisa nomear a
força real que pede a mudança, e aqui a força era curricular, registrada em
plano (PLANO.md) antes do primeiro commit.

- **Evidência:** o PLANO.md aprovado antes da execução; as fases nos commits
  do núcleo geométrico ao seletor de renderizador — com domínio, portas e
  aplicação intocados, a previsão hexagonal cumprida pela quarta vez.
- **Como reconhecer:** você quer uma feature "porque agora ficou fácil".
  Pare e nomeie a força que a pede; se ela não existir em nenhum domínio do
  projeto (nem no curricular), é decoração.

## 12. A opção e o exercício têm preços diferentes

A porta é um contrato de opção: o *prêmio* (a abstração) é barato e já está
pago; o *preço de exercício* (cada implementação nova) vence na construção e
segue vencendo em testes e paridade para sempre. "Coexistir sem custo
adicional" confunde os dois. Corolários da escada CSS → SVG → canvas →
three.js, pensada até o fim antes de qualquer decisão: generalidade do
substrato não vira generalidade de simulações (o gargalo é o domínio, não o
pixel), e generalidade não usada é passivo, não ativo.

- **Evidência:** três recusas antes do sim; o sim só veio quando uma força
  real pagou o exercício — `96428e5` (o plano) e as fases `11b9d6e`…`1f2ad19`.
- **Como reconhecer:** "agora ficou fácil adicionar X" — fácil de *integrar*;
  pergunte quem paga a *propriedade* de X para sempre.

## 13. Decisões estéticas se tomam com os olhos — a arquitetura define o preço

Os testes garantem que a geometria está *correta*; "parece real" não é
propriedade que asserção capture. O A/B de renderizadores existiu para
viabilizar o julgamento humano — o dono olhou, o canvas venceu — e a
arquitetura cobrou de uma decisão estética o preço que ela merece: **uma
palavra** na composição.

- **Evidência:** `f9aa0ba` — o commit narra a decisão empírica.
- **Como reconhecer:** uma qualidade que você não consegue assertar (beleza,
  realismo, conforto) está sendo decidida sem instrumento de comparação — 
  construa o A/B antes de opinar.

## 14. Centralize paridade, não tudo — e configuração tem três meios nativos

O instinto "vamos agrupar os ajustes" tem uma versão boa e um anti-padrão. O
anti-padrão é o `config.js` deus-de-tudo que todas as camadas importam. A
versão boa tem curadoria e fronteiras: um painel **folha** (não importa nada),
que o **domínio nunca lê** (física não é ajuste; tolerâncias de correção não
são ajuste), contendo só o que se pode mexer sem entender as entranhas. E
"um local só" são, na verdade, três — cada natureza de ajuste no seu meio
nativo: comportamento no JS, identidade visual no `:root` do CSS, estado
inicial da UI no HTML (`checked`, lido pela composição).

- **Evidência:** `9c5bf41` — o painel, a morte de dois espelhos manuais
  (datalist gerado; estado inicial lido dos radios) e a cor da sombra que
  existia em 4 lugares e 2 formatos.
- **Como reconhecer:** o mesmo valor em N lugares que precisam concordar
  (centralize); ou uma constante usada uma vez sendo arrastada para longe do
  uso (não centralize — localidade vence).

## 15. Fronteiras cedo, elaborações sob demanda

O YAGNI se aplica a **elaborações**, não a **fronteiras**. O esqueleto
hexagonal existia no commit inicial — cinco arquivos, não vinte — e foi por
isso que cada mudança grande custou quase nada: física trocada em uma linha,
pt-BR sem tocar o desenho, quatro features em um adaptador cada. Fronteiras
custam pouco quando traçadas cedo e caríssimo quando traçadas tarde, porque
tarde significa redesenhar através do acoplamento acumulado. A "simplicidade"
da versão sem estrutura é um empréstimo com juros — simplicidade enganosa.

- **Evidência:** `9408396` (o esqueleto no estado inicial) e as quatro
  previsões cumpridas que dependeram dele.
- **Como reconhecer:** "vamos começar simples e estruturar depois" — pergunte
  se o que está sendo adiado é elaboração (adie) ou fronteira (não adie).

## 16. O ponto cego autorreferente — e a auditoria externa como força

Afirmações do projeto sobre si mesmo são defeitos latentes de uma classe
que o auditor interno não alcança: ele mora no quadro que as produziu.
"Português em tudo, até nos identificadores" e "9 adaptadores intocados"
eram falsas — e sobreviveram a três passadas de conformidade, ao diálogo
adversarial e à fitness function do grafo, porque nenhuma dessas guardas
*lia o discurso*. Quem as expôs foi uma auditoria externa, ignorando a
narrativa e rodando grep. É a lição 4 em outra camada: dado na camada
errada, discurso sem guarda — invisíveis até a força certa chegar. A
resposta estrutural (lição 9) transformou a classe inteira em código: o
auditor de afirmações (`npm run afirmacoes`), que nasceu vermelho de
propósito — a máquina reprovou o discurso antes de o código consertá-lo
— e roda no CI a cada push.

- **Evidência:** o auditor nascendo vermelho em `2008a23`; o verde em
  `7fa5a52`; a errata do PLANO e esta lição no mesmo commit que as
  registra.
- **Como reconhecer:** seu projeto afirma algo verificável sobre si — um
  número, uma convenção, uma promessa — e nenhuma máquina verifica. O
  corolário desconfortável: quanto mais preciso o discurso, mais caro
  cada erro dele; a precisão cobra guarda. E o convite: peça a auditoria
  que você não consegue fazer — a externa.

---

## Sobre o processo — a lição que quase escapa

A qualidade veio da **sequência de perguntas**, não das respostas: "devemos?"
antes de fazer; "explique" antes de "execute"; "pense comigo" para as teses;
e o desafio crítico ("concorda que não é um slider e uma bola?") que corrigiu
o próprio argumento do projeto. Regras do ciclo:

1. Toda fase termina com a suíte verde e um commit que narra o *porquê*.
2. Análise → proposta → aprovação → execução → explicação — nessa ordem.
3. Críticas ao próprio trabalho são registradas junto com o trabalho
   (trade-offs no glossário, recusas nas conversas, limitações no README).

### A defesa do processo — registrada e testada

Ao final, o autor defendeu o processo em três teses, e cada uma foi testada
contra a evidência do próprio repositório:

1. **"Estrutura adiada custa mais caro."** Sustentada — virou a lição 15.
2. **"Tudo que foi cedido, foi por argumentação, não imposição."** Sustentada
   pelo **critério do fóssil**: na capitulação, a objeção desaparece; na
   argumentação, a objeção **vira estrutura no resultado**. Confira: a objeção
   ao arquivo-deus virou as regras do painel; a objeção à coexistência virou o
   núcleo geométrico; a objeção à reabertura virou a lição 11. Cada "sim"
   carrega o fóssil de um "não". E é essa adversarialidade a trava de
   segurança da justificativa curricular — uma trava *procedural*, que vive
   enquanto o diálogo viver.
3. **"A simplicidade está na usabilidade."** Sustentada — é o princípio dos
   módulos profundos (interface simples, funcionalidade densa), e a página é o
   módulo mais profundo do projeto. Com a reformulação honesta para o segundo
   público (o leitor do código): o projeto não é mais "pequeno" — é
   **estratificado**: cabe na cabeça *uma camada por vez, com mapa*. O domínio
   sozinho é uma aula completa; depois as portas; depois um adaptador.

### O método era o do autodidata

As perguntas deste processo — interrogar o material até ele confessar,
desconfiar da resposta fácil, exigir o porquê antes do como — são a
disciplina de quem aprendeu engenharia lendo documentação. O primeiro leitor
do curso sempre existiu: **o autor**, escrevendo o material que o seu eu do
passado precisava. E o valor não esperou audiência: pelo princípio de Feynman
("o que não consigo criar, não entendo"), construir, defender, reabrir e
fechar por critério consolida o que nenhuma leitura consolida. A publicação
multiplica o valor; nunca foi a fonte dele.

O método é replicável em qualquer projeto. O artefato é desta lua; o
processo, não.
