# Changelog

Todas as mudancas relevantes deste projeto devem ser registradas aqui.

Este changelog comeca em 2026-06-06. Historico anterior nao foi
retrocatalogado; entradas futuras devem registrar mudancas confirmadas com data,
escopo, evidencias e lacunas quando existirem.

## [Unreleased] - 2026-07-28

- **Faxina do INDEX do tracker: 20 linhas R10 normalizadas — ISSUE-LOCAL-0062, executada e fechada (2026-12-30)**:
  as 20 linhas culpadas da classe R10 (`fechado ✅ data`, `**fechado** (commits)`,
  2 segmentos, prioridade com texto, link sem o id) foram migradas para a forma
  literal do schema (status no enum, prioridade P1|P2|P3, link = id, data/Trilho/commit
  preservados no título). Prova: validador — R10 no INDEX **20 → 0**; sentinela de
  não-piora verde (único achado novo = R4 esperado na ficha 0032, vizinho declarado
  pela decisão de 2026-12-20); PLAYBOOK --check FRESCO sem regenerar. O INDEX do
  tracker é gitignored — a prova mora no Trilho
  `.agents/PLAN-TASKS/2026-12-20-issue0062-tracker-index-enum.md` (ER-01..ER-09, todas
  exit 0) e em `.agents/TEMP/issue0062/` (INDEX.antes.md, base.json, a01/a04 JSON,
  a03.diff via comparação). Rito do dono cumprido: desenhista → mesa 3/3 REPROVAR
  (32→8 emendas... 8 itens) → guardião SEGURO EXECUTAR → executor.
  Lacunas declaradas: dívida pré-existente de outras classes segue (R5 101, R7 44,
  R9 39… — escopo desta era SÓ o R10 do INDEX); 0059 com R4 próprio (ficha fechada
  × INDEX aberto) fica para a janela dona; 32 linhas de tabela fora da forma literal
  = Trilho próprio se o dono quiser.
- **Cobertura de regressão L1–L3 — ISSUE-LOCAL-0046, executada e fechada (2026-12-23)**:
  L1: guia `docs/guides/testes-integracao-dex-memoria.md` documenta o comando opt-in
  que habilita os 4 testes de integração real com o dex-memoria (e o motivo de ficarem
  fora do CI, decisão do dono 2026-12-06), com anticorrosão 5/5 (3 controles internos).
  L2: 16 especificações de mutação dos Trilhos P e K reconstruídas e versionadas em
  `tools/mutacoes/` + comando local `npm run test:mutacoes` (base verde antes de cada
  lote): **16/16 PEGA exit 0**, com controles versionados (sobrevivente injetada = exit 1;
  sem ela = exit 0); vereditos congelados em
  `docs/architecture/ledger-evidence/2026-12-20-issue0046-cobertura-regressao/MUTACOES/`.
  L3: triagem dos 29 exports dos 7 módulos: **12/12 PEGA** (9 cobertos por consumidor —
  `RAZOES-L3.md`; 3 lacunas reais viraram testes diretos RED→GREEN — `RED-GREEN-L3.md`).
  Suíte integral pós-bloco: `npm run check` exit 0 — 121 arquivos, 1240 testes, 4 skipped
  (os mesmos 4 its opt-in do guia). Lacunas declaradas: defeito do `tools/mutacao-amostra.py`
  (rota `--espec` sem baseline) vira issue no tracker (comando do npm roda a base antes);
  pergunta ao dono: `npm run test:mutacoes` vira gate/CI?
- **Porteira S13 propaga a BRONCA-COM-CUSTO do verificador — ISSUE-LOCAL-0070, fechada (2026-12-23)**:
  `spt-kit/porteira-repertorio.mjs` concatena o stderr do `verificar-recibo.py`
  ao achado S13 (1 linha, antes do split/slice; o parse do JSON no stdout fica
  intocado) — a bronca-com-custo que o dex-testemunha (cura 0331 do registry)
  grita no stderr passa a chegar na cara do agente no rejeito, em vez de morrer
  no pipe. Teste de aceitação com stub que replica o grito real: RED 10/11 →
  GREEN 11/11. Lacunas: o ACTO 4 do E2E do registry promove a asserção dura
  quando esta cura pousar (aviso de volta enviado pela CAIXA-LAB); o modo
  humano do verificador (stdout) não muda.
- **`AGENTS.md` sem grafo datado como vivo (R9) — ISSUE-LOCAL-0053, fechada como MITIGADA (2026-12-20)**:
  a faixa gerada entre os marcadores `GRAPHIFY-LOCAL` passa a ter só a rota
  de descoberta para `.agents/GRAPHIFY/INDEX.md`, com 4 anotações de
  proveniência no INDEX (capturas históricas de 2026-07-29 e 2026-06-30);
  par `PLAYBOOK.md` + `PLAYBOOK.index.json` regenerado. Sem código de produto.
  Evidências: scan do padronizador sem linha R9 (antes 4); manifesto de 36 sha
  dos diretórios datados igual ao disco; Trilho com 22/22 ERs; rito de 3
  revisores + guardião; commit `c19eeabd` pela porta `fechar-git.ps1`; CI run
  `50642859736` success. Lacuna: cura MITIGADA — o scanner do registry
  regrava o bloco a cada rodada (ISSUE-LOCAL-0290 aberta no registry);
  `AGENTS.md` e `.agents/` são gitignored (o clone não vê a fonte do sha que o
  PLAYBOOK descreve — ISSUE-LOCAL-0056).
- **Emenda P1 do required check: `skipped` satisfaz a proteção — agregado ganha `if: always()` + falha explícita (2026-12-19, ISSUE-LOCAL-0058)**:
  revisão retroativa independente (revisor-5) REPROVOU o `7553bb7`: sem
  `if`, um need falho deixava o job agregado `check` **skipped**, e skipped
  SATISFAZ o required check (documentação GitHub: success, skipped e neutral
  contam) — falso verde na única barreira server-side; matrix vermelha
  deixaria merge normal passar sem `--admin`. Cura: `if: always()` no
  agregado + step que `exit 1` quando `needs['check-matrix'].result !=
  'success'` (só `always()` com echo também seria falso verde). Vigia novo
  `tests/issue-0058-agregado-skipped.test.ts` parseia a árvore YAML (regex
  crua casa comentário — defeito medido no ER-06 do trilho): RED 2F|1P →
  GREEN 4/4 com o vizinho 0014. Correções de papel: comentário do ci.yml
  (C-08→C-06), nota de supersessão no CAPACITY da 0058, régua do projeto
  descreve o agregado, memória local emendada.

- **Blocked encaminha oráculo/mentor: help_hint no next_required_action + linha TRAVOU no spt-kit (2026-12-18, ISSUE-LOCAL-0068)**:
  quando a mensagem fiscal carrega `regress_count > 0` (o executor já derrubou
  2+ no mesmo ponto), o `next_required_action` de `PPIRTV_FISCAL_BLOCKED` e o
  de `memory_required_but_empty` ganham `help_hint` com ≥2 encaminhamentos
  (oráculo do eixo + memória da casa), texto da constante-fonte única
  `BLOCKED_HELP_HINT` em `lang-utils` com a palavra do dono 18/12 ("TRAVOU?
  ... chame o oráculo do eixo ou mentor-documental; perguntas discriminantes
  fixadas antes de consultar"). Sem regresso: campo ausente (byte-igual).
  `spt-kit/MOLDE.md` ganha a linha TRAVOU no header e `GUIA.md` a seção
  "Travou?" — critério 2 da ficha (`rg travou MOLDE.md` ≥1 hit). Caso real:
  flow 5249_0001 do registry, ~1h de retries até o oráculo-clean-code
  resolver na 1a consulta. RED 3 falhas + caracterizações verdes; mutação
  paga; focais 55/55 em 6 suítes; audit strict 0; check integral exit 0.
  Vínculos: 0067 (reject tipado), 0066 (expected) — a classe
  "erro-que-ensina" agora cobre reject, expected E estado blocked.

- **Expected por mecanismo real para toda key de gate; provided_ignored visível (2026-12-13, ISSUE-LOCAL-0066)**:
  o fallback genérico do envelope ("forneca X no provided desta fase") ensinava
  mecanismo impossível para keys fora do mapa — sob GOAL oficial o provided é
  IGNORADO de propósito para o requisito `verdict` (só o `goal_verdict`
  canônico satisfaz), e `review_evidence_coherent`/`review_current` nem são
  campos de provided. Cura: constantes-fonte única em `src/lang-utils.ts`
  (`VERDICT_REQUIREMENT_EXPECTED`, `REVIEW_COHERENCE_EXPECTED`,
  `FLOW_SOURCE_EXPECTED_PREFIX`) + 3 entradas novas no `GATE_FIELD_EXPECTED` +
  regra por source para as 9 keys de flow; `providedIgnoredKeys` passa a
  descontar `evidence`/`verdict` do accepted (insistir nelas = ressalva
  `provided_ignored` visível no receipt). Motor (`src/flow-engine.ts`)
  intocado. RED 4 falhas reais antes da cura + mutação paga; focais 47/47 em 5
  suítes; audit-error-envelope --strict exit 0; check integral exit 0.
  Vinculada à 0065 (classe "erro que não ensina") e 0067 (padrão reject-que-
  encaminha).

- **Rejects do MCP encaminham fontes de solução gravadas (2026-12-13, ISSUE-LOCAL-0067)**:
  todo reject tipado cujo `code` tem entrada no mapa versionado
  `src/reject-forwarding.ts` carrega `fontes_de_solucao` (≥ 2 encaminhamentos:
  1 fonte de conhecimento gravado + 1 especialista — oráculo/mentor); code sem
  entrada sai byte-igual (campo ausente — compatibilidade provada por teste de
  contrato). Gancho único na saída de `classifyToolError` (server.ts) — atende
  todos os ramos (regex próprios + UNBLOCK_RULES + fallback; `REVIEW_SCOPE_*`
  não passa por unblockFor — medido). Os 6 codes do incidente (flow 4556_0110,
  6 recusas em loop ~40min) têm as fontes reais dele; ~40 irmãos herdam a
  receita da família. RED antes da cura + mutação paga; focais 29/29; check
  integral exit 0. Motor (`src/flow-engine.ts`) intocado. Fora de escopo:
  telemetria de loop por code; registro vivo code→mentor. Vinculada à
  ISSUE-LOCAL-0065 (classe "reject que ensina") e 0066 (fallback genérico).

- **Blocker do requisito `evidence` (gate da fase teste) ensina o mecanismo real (2026-12-09, ISSUE-LOCAL-0065)**:
  o `expected` gerado pelo envelope mandava preencher `provided.evidence` —
  caminho que por construção nunca satisfaz (a satisfação real é evidence
  ANEXADA via `evidence_add` com `satisfies` ∩ `expected_evidence` do flow, ou
  receipt de teste válido, ou `criterion_proof` aprovado SPT v3 —
  `genericEvidenceSatisfied`) e gerava `loop_evidence` sem saída. O `expected`
  e o diagnostic do campo agora documentam o mecanismo (constante única em
  `lang-utils`; `error-envelope` puro preservado; diagnostic da key antes nascia
  null). Semântica de satisfação INTOCADA (camping rules do motor;
  `check:flow-engine` EXIT=0). RED→GREEN pago + `audit-error-envelope --strict`
  EXIT=0. Caso real: flow do registry travado com escalation
  convergence_transversal (3 tentativas com formatos que nunca satisfariam).
- **Porteira rejeita YAML malformado como forma, não como campo ausente (2026-12-09, P3-1 do 2º revisor do 6c9e70f)**:
  o catch silenciado do parse derivava `recall_nivel_ausente` (classe repetida
  pela 0261 como `fronteira_ausente`) com rota não acionável em trilho com
  YAML quebrado. Cura: parse único no topo com reject tipado `forma_invalida`
  apontando o preflight S00/S10 (erros reais de sintaxe) antes das cobranças de
  campo. RED→GREEN pago; asserção do teste irmão fortalecida para o código
  tipado literal. Veredito do 2º revisor (revisor-20, outra família):
  ACEITAR_COM_CORRECOES — nenhum P1/P2 no diff do 0061.
- **Trilho responde a fronteira semântico×determinístico e a porteira cobra (2026-12-09, ISSUE-LOCAL-0261 do registry)**:
  o bloco `abertura` do Trilho ganha o campo `fronteira` — pergunta condicional
  com CONVOCAÇÃO de especialistas (reconstrucao fiel do refinamento do dono (registry 0261 l.59, que e prosa; o unico literal, l.58, foi superado de proposito)):
  resposta `nao` segue; `sim` inclui `dex-auditoria-fronteiras` +
  `mentor-documental-fronteira-estocastico-deterministica` como cooperadores
  das fases que tocam a fronteira e finca a bandeira (teste de regressão na
  dor). Transição compatível D1 irmã do `recall_nivel`: motor zod aceita o
  campo opcional (Trilhos históricos válidos); a porteira de repertório cobra
  PRESENÇA não-vazia fora de RASCUNHO com reject tipado `fronteira_ausente` e
  o preflight S10 acusa valor presente vazio + repassa a rota específica. SCHEMA
  rev 8 supersede rev 7 (sha256 do MOLDE no mesmo commit, S09 conferido). Teste
  novo com 9 casos pago RED→GREEN; modo `--nascimento` intocado (fluxo
  próprio). Caso motivador: registry ISSUE-0258 (critério satisfeito por
  menção em docstring atravessou a fronteira sem ninguém notar).
- **Trilho declara `recall_nivel` e a porteira cobra (2026-12-09, ISSUE-LOCAL-0061)**:
  o bloco YAML do Trilho ganha `recall_nivel` (enum `N1|N2|N3|N4|N5`, default
  `N1` aplicado no motor, código próprio `RECALL_NIVEL_INVALIDO`; N0 nunca é
  válido); a porteira de repertório cobra a DECLARAÇÃO fora de RASCUNHO
  (rejects tipados `recall_nivel_ausente`/`RECALL_NIVEL_INVALIDO` com rota de
  cura) e o preflight S10 trata a chave como CONHECIDA sem torná-la obrigatória
  (transição compatível D1: Trilhos antigos não quebram no motor). Tipografia
  dos 6 níveis mora na nota citável global `RECALL-NIVEIS` (fonte única; o kit
  guarda só o ponteiro). SCHEMA rev 7 supersede rev 6. Teste novo com 6 casos
  (motor, porteira, preflight) pago RED→GREEN. Origem: 5 falhas de recall na
  lane do grafo 740/741 com cobrança do dono ("definir no SPT qual vai ser o
  nível de recall"); execução na thread principal após ordem do dono
  (engenharia densa não vai a subagente).
- **Porteira de repertório deriva o desafio só entre linhas elegíveis (2026-12-08, ISSUE-LOCAL-0060)**:
  `linhaDesafio()` passa a filtrar linhas com menos de 20 caracteres aparados
  (o mínimo que o verificador dex-testemunha aceita); antes derivava entre
  TODAS as não-vazias e podia anunciar um trecho curto que o verificador
  reprovaria — recibo inconvergível por construção (medido no trilho CRG
  71dfe17f, desafio `## uv (reviewed)`, 16 chars). Índice sem linha elegível
  vira desafio `null` com NÃO MEDIDO honesto. Teste novo
  `spt-kit/tests/porteira-desafio.test.mjs` prova RED→GREEN com 400 variantes
  e o caso degenerado.

- **Ajudas anunciam todas as flags e rota `--espec` com invariantes (2026-12-06, ISSUE-LOCAL-0048/0047)**:
  `smoke-mcp-tools` e `audit-canonical-sync` passam a anunciar em
  `--help`/`--schema`/`--usage` as flags que o parser lê (inclui `--local-only`);
  `mutacao-amostra.py` ganha a rota `--espec` para lotes em qualquer arquivo de
  texto com as invariantes I1–I4; `TOOLSBOOK.json` migra ao contrato v3 com
  `corte` e as fichas tocadas re-ancoradas.

- **Porteira de repertório anuncia a mesma linha que confere (2026-12-06, ISSUE-LOCAL-0054)**:
  o modo `--desafio` passa a imprimir a linha em base 1 (`n + 1`), a mesma que
  `--conferir` exige; antes anunciava `n` (base 0) e o recibo na linha anunciada
  era recusado por off-by-one. O teste de paridade novo cobre o número anunciado
  e o `--conferir` na linha anunciada.

- **Frescor do TOOLSBOOK lê o índice no merge (2026-12-06, ISSUE-LOCAL-0051)**:
  a trava de frescor de `tests/issue-0021-corte-d.test.ts` passa a ler o
  catálogo e os blobs do **índice** (`git show :<path>`), não do `HEAD`; no
  meio de um merge o HEAD ainda é o lado antigo e a trava reprovava um catálogo
  fresco. Testes novos cobrem merge simulado (HEAD antigo + índice novo),
  cartão velho e staging parcial. Suíte: 108 arquivos, 1173 aprovados, 4
  pulados (1177), exit 0.

- **Documentação do fiscal do motor (2026-11-30, issue #54)**: o `--schema` e a
  ajuda do `validate-flow-engine-boundary` passam a dizer que record/replay é
  API JS (cwd + chamada), não flag CLI — alinhando com o contrato que removeu
  `--cwd`.

- **Gate de tipos no commit (2026-11-30)**: o `pre-commit` passa a rodar
  `npm run check:types` (4,7 s) e aborta commit com tipo quebrado. Motivo
  medido: o commit do S13 (`c17daf4`) entrou com 11 erros de tipo e só o CI
  viu — mesma classe de um commit anterior emendado em `af8b3fb`. Escape
  declarado: `TYPES_CHECK_SKIP=1`.

- **Renome do agente de planejamento (2026-11-30)**: o identificador
  `sprinter` passa a ser `paula-planeja-spt` em todo o código, testes,
  instruções e catálogo do repo, alinhando o nome ao que os contratos GOAL já
  usavam. O valor antigo segue aceito apenas como registro histórico (ledger de
  runtime e evidências antigas não são reescritos).

- **Candidatos de memória (2026-11-25)**: a linha
  `Artefato de review para consulta: <caminho>` do veredito passa a ser
  tratada como registro operacional, como já eram o risco residual e a
  evidência usada, e não vira mais candidato de memória. O registro continua
  no veredito para consulta. O texto do prefixo passa a morar em uma fonte só
  (`VERDICT_BOOKKEEPING_PREFIX`).

- **Princípios da casa (2026-11-25)**: `principles/PRINCIPLES.md` sincronizado
  com a fonte global — entra o P12 ("o determinístico cobra o schema; o LLM
  cumpre o schema"). `npm run audit:canonical`, que parava aqui, volta a
  passar.

- **Auditoria #55–#57**: `canonical-pairs --schema` funciona também por
  junção de diretório no Windows. A ajuda e o schema de `validate-spt`
  descrevem a normalização de caixa e espaços já usada pelo servidor. No
  clone consumidor, o `--check` do Playbook verifica os hashes das fontes
  distribuídas e reprova a divergência sem reescrever a projeção.

- **Untangle rodada 2, onda 1 — cópias que divergiram e testes sem âncora
  (2026-11-25; GO do dono; lista e redesenho em
  `.agents/UNTANGLE-LOG.md`, seção RODADA 2; Trilho
  `2026-11-25-untangle-rodada2-onda1`)**. **Segurança:** o armazenamento de
  memória em runtime (`src/memory/memory-store.ts`) redigia chaves por uma
  regex privada mais estreita que a fonte dona (`SECRET_KEY_PATTERN`): chaves
  `credential`, `private_key` e variantes não eram redigidas nos streams
  `recalls`/`hooks`/`candidates`/`parking-lot`. Agora usa `isSecretKeyName`
  da fonte dona; teste novo `tests/memory-store-redaction.test.ts` (RED 4 de
  5 antes da cura, controle positivo `token`). **Cópias consolidadas sem
  mudança de comportamento:** prefixos de promoção do estacionamento e a
  regex "não promover" passam a morar só em `mining-policy.ts`
  (`PARKING_PROMOTION_PREFIX`, `PARKING_ONLY_PATTERN`), e os prefixos de
  bookkeeping do veredito só em `VERDICT_BOOKKEEPING_PREFIX`, com o filtro
  `BOOKKEEPING_NUGGET_PREFIXES` derivado dela. **Recusado com motivo**
  (registrado no log): chaves flat de review em dois validadores, template de
  memória produtor×validador e ajudantes do trio cutover — em cada caso a
  repetição é proteção (ensino × gate, produtor × conferidor, corte × sonda).
  **Testes:** 4 reescritos para falharem na regressão que guardam, cada um
  com prova de reversão (T-HARD-P1: o bloco de asserção nunca rodava;
  T4d: laço condicional; 2 guardas `if/return` que passavam vazias); 2 passam
  a importar a constante exportada em vez do número; 1 duplicata vira teste
  que ancora produtor ao filtro; 1 teste de medição sem consumidor sai da
  suíte; T-HARD-P2b passa a declarar o comportamento fixado (normaliza para
  `compact`) — rejeitar modo inválido na borda segue em aberto. `src/
  flow-engine.ts` intocado (camping NOT_APPLICABLE). Fora desta onda, na fila:
  utilitários duplicados (U1-U9), casos especiais do motor (E1-E9), T6, T7,
  T12, T13.

- **Régua de projeto + regra de publicação versionada (ISSUE-LOCAL-0050;
  lado do projeto do Trilho do registry
  `2026-11-23-regua-cardapio-copia-local`)**: nasce `docs/regua-projeto.md` —
  a régua global da casa (bússola) lida como GPS deste repositório, no molde
  `regua-projeto-casa` v1: escala do passo calibrada, critérios por momento
  com comando e custo medido, tipos de teste, tropeços pagos e exceções com
  dono. `candidata` até uso medido em Trilho e decisão do dono. **Achado
  pago no bloco:** a instância nasceu ignorada pelo Git (`.gitignore:29`,
  `docs/*`) com o fiscal respondendo `forma_ok`, e "publicado" estava
  definido em três superfícies sem comando e sem conferência. Em clone limpo
  do `af6ddd7`, 3 de 100 links locais quebrados (ADR ignorado, citado pelo
  índice público; PLAYBOOK e `workflow/INDEX.md` linkando o `INDEX.md` da
  raiz, ignorado). Mudanças: (1) `.gitignore` — `!docs/regua-projeto.md`; por
  decisão do dono, `!docs/adr/` + `!docs/adr/**` e `!/INDEX.md`; (2)
  `docs/INDEX.md` e `docs/PLAYBOOK-RULES.md` — a regra passa a exigir que o
  Git leve o documento, conferida por `git ls-files --error-unmatch` e
  `git cat-file -e HEAD:` (só código 0 conta); (3) `docs/PLAYBOOK-RULES.md` —
  o link `(INDEX.md)` virou caminho: a projeção copia links sem rebasar para
  a raiz (registry ISSUE-LOCAL-0061); (4) `README.md`, `PLAYBOOK.md` e
  `PLAYBOOK.index.json` regenerados. Prova: na árvore pós-commit (índice
  temporário, repositório novo) 100 links locais, 0 quebrados; o fiscal da
  régua (versão 1.2.0 da skill global) responde `forma_ok / sim`. Sem
  mudança de `src/`, `tests/`, `scripts/` ou `tools/`; a suíte não foi rodada
  neste delta.
- **Trilho R — disputa de lock lida como disputa (criação e leitura) e ajuda
  de CLI que casa com o parser (GitHub #46 e #47; Trilho
  2026-11-23-aud2-r-remanescentes; reaberturas das frentes E e G)**: #46 — no
  `withFlowLock` o contador `epermEnoentRounds` só zerava quando um EPERM
  encontrava o arquivo presente; uma tentativa `EEXIST` no meio (disputa
  comprovada) não zerava, e a sequência EPERM, EEXIST, EPERM, EEXIST, EPERM
  terminava em `MEETING_LOCK_EPERM_PERSISTENT` com o lock livre. Agora o
  `EEXIST` interrompe a sequência. Teste intermitente do runner Windows
  (`meeting-outcome`, "serializes many concurrent meeting opens"): o EPERM
  não era na criação do lock, era na LEITURA — `readStableFlowLock` faz
  `lstat` e depois `readFile`, e entre os dois o outro titular remove o
  arquivo; o Windows devolve EPERM no open com remoção pendente, que o laço
  de aquisição não tolerava. Agora repete com a pausa de 10 ms da disputa
  clássica até o deadline. Permissão real na criação segue falhando rápido
  (limite 3; os its de `tests/store-lock-eperm.test.ts` não mudaram). #47 —
  `record-goal-progress` exigia `--current`/`--total` sem anunciá-los (o
  exemplo publicado morria em `Missing --current` depois de subir o
  servidor); `judge-playbook.py` e `test-symbol-coverage.py` anunciavam
  `--repo`, que nenhum argparse aceita. Cabeçalhos `--usage`/`--schema`
  alinhados ao parser, parsers intocados. Varredura semântica uso × parser
  dos 12 executáveis com tríade achou três baratas irmãs, corrigidas no
  mesmo corte: `check-capacity` anunciava `--refresh-hint` que não existe;
  `render-ppirtv-phase` anunciava `--phase`/`--detail` e lê `argv[2]` como
  pasta do workspace; `validate-flow-engine-boundary` negava ter flag CLI
  (`--base`, `--head`, `--manifest`). Fichas do TOOLSBOOK re-ancoradas e
  `how` corrigidos (o do `judge-playbook` ensinava argumentos posicionais).
  RED 6F|4C → GREEN 37/37 com `store-lock-eperm` e `meeting-outcome`;
  `check:types` exit 0; mutação de sessão 6/6 PEGA. Novos
  `tests/issue-0046-lock-disputa-intercalada.test.ts` e
  `tests/issue-0047-ajuda-casa-parser.test.ts` (fecha a classe nos scripts
  Python com tríade, descobertos ao vivo).

- **Trilho V — validador de fronteira: evidência na árvore da revisão
  avaliada, redirecionamento versionado e cadeia que termina no meio do
  ledger (GitHub #41, #44 e #45; Trilho 2026-11-23-aud2-v-validador-fronteira;
  reaberturas das frentes F e D)**: #44 — `isGitTracked` perguntava ao índice
  atual, então laudo commitado depois da revisão avaliada contava como
  disponível; ganhou o parâmetro de revisão: em janela explícita o gate da
  declaração consulta a árvore da revisão que fecha a janela, o record-check a
  árvore do commit que selou o record (HEAD sem selo), e em stage segue o
  índice. #45 — os dois ramos de `evidence_redirects` conferiam existência e
  hash no disco; destino gitignored presente no disco passava; agora precisa
  estar versionado (record-check em HEAD, diff do ledger pela revisão da
  janela). #41 — a cadeia de elos só era aceita se terminasse no último record
  do ledger; a busca passa a ir de trás para frente a partir do record que
  fecha a janela. O controle positivo de
  `tests/issue-0035-versionabilidade-real.test.ts` consagrava o defeito da
  #44 (laudo criado depois da janela que o cita) e foi corrigido. Medição no
  ledger real antes da mudança: 85 evidências de records selados na árvore do
  commit; 12 redirecionamentos com destino em HEAD e ausente na árvore do
  próprio record. RED 5F|5P → GREEN 60/60; mutação de sessão 4/4 PEGA. Novo
  `tests/issue-0041-0045-fronteira-revisao-avaliada.test.ts`.

- **Trilho K — forma do SPT v3: o preflight pergunta ao motor, paridade
  testada, S11 do separador, entradas oficiais e guia × ledger (GitHub #48,
  #49, #50, #51, #52 e #53; Trilho 2026-11-23-aud2-k-forma-spt-v3; auditoria
  externa de 2026-11-23)**: #51 — o preflight e o motor validavam a mesma
  forma com políticas diferentes (o S10 cobria só as chaves do topo e o S12 só
  os 3 campos de `abertura`; o zod do motor é estrito em todos os subobjetos).
  Cura pela classe: quando `dist/spt-contract.js` está ao lado do kit, o
  preflight chama `parseSptDocument` e reporta cada rejeição como S10
  "rejeitado pelo motor: …" com rota; sem o build ao lado, avisa que a
  paridade está desligada. O vermelho mostrou que a classe era maior que o
  relato (campo extra em `goal` também passava). #49 (decisão do dono:
  declarar a capacidade exigida, sem subir a versão): motor que recusa a
  chave `abertura` recebe a rota "atualize o motor (ordem: motor primeiro,
  kit depois)"; `spt-kit/GUIA.md` publica a ordem. #50 — o S11 passa a aceitar
  separador do shell colado (`;`, `&&`, `||`, `|`, `)`); `check:capacity`
  continua reprovado. #48 — `templates/SPEC-PLAN-TASKS.template.md` e o
  trecho de front matter de `docs/guides/MCP_AGENT_QUICKSTART.md` ganham o
  bloco `abertura`. #52 — as fixtures do `tests/issue-r19-abertura.test.ts`
  nascem do MOLDE sem o bloco e afirmam ser lidas pelo motor. #53 — o record
  R19 do guia de arquitetura passa a dizer EXCEPTION `public_compatibility`,
  com a expiração, e um teste cruza todo cabeçalho do guia com o ledger.
  RED 9F|4P → GREEN 31/31; mutação de sessão 9/9 PEGA. Novos
  `tests/issue-0048-0053-forma-spt-paridade.test.ts` e a fixture versionada
  `spt-kit/fixtures/trilho-valido-v3.md`.

- **Trilho P — gerador do Playbook: modo consumidor só por fonte declarada,
  par recebido conferido e parser por declaração (GitHub #42 + #43 +
  ISSUE-LOCAL-0031; Trilho 2026-11-23-aud2-p-playbook-gerador; auditoria
  externa de 2026-11-23)**: #43 (regressão nascida no corte do 0030) —
  `resolve_sources` lia candidato da autodetecção como fonte declarada
  ausente, e o `--write` recusava o produtor mínimo; agora só fonte
  declarada (manifesto ou `--sources`) sinaliza clone consumidor. #42 — no
  modo consumidor o `--check` devolvia exit 0 sem conferir o par recebido;
  `projecoes_ausentes()` passa a exigir `PLAYBOOK.md` e
  `PLAYBOOK.index.json` em `--check` e em `--check-sent`. ISSUE-LOCAL-0031
  — `parse_rules_file` usava o 1º token do corpo como localizador
  (citação interna virava nome de regra), qualquer linha com "gatilho"
  virava gatilho, e a 1ª linha não vazia virava extrato; agora
  `locator_of` (token só por declaração: título, linha `Localizador:` ou
  bala sozinha no topo), `gatilho_of`, `extrato_of` e `dedupe_rules`, e a
  seção sem declaração vira "não decodificada" com motivo. Efeito na
  projeção do repo: 2 regras verdadeiras e 11 seções não decodificadas
  (antes, 9 regras — 7 com localizador trocado e fonte que não viaja).
  RED 11F|3P → GREEN 18/18 (o 0030 sem regressão); mutação 7/7 PEGA.
  Emenda no mesmo corte: a entrada do 0030 deste changelog estava acima do
  título do arquivo (empilhada por engano no corte de 2026-11-22) e volta
  para dentro de `[Unreleased]`.

- **TRACKER 0030: modo consumidor do PLAYBOOK no clone do destinatário —
  --check destrava, --write recusa degradar (Trilho
  2026-11-22-issue0030-playbook-clone-consumidor, GO do dono no quiz da
  fila pós-R19)**: causa raiz — `resolve_sources` filtrava fontes
  declaradas ausentes silenciosamente; o clone regenerava só com
  docs/PLAYBOOK-RULES.md e acusava DRIFT falso do PLAYBOOK completo
  recebido (exit 2 travava TODO commit do destinatário via hook), e
  --write degradava 9→2 regras (UAT-1 A3). Cura em 3 toques:
  resolve_sources devolve `(solved, ausentes)`; collect propaga
  `fontes_ausentes`; main ramifica **MODO CONSUMIDOR** — `--check` exit 0
  com aviso nomeando as ausentes (commit de terceiro destravado SEM tocar
  o hook), `--write` RECUSA exit 2 preservando a projeção byte-a-byte,
  `--check-sent` segue a rota de conferência do destinatário. Projeto
  fonte idêntico (drift real continua exit 2; FRESCO 9 regras conferido).
  RED 2F|2P → GREEN 4/4; mutação PEGA. Trilho born-with bloco `abertura`
  — 1ª prova viva do S12 do R19.

- **R19: bloco abertura obrigatório no SPT v3 — as 3 perguntas base viram
  gate de CRIAÇÃO (Trilho 2026-11-22-r19-abertura-obrigatoria)**: transição
  compatível por alerta do dono ("não podemos implementar algo que quebre o
  que já tem") — `abertura{contexto,ferramentas,mentor}` opcional no zod
  (`src/spt-contract.ts` `.optional()` + `src/domain.ts` `abertura?`);
  ausência no motor vira check `spt_abertura_present=false` + WARNING
  `spt_v3.abertura ausente (R19)` em `validateSpt` (nunca bloqueante — 103
  testes da frota preservados: suíte completa verde sem patch nos helpers
  v3); a porta DURA é o **S12** do `spt-kit/preflight.mjs` (Trilho novo sem
  o bloco não passa; REQUIRED_FIELDS passa a 22 campos; banner S00..S12 —
  sentinela do banner pegou o range defasado ao vivo). MOLDE com bloco
  TODO-PREENCHER + SCHEMA rev 5 + RULES S12 (anti-drift S09 re-ancorado).
  Camping CONTAIN
  **FE-2026-11-22-R19-ABERTURA-WARNING-VALIDATESPT** (glue-only). Guardas:
  `tests/issue-r19-abertura.test.ts` 3 its (S12 dispara/limpa/nomeia o
  campo faltante) + it motor em `tests/spt-contract-v3.test.ts` (sem bloco
  → valid=true + warning; com bloco → check true sem warning); mutação
  PEGA. Promoção a obrigatório no motor = corte próprio pós-migração.

- **frente H: S11 decide por nomes COMPLETOS — check:capacity mantém o
  diagnóstico (GitHub #39, Trilho 2026-11-22-frenteh, flow 6228_0001)**: o
  fiscal S11 do spt-kit/preflight.mjs testava `!/npm run check/.test(proc)`
  — casamento por SUBSTRING: `npm run check:capacity` CONTÉM o prefixo
  `npm run check`, então prova PARCIAL de tipos (tsc -p src-only)
  acompanhada do script de CAPACIDADE (sem typecheck; package.json l.19)
  silenciava o S11 (evidência da auditoria 377f94a: a adição de
  check:capacity ELIMINAVA o diagnóstico por coincidência). Cura: 1 linha —
  `!/npm run check(:types)?(\s|$)/` (nomes completos com boundary de fim de
  token; check:flow-engine da mesma classe também coberto). RED 2F|3P →
  GREEN 5/5; mutação (boundary removido) PEGA; ficha NOVA spt-preflight no
  TOOLSBOOK (R18). **ÚLTIMA issue da auditoria 377f94a — grupo 11/11**;
  camping NOT_APPLICABLE (spt-kit/).

- **frente G: tríade honesta de CLIs — JSON ilegível reprova no local-only
  (#36), schema próprio por entrypoint (#37), helps alinhados ao parser
  (#38) (Trilho 2026-11-22-frenteg, flow 6193_0001)**: três mentiras
  documentais da auditoria 377f94a curadas na mesma classe (o contrato
  publicado divergia do contrato real). **#36**: o passo `--local-only`
  do audit só media tamanho — contrato JSON com sintaxe inválida
  (`{not-json`) devolvia exit 0 "passed"; cura = `assertJsonParses` no
  ramo local (nomeia o arquivo, mesmo crivo do caminho completo). **#37**:
  o bloco TRIADE-DOC de `canonical-pairs.mjs` avaliava `process.argv` no
  IMPORT e fazia `process.exit(0)` — `audit --schema` e `post-merge
  --schema` devolviam o contrato de OUTRO programa (`canonical-pairs`);
  cura = guard de entrypoint (`pathToFileURL(process.argv[1]).href ===
  import.meta.url`) — o doc do módulo só responde quando ELE é o
  entrypoint. **#38**: helps/usages ensinavam formas que os próprios
  parsers rejeitam — validate-spt anunciava posicional (parser:
  `--workspace/--spt-path`), record anunciava `<args.json>` (parser: 7
  flags), export anunciava `--flow <id>`/`--out <dir>` (parser:
  `--flow-id`; `--out` é ARQUIVO), validador anunciava `--cwd` (flag
  inexistente no CLI; cwd é da API JS). Python ×2 conferidos já-pagos
  (não anunciam `--repo`). RED 7F|2P → GREEN 9/9 + mutação PEGA
  5F|4P (3 classes; guard desligado derruba QUALQUER consumidor —
  load-bearing); suíte 1075|4 (1079); camping NOT_APPLICABLE (scripts/).
- **frente F: replay determinístico — cwd na ancestralidade (#33) e #34
  já-paga conferida (Trilho 2026-11-22-frentef, flow 6167_0001)**: a
  selagem retroativa (`marcaSealedAncestors`) chamava `git
  merge-base --is-ancestor` SEM `cwd` — o spawn rodava no diretório do
  PROCESSO chamador; chamada de fora do repositório-alvo não achava os
  commits (catch → "corte novo") e exceções legítimas com selo pago
  explodiam como CONSECUTIVE_EXCEPTION (evidência da auditoria 377f94a:
  0/PASS no repo vs 1/FAIL com 5 motivos de fora). Cura: 1 token —
  `cwd` explícito no spawn. **#34 conferida já-paga no código atual**:
  fixture prova que append de record contíguo posterior no manifest do
  disco NÃO muda o recibo da janela histórica fixa (o comportamento da
  revisão 377f94a não reproduz no HEAD — conferência 4/4). RED→GREEN +
  mutação PEGA; suíte 1066|4 (1070); camping NOT_APPLICABLE.
- **frente D: versionabilidade REAL por índice do Git no fiscal de
  evidências (GitHub #35, Trilho 2026-11-22-frented, flow 6132_0001)**: o
  ramo `.agents/` do record-check já exigia redirect versionado, mas o
  `else` só fazia `existsSync` — laudo em `artifacts/` (gitignored,
  confirmado por `git check-ignore` na auditoria 377f94a) ou teste ainda
  não adicionado passava na máquina produtora e morria no clone limpo de
  quem revisa (falso verde local). Cura: helper `isGitTracked` (`git
  ls-files --error-unmatch`, reuso do `git()` existente) + ramo
  `EVIDENCE_NOT_VERSIONED` novo nos DOIS sítios da classe (record-check +
  declaration gate gêmeo) — presente no disco mas fora do índice reprova;
  staged passa (vai no commit); fora de repo git trata-se como
  não-versionado sem quebrar o validador. Fixture com 3 janelas do motor
  (o record-check casa UM record por par de blobs — ignorado, untracked,
  versionado). RED → GREEN + mutação helper `return true` PEGA; suíte
  1064|4 (1068); camping NOT_APPLICABLE (scripts/, não o motor).
- **frente E: ENOENT entre EPERM e lstat vira retry limitado, não EPERM crú
  (GitHub #32, TRACKER 0023, Trilho 2026-11-22-frentee, flow 6100_0001)**:
  no ramo EPERM do writeFile wx do `withFlowLock`, o lstat distinguia disputa
  (arquivo presente) de EPERM real — mas o ENOENT era lido como "path nem
  existe = permissão" e relançava o EPERM crú. O ENOENT é AMÍGUO (#32): o
  vencedor pode liberar o lock ENTRE a falha de criação e a consulta (ordem
  observada ao vivo na CI 44977965436, windows; derrubou o run da frente C).
  Disputa que se resolveu sozinha virava erro fatal de permissão. Cura:
  contador `epermEnoentRounds` CONSECUTIVO com `EPERM_ENOENT_LIMIT=3`
  (veredito $o-arquiteto: 2 executaria EPERM falso em CI carregado) —
  continue no ENOENT, reset na rodada com arquivo presente (disputa
  clássica), e no limite a message do EPERM original ganha
  `MEETING_LOCK_EPERM_PERSISTENT` com contexto (rodadas, flow) preservando
  `code: "EPERM"` — erro rápido (~ms, nunca o deadline de 35s) e
  observável (cap. 7 "Provide Context with Exceptions", selo documental do
  conselheiro clean-code). RED 2/3 → GREEN 3/3 + mutação `if(true)` PEGA;
  suíte 1063|4 (1067); camping NOT_APPLICABLE (store.ts, não o motor).
- **frente B-2: atribuição parcial completável — pendente não-declarado não
  congela externos (GitHub #31, TRACKER 0020, Trilho 2026-11-22-frenteb2)**:
  o fallback do `pendingAttachScope` devolve a UNIÃO para validar o fp
  (Emenda A2) e o anexo a persistia em `changed_files` — na atribuição
  seguinte, `protectedReviewPaths` protegia até os EXTERNOS do pendente
  (`REVIEW_SCOPE_DECLARED_PATH` congelava o restante para sempre; auditoria
  377f94a). Fora do pending a atribuição remove externos ANTES da
  persistência — externos só viravam `changed_files` pelo fallback (bug
  exclusivo do ciclo pendente). Cura: `protectedReviewPaths` filtra os
  caminhos do escopo pendente VIGENTE (`pendingReviewScopeForAttach`) que
  NÃO foram declarados pelo flow (`declaredReviewPaths`:
  `provided.changed_files` de gates + paths de criterion_proofs) — o
  declarado segue protegido (trabalho do flow inatribuível como externo,
  controle vigia), o pendente não-declarado é candidato à atribuição, e com
  o pending resolvido a fonte viva some e a proteção integral volta. O fp
  pendente (#24), o guard reviewable (frente B/#29) e o os-dois-ou-nenhum
  (#23) ficam intactos. RED 9/10 → GREEN 10/10 (receita da issue: parcial →
  anexo fallback → restante aceito; controle legítimo declarado segue
  reprovando) + mutação do filtro PEGA; suíte integral 1062|4 (1066) exit
  0; motor intocado (camping NOT_APPLICABLE — cura em
  review-scope-attribution.ts).
- **frente C: anchors distintos para títulos com prefixo comum >64 chars
  (GitHub #30, TRACKER 0021, Trilho 2026-11-22-frentec)**: `memoryAnchor`
  truncava em 64 — dois títulos distintos com prefixo comum recebiam o MESMO
  anchor e o guard `^anchor$` do writer (cura da barata-mestra) engolia o 2º
  achado DISTINTO: a escrita retornava 4 caminhos mas o L2 continha só o
  primeiro título (auditoria externa 377f94a, R03). Cura no GERADOR (um sítio
  — todos os consumidores derivam da mesma função: blocos governados, nome do
  L3, links, post-write-validation): slug >64 vira `slice(0,56) + "-" +
  sha256(slug).slice(0,7)` — determinístico (mesmo título → mesmo anchor,
  idempotência preservada), títulos distintos → hashes distintos, alfabeto
  `[0-9a-f]` dentro do `[a-z0-9-]` do guard; slug ≤64 segue o formato atual
  (memórias existentes curtas não mudam de identidade). Writer intacto.
  RED 5/6 → GREEN 6/6 (2 títulos da receita da issue no L2; controle de
  idempotência do mesmo título; controle de título curto) + mutação do sufixo
  PEGA (truncagem pura → colisão renasce); suíte integral 1060|4 (1064) exit
  0; motor intocado (camping NOT_APPLICABLE). Ressalva de transição
  declarada: re-mineração de título longo gravado na era do bug pode escrever
  o bloco novo ao lado do resquício velho (duplicata para a
  consciencia-memorias editar) — o achado nunca mais é perdido.
- **FE-2026-11-22-FRENTE-B-REVIEW-PENDING-PATHS: anexo de review com pendência
  recusa diretório e ausência sem exclusão corroborada (GitHub #29 P1,
  TRACKER 0019, Trilho 2026-11-22-frenteb)**: o fingerprint pendente com
  opções `{}` (desenho #24 — igualdade fiscal×anexo) representava diretório
  como `non_file` e ausência comum como `missing`, ambos ENTRAVAM sem erro:
  revisão aprovada sem conteúdo revisável (falso verde do fiscal; auditoria
  externa 377f94a). Cura: `assertPendingReviewScopeReviewable` em
  review-snapshot (recusa explícita da ROTA, ANTES do fp — o fp pendente
  mantém a representação `{}` do #24) com corroboração pelo STATUS do Git:
  remoção COMMITADA sai do status (controle positivo it 24 segue aceito); `rm`
  do disco sem `git rm` fica pendente como ` D` (reprova); diretório no disco
  reprova. Descoberta da sessão: `withGitCorroboratedChangedFiles` não
  classifica `deleted_files` — a exclusão commitada mora só em
  `changed_files`; `deleted_files` declarado em gate segue valendo como fonte
  adicional. Camping: CONTAIN glue-only (chamada incondicional de 1 linha, sem
  `if` no monólito; dívida FE-DEBT-007 aberta para a próxima onda densa);
  selo CORTE-B-PRIME-PENDING-CYCLE VENCE neste diff (comportamento do
  EXCEPTION agora vigiado por caracterização + fronteira). RED→GREEN
  6/8→8/8 + mutação da chamada PEGA (2 REDs renascem); suíte completa verde
  pós-commit (o it de replay exige worktree limpo — falso vermelho conhecido
  do tree sujo).
- **frente A: MERGE_HEAD pela API do Git nos hooks de merge (GitHub #28 P1 +
  #40, TRACKER 0017/0018, Trilho 2026-11-22-frenteA)**: o Git REAL chama hooks
  com GIT_DIR UNSET — `[ -f "$GIT_DIR/MERGE_HEAD" ]` avaliava `"/MERGE_HEAD"`
  e o gate de resolução NUNCA rodava no fluxo real (auditoria externa da
  revisão 377f94a; só o teste manual que injeta GIT_DIR exercitava o caminho).
  Cura: pre-commit e pre-merge-commit resolvem MERGE_HEAD/MERGE_MSG por
  `git rev-parse --git-path` (cobre setado, unset, worktree e submodule) —
  mesma classe curada nos 2 hooks (3 sítios). Fixture de testes executa gates
  pelo bash do Git (`gitBash()` via exec-path; Windows nunca mais pega o
  System32 do PATH — #40). Teste de integração REAL novo: commit de resolução
  em fixture de conflito com hooks instalados — suíte vermelha BLOQUEIA
  (MERGE_HEAD mantido, stderr `merge-check gate`) e verde CRIA o commit.
  RED→GREEN provado (commit atravessava na base) + vigília por mutação PEGA
  (padrão GIT_DIR de volta → 1 failed). Suíte 1053|4 (1057) → 1055|4 (1059),
  exit 0; `src/flow-engine.ts` intocado (camping NOT_APPLICABLE).
- **redirect: evidence legada do ledger de boundary re-abrivel no clone
  (Trilho 2026-11-21-redirect-evidence-legada-ledger, flow 5916_0001)**:
  os 6 records selados (44-50: MARATONA-PIPELINE/BINDING, PRUNE-MATERIAL,
  VERDICT-CLUSTER-D50B1, ISSUE21-ATTRIBUTION, EMENDA-A2) citam 12 artefatos
  em `.agents/AUDITORIAS/` — gitignored por design (classe #19
  claim-sem-receipt no clone) e IMUTÁVEIS por selo
  (`LEDGER_HISTORY_MUTATED`). Cura: os 12 artefatos foram promovidos
  byte-a-byte (sha256 conferido) para `docs/architecture/ledger-evidence/` e
  o manifest ganha o mapa `evidence_redirects` — os records ficam
  byte-idênticos. O gate `EVIDENCE_NOT_VERSIONED` do record-check (bootstrap)
  resolve o redirect exigindo destino versionado existente + sha256
  conferido; redirect inválido (destino `.agents/`, inexistente ou sha
  divergente) reprova `EVIDENCE_REDIRECT_INVALID`/`SHA_MISMATCH`; SEM
  redirect o gate reprova como hoje; o declaration gate (anexos novos)
  permanece FECHADO — a porta não vira afrouxamento. RED→GREEN 4/4 → 9/9,
  vigília por mutação PEGA (branch removido → 4 failed). Suíte
  1049|4 (1053) → 1053|4 (1057), exit 0; `src/flow-engine.ts` intocado
  (camping NOT_APPLICABLE, selo CORTE-B-PRIME-PENDING-CYCLE segue pendente).
- **barata-mestra: idempotência por anchor no writeMemoryCandidate (Trilho
  2026-11-21, flow 5874_0001)**: o `l2_bloco` governado carrega
  `Candidate: `mc_N`` volátil que mudava a cada re-mineração e derrotava o
  dedupe por conteúdo exato do `appendUniqueBlock` → bloco duplicado → 2
  block-ids `^anchor` → post-write `l2-duplicate` → verdict bloqueado →
  finding virava candidate novo → loop infinito (3 giras no flow 5583,
  medido 2×; L1 estável nunca duplicava — coerente com a causa na chave
  volátil do L2). Cura por IDENTIDADE: guard `blockIdAlreadyPresent`
  (block-id `^anchor` em fim de linha, regex-safe por construção —
  `memoryAnchor` só produz `[a-z0-9-]`) no `appendUniqueBlock` do
  `src/memory/memory-writer.ts`; retorno do writer e call site do motor
  INTACTOS (o fiscal destrava pelo `passed` do post-write com 1 block-id no
  disco); caminho legacy (bloco sem anchor) mantém o dedupe exato —
  caracterizado em teste. RED→GREEN provado (`expected 2 to be 1` → 3/3),
  vigília por mutação PEGA (guard removido → RED renasce). Atualização de
  conteúdo do mesmo anchor pertence à consciencia-memorias (ReviewStatus
  pending), não ao writer. Emenda no mesmo corte: sincronia global→local dos
  contratos GOAL (renome owner `sprinter`→`paula-planeja-spt` editado no
  global hoje às 19:03 sem a cópia local — `audit:canonical` vermelho no
  1º run, verde após sync) + vigia do `spt-contract-v3.test.ts` atualizada
  para o nome vigente. Suíte 1047|4 (1051) → 1049|4 (1053), exit 0;
  `src/flow-engine.ts` intocado (camping NOT_APPLICABLE, selo
  CORTE-B-PRIME-PENDING-CYCLE segue pendente).
- **issue0015: cura cross-platform do it pre-upgrade fail-closed
  (ISSUE-LOCAL-0015, Trilho 2026-11-21)**: causa-raiz decifrada com probe
  versionado executado no FS Linux real (runs 44617044985 RED histórico +
  44939060784 diagnóstico, commit 8b0f2d3): a entrada Windows-flavored
  `src\flow-engine.ts` não resolvia no FS Linux (backslash não é separador —
  `gate-provided-paths.ts` `isExistingFile` virava ressalva
  `provided_missing_paths`, a union ficava VAZIA, o scope autorizado caía no
  fallback `scope.in` e `scopeIsAuthorized` reprovava
  `scope_reference_not_authorized` → `review_required` no primeiro verdict).
  Motor HONESTO nas duas plataformas (fail-closed D-31 por desenho) — a
  causa era a FIXTURE: path portável `src/flow-engine.ts`, it volta a `it`
  normal na matrix, helper `itWindowsOnly` órfão removido; probe
  (`tools/diagnose-0015.mjs`) e workflow (`diag-0015.yml`) descartáveis
  removidos no mesmo commit da cura.
- **corte E: R9 prova de tipos no spt-kit + matrix windows/ubuntu no CI
  (ISSUE-LOCAL-0009 + ISSUE-LOCAL-0014 pagas, GO do dono via quiz)**: 0009 —
  regra R9 no `spt-kit/RULES.md` (ER que prova tipos cita `npm run
  check:types` ou `npm run check` INTEIRO, nunca `tsc -p` parcial src-only:
  verde parcial NÃO é verde de tipos — classe do falso verde D-47), âncora no
  `procedure` do `spt-kit/MOLDE.md`, sentinela S11 no `spt-kit/preflight.mjs`
  (ER command com `tsc` direto sem `npm run check` reprova na fonte; VACINA
  PROVADA por mutação com SPT fake — S11 exit 1), sha256 rev 4 do MOLDE no
  registro do `SCHEMA/dex.spt.v3.schm.md` NO MESMO COMMIT (preflight
  --checksum 0 achados; banner --schema atualizado para S00..S11 — barata
  vizinha pega pela vacina issue #8 da suíte). 0014 — matrix `windows-latest
  + ubuntu-latest` no `ci.yml` (runs-on matrix.os); portados de vez:
  case-equivalent L1 ganhou gêmeo físico `LEMBRANCA.md` no setup (idempotente
  no Windows, materializa o par no Linux — a leitura forjada chega ao
  WRITE_SET_MISMATCH nos 2 FS) e living-architecture lê AGENTS.md na frota ou
  PLAYBOOK.md versionado no clone (INDEX.md raiz com guard opcional:
  gitignored, inexistente no clone — ENOENT medido no run 44617044985);
  pre-upgrade fail-closed SEGUE Windows-bound com a divergência REAL medida
  no run 44617044985 (job ubuntu: `PPIRTV_FISCAL_BLOCKED review_required` no
  verdict com review legada pré-snapshot — a probe de software era
  insuficiente, o envolvido é FS real; decifração cross-platform = sub-item
  do TRACKER-0014, corte próprio). RED 3 falhas → GREEN; vigias
  `tests/spt-kit-rules.test.ts` (2/2) e `tests/issue-0014-matrix.test.ts`
  (1/1) NUNCA podar. Suíte 1047/1051, check exit 0. Camping NOT_APPLICABLE
  (nenhum item toca o motor — selo CORTE-B-PRIME segue pendente).

- **janela de fechamento #21: P2-6+P2-8+P3 + CI + portabilidade (issue
  CLOSED 9/9)**: P2-6 `stringsOnly` nas 4 listas de contrato (null/número/objeto
  param de fabricar strings nas APIs públicas `readyDefinition`/`promptGuidance`;
  fora de array lê `[]`); P2-8 `.gitattributes -text` nas fontes do TOOLSBOOK e
  hooks + fichas re-shadas com **sha256 do blob canônico** + vigia EOL-agnóstico
  (mesmo commit satisfaz checkout LF e CRLF; mudança de conteúdo segue
  detectada; disco renormalizado); P3 `attributionHint` sem lista elegível nunca
  afirma "reutilizável" (orienta frescor/renovação; caminho com lista do corte A
  intacto). CI lapidado: `audit-canonical-sync --local-only` + `check:capacity`
  como steps. Portabilidade decidida: 3 its Windows-bound com `itWindowsOnly` =
  `it.skipIf` (pula declarado fora do Windows) + TRACKER-LOCAL-0014
  (runner-Linux aguardando dono). Garimpo de estacionamentos: 0 órfãos. RED 3/5 →
  GREEN 5/5 (`tests/issue-0021-corte-d.test.ts`, NUNCA podar); suíte 1041/1045;
  issue #21 CLOSED. Camping NOT_APPLICABLE (selo CORTE-B-PRIME pendente —
  nenhum item tocou o motor).

- **gate de merge cobre os DOIS fluxos + hooks 100755 (corte C, issue
  #21 P1-2)**: suíte vermelha não atravessa mais o merge — (a) no merge
  AUTOMÁTICO o hook `pre-merge-commit` rodava ANTES de `MERGE_HEAD` existir
  (o git escreve o arquivo só depois do hook) e a guarda `A3a` confundia
  "merge automático em andamento" com "não é merge" (exit 0 silencioso);
  agora MERGE_HEAD ausente = fluxo automático: a suíte declarada roda no
  worktree (estado pós-merge já materializado), vermelha bloqueia, sem
  suíte é no-op (P10); (b) na RESOLUÇÃO MANUAL o git chama apenas
  `pre-commit` — agora ele detecta `MERGE_HEAD` presente e delega ao novo
  `tools/playbook/hooks/merge-resolve-gate.sh`, a MESMA fonte usada pelo
  caminho A3f do `pre-merge-commit` (`git merge --continue`): um único
  veredito de resolução, escape `MERGE_CHECK_SKIP=1` preservado; (c) os
  hooks publicados mudam para modo 100755 (`update-index --chmod=+x` —
  POSIX). RED 5/8 → GREEN 8/8 (`tests/issue-0021-corte-c.test.ts`:
  automático via git real, resolve-gate no estado MERGE_HEAD, sentinela da
  delegação e modo do índice; NUNCA podar). Camping NOT_APPLICABLE
  (ferramenta de dev; motor intocado — selo CORTE-B-PRIME segue pendente).

- **PRUNE com prova por símbolo + espelho d.mts com PRUNE (corte B, issue
  #21 P1-3+P2-7)**: o fiscal do camping reprova remoção não declarada — cada
  símbolo em `metrics.symbols.removed` fora de `removed_symbols`/`death_proofs`
  vira reason `PRUNE_SYMBOL_UNDECLARED:<símbolo>` (fim do PASS com remoção
  oculta: a repro da issue — remove `dead`+`run`, declara `dead`, PASS —
  agora FAIL nomeando `run`; caso positivo preservado). O espelho
  `scripts/validate-flow-engine-boundary.d.mts` ganha `"PRUNE"` nos unions de
  `mode`/`requested_mode` (fim do TS2367×2 no consumidor tipado; o 4º modo
  tinha nascido sem emenda do espelho) e o vocabulário vivo `ALLOWED_MODES`
  passa a ser exportado, com vigia provando d.mts ⊇ vocabulário — o 5º modo
  esquecido pega RED sozinho. RED 3/4 → GREEN 4/4
  (`tests/issue-0021-corte-b.test.ts`, repros publicadas; NUNCA podar);
  suíte 1031/1035.

- **sentinela do cluster verdict com ponto de intercepção completo (corte
  D′, issue #26)**: as regex `PAR_INLINE`/`PAR_INLINE_INVERSO` de
  `tests/onda-verdict-d50b1.test.ts` só engoliam `?.\w+` como forma de
  acesso ao campo — o MESMO par inline `pronto || pronto_com_ressalvas`
  com `flow.status` direto escapava da varredura E da contagem (cópia nova
  invisível). Cura: grupo intermediário `\w+(?:\?\.\w+|\.\w+)*` (variável
  nua, `.y`, `?.y`, encadeado). RED-first: 2 its novos atestam as duas
  regex nas 4 formas × 2 ordens + fronteira sem falso positivo
  (singulares deliberados e `complete`/`archived` continuam fora); 7/7.
  Varredura de classe: o optional-chaining parcial morava só nesta
  sentinela.

- **withFlowLock tolera EPERM transitório de sharing violation no Windows
  (cura do CI run 5)**: o loop do lock em `src/store.ts` só tolerava EEXIST
  na criação `wx` do `.meeting.lock` — no Windows a sharing violation de
  criação/deleção concorrente do MESMO path chega como EPERM (errno -4048,
  Node), então a disputa legítima de lock (5 `goal_start` concorrentes no
  mesmo flow) explodava como erro no runner (run 44509417046,
  `tests/engine.test.ts > claims the idempotency key...`). Lacuna de
  produção na frota Windows-first: dois agentes no mesmo flow batem a mesma
  corrida. Cura: EPERM com o lock presente no disco entra no MESMO fluxo de
  disputa do EEXIST (retry); EPERM real de permissão (path inexistente —
  lstat ENOENT) continua fail-fast. RED→GREEN:
  `tests/store-lock-eperm.test.ts` 2 its (disputa determinística com o
  vencedor criando/soltando o lock ao redor do EPERM simulado + fail-fast
  de permissão real preservado); suíte 1025/1029.
- **evidence não-versionada reprovada pelo camping (cura do CI run 4)**: o
  validador ganha o gate `EVIDENCE_NOT_VERSIONED` — record/declaration que
  cite `.agents/` (gitignored por design, viaja via PLAYBOOK) como evidência
  reprova mesmo com o arquivo existindo no disco local, porque evidência de
  camping tem que ser reabrível no clone limpo (mesma classe da issue #19,
  claim-sem-receipt; medida no CI run 44505736533, reason
  `EVIDENCE_NOT_FOUND:.agents/AUDITORIAS/.../m1-recompute.json` —
  existsSync passava mudo na máquina local e morria no runner). O declaration
  vivo `CORTE-B-PRIME-PENDING-CYCLE` foi higienizado para citar só o teste
  versionado; a cerimônia (RED 5/6 + vigília M1) continua documentada nos
  campos `red_observed_failure`/`behavior_preserved_by` do record e no flow
  PPIRTV. RED→GREEN: it novo em `tests/issue-0027-replay-chain.test.ts`
  (fixture com o path `.agents/` EXISTINDO no disco ainda assim reprova);
  6 records antigos com o mesmo padrão seguem como dívida declarada — nunca
  são declarations de janela viva, então o gate não os retro-afeta.
- **blindagem do repositório + replay do camping (P1 + corte C′)**: CI
  server-side nasce no GitHub (workflow `check` com build + types + suíte
  completa — lacuna declarada: `audit:canonical`/capacity dependem de estado
  da máquina e ficam para lapidação própria); branch protection da `main`
  exige o status check para PRs com force-push bloqueado (administradores
  seguem no fluxo trunk-based da casa com os 6 gates locais — decisão
  declarada); dependabot alerts e secret scanning habilitados. Corte C′
  (issues #27 + P2-4 da #21): a selagem retroativa passa a valer também no
  CHAIN_REPLAY com referência no HEAD da janela — selo pago DENTRO da
  janela (prática da casa: selo = commit seguinte) conta como história
  selada, fim do CONSECUTIVE_EXCEPTION falso na janela histórica; blob
  ausente do elo vira reason dedicado nomeando o record
  (`CHAIN_REPLAY_BLOB_UNAVAILABLE:<id>` / `LEDGER_CHAIN_BLOB_UNREADABLE:<blob>`)
  — o blob solto 7901ecac (PIPELINE-SHRINK) segue como grandfathering
  permanente documentado. RED 2/4 → GREEN 4/4 em
  `tests/issue-0027-replay-chain.test.ts`; suíte 1022/1026.
- **ciclo pending completo (corte B′)**: o anexo de review e o `goal_status`
  passam a consultar a MESMA fonte que o fiscal no ciclo pending —
  `pendingAttachScope` (review-scope-attribution.ts) recomputa corroboração
  Git + attribution VIGENTE (fallback união A2); com pendência o fingerprint
  do anexo usa as MESMAS opções com que o fiscal gerou o
  `pending_review_fingerprint` (exclusão confirmada pelo Git deixa de morrer
  em REVIEW_SNAPSHOT_FILE_REQUIRED); o anexo aceito grava `changed_files` e
  `deleted_files` JUNTO com `implementation_fingerprint` (os-dois-ou-nenhum,
  fim das duas verdades); `goal_status` publica `pending_review_scope` com
  caminhos e fingerprint que o anexo aceita. Issues #22 #23 #24 #25 (RED
  5/6 → GREEN 6/6 em `tests/issue-0022-pending-cycle.test.ts`; vigília M1
  PEGA no recompute). Fiscal INTACTO. Paga o selo do record
  EMENDA-A2-RESTORATIONDATA-FIX (commit c9a3196 + parent 047e147, blobs
  conferidos).
- **Emenda da emenda (restorationData)**: o corpo de `persistFiscalBlock`
  montava o `data` do evento com apenas as 2 chaves antigas — descartava
  `pending_changed_files`/`pending_review_fingerprint` (bloqueio do 5344
  veio sem pending ao vivo). Corrigido com spread condicional; selo do
  record EMENDA-A2 pago (047e147 + parent ae11cfa) + record EXCEPTION do
  delta.

## Emenda A2: anexo de review aceita o escopo corroborado pendente — fim do deadlock anexo×fiscal (2026-11-18, flow 5384)

- **DEADLOCK-ANEXO-FISCAL curado pelo ponto de intercepção** (veredito
  $oraculo-legado autenticado: Esboço de Efeitos cap.12 + Pontos de
  Intercepção cap.13, ptbr-2013-bookman-ocr; grafo rico legado-eficaz 405n):
  quando o commit sai entre goal_start e goal_verdict, o evento
  `fiscal_policy_blocked` agora registra `pending_changed_files` +
  `pending_review_fingerprint` do conjunto corroborado avaliado, e o anexo
  (`evidence_add`) valida o `reviewed_implementation_fingerprint` contra o
  strict da UNIÃO persistido∪pending (função pura nova
  `pendingReviewScopeForAttach` em review-snapshot.ts, irmã da
  `pendingReviewAdditionsFor`). **O fiscal permanece INTACTO** (exige o
  corroborado real — nunca afrouxar). RED do CICLO 2/4 → GREEN 4/4; vigília
  M1 PEGA. Selo do record ISSUE21-CORTE-A pago neste corte (commit ae11cfa +
  parent 2336e3a, blobs conferidos — vencimento era este commit). Flow 5344
  destravado e fechado até terminal.

## Corte A da issue #21: as 3 falhas de attribution curadas + selo D50B1 pago (2026-11-18, flow 5344)

- **P1-1** — veredito positivo carrega o flow avaliado para a gravação
  SEMPRE (`attributedVerdictSnapshot`), e a adoção automática devolve o
  fingerprint recomputado do conjunto corroborado: `prepareVerdictSnapshot`
  confere avaliado↔gravado nos DOIS modos (Introduzir Asserção, Fowler 2ª ed
  PT-BR p.267 zona range_0241_0300 l.1018 — autenticado pelo $oraculo-refatoracao
  com grafo rico 605n exit 0 + FTS5/RG no fulltext). Fim do "avalia uma
  revisão, grava outra".
- **P2-5** — exclusão histórica colidente com path agora declarado não é
  adotada (`collectAdoptableAttributionIds` extraída com predicado de
  colisão): o arquivo incorporado PERMANECE no escopo (ampliação vira revisa
  pendente); `assertExternalPaths` nomeia `offending_paths` e orienta a ação
  (molde 0003/D-34 — chave do reason exata).
- **P3-9** — `attributionHint` recebe os ids adotáveis do MESMO crivo async
  (3º parâmetro opcional, assinatura sync preservada): só oferece o que a
  citação aceitaria; vencida presente vira orientação de renovação.
- **Selo pago**: record `FE-2026-11-18-VERDICT-CLUSTER-SWAP-D50B1` ganha
  `commit` 2336e3a + `parent` 9c23533 (blobs conferidos) — vencimento era
  exatamente "próximo commit que tocar o motor". RED 5/7 → GREEN 13/13
  (caracterizações 0012 preservadas); vigília M1 PEGA (crivo de colisão).
  Cortes B (camping), C (hooks merge), D (principles+TOOLSBOOK) na fila.

## Onda do cluster verdict: 8 sítios inline migram para isPositiveVerdict + 2 selos pagos (2026-11-18, flow 5287)

- **EST-D50B-1 RESOLVIDO**: os 8 sítios de par-positivo inline do motor
  (7 pares l.2562/2565/2667/2671/2741/3029/4018 + 1 negado l.4624-4625)
  migram para a fonte única `domain.isPositiveVerdict` (SRP p.101/p.121
  autenticado pelo $oraculo-solid — FTS5 BM25 p.101/p.121 + grafo rico
  2157n; silêncio-do-dono = recomendada). Fronteira preservada e vigiada:
  singulares l.2630/l.3981 (semântica só-"pronto" deliberada) e
  flow.status complete/archived ficam fora. Vigília M1 PEGA ao vivo
  (mutante compilou, `sobreviveu: false`, restaurado por bytes).
- **Selos pagos no mesmo corte**: records
  `FE-2026-11-17-PRUNE-MATERIAL-ACTIVE-CREDITS` e
  `FE-2026-11-17-VERDICT-ATTRIBUTION-0012` ganham `commit` deste corte
  (LEDGER_CHANGE_REQUIRES_TARGET_CHANGE satisfeito: motor+ledger na mesma
  janela). Teste `tests/onda-verdict-d50b1.test.ts` vigia a TABELA de
  sítios contra o registro vivo (molde D-33) — NUNCA podar.

## verdict reutiliza attribution aprovada e restaura atomicamente (ISSUE-LOCAL-0012) (2026-11-17, flow 5250)

- **FE-2026-11-17-VERDICT-ATTRIBUTION-0012**: cura das 2 arestas do
  ISSUE-LOCAL-0012 no fechamento de GOAL v3 com janela paralela. **(a)**
  `goal_verdict` SEM `scope_attribution_evidence_ids` agora REUTILIZA
  attribution aprovada com binding válido (`git_head_base` + fingerprint das
  exclusões — predicado extraído `attributionBindingCurrent`, reuso do crivo
  l.165-167) em vez de re-executar com lista vazia e re-trazer alheios;
  sem attribution válida o comportamento atual permanece. O reason-string
  `review_required` NÃO muda (8+ sítios casam por igualdade) — a MENSAGEM
  `PPIRTV_FISCAL_BLOCKED` ganha sufixo `attributionHint` nomeando o campo e
  os ids reutilizáveis (erro-que-ensina, família 0003/D-34). **(b)** verdict
  rejeitado restaura ATOMICAMENTE `changed_files` +
  `implementation_fingerprint` (`withRestoredBlockedVerdictSnapshot` em
  review-snapshot: restauro + recompute na mesma escrita — Substituir
  Variável Derivada por Consulta, Fowler cap. 9) — acaba o híbrido que
  bloqueava `evidence_add` com `FINGERPRINT_MISMATCH` e custava 2 regress.
  RED-first 3/5 (receipt), GREEN 5/5, vigília M1 PEGA (adoção derrubada →
  it reprova; `sobreviveu: false`, restaurada por bytes); veredito
  `$oraculo-refatoracao` GO-PADRAO (grafo rico 1212n comunidade 39 + citação
  autenticada cap. 9). Trilho `2026-11-17-verdict-attribution-0012`.

## Modo PRUNE do camping: dead-code sai com morte comprovada (2026-11-17, flow 5214)

- **FE-2026-11-17-PRUNE-MATERIAL-ACTIVE-CREDITS**: 4º modo `PRUNE` no fiscal
  do camping (`scripts/validate-flow-engine-boundary.mjs`) — remoção de
  dead-code **sem destination** com `death_proofs` por símbolo (callers=0 por
  grafo/rg com receipt + tests_for=0 + suíte verde + tsc 0); PROÍBE
  destination_module; herda os tetos do SHRINK (linhas<0, sem decision/export
  novos). **OCP** (cap. 9 p.99): regime estendido, SHRINK/CONTAIN/EXCEPTION
  intocados — veredito `$oraculo-solid` autenticado (grafo 106 nós + SRP
  `full_text.md:2573` + Viscosidade whitepaper PT). RED-first 4 its
  (`DECLARATION_MODE_INVALID` ×6 no receipt) → GREEN 40/40 → vigília M1 PEGA.
- **Uso real no mesmo corte**: `materialActiveCredits` (morto desde d9ddada,
  0-callers em 2 builds CRG) removido — **fecha ISSUE-LOCAL-0013 e
  EST-UNTANGLE-261117**; cadeia do ledger encadeia com a maratona
  (36027ec→8f04e30c) e o elo final BINDING selado com 33a34b9.
- `FLOW_ENGINE_EVOLUTION.md` ganha seção do modo PRUNE (contrato público);
  linha do camping no AGENTS passa a 4 modos.

## Onda da maratona: clusters pipeline + binding (2026-11-17, flow 5182)

- GO-PADRAO do dono (`$oraculo-refatoracao`); Trilho
  `maratona-pipeline-binding-261117` (flow 5182). 2 árvores fora do teto
  CC/linhas extraídas sob cláusula de maratona (SHRINK fiscal com
  `behavior_preserved_by`):
  - **FE-2026-11-17-MARATONA-PIPELINE-SHRINK**: cluster pipeline (58L>50) →
    `src/pipeline-policy.ts` (`normalizePipelineItem` + `pipelineEvidenceText`
    + `NormalizedPipelineItem`); 9 its de caracterização; vigílias M1/M2 PEGA.
  - **FE-2026-11-17-MARATONA-BINDING-SHRINK**: cluster binding
    (`assertCompatibleGoalBinding` CC18>10 + `sameStringSet`) →
    `src/goal-binding-compat.ts` com **Decompor Condicional** (CC 18→6,
    predicates nomeados por campo; mensagens e ordem do
    `GOAL_BINDING_MISMATCH` preservadas); 9 its de caracterização; vigílias
    M3/M4 PEGA.
  - **FE-2026-11-17-MARATONA-NORMALIZE-COMPARABLE-SHRINK**: helper
    `normalizeComparable` (consumidor duplo: motor + binding) → `lang-utils`.
- Motor canônico de CC: `medir_cc_engine.py` (correção do dono ao vivo;
  `medir-cc.py` é legado silencioso). Baseline/depois com número medido.
- TRACKER novo: lacuna do camping para dead-code sem destination (SHRINK exige
  mapping presente no destino, validador l.661-663) — `materialActiveCredits`
  permanece (EST-UNTANGLE-261117).
- Fronteira TRACKER-0012 respeitada (zero diff em l.2500-2650 e arquivos do
  0012).

## Untangle estrutural CRG-driven (2026-11-17, flow 5150)

- Skills `dex-untangle-codebase` + `dex-untangle-prune-tests` com CRG
  (fork 2.4.0+dex.1) como motor de evidência; fronteira TRACKER-0012
  respeitada (motor da área verdict intocado; `goalVerdictUnlocked` só
  registrado).
- Vereditos por interrogatório documental (citações no `.agents/UNTANGLE-LOG.md`):
  Comments=SIM (clean-code l.5378/5428; vacuidade no recorte), Tests=SIM
  (AGENTS l.163-165).
- Sobras removidas: `resolvePpirtvHome` (wrapper morto), `PositiveVerdictStatus`
  (type órfão), `NullMemoryGraphProvider` + it tautológico,
  `MemoryRuntimeStore.append` (método morto, achado da varredora). Cópias
  consolidadas na fonte dona lang-utils: `stringArray` (principles) e
  `unique` (verdict-learning).
- Camping flow-engine: NOT_APPLICABLE (remoção de `materialActiveCredits`
  REVERTIDA por bytes — validador não tem modo sem destination; lacuna
  EST-UNTANGLE-261117 estacionada com owner $oraculo-refatoracao).
- Suíte 967→**966 passed** | 4 skipped (**970**; −1 = it podado), 78/78
  arq; tsc src+tests 0; `detect-changes` risk 0.00, 0 test gaps; npm run
  check COMPLETO exit 0.

## Instalação — gate merge-check (pre-merge-commit) + fichas staleness (2026-11-16)

- **Parte A**: hook `tools/playbook/hooks/pre-merge-commit` (hooksPath vigente
  preservado, hooks antigos intactos) — merge-check três vias do fork da casa
  `2.4.0+dex.1`; `merge-check.conf` com `SUITE="npm test"`; escapes
  `MERGE_CHECK_SKIP=1`/`--no-verify`; resolved-merge roda a suíte no worktree
  (camada textual daria falso-positivo); exit 1 bloqueia, execution_error
  reporta sem bloquear. Próximo `git merge` real o exercita.
- **Parte B**: ficha `STALENESS-ARTEFATOS-DERIVADOS` emendada (MAPAS real,
  projeções TOOLSBOOK, doctor 2026-11-16) + ficha nova
  `MERGE-CHECK-HOOK-PRE-MERGE` (5W2H com E-ses) no `.agents/GATILHOS-VIVOS.md`
  + 1 linha no `AGENTS.md` junto à regra do CRG. PLAYBOOK regen (estava drift).

## D-52 — corte de rede ppirtv-checkin + janela 0011 + barata de fixture (2026-11-16)

### Corte de rede (décimo-primeiro da frente; régua ganha `ppirtv-checkin`)
- 21 = **12 (c)-import** [flow-engine l.47, 2-6 usos no corpo cada] + **1
  (c)-interno PEGA** [`memoryCheckoutAccountability`, M5] + **2 (a)-mutação-PEGA**
  [`hasFutureAction` M8, `hasQuando` M9] + **6 (b) PAGAS**
  [checkInTrailAlignment/evidenceCheckoutAccountability/utilityCheckoutAccountability/
  loopCheckoutAccountability/learningCheckoutAccountability + ramo strong do
  evidenceQualityReasons — its toEqual/toBe + **6/6 vigílias PEGA**] + **0
  mortos** (todos com consumidor real — corte behavioral puro, `src/` intocado).
- Classe do corte: **prestações de contas do checkout sem vigília de campo** —
  a suíte exercitava o checkout agregado sem conferir os CAMPOS dos
  sub-objetos de accountability.
- Janela quebrada TRACKER-0011 curada no mesmo corte: hook do pre-commit
  cita a dona real do motor (`dex-complexidade-ciclomatica`) — 1 linha.
- Fronteira checkin↔verdict MAPEADA como insumo do TRACKER-0012 (sítios
  reais na TABELA da auditoria; nenhum tocado).
- Régua: ppirtv-checkin **15/21** (sem-ref 6, todos decididos); TOTAL
  99→**114/299**, sem ref 175→**181**.
- BARATA (paga ao vivo, classe nova): fixture de grandfathering com
  `expires: "2026-11-15"` (3×) virou a suíte vermelha um dia após sem diff
  real — vacina `futureExpiry()` (+14d, teto 30d do validador l.331-338);
  classe impossibilitada por construção.
- Suíte 961→**967 passed** | 4 skipped (**971**), 77→78 arq; `npm run check`
  COMPLETO verde.

## D-51 — corte de rede principles.ts: 31 exports decididos (2026-11-15)

### Corte de rede (décimo da frente ampliada; régua ganha `principles`)
- 31 = **5 (a)** [1 nominal `loadOperationalContractSync` + 4 mutação-PEGA:
  defaultWorkflow/operationalTrashDefinition/secretEnvConsumptionPolicy/
  earlySecurityProportionalityPolicy] + **5 (b) PAGAS** [as delegações de
  array: promptGuidance/readyDefinition/gateFinalOutput/finalReportModel +
  operationalContractMeta — its toEqual + 5/5 vigílias PEGA] + **19 (c)** +
  **2 MORTOS removidos** (`loadOperationalContract` async,
  `principleChecklistSync` — RED: tsc src+tests 0 + engine 199/199).
- Classe do corte: **delegações de leitura do contrato sem assert** (array/
  record sobrevivem; policies têm cobertura viva — sonda discriminou).
- Barata nova: mutação com linha idêntica ao irmão → count==2 → vacina
  anti-duplicata do harness rejeita (use linha ÚNICA).
- Suíte 956→**961/965 (77 arq)** medida 2×; régua principles **6/29**, TOTAL
  **99/278**, sem ref **175**; camping NOT_APPLICABLE (motor intocado).
- Sub-famílias medidas para onda de decomposição futura (destrava EST-D50B-1).

## D-50b — closure de VERDICTS: fonte única do par-positivo (2026-11-15)

### Corte de coesão (CCP l.5895; paga EST-D50-R6-1, R6-2 parcial)
- `src/domain.ts`: nasce `POSITIVE_VERDICTS` + `PositiveVerdictStatus` +
  `isPositiveVerdict(status: string | undefined)` (helper é DONO do conhecimento
  "undefined não é positivo"); `PipelineFlowStatus` passa a derivar de
  `VerdictStatus | "pending"` — redeclaração manual morta (EST-D50-R6-1 PAGO).
- 5 de 13 sítios consumindo a fonte: meeting-policy 3 (incl. forma negada l.30,
  12º sítio descoberto NO corte) + review-scope-attribution 1 + verdict-fiscal-policy 1
  (Set privado `POSITIVE_VERDICT_STATUSES` morto — 13ª cópia do garimpo).
- **8 sítios flow-engine estacionados (EST-D50B-1)**: camping fiscal reprova
  promoção-a-função (detector assina condição por STRING — decision added,
  l.410 incondicional); EXCEPTION bloqueado (consecutividade + sem RED honesto
  em refatoração pura). Cláusula maratona: sem seam seguro → estacionamento.
- Prova de fechamento congelada: PRE documental + POS executável (mutação remove
  "pronto" de VERDICTS → tsc exit 2 com 3 erros nos consumers) em
  `.agents/AUDITORIAS/2026-11-15-closure-verdicts/FECHAMENTO.json`.
- Suíte 956/960 (76 arq) medida 2×; tsc src+tests exit 0; camping NOT_APPLICABLE;
  régua domain 18/82, TOTAL 93/249, sem ref 152; `npm run check` exit 0 COMPLETO.
- Vacina do turno: restauração de mutação com working tree SUJO exige backup de
  BYTES (cp) — `git checkout` apagou as edições do corte (baseline era o working
  tree, não o HEAD).

## D-50 — corte de rede domain.ts + TOOLSBOOK v2 (2026-11-14)

### Corte de rede (nono; primeiro FORA da maratona; régua ganha `domain`)
- `src/domain.ts`: 80 exports decididos — 14 (a) + 47 (c-import) + 14 (c-interno)
  + 4 (b→PAGAS) + 1 morto removido (`NEXT_PHASE`, rg zero-consumidor; coreografia
  de fase vive no motor). TABELA em `.agents/AUDITORIAS/2026-11-14-rede-domain/`.
- Classe do corte: **unions cobertos por typecheck, COLEÇÕES sem assert** — 4 its
  de caracterização (`tests/domain-rede-d50.test.ts`) + **4/4 vigílias PEGA**
  (VERDICTS/DEFAULT_BACK_TO/GOAL_VERDICT_POLICIES/REQUIRED_RESOURCES);
  DEFAULT_BACK_TO sobreviveu repo-wide pré-vigória (952/952).
- 4 unions provados vivos por mutação-de-valor quebrar tsc
  (REQUIRED_TOOLS/MEETING_TYPES/MEMORY_WRITE_POLICIES/PROMOTE_SCOPES).
- Suíte **952→956 passed (960, 76 arq)**; régua rodada 10: TOTAL
  **75→93/246 code, sem ref →149** (domain 18/79).
- R6 (dex-duplicacao-codigo, método): `PipelineFlowStatus` redeclara `VERDICTS`
  à mão + par-positivo inline 12× em 3 arquivos → estacionamento
  $oraculo-refatoracao; pares const+type exemplares 10/10.

### TOOLSBOOK v2 (paga ISSUE-LOCAL-0010)
- `TOOLSBOOK.json` + projeções na **RAIZ** (GO do dono); `--check`
  **structural_fresh exit 0**; gate 4 do pre-commit no contrato novo;
  porta `AGENTS.md` sanitizada; `tools/TOOLSBOOK.md` v1 morto (história 65a0a80).

### Emenda de rito (incidente lock stale)
- Remoção de `.mutacao-amostra.lock` stale EXIGE `git diff <src>` antes de
  liberar o lote (SIGKILL não tem finally; VERDICTS semeado ao vivo e
  contaminou 2 runs — curado com `git checkout` bytes + 4 vigílias limpas).
  Nunca vitest manual com lock ativo.

- 2026-11-14 — **pre-commit duplicação-delta: 5º gate do hook anti-reescrever-função (vacina executável no chokepoint)** (Trilho `.agents/PLAN-TASKS/2026-11-14-precommit-duplicacao-delta.md`; GO do dono após a admissão da skill `dex-duplicacao-codigo` no registry — corte 3.502.0/cc2c18d5, que DOCUMENTA a receita; este corte IMPLANTA no repo consumidor): `tools/check-duplicacao-delta.py` consome o motor vivo `medir-duplicacao.py` da skill global `dex-complexidade-ciclomatica` (R6/R16 — zero medição própria, determinístico por hash de AST normalizada; R13: só `.py`, `test_*` fora por natureza) e BLOQUEIA commit cujo staged participa de grupo Type-2 ENTRE arquivos com as DUAS localizações (`arquivo:linha nome <-> arquivo:linha nome`); `tools/duplicacao-allowlist.json` versiona exceção com motivo (R10, schema `dex.duplicacao.allowlist.v1`); 5º bloco do `tools/playbook/hooks/pre-commit` com padrão P10 (motor ausente na frota = aviso, nunca trava — lição ISSUE-LOCAL-0010/CRG); motor doente = falha FECHADA com ação (nunca silêncio). **RED/GREEN provados ao vivo**: fixture Type-2 gerada por AST (clone de `span_simbolo` com identificadores trocados — mesmo hash por construção) → `--check` exit 1 com as 2 localizações (44L); par na allowlist → exit 0; **commit real com a fixture staged ABORTADO pelo hook** (evidências em `.agents/AUDITORIAS/EVIDENCIAS/2026-11-14-precommit-duplicacao-delta/`). Baseline do repo nasce VERDE: 6 .py/31 funções/0 grupos entre-arquivos (allowlist commitada vazia). Custo R17 medido: **0.274s**/commit com .py staged. Bug de nascimento pego na própria prova: o motor reporta BASENAME nos membros do grupo e o filtro inicial casava path completo = falso negativo — curado casando por basename (napkin). Suíte INALTERADA **956 (952+4)** medida 2×; `npm run check` exit 0 no fechamento; CAPACITY reavaliado (bloco precommit-dupli; gate PASS 36 capabilities); TOOLSBOOK.md segue em drift declarado ISSUE-LOCAL-0010 (motor v2 exige catálogo llm_authored — corte próprio).

- 2026-11-14 — **D-49 · corte de rede fiscal-blockers: 39 símbolos decididos (14a-linha/14a-mutação/7b-PAGAS/4c) — 7 lacunas EMPATAM o recorde; régua 14→21/39 (TOTAL 68→75/167, 95→88 sem ref); BARATA do harness paga: âncora não casava GENERICS** (Trilho `2026-11-14-rede-fiscal-blockers.md`, flow 4955; GO do dono por aceite da recomendação $oraculo-refatoracao — grafo rico refatoracao-903e32aa 605n pela porta consulta-tema; behavioral PURO, flow-engine intocado — camping N/A): módulo 996L/39 exports (o maior monte pós-série D-42..D-48, 25 sem ref); consumers reais — flow-engine l.48 importa 31 símbolos + ppirtv-checkin 4 + memory-promotion 1 type + gate-resolution 0 (comentário) — **sem des-export**; **23 mutações válidas** (baseline focais 228/228 ANTES) + **8 repo-wide (74 arquivos)**: 14 PEGA focais + M21 `nextRequiredActionFor` focal NÃO via e **PEGA repo-wide** (mcp.test confere `resolve_blockers` — o repo-wide salvou, igual M6 do D-48) + **7 sobreviventes 74/74 TODOS pagos com 7 its** (`tests/fiscal-blockers-rede-d49.test.ts`) e **7/7 vigílias PEGA** (M4 failed=2; M19 failed=1): `lastIndexWhere` (varre de trás SEM pular índices — [2,9]→0 discrimina passo-2), `blockerLoopId` (normalização lower/underscore/trunc-90/unknown), `blockerDiagnosticsFor` (fonte `current_fiscal_policy` p/ blocker vivo só no fiscal ATIVO — diagnóstico por fontes NUNCA assertado), `fiscalBackTo` (fallback mode-aware full→pensamentos/compact→concepcao), `hasMemoryMiningRun` (evento memory_mined OU memory_mining.last_run_at), `hasHygieneScan` (só o evento, independe de bloquear), `latestLibrarianStatusFromLedger` (ÚLTIMO recall, não o primeiro nem o último evento); **BARATA DE CLASSE no harness**: âncora de símbolo `span_simbolo` não casava GENERICS (`lastIndexWhere<T>(` → "simbolo nao achado" FALSO) — emendada `(?:<(?:[^<>]|\{[^}]*\})*>)?` (2 pontos; backup .agents/TMP/mutacao-amostra.py.bak-261114); sem a emenda 2 lacunas + 1 PEGA eram invisíveis; **INCIDENTE do driver pago ao vivo**: lote-1 com `--simbolo X` placeholder → 23 runs INVALIDOS abortados NA GUARDA (zero mutação no disco — as vacinas do D-45 seguraram) e o driver imprimiu "23/23 PEGA" lendo campo `sobreviveu` INEXISTENTE do JSON = falso verde do EMISSOR (instância VACINA-DECLARADA-NAO-EXECUTADA; leitor corrigido exige `valido=True`); tropeços de mutação catalogados: literal com valor pré-existente no arquivo (slice(0,2) l.341 → "mutação não viva"), membro fora do union (TS2367/quebra-compilação → remutar membro VÁLIDO: error→info, default→empty), literal fora do span (heurística objetual → literal do INÍCIO da função); **vigília é o juiz**: 2 its iniciais não discriminavam (M4 passo-2 só erra quando o último match NÃO é o fim; M19 último recall precisa não ser o último evento) — emendados até PEGA; suíte 949→**956 (952+4 skipped)**, 75 arquivos; `npm run check` exit 0 no fechamento; CAPACITY reavaliado (bloco d49); régua rodada 9 no REDE.md.

- 2026-11-13 — **EMENDA D-47 (falso verde herdado, pago no bloco #19) · `check:types` vermelho desde 0931caf: union `method` sem `"measurement"` + teste importando tipo não exportado** (descoberta ao fechar a #19 — o `npm run check` da #19 reprova em `tsc -p tsconfig.tests.json` com 3 erros no `tests/spt-declarative-proof.test.ts`, arquivo do D-47; reproduzido no HEAD puro `d4f86f5` via stash-probe — **herdado, não da #19**; o "check exit 0" declarado no 0931caf não pode ter incluído o check:types: falso verde de cerimônia): (1) `src/domain.ts` l.121 — `SptV3EvidenceRequirement.method` ganha `"measurement"`: o runtime TEM o case vivo (`src/spt-traceability.ts` l.454 `case "measurement":`, its D-47 verdes no vitest) e o union negava o contrato que o código executa — o tipo mentia sobre o código vivo; (2) teste importa `type CriterionProofInput` da fonte real `../src/domain.js` (spt-traceability apenas importa de domain, não reexporta — zero export novo). RED congelado: 3 erros tsc; GREEN: `tsc -p tsconfig.tests.json` exit 0 + suíte re-rodada 945+4 (949), 74 arquivos. Item TRACKER offline aberto para a classe (ISSUES-POR-REPO-DONO).

- 2026-11-13 — **ISSUE #19 · goal_status expõe a divergência de fingerprint do contrato SPT (binding drift) — FE-2026-11-13-ISSUE0019-GOAL-STATUS-BINDING-DRIFT-EXCEPTION** (Trilho `2026-11-13-issue19-goal-status-binding-drift.md`, flow 4919; GO do dono): cena real da issue (flow 2252 no AprendizadoConsultado): goal_status mostrava blockers de fase enquanto o binding SPT estava drifted — integridade do binding só visível no `ppirtv_trace` (troca de tool por consulta). **Reuso total da computação viva**: `sptBindingIntegrityFor` (wrapper de 8 linhas no `src/provenance-trace.ts`) expõe o `classifyFlow` INTACTO (contrato do trace preservado); `goalStatus` estende a fonte única do #10 (`sptBindingStatus`): lean ganha `spt_binding_integrity {status, reason_code}` **SOMENTE quando drifted** (2 escalares, economia da frota; cenas coerentes ficam de fora) e **full expõe o objeto completo sempre** (`fields_compared` com registered×current — o par que a issue citava); RED-first 2 its (`tests/goal-status-binding-drift.test.ts`: drift via edição do SPT no disco + cenário coerente com lean SEM o campo); tsc exit 0; camping EXCEPTION public_compatibility (record no ledger `docs/architecture/flow-engine-evolution.json`); suíte com os 2 its novos.

- 2026-11-13 — **D-48 · corte de rede review-snapshot: 17 símbolos decididos (11a/7b-PAGAS/2c — 2 rows híbridas com ramo (b) pago; emenda P1-1 do R1) — NOVO RECORDE de lacunas pagas num corte (D-47: 6); SÉRIE D-42..D-48 FECHADA; régua 8/17→15/17 (TOTAL 61→68/167, 101→95 sem ref — maior salto da série)** (Trilho `2026-11-13-rede-review-snapshot.md`, flow 4837; GO do dono com mesa indicada por $dex-localizador + $ponytail full — mentor-git eixo, mentor-typescript, mentor-teste-de-integracao; $oraculo-clean-code conselheiro ATIVO): corte BEHAVIORAL, `src/` intocado (todos os 17 exports com consumidor real — flow-engine l.59 importa 7); **24 mutações em 3 lotes** (baseline focais 51/51; repo-wide = suíte 72 arquivos) — **7 mutantes repo-sobreviventes 934/934 TODOS pagos com 9 its + 7/7 vigílias PEGA no arquivo final**: M13 wrapper `normalizeReviewPath` (única menção era comentário — prose_only), M4 `gitHeadAt` valor exato nunca observado, M5 **`freezeGitHeadBase` R14 IDEMPOTÊNCIA** (o módulo promete "idempotente em reuse" sem vigília), M1b rota resolved do fingerprint (redigida por RESOLVED via symlink), M7 regex de credenciais do `isSensitiveWorkspacePath`, M8 `restored_from` formato (**Issue #11: o campo que DISTINGUE restaurado×corroborado nunca assertado**), M9b pendentes-vazios sem gate aprovado; PEGA repo: M2 `diverged` fail-close (it NOVO-1 l.287), M6 `declaredReviewPaths` ramo history (5f via motor — focal não via, o repo-wide salvou a classe), M10b/M11b `pendingReviewAdditionsFor` (1f it issue #11 via goal_status full), M1a 2f, M12b 1f (focal certo); **INCIDENTE de coreografia pago ao vivo**: vitest concorrente ao harness de mutação leu o mutante VIVO no disco (falso vermelho; forense por `git diff` apontando M1b ativo; vacina: driver de lote é o ÚNICO mutador — conferir diff antes de rodar suíte); 4 INVALIDO meus: literais multi-linha × CRLF (lição D-46 re-paga — single-line daqui), TS2367 em union literal (mutar para OUTRO membro do union), narrowing de atribuição (mutar a CONDIÇÃO), M12-v1 focal incompleto (sobrevivente FALSO — a mutação decide com o teste CERTO); suíte 938→**947** (943+4 skipped); régua TOTAL 61→68 code, 101→95 sem ref; CAPACITY reavaliado (bloco `reavaliacao_d48_rede_review_snapshot`); `npm run check` exit 0 no fechamento.

- 2026-11-13 — **D-47 · corte de rede spt-traceability: 15 símbolos decididos (7a/6b-PAGAS/2c) — o corte com MAIS lacunas da série, TODAS pagas com 20 its; harness CURADO do INVALIDO silencioso; régua 2/15→8/15 (TOTAL 61/167, 101 sem ref — maior salto nominal)** (Trilho `2026-11-13-rede-spt-traceability.md`, flow 4792; GO do dono, $oraculo-clean-code conselheiro ATIVO): 12 mutações de descoberta congeladas — **7 repo-sobreviventes (914/914; M9/M10 a 929/929)**: M1b throws de ownership do `qualifyCriterionProof` (mutação `_MUT` indetectada), M2b `validateProofProvenance` INTEIRO morto (a validação de schema que a sessão D-46 sofreu mora no ZODLER do `evidence_add`, camada vizinha), M5b/M9/M10 as 3 projeções com formato id-first nunca assertado, M6b ramo measurement NUNCA exercitado, M8b requiresGoalEvidence ramo B (evidence_required sem policy) — controles M3 PEGA 17f (boolean), M4 PEGA 1f (stale), M7 PEGA 1f (diagnóstico #10); **20 its novos** (7 ownership código+DETAIL amarrados + 8 provenance código amarrado + measurement gte-limite/falha+lte + projeções + requiresGoalEvidence 3 ramos + stale na ADMISSÃO) com **9/9 vigias PEGA contra o arquivo final** (M1B com o mutante ORIGINAL `_MUT` — furo do substring fechado amarrando detail; M11 da emenda P1 do R1); **INCIDENTE do harness pago ao vivo**: INVALIDO era SILENCIOSO (return de guard pulava print/salva/exit após o finally; latente desde o D-45; forense por sys.settrace → linha exata; CURA com `_ciclo()` e veredito INCONDICIONAL; RED/GREEN M0) + emendas R2 (`return` com fronteira, span_heuristico para void/throw-only, âncora `^function`, guard anti-no-op, viva_no_disco obrigatório); adversarial R1 aprovado-com-ressalvas (1 P1: row 11 era (a) fantasma — pago com it+vigia M11) + R2 (2 P2 harness) — TUDO emendado na sessão; **2ª lição de escape**: heredoc gerador virou `` em BACKSPACE no fonte (chr(92) explícito daqui); lições de mutação: mensagem/valor (não guarda de narrowing — TS18048), vigília rompe substring, literal de mensagem compartilhada com prefixo único; régua TOTAL 55→61 code, 107→101 sem ref (D-42..D-46 somados: 5); suíte 918→**938** (934+4); imports nominais +6; CAPACITY reavaliado; `npm run check` exit 0 no fechamento.

- 2026-11-13 — **D-46 · corte de rede verdict-fiscal-policy: 14 símbolos decididos (11a/1b-subcampo/2c) — MÓDULO INTACTO (corte behavioral); régua 107 sem ref INALTERADA por design; harness PROMOVIDO a tools/mutacao-amostra.py (R17) e ENDURECIDO pela adversarial na mesma sessão** (Trilho `2026-11-13-rede-verdict-fiscal-policy.md`, flow 4748; GO do dono por aceite da recomendação $oraculo-pragmatico, $oraculo-clean-code conselheiro ATIVO): TABELA por símbolo com assert exato válido (EMENDADA pela adversarial: 2 P1 de citação fantasma — error-envelope l.68 é string FIXTURE e T25a participants vêm de requiredMeetingParticipants da meeting-policy; row 5 re-citada engine.test l.3741-3748 via wrapper `requiredCoo` engine l.4890) · **9 mutações congeladas** (lote re-rodado pós-emenda, JSONs self-contained com `literal`+`mutacao`+`vitest_saida`): M1 PEGA 2f (evento `regress_count_reported` — o campo-zero nominal era coberto pelo teto persistido, fiscal-recurrence l.79-84) · M2 PEGA 10f (`explicitMeetingTrigger` inversão da negativa — segundo campo-zero com cobertura comportamental densa goal-fiscal l.94-277) · M3 PEGA 2f engine (MEMORY_MINING_BLOCKED_VERDICT_REASON l.1759/1983) · M4 PEGA 2f (`countRegressions` drop `...reported`) · **M5 sobrevive 80/80 nos 3 focais + M5b PEGA 3f engine (T24/T24b/T26)** — `countHistory` = ressalva de ENDEREÇAMENTO (cobertura viva mora no engine.test, não na família fiscal) · **M6/M6b sobrevivente repo-wide (80+199 its) — a (b) do corte: subcampo `meeting_policy` de `FiscalPolicyResult` é CÓDIGO MORTO DE SAÍDA** (def l.20 + builder l.91, ZERO consumidores repo-wide; `meeting_required` do goal_status nasce no engine l.903; `resolver_blockers_fiscais` consumo vivo l.901 nunca assertado — o P1 do R1 confirmado por mutação ao vivo; limpeza estacionada EST-D46-MEETING-POLICY-SUBCAMPO owner $oraculo-refatoracao; it em código morto não se escreve) · **M7 PEGA 9f l.376 E PROVA O FIX DO SPAN ao vivo** (`latestFiscalBlockEvent` tem tipo de retorno objetual — o span antigo fechava na chave do TIPO e o corpo ficava fora = falso INVALIDO; emenda re-balanceia até o span conter `return`) · **HARNESS**: `tools/mutacao-amostra.py` = harness-v2 do D-45 promovido (R17 — 2º consumidor real paga a promoção; decisão do dono: MANTER PYTHON, irmã da régua e do gate playbook em tools/) + 4 emendas da adversarial R2: **restauração em BYTES** (read_text/write_text no Windows é lossy CRLF/LF e `restaurado:true` de texto não prova bytes — sha256 do alvo e1a606ff conferido pré/pós-lote), **TimeoutExpired→INVALIDO com JSON** (crash seco queimava 1200s sem artefato), **vitest sem linha de resumo→INVALIDO** (crash pós-tsc era falso `valido`), **exit 0 NÃO é PEGA** (documentado docstring+README+INDEX: 0=veredito válido ler `sobreviveu` · 2=INVALIDO · 1=crash) · **campo-zero nominal ≠ campo-zero comportamental: 3ª confirmação da série** (os 2 suspeitos tinham cobertura densa por campo) · régua: verdict-fiscal-policy 0/14 DECIDIDO, TOTAL 55/167 code, **107 sem ref inalterado por design** (sem des-export — todos os 14 com consumidores externos reais engine l.8/fiscal-blockers/meeting-policy/ppirtv-checkin; sem it nominal — nenhuma lacuna de ROTA) · suíte **918 (914+4) inalterada, provenance viva re-rodada 147.9s**; tsc exit 0; `npm run check` exit 0 no fechamento · **coreografia MCP fresca**: `changed_files` mora DENTRO do `provided` do gate_check; `evidence_attach` ENXUGA estrutura (só title/content) — provas/criterion_proof/review estrutural exigem **`evidence_add`**; criterion_proof com schema fechado (environment/producer/timestamp/limits; revision_set SEM head/generated_at); review com `reviewed_implementation_fingerprint` do fp RECALCULADO pelo goal_status full (2d6f05c2→cd911505 após CAPACITY/tools mudarem) · estacionados: EST-D46-NAO-PRONTO-FALSE (cena latente `nao_pronto+recurring_risk:false` desarma pending true — engine l.2631 roda pós-QUALQUER verdict gravado, contradiz comentário do módulo l.287-289; owner $tio-testador) + EST-D46-MEETING-POLICY-SUBCAMPO (subcampo morto + membro `deps.latestFiscalBlockEvent` passivo l.37).

- 2026-11-13 — **D-45 · corte de rede memory-promotion: 18 símbolos decididos (16a/1b-declarada/1c) — interface 31→30 exports, 108→107 sem ref; INCIDENTE do harness de mutações pago ao vivo (replace silencioso → 10 falsos sobreviventes) + vacina da classe** (Trilho `2026-11-13-rede-memory-promotion.md`, flow 4707; GO do dono, $oraculo-clean-code conselheiro ATIVO): TABELA por símbolo com assert exato válido · **11 mutações LITERAIS** (count==1 verificada + leitura viva do disco — a vacina): 10 PEGAS (hasV2CandidateIdentity 22f, sameCandidateResolution 10f, v2ReceiptsProveCommittedEffect 6f, demais 1f pelos its novos) + **M8 sobrevivente REAL declarada** (memoryCandidateLedgerDataWithResolution — o embed mora INLINE no engine l.1831; cena clássica não observável — DBG: resolução persistida ✓ scope aplicado ✓ resolution ausente; it tentado e REMOVIDO porque vermelho pré-existente = falso positivo de vigília; dívida $tio-testador) · **5 its novos** pagam 7 lacunas de assert (M2 já era coberto pelo teste pré-existente l.1439 — emenda P2-2; suggestion no classic/edit_queue; guard do boundary com appendLedger falho → pending+partial_pending+failures; MEMORY_HOME_REQUIRED pelo caminho do ENGINE — a citação server-config era FANTASMA, mensagem nasce em src/config.ts:41; reasons tags/owner_skill; promote theme do destino CLASSIFICADO + resolution embutida; committed-effect cena-a) · **INCIDENTE**: a 1ª rodada (gerador regex-de-assinatura) reportou 10/10 sobreviventes FALSOS — `str.replace` sem match não aplica nada e a 'mutação' nunca existiu no disco (probes forenses: símbolo novo executável + corpo mutado inócuo até o print do corpo revelar o texto original no arquivo 'mutado') — classe nova BASELINE-RED do EMISSOR; vacina no gatilho REDE-CORTE-POR-MODULO (literal verificado, nunca regex sem prova de aplicação) · citações fantasmadas na pré-sonda corrigidas (WORKSPACE_REQUIRED l.38 = config.ts:41; a do it MEMORY_HOME nasce no próprio símbolo :209) · EMENDA adversarial EXECUTADA (1P1+3P2+4P3): v2PromotionClassification re-citado l.462 (citations antigas eram de requireV2PromotionMetadata/engine-inline); M2 reclassificado (a) pago pelo l.1439; código morto return false l.173 (resíduo de mutação manual) removido · des-export do type V2CommittedBoundaryError (zero importador; liveness 34) · régua: memory-promotion 10/30, TOTAL 55/167 code, 107 sem ref (94→106→144→134→123→108→107) · suíte 913→**918** (914+4, provenance viva); CAPACITY reavaliado (gate PASS); `npm run check` exit 0 no fechamento.

- 2026-11-12 — **D-44 · corte de rede meeting-policy: 29 símbolos decididos (14a/1b-paga/14c) — interface 40→26 exports, 123→108 sem referência nominal; mutação SOBREVIVENTE virou teste** (Trilho `2026-11-12-rede-meeting-policy.md`, flow 4679; GO do dono com autorização explícita do PIPELINE INTEIRO, $oraculo-solid no comando): TABELA por símbolo com **assert exato válido por linha** (regra D-43; 14 (a) + 1 (b) paga) · **EMENDA adversarial (P1 × 2 convergentes)**: requiredMeetingKind tinha CITAÇÃO FANTASMA (kinds assertados vinham de loopEscalationAction, outro símbolo) e a mutação "sempre transversal" **SOBREVIVEU 232/232** — lacuna REAL da escada divergente→convergente→transversal + atalho decisao → **it novo caracteriza a escada e a re-mutação agora FALHA** (1 failed; 5 mutações de amostra no total, todas com artefatos congelados em MUTACOES/ — classe BASELINE-RED; citações fantasma/título/setup corrigidas em 6 linhas da TABELA) · **14 (c) DES-EXPORTADOS** (explicitMeetingTriggerClearedByFactsUpdate, hasClosedMeetingKind, hasInsufficientRequiredCooperationMeetingSignal, historyAfter, loopMeetingSequence, meetingConsumedByLaterVerdict, meetingHasRequiredCooperationParticipants, meetingLinkedToFiscalBlock, meetingOpenedIndex, meetingOutcomeSummary, missingParticipantsFor, previousFiscalBlockIndex, requiredCooperationMeetingMaterial, suggestedCooperatorsForFlow — zero consumidor externo por rg + uso interno vivo; typecheck exit 0 é o RED natural) · **ESCOTEIRO-ONDA**: P3 textual da Onda 3 item 6 pago (reason "3 ocorrencias" descrevia o gatilho de forma confusa com count>3; corrigido para "gatilho a partir de 3 ocorrências"; 0 asserts no reason — suíte 206 verde nos arquivos tocados; o irmão uniqueCooperators mora em lang-utils, segue estacionado). Régua re-medida: meeting-policy **12/26** (14 sem ref), TOTAL **55/168 code, 108 sem ref** (evolução 94→106→144→134→123→108 — degrau fantasma "124" do título D-43 corrigido; nota honesta mantida: encolhimento parcial por cirurgia de denominador, 33 des-exports; dívida nominal paga por teste nos 4 cortes: 3 its). Suíte 912→**913** (909+4, 1 it novo; provenance viva); `npm run check` exit 0. ACHADO lateral estacionado: semântica "verdict após índice" com 3 implementações (fonte única quebrada).

- 2026-11-12 — **D-43 · corte de rede gate-resolution: 27 símbolos decididos por sonda de CAMPO — interface 35→25 exports, 134→124 sem referência nominal** (Trilho `2026-11-12-rede-gate-resolution.md`, flow 4651; GO único do dono precedido de análise $oraculo-solid com grafo rico — reconciled-20261006 é pré-maratona: contexto conceitual apenas, disco é a fonte; SDP máximo: o módulo é importado por 4 arquivos do src e TODO goal_gate_check/advance/verdict passa por ele): TABELA por símbolo com sonda por CAMPO (lição D-42 aplicada ao vivo: **mergePathFacts dava 0 hits sondado por nome interno `path_facts` e ganhou evidência DUPLA sondado pelo campo certo** — gate-provided-paths.test D-31 exercita o merge via updateFlowFacts com changed_files + o ramo estrito tem teste nominal próprio gate-resolution.test l.40 strictPathArray toThrow PPIRTV_INPUT_INVALID) — **16 (a) · 1 (b) lacuna de ASSERT paga** (mergePathFacts: execução incidental via setup do D-31 SEM assert da semântica própria → it novo de caracterização dos 3 ramos + mutação de vigília fallback→1 failed) · **10 (c) DES-EXPORTADOS** (DOCUMENT_FILE_EXTENSIONS, GateResolutionInput, PROVIDED_REQUIREMENT_KINDS, PROVIDED_REVIEW_INPUT_KEYS, ProvidedRequirementDiagnostic, ProvidedRequirementKind, ReviewEvidenceDiagnostics, gateSnapshotMatches, hasCurrentStructuredReview, isDocumentalFile — zero consumidor externo por rg + uso interno vivo; typecheck exit 0 é o RED natural; 35→25 exports). **EMENDA adversarial** (2 revisores: P1 "0 lacunas" universal-negativo da sonda genérica + citações infladas): 2 MUTAÇÕES DE AMOSTRA executadas ao vivo (canonicalVerdictChangedFiles→return [] = 1 failed no engine.test l.~3162; reviewCurrencyMissing→return [] = 2 failed — inclui o ramo do des-exportado hasCurrentStructuredReview); citações fantasma corrigidas (savedGateReusable: meeting-policy.integration removido — o `reusable` de lá é de meeting; changedFilesMatchReview: gate-provided-ignored removido; canonicalVerdict: assert EXATO engine l.~3162 citado); nota honesta: parte do encolhimento 144→123 é cirurgia de denominador (−19 des-exports acumulados). Régua: gate-resolution 9/25 (16 sem ref), TOTAL **54/182 code, 123 sem ref** (evolução 94→106→144→134→124→123 — o it novo pagou 1 nominal). Liveness acumulada declarada: 19 símbolos fora do denominador (noUnusedLocals continua corte próprio). Suíte 911→**912** (908+4, 1 it novo no gate-resolution.test; provenance no CAPACITY); `npm run check` exit 0 pós-des-export.

- 2026-11-12 — **D-42 · corte de rede fiscal-blockers: 35 símbolos decididos por evidência — interface 48→39 exports, 144→134 sem referência nominal** (Trilho `2026-11-12-rede-fiscal-blockers.md`, flow 4621; GO único do dono após veredito $oraculo-solid SDP/CCP/CRP; primeiro corte da fila mensurada pela régua D-41): TABELA por símbolo publicada com as 3 classes — **25 (a)** comportamento já coberto via motor com evidência citável por linha (CRP: teste nominal duplicaria contrato), **1 it de endereçamento NOMINAL** (`loopEscalationFor`: **EMENDA adversarial P1** — o T25c/T25d de engine.test.ts l.~5847-5961 JÁ assertava os 6 ramos com thresholds exatos; a análise pré-GO confundiu ausência nominal com ausência comportamental, exatamente o que a calibração D-41 proíbe; **0 lacunas comportamentais provadas**; o it novo paga a dívida de ENDEREÇO do símbolo e a mutação >=9→>=99 quebra T25c E o it novo — provado ao vivo, a suíte nunca foi cega), **9 (c)** DES-EXPORTADOS (blockerSources, graphifyReason, hasReviewEvidence, librarianExplicitlyOutOfScope, librarianReason, memoryMiningBlockedDiagnostics, memoryMiningBlockedSequence, memoryRequiredDiagnostics, statusValue — zero consumidor externo por rg + uso interno vivo 1-4×; **função permanece, só o export sai**; typecheck exit 0 é o RED natural da limpeza — nenhum consumidor quebrou; NÃO é remoção por métrica: é ausência comprovada de consumidor, salvaguarda 2 do REDE.md). Régua re-medida: fiscal-blockers **14/39** code (saúde nominal real 13/39 — 1 prose-only conhecido; era 13/48), TOTAL **53/192 code, 134 sem ref** (evolução 94→106→144→134; −9 do denominador são os des-exports — a régua não os mede mais, risco de liveness registrado: tsconfig sem noUnusedLocals). Suíte 910→**911** (907 passed + 4 skipped, 1 it novo); `npm run check` exit 0; typecheck prova a interface. **Emenda adversarial** (2 revisores: P1 nominal×comportamental em loopEscalationFor + P2 liveness dos 9 + P2 evidência (a) sem pin + P2 cópia stale + 3 P3): TABELA reclassificada (26a/0b/9c/1-nominal), citação de blockerLoopId corrigida (engine.test T25d l.~5939/5960), comentário do it reescrito (afroxamentos nulos não quebram; labels não assertados), cópia da adversarial regenerada, nota de provenance da suíte no CAPACITY.

- 2026-11-12 — **D-41 · estacionamentos tio-testador roteados: régua perene da rede símbolo×suíte + 4 decisões por evidência** (Trilho `2026-11-12-estacionamentos-tio-testador-rede.md`, flow 4581; GO único do dono "GO 🚀 estacionamentos tio-testador"; corte de FERRAMENTA zero src — camping N/A): o roteamento do dono (2026-11-09: $interrogador-documental por símbolo + $mentor-documental-teste-de-integracao para rede de INTEGRAÇÃO) foi **CONSUMIDO** pelo Trilho D-30 (flow 3982) — o interrogatório provou que a dívida residual é a **rede NOMINAL** (nome endereçável na suíte), não execução: casos-âncora `hasReviewEvidenceWithDeps` (verdict-fiscal-policy l.263-268, 0 refs mas TODO flow com review citada no verdict a executa) e `staleSelectedCriterionProofPaths` (**src/spt-traceability.ts:300**, endereço corrigido pela adversarial). A régua perene **`tools/test-symbol-coverage.py`** (8 módulos da maratona, incluindo gate-resolution devolvido à lista pela adversarial): medição pós-emenda **52/201 code_refs, 57/201 mention_refs, 144 sem referência nominal** — evolução 94→106→144 documentada no REDE.md. **Decisões**: Ondas 5(1)/6(1)/7(1) **CONSUMIDO-com-régua** (roteamento pago no D-30; dívida de rede segue ABERTA como fila mensurada — régua mede, não paga; cortes futuros nascem do REDE.md guiados pelo interrogador); Onda 3(5) flaky **NÃO-REPRODUZIDO** (≥11 rodadas documentadas + re-teste verde; rodadas verdes NÃO provam ausência de flake — fechado por vigília com rota de reabertura, declarado). **Emenda adversarial** (3 revisores: attacker/falso-verde/consumidor; 2P1+6P2+5P3): **(P1 prosa)** 6 das 49 "refs" eram comentário/título de it (o 100% de verdict-learning era UM comentário) → régua emendada com DUAS contagens `code_refs` (linha não-comentário) × `mention_refs` + `prose_only_refs` no JSON; **(P1 gate-resolution)** prometido no Trilho e sumiu da lista → devolvido (8/35, 27 sem ref); **(P2 tipos)** EXPORT_RE perdia type/interface/enum (denominador otimista 155→201); **(P2 exit)** "--json não-gravável crashava" e "src não-UTF-8 derrubava" → try/except + `errors=replace`; **(P2 armadilha)** cópia relocada da régua reportava 0/0 exit 0 → guard de âncora com **exit 2 alto** + cópia congelada REMOVIDA; **(P2 endereço)** caso-âncora atribuído a flow-engine em 4 superfícies — vive em spt-traceability.ts:300; **(P2 colagem)** nota CONSUMIDO 2026-11-09 da Onda 5 citava ramos da Onda 6 — corrigida, ramos próprios (statusValue/loopEscalationFor) na fila mensurada; **(P2 amostra)** calibração n=2 só falso-negativo — limite declarado; **(P2 salvaguardas)** risco de gate-implícito/remoção-por-métrica → regras no REDE.md (nunca quota; remoção segue rito do camping); **(P3)** "~13 rodadas"→"≥11 documentadas"; AUDITORIAS/INDEX atualizado; CWD-independência provada rodando de C:/. Suíte 910 inalterada (zero src); `npm run check` exit 0.

- 2026-11-12 — **D-40 · GITHUB #14 CURADA: sentinela de headroom dos dois budgets 5120 — tetos MANTIDOS com a margem provada** (Trilho `2026-11-12-issue14-budgets-5120-margem.md`, flow 4548; GO único do dono; corte de TESTE zero src — camping N/A): o estacionamento EST-20261013-BUDGETS-5120-PID declarava sensibilidade dos dois asserts `<5120` restantes (ppirtv_checkout compact, it l.1478; checklist/display compact, it l.2682) à largura do PID do servidor (flow_id ecoado em mais de um campo; flake esperado em PIDs de 6 dígitos), com o precedente l.1934-1939 (5122 provado por stash-probe → 5500 documentado) e a VETA da issue: **aumentar teto sem reprodução**. Cura pela caracterização de margem (conselheiro $oraculo-clean-code, selo T5 "Test Boundary Conditions" l.418 + G3 l.363, EN 2008): **asserts nos MESMOS its** (contagem de suíte inalterada) medem o payload real, contam os ecos do flow_id no JSON e derivam `headroom = floor((5120−len)/max(ecos,1))`; os tetos 5120 PERMANECEM e a sentinela exige `headroom ≥ 2` chars por eco — PID de 6 dígitos (+2 chars por eco) cabe, **provado ao vivo na máquina do corte** (3 its "compact" verdes). O teste vira sentinela: engordou o payload compact → headroom cai → acende ANTES do flake de produção, com a reprodução na mão para elevar o teto pelo rito do precedente (nunca às cegas). Estacionamento RESOLVIDO (com ressalva da sentinela documentada); erro de variável pego pela REVISAO-MINIMA antes de rodar (firstFlowId→flowId no it do display). **Emenda adversarial** (3 revisores): **(P2 off-by-one)** `headroom>=2` aceitava `len+2·ecos==5120` exato contra o teto `<5120` ESTRITO — blocos reescritos com **projeção de ID largo no payload real** (`split(flowId).join(flowId+"99")` = +2 chars por eco; assert `projected < 5120` estrito) — que também entrega o aceite literal "larguras CONTROLADAS" (o ID largo é exercitado, não extrapolado); **(P2 narrativa falsa)** o driver de largura é o **COUNTER do flow_id** (`store.ts:94-101`: `flow_<ts17>_<count4+>_<seq3>`, cresce após 9999/99999 flows), NÃO o PID do SO — narrativa herdada do precedente l.1949 e corrigida lá também; **(P3)** `echoes >= 1` exigido (payload sem flow_id não ganha headroom gratuito); mapa local ganhou a linha L1; Trilho CONCLUSAO. Its compact re-verdes (3 passed).

- 2026-11-11 — **OPS · GITHUB #15 RODADA 3 · SAGA FECHADA 33/33: família 3 decidida flow-a-flow com evidência — 9 arquivamentos via API, inventário de não-terminais zerado** (Trilho `2026-11-11-issue15-rodada3-familia3.md`, flow 4499; GO único do dono; corte de ops SEM D-xx e SEM src — camping N/A): os 9 flows com SPT não-terminal de jul-ago, preservados pela rodada 2 para decisão do owner, receberam decisão individual por interrogatório com evidência reabrível (`.agents/AUDITORIAS/2026-11-11-issue15-rodada3-familia3.md`): 1126 ppi-install (supersessão FORA do repo — `user_global_neutral` vive na skill registry com testes próprios + launcher + ppirtv_trace no catálogo) · 1291+1293 dedup V2 gêmeos (`dedupeKey` mining-policy.ts:176 + promote público MEMORY_CANDIDATE_PROMOTION_*) · 1345 gates por fase (o desenho é o estado VIVO do motor) · 1347 review snapshot (src/review-snapshot.ts + fingerprint em 3 módulos) · 1403 limpeza fixtures (verdict histórico BLOQUEADO vrd_1445_0024 + suíte hoje 910 + LIXEIRA viva) · 2342 piloto semântico (verdict NAO_PRONTO documental que REFUTOU o contrato) · 2367 A/B revisor (a skill candidata dex-ppirtv-validate-spt EXISTE e é rota canônica do AGENTS global — adoção decide) · 2407 autopsia vNext (SYSTEM_SNAPSHOT + VNEXT_ARCHITECTURE_DECISION 2026-08-03 como rotas atuais + DECISIONS_MAP D-01..D-39). **9/9 arquivados SOMENTE via API** (flow_archive, motivo individual citando a evidência, readback status=archived, evidências/verdicts preservados); verificador perene da rodada 3 `.agents/AUDITORIAS/2026-11-11-issue15-rodada3-verify.py` → VERDE **9/9 + acumulado 33/33 + 0 não-terminais remanescentes** (herda as vacinas da rodada 1: CWD-âncora por `__file__` + detector de arquivado-implícito fora da lista); comentário de saga na #15 (33/33, issuecomment-6809215340). SPTs permanecem no disco para reabertura por Trilho novo se o owner quiser. Tropeço operacional pego ao vivo: `while read` descarta a última linha de stdin sem newline final — a 9ª chamada quase ficou de fora (readback do verificador pegou); emitir listas sempre com terminator de linha. **Emenda adversarial** (5 revisores, 2P1/5P2/4P3; claim 9/9 sobreviveu — attacker "9/9 se mantidos", consumidor "nada destruído"): **(P1)** Trilho ER-02 apontava o verificador VELHO que falharia literal → corrigido para o da rodada 3 + velho ganhou cabeçalho SUPERSEDED; **(P1)** filtro substring 'issue15' do verificador escondia flow vivo → exclusão por LISTA EXPLÍCITA de executores + executor corrente aceito `active` com AVISO visível + escopo declarado; **(P2 material)** linha 2367 reescrita — o experimento A/B foi `inconclusive`/`no_promotion` (score-postrun-receipt.json) e a adoção da skill veio de **GO do owner 2026-10-31**, decisão documentada (não "a adoção decide"); 1403 cita o deletion-receipt.json real (deleção CONCLUÍDA pós-verdict, quarentena false); 1126 completado com o 4º P1 (trust proporcional, test_runtime_trust_proportional.py:57-151); 1293 cita o ledger (bindings distintos do mesmo SPT); acumulado exige identidade (reason da saga #15). Verificador re-rodado VERDE 9/9 + 33/33 + 0 restantes (escopo inventário #15).

- 2026-11-11 — **D-39 · GITHUB #18 CURADA: contratos de erro diferenciam reanexação de rastreabilidade de fingerprint SPT divergente** (Trilho `2026-11-11-issue18-diferenciar-rebind-rastreabilidade-fingerprint.md`; flow 4460; GO único do dono; corte **doc-only, zero src** — camping flow-engine NOT_APPLICABLE por ausência de edição do monólito): o consumidor que tropeçava em `GOAL_BINDING_MISMATCH` não sabia se devia tentar de novo, restaurar o SPT ou abrir flow novo — os dois mundos (reparo mecânico de mapa vs imutabilidade de binding) estavam documentados em superfícies separadas sem a costura que os diferencia. O guard (`flow-engine.ts:4759`, lança ANTES de qualquer mutação) e o envelope atual (`restore_original_binding_or_start_new_goal`, server.ts:1177) estão CORRETOS e permanecem intocados — a issue é `[docs]` por desenho. Cura documental em 2 superfícies: (a) `MCP_TOOL_ERROR_ENVELOPE_CONTRACT.md` — `GOAL_BINDING_MISMATCH` sai da linha agrupada para **linha própria** com as duas sub-rotas explícitas: (1) SPT editado sem intenção de trocar de plano → restaurar os bytes do fingerprint registrado (diagnóstico por `ppirtv_trace`, reason_code `spt_contract_fingerprint_drift`, registered vs current) e reatar com a MESMA idempotency_key; (2) contrato realmente alterado de propósito → **flow sucessor com idempotency_key NOVA**, predecessor preservado, decisão de owner — com a diferenciação explícita de `SPT_V3_TRACEABILITY_MISSING` (mapa ausente + binding compatível: MESMA key reata o mapa, reparo mecânico sem owner); (b) `GOAL_SPT_CANONICAL_CONTRACT.md` — seção nova conectando os dois mundos ortogonais (mesma verdade com anexo perdido vs verdades divergentes), o exemplo que deixa claro que `goal_start` NUNCA reescreve silenciosamente um binding diferente **apontando para o teste vivo que o caracteriza** (`tests/mcp.test.ts`, it que edita o SPT entre dois `goal_start` e o retry falha MISMATCH — a doc aponta para o teste como âncora, padrão do conselheiro $oraculo-legado: caracterização antes de tudo), e a nota de o consumidor conferir `ppirtv_trace` além de `goal_status` antes de atribuir provas (o trace expõe `binding_integrity.fields_compared` que o status não mostra). Veredito do oráculo que desenhou o corte ($oraculo-pragmatico, selos confirmado_documental: projeto por contrato l.269/l.2412, ortogonalidade l.252/l.805, duplicação l.805, janela quebrada l.394/l.399): costurar apontando para as fontes, nunca duplicar. Suíte 910 inalterada (doc-only); `npm run check` exit 0. **Emenda adversarial** (5 revisores arena-flash, 1P1/5P2/8P3; claim sobreviveu — attacker "verificado e sólido", revisor falso-verde 0 findings): **(P1)** `GOAL_BINDING_MISMATCH` tem 8 causas possíveis (`immutable binding differs in <campos>` — objective/evidence_required/required_evidence/requested_verdict_policy/source/risk_level/flow_role/spt_contract) e a doc descrevera só fingerprint — Passo 0 novo: ler os campos na própria mensagem; demais campos = envelope divergente → `goal_status.goal_envelope` + mesma decisão; **(P2)** flow sucessor exige `goal_start` NOVO SEM reusar a flow_id do flow preso (mesma flow_id + key nova = erro distinto não-traduzido, flow-engine l.4726); "(decisão de owner)" movida para DENTRO da sub-rota 2; ponte grep-ável com o envelope vivo (`restore_original_binding_or_start_new_goal`); `ppirtv_trace` promovido a discriminador ANTES da escolha das sub-rotas (seletor `goal_id`); **(P3)** "retry SEM restaurar os bytes antes"; binding legacy `spt_contract_fingerprint_missing` não se cura restaurando bytes (→ sub-rota 2); typos ("e é ele", "É a MESMA"); flow 4460 citado. Suíte 910 inalterada; check exit 0; global re-sincronizado (audit:canonical pass).

- 2026-11-11 — **D-38 · GITHUB #17 CURADA: goal_verdict anuncia a mineração pós-verdict que o gate terminal vai exigir** (marker `FE-2026-11-11-ISSUE0017-VERDICT-NEXT-ACTION-MINING-EXCEPTION`; Trilho `2026-11-11-issue17-next-required-action-terminal.md`; GO único do dono; consumidor real crsantosxx com observação via stdio): a resposta de `goal_verdict` com veredito positivo podia anunciar `advance_terminal` (ou o genérico `resolve_blockers` listando só `residual_risks/next_step/memoria_viva_reconciled`) enquanto o gate terminal exigiria uma `mm_memory_mining` **posterior ao veredito** que nenhuma resposta anterior indicou — o consumidor cumpre o anunciado e trava no não-anunciado (mesma família D-34/D-36: sequência ensinada incompleta). Causa-raiz na fonte: o requisito (`hasVerdictAfterLatestMemoryMining`, `mining-policy.ts:806`) era avaliado SÓ no caminho do `goal_advance` terminal (`flow-engine.ts` l.2990); `closureBlockersFor` não o inclui, então `terminalAdvanceAllowed` do verdict não o via. Cura mínima no bloco de retorno de `goalVerdictUnlocked` (~12 linhas, camping EXCEPTION integrity): predição `requiresPostVerdictMining` = veredito positivo E fase terminal no perfil E `hasVerdictAfterLatestMemoryMining(flowRecarregadoPósVerdict)` — **o predicado EXATO da fonte única** (reload de 1 leitura em vez de equivalência manual); `next_required_action` passa a responder `{type run_memory_mining, tool mm_memory_mining}` com reason ensinando o ciclo completo (minerar → depois fornecer `residual_risks/next_step/memoria_viva_reconciled` no terminal). Fonte única preservada: o guard do advance terminal intocado (o requisito continua avaliado no caminho vivo do gate). RED→GREEN provado: it caso (`run_memory_mining` + ciclo fecha com re-mining → `complete`) e it controle (fase NÃO-terminal: o aviso é exclusivo do destino terminal — nunca `run_memory_mining`); descoberta paga pelo RED: **todo GOAL oficial exige mineração ANTES do verdict** (sem writer o verdict morre em `memory_required_but_empty`) — o caso "sem mining" não existe por desenho. Contrato público ampliado (critério 2 da issue pela rota documental): description de `goal_verdict` declara a predição; description de `goal_advance` declara que **`memoria_viva_reconciled` atesta a reconciliação das superfícies vivas incluindo o checklist do Trilho vinculado ANTES do terminal** (o flow fica imutável após complete) — sentinelas no it de tools/list; motor não lê .md do Trilho por desenho. Suíte 908→**910** (2 its novos); `npm run check` exit 0. **Emenda adversarial** (5 revisores perfil rápido, 0P1/5P2/9P3; o único high era o it que consagrava o bug — JÁ corrigido no commit do corte, diff congelado era pré-correção; 2 P2 REFUTADOS na fonte: verdict sem binding é inalcançável (`assertGoalBinding` l.2526) e memoria_viva_reconciled É tipado boolean no `REQUIREMENT_KINDS_BY_KEY`): reason do verdict ensina sequência completa (resolver closure_blockers listados + aviso de que o snapshot `status.*` não carrega o requisito — siga o `next_required_action` do topo); description do goal_advance qualifica imutabilidade como engine-level e declara que a atestação é da sessão (motor não lê o Trilho); assert do controle PINADO em resolve_blockers (lista mascararia vazamento); ramo morto writer:false removido; EVOLUTION.md título stale corrigido; record 43 selado com commit 8f677b4/parent 9a8d2c2; CHANGELOG espaçamento normalizado.

- 2026-11-10 — **OPS · GITHUB #15: reconciliação dos flows históricos não-terminais — 4 arquivados por fechamento DOCUMENTAL via API, 29 preservados para decisão do owner** (Trilho `2026-11-10-issue15-reconciliacao-flows-historicos.md`, flow 4348; GO único do dono; corte de ops SEM D-xx e SEM src — camping N/A): inventário vivo pós-D-34/D-37 = **33 flows não-terminais** nesta máquina (o 2948 citado na abertura da issue já fora arquivado no D-34; os flows do dia 4255/4302 completaram; concorrência fria — mtime mais recente 2026-10-18), classificados **por flow com evidência** (SPT status / workspace / ev-vd / mtime) em `.agents/AUDITORIAS/2026-11-10-issue15-reconciliacao-flows.md`: **4 ARQUIVÁVEIS DOCUMENTAIS** (SPT em estado terminal do vocabulário legado: 2374 CONCLUIDO_COM_RESSALVA 17ev/0vd; 2036 e 2078 CONCLUIDO_NAO_PRONTO; 2313 EM_VALIDACAO_NAO_PRONTO), 18 stubs externos sem goal_binding/SPT (maio-jun), 2 com SPT ausente (0015 MemoryAutoIt, 0072 PHP_AUTO_GERADO_V3), 9 com SPT AUTORIZADO/EM_EXECUCAO/PLANEJADO de jul-ago (trabalho entregue em flows/commits posteriores, mas SPT sem declaração de conclusão = **sem fechamento documental comprovável**). Os 4 documentais **arquivados SOMENTE via API** (`flow_archive`, motivo citando o status do SPT + readback conferindo `status=archived` + evento `flow_archived` + evidências/vereditos preservados — NENHUMA edição manual de arquivo de flow); os 29 ambíguos/externos **intactos** (regra da própria issue: preservar em caso de dúvida), com recomendação por família publicada na #15 para decisão do owner (pergunta única). Prova executável: `python -B .agents/AUDITORIAS/2026-11-10-issue15-verify.py` → 4/4 archived com motivo + 29 intactos, exit 0; comentário na #15 com a tabela-resumo (C-04); `npm run check` exit 0 (suíte 908 — ops não toca código). Distinção publicada: **fechamento documental ≠ conclusão oficial** — mora no motivo de cada arquivamento. **Rodada 2 (GO do owner na pergunta da #15, mesmo dia)**: +20 arquivamentos administrativos via API (18 stubs externos sem goal_binding/SPT + 2 com SPT citado inexistente no workspace), motivo citando a classe e a autorização, readback **24 archived pelo corte / 9 da família 3 (SPT não-terminal) preservados para decisão flow-a-flow** — lista viva no comentário da issue. **Emenda adversarial** (5 revisores perfil rápido, 0P1/4P2/5P3, nenhum quebra a claim material — contra-prova manual dos revisores confirmou a classificação: 4 SPTs terminais ao vivo, 8 SPTs não-terminais distintos, 2 ausentes reais): (P2) verificador **CWD-ancorado** por `__file__` e **detector de 5º arquivado implícito** (evento `flow_archived` no marco do corte fora da lista dos 4 = erro) — nasceu em `.agents/TMP/` e **mudou-se para a AUDITORIAS** (ponteiros apontam o destino perene); (P2) **proveniência do corpo da issue fechada**: o inventário citado na abertura (`f0477a4`, 197 arquivos, 31 active) é de OUTRA instalação da frota — nesta máquina (239 arquivos, 33 não-terminais) o 2374 estava active até este corte arquivá-lo às 23:04Z (history: único evento), sinalizado em comentário de emenda na #15; (P2/P3) limitações do verificador DECLARADAS no cabeçalho (preservação por contagem, não hash; classificação dos 29 conferida pela contra-prova dos revisores no CONSOLIDADO); (P3) nuance registrada: 3 dos 4 arquivamentos saíram como `archived_blocked_flow=true` (flows estavam `blocked`; `preserved_blockers=[]` — sem perda) e "terminal do vocabulário legado" é leitura interpretativa declarada no motivo do 2313.

- 2026-11-10 — **D-37 · ISSUE-LOCAL-0007 CURADA: gerador MM emite candidate no charset L1 da dex-memoria 0.1.17 + retry com operation_id fresco** (marker `FE-2026-11-10-ISSUE0007-RETRY-FRESH-ID-EXCEPTION`; Trilho `2026-11-10-issue0007-gerador-mm-trigger-charset.md`; GO único do dono — issue aberta pela janela irmã do registry após 2 rollbacks no 24º Jumper): o writer da MM entregava **title/trigger com os metacaracteres `^ [ ] CR LF` herdados do item da mineração** (caso graphify: shape-MM `^{slug}-[hash8]$` citando hash de grafo) — a dex-memoria 0.1.17 rejeita em request-stage (`INVALID_CANDIDATE` citando o caractere) — e o **retry do resolve reusava o `operation_id` preso em PENDING** ("use a new operation_id"). Cura em duas funções puras + cola: **`sanitizeCandidateText`** no adapter (title/trigger no charset; body cru; caso bom sai idêntico) e **`freshOperationIdForRetry`** em memory-promotion (id fresco sufixado `-retry-N` **somente para id PRESO**: status não-COMMITTED e não-PARTIAL_PENDING — **PARTIAL_PENDING segue o RESUME canônico pelo mesmo id**, contrato preservado porque **a suíte PEGOU a regressão** do primeiro desenho que sufixava tudo); o monólito ganhou 1 linha de invocação (camping EXCEPTION integrity, record 42). RED-first duplo (adapter charset + engine charset-retry no baseline `4326322`); 2 achados pagos pela execução: helper `partialReceipt` de fixture assume rota `global` e sufixo `::` quebra paths de receipt no **Windows** (`:` proibido em nome de arquivo — ENOENT ao vivo; separador é hífen). **PROVA REAL**: mineração com hash no item commitando **COMMITTED na dex-memoria 0.1.17 REAL** (`theme=COMMITTED`, receipt `mmv2_617f…520e9c8`, memory_home temporário isolado — o vault da casa intocado). Suíte 906→**908** (906+2); `npm run check` exit 0. **Emenda adversarial** (5 revisores, **1P1/2P2/5P3**, 3 classes convergentes; probes de 2 revisores contra o código real): **(P1)** `freshOperationIdForRetry` **reescrita por família com contador no SUFIXO numérico** — o 1º desenho regenerava id já queimado na 3ª tentativa (loop base↔retry-1: `v2_receipts` é SUBSTITUÍDO por rodada e a contagem por receipts nunca via o id sufixado; RED ao vivo no teste de 3 rodadas antes do fix); **(P2)** último PARTIAL_PENDING da família devolve o MESMO id (resume canônico preservado inclusive em id sufixado); **(P2 vocabulário)** receipt real é `COMMITTED|PARTIAL_PENDING|FAILED` — o teste fabricava "PENDING" impossível (preso real = FAILED): corrigido + tipo `Pick` fechado; **(P3s)** guard `TITLE_EMPTY` no writer, assert de VALOR do title saneado, contadores "(906+2)".

- 2026-11-10 — **D-36 · GITHUB #16 / ISSUE-LOCAL-0008 CURADAS: contrato público de `goal_advance` alinhado ao desenho D-31** (Trilho `2026-11-10-issue16-contrato-goal-advance-path-inexistente.md`; GO único do dono sobre a 1ª issue ONLINE de consumidor — crsantosxx, reprodução MCP nativa em `f0477a4`): a description do `tools/list` prometia *"an absent changed file without deleted_files fails closed"* enquanto o motor D-31 (`gate-provided-paths.ts`, deliberado, 10+ tests) devolve **ressalva `provided_missing_paths`** (nunca bloqueia, nunca entra na union). Corte de contrato (motor intocado, camping N/A): frase declara as 3 verdades; it MCP `contrato-goal-advance-path-inexistente` RED-provado na sentinela ANTES do fix (caracterização antes da mudança) com **caso+controle no MESMO advance** (ressalva nomeia só o inexistente; `changed_files_snapshot` acolhe só o existente) e fase persistida conferida. **Emenda adversarial** (5 revisores, 0P1/4P2/7P3, 2 classes convergentes; probe MCP real): (P2) **escopo de fase** — fora de `implementacao` o receipt NÃO nomeia (5/6 fases mudas por probe): a frase herdaria a mesma classe de mentira que o corte veio matar; emendada com "when the implementation gate advances ... changed_files paths are only inspected during the implementation gate" + caso diretório ("or not a regular file") + âncora legível (`gate.provided_missing_paths`) + markers negativos do `next_step`; (P2) **caso SOLO por MCP** (2º flow, path único inexistente: ressalva + snapshot vazio + fase — a claim "even when it is the only declared path" provada onde mora); (P2) `suite.total` re-medido no receipt (905→906; congelamento classe paga 2×); (P3, 3 revisores) **sentinela BIDIRECIONAL** `not.toContain("fails closed")` provada por **mutação CASO E** (description mentirosa citando o campo ao lado → RED exato; restore → GREEN) — vacina da classe descrição×comportamento nos dois sentidos; (P3) fail-near no setup (phase `implementacao` assertada antes do advance alvo). Não-curados deliberados: dedup case-variant da ressalva e `resultOf` opaco (motor/harness pré-existentes fora do escopo). Suíte 905→**906** (902+4, files 72); `npm run check` exit 0; D-36 nos 2 mapas; TRACKER 0008 fechada com `remote_url`; #16 fechada online com commit de prova.

- 2026-11-10 — **D-35 · ISSUE-LOCAL-0006 CURADA: E2E golden-path do ciclo GOAL sobre o SPT v3 canônico** (Trilho `2026-11-10-issue0006-e2e-golden-path-spt-v3.md`; GO único do dono — última issue aberta do TRACKER, fila da revisão D-30 **fechada 6/6**): novo it em `tests/goal-lifecycle.e2e.test.ts` percorre o ciclo completo **no contrato canônico `dex.spt.v3`** — fixture v3 reutilizada do molde `memory-gate-loop.test.ts` com **2 critérios** (prova a expansão múltipla), `addDeclarativeEvidence` expande **exatamente 1 evidência por critério** (`Evidence.criterion_proof` é singular — descoberta do corte: 1 chamada → 2 provas C-01/C-02 passed), gate de revisão bloqueado (`review_evidence_coherent`) → review estrutural `code_review` com fp pós-âncora → verde, verdict `pronto` citando as provas + a review, FONTE persistida conferida (verdicts + as 2 criterion_proofs passed) e artefatos no disco (flow JSON com `goal_started`/`verdict_recorded` + ledger). O it v2 legacy PERMANECE verde (contrato legado aceito por `spt-contract.ts:165-169` segue provado). Zero `src/` (amplificação de teste; camping N/A); suíte 904→905; `npm run check` exit 0.

- 2026-11-09 — **D-34 · ISSUE-LOCAL-0001 + ISSUE-LOCAL-0003 CURADAS: diagnóstico que ensina o culpado** (Trilho `2026-11-09-issue0001-0003-diagnostico-que-ensina.md`; GO único do dono sobre veredito do $oraculo-refatoracao 🧬 — família "erro mudo" da régua da casa R9, nunca silêncio): **(0001)** `goal_gate_check`/`goal_advance` com chave desconhecida em `provided` (typo `tests_executed` plural custou 1 turno real no flow 5703) agora devolve **`provided_ignored: ["tests_executed"]` no receipt** — julgamento mora na função pura `providedIgnoredKeys` (`src/gate-resolution.ts`, reuso do mapa `PROVIDED_REQUIREMENT_KINDS` + chaves de requisito da fase + `changed_files`/`deleted_files` aceitas em toda fase); o motor ganhou SÓ cola (calcular + spread condicional no `GateRecord.provided_ignored?`, domain aditivo — camping EXCEPTION `FE-2026-11-09-ISSUE0001-PROVIDED-IGNORED-EXCEPTION`, RED real no baseline 4c693c6). O aviso é RESSALVA: nunca entra em `missing`, nunca reprova — a chave válida presente continua bastando. **(0003)** `REVIEW_SCOPE_UNATTRIBUTED_PATH`/`UNDISCOVERED_PATH` agora **nomeiam os paths ofensivos** (`offending_paths: a, b (+2 more)` — filter no lugar do `some()` que achava o culpado e o jogava fora; 4 probes externos pagos no flow 136; molde da irmã STALE que já nomeava o evidence_id; truncagem 10 + contador preserva o envelope). **(zumbi)** flow `2948` (stub de goal_start órfão do hardening-2, `active` em concepcao desde 2026-10-18 com 0 evidências — o hardening real fechou no flow 2900) arquivado pela rota canônica, saindo do hook de SessionStart. RED-first 1+3 provados no baseline; suíte 896→901; `npm run check` exit 0. **Emenda adversarial** (5 revisores, 0P1/3P2/7P3, 3 classes convergentes — probe do adversário no motor real): (P2) **falso positivo morto** — `PROVIDED_REVIEW_INPUT_KEYS` aceita `review_findings`/`review_artifact_path` (lidas por `needsReviewCoherence` fora do mapa; avisá-las ensinaria a REMOVER chave que altera o julgamento do `review_evidence_coherent`); (P2, 3 revisores convergentes) **simetria do preflight** — `goal_gate_preflight` também nomeia o typo (`FE-2026-11-09-ISSUE0001-EMENDA-SIMETRIA-PREFLIGHT-EXCEPTION`, record 41: invariante D-31 vale para a família inteira); (P3s) paths entre aspas com quebras achatadas no `offending_paths` (ambiguidade de vírgula + injeção), amarração `PROVIDED_PATH_KEYS`×`sanitizePersistedProvided` por teste, timeout no git do teste, `satisfies Pick` real no lugar de `as never`, selagem do record 40 commitada (classe do 39 não recorrente).

- 2026-11-09 — **D-33 · ISSUE-LOCAL-0004 CURADA: fim da tool fantasma no guidance de `librarian_status`** (Trilho `2026-11-09-issue0004-tool-fantasma.md`, flow 4124; GO único do dono sobre a revisão de issues; sentinela plantada na emenda 2 do D-30 paga agora): `blockerOwner("librarian_status")` devolvia `"memory_recall"` — tool que **NUNCA existiu no registro** (o servidor registra 32 tools; `memory_recall` era só o nome de eventos `memory_recalled`), ou seja, o guidance emitido ao operador direcionava para uma tool inexistente. Cura: mapeia para **`ppirtv_checkout`** (tool de checagem especializada de accountability do librarian — veredito documental $oraculo-clean-code 🧬 cap 2 *Meaningful Names* l.906-920: nomes/guidance revelam intenção executável; padrão da tabela `blockerOwner` = tool de ação especializada, irmãs `evidence_add`/`mm_memory_mining`/`hygiene_scan`). RED ao vivo: a sentinela deliberada (teste que esperava o bug) falhou no momento exato da cura — prova viva — e foi **consumida** na sequência. **Emenda adversarial** (dwfrun-24fd4a16, 0 P1/1 P2/6 P3): o P2 provou por mutation probe que a lista hardcoded deixaria passar um ramo futuro fantasma (a claim "tabela inteira" era por coincidência) e as tabelas irmãs `tool:` do guidance não tinham guard — curado com **vacina por CONSTRUÇÃO** no teste: o registro vivo é extraído do `server.ts` por regex (`registerPpirtvTool`, piso ≥30 = tripwire de forma), cada par `if (blocker === …) return "…"` da tabela `blockerOwner` e TODO `tool:` do guidance do módulo são julgados contra o registro — **nenhuma tool fantasma passa, nem futura** (classe morta, não instância). Suíte **896 inalterada** (892+4, files 70 — sentinela reescrita 1:1); `flow-engine.ts` intocado (camping N/A); issue fechada com diálogo datado; EST-20261109-TOOL-FANTASMA pago.

- 2026-11-09 — **D-32 · ISSUE-LOCAL-0005 CURADA: typecheck de `tests/` no pipeline** (Trilho `2026-11-09-issue0005-typecheck-tests.md`, flow 4070; GO do dono sobre a recomendação da revisão de issues): `npm run check` agora valida tipos de `src/` **E** `tests/` — `tsconfig.tests.json` novo (extends base, `noEmit`, lib ES2023 para `findLast`, include src+tests) + script `check:types` rodando **antes** do vitest. Curadoria completa dos ~130 erros herdados em 18 arquivos (RED congelado: 251 linhas, reabrível em `.agents/EVIDENCIAS/2026-11-09-issue0005-typecheck/BASELINE-RED.txt`; `src/` puro: 0 erros): fixtures completas (**Meeting +8 campos — a barata do D-30 fica impossível de repetir**, `GoalVerdictInput.next_step`, `GateRequirement.kind` real do mapa), `scripts/validate-flow-engine-boundary.d.mts` (declarações do validador de camping para o typecheck), `as const` dos profiles de cutover, casts de envelope dinâmico e non-null **somente em asserts** (veredito documental $oraculo-clean-code cap 7 *Don't Return Null*/cap 9 *test code same standards*). tsc 0 erros; suíte **896** (892 passed + 4 skipped, files 70) verde sem mudança de comportamento; zero `src/` de runtime. **Emenda adversarial** (5 revisores, 0 P1/4 P2/10 P3): receipt CAPACITY com aritmética fechada (892+0+4=896, files 70 — o `total: 852` e o rótulo "(Onda 5…)" estavam congelados há 4 cortes e `2aad953` gravara total-como-passed) + **vacina no fiscal** `check-capacity.mjs` (`CAPACITY_RECEIPT_SUITE_TOTAL_MISMATCH`: cruzamento passed+failed+skipped===total — impossibilita a classe); `d.mts` com vocabulários **fechados** espelhados do `.mjs` (probe do adversário provou o tsc aceitando `mode: "SHRINKGG"` que o validador reprova) e sem parâmetro fantasma `label`; README com o pipeline real do `check`; baseline RED copiado para a pasta de evidências (claim reabrível). Não-curados deliberados: 38 casts `as string` em posição de input (união conhecida do próprio motor, ramo full sempre devolve id — higiene); remoção de optional chaining em `contents[0]` muda o modo de falha de borda (TypeError vs assert) sem mudar veredito; spawn git sem timeout e regex dotAll = classes pré-existentes estacionadas.

- 2026-11-09 — **D-31 emenda adversarial · P1 bypass fechado + fronteira de workspace + preflight simétrico** (marker `FE-2026-11-09-ISSUE0002-ADV-BYPASS-AVISO-EXCEPTION`; adversarial 5 revisores consolidada, 4 RED novos provados no baseline `0c6dda9`): (P1, contratos+revisor-código, confirmado por probe da sessão dona) o par `changed_files`+`deleted_files` **simultâneo** de path que **nunca existiu** entrava **mudo** na union — a isenção por `deleted_files` valia para qualquer path. Decisão de desenho (veredito documental $oraculo-clean-code cap 7 *Provide Context with Exceptions*): o par simultâneo é o **formato canônico de deleção** (1ª declaração; indistinguível de deleção real no disco — a suíte provou que restringir a isenção à union histórica quebrava o sensor `attests an explicit deletion`), então **continua entrando por atestação do cliente**, mas quando o disco não confirma e a union histórica não conhece, o receipt emite o **aviso `provided_unconfirmed_deletions`** nomeando o path (nunca bloqueia — o typo em duas listas deixa de ser mudo). (P2, 3 revisores) **fim do fallback `process.cwd()`**: sem `goal_binding` (gate_check legado/flow de pipeline) não há fronteira legítima para julgar existência — a ressalva fica ausente nessas rotas em vez de consultar a raiz do **servidor** (cap 8 *Clean Boundaries*). (P2) `isExistingFile` (statSync+isFile) substitui `existsSync` — **diretório não é arquivo do escopo** (typo `src` vira ressalva). (P2) `goal_gate_preflight` passa a emitir `provided_missing_paths`/`provided_unconfirmed_deletions` **simétrico** ao gate persistente (a rota read-only não silencia o typo). Julgamento extraído para `src/gate-provided-paths.ts` (módulo novo; fachada ganhou só cola). `GateRecord` ganha `provided_unconfirmed_deletions?` (domain). RED-first: 4 RED no baseline + 1 documental (V5); suíte 891→896; sensor #6 verde. Reincidência paga do P2 do receipt CAPACITY (âncoras congeladas) curada no commit de fechamento (write-tree re-ancorado).

- 2026-11-09 — **D-31 · ISSUE-LOCAL-0002 CURADA: fim do fantasma eterno na union de `changed_files`** (marker `FE-2026-11-09-ISSUE0002-PROVIDED-PATHS-UNION-EXCEPTION`; Trilho `2026-11-09-issue0002-union-path-fantasma.md`, flow 4029; GO único do dono sobre a revisão de issues): gate de implementação com path **inexistente** em `provided.changed_files` agora devolve **ressalva `provided_missing_paths`** nomeando os paths no receipt (nunca bloqueia, nunca em `missing` — typo vira achado de 1 segundo) e **não persiste o path na union** `flow.changed_files` (path declarado antes de existir entra quando passar a existir — comportamento declarado); critério 3 (expurgo por `deleted_files`) fechado pelo **aceite alternativo da própria issue**: com a não-entrada, o typo morre na nascente e não há fantasma eterno — o expurgo literal foi **implementado, testado e REJEITADO com regresso medido** (quebrava a atestação de deleção REAL do desenho #6: path deletado legitimamente precisa permanecer na union como memória do escopo para o snapshot atestá-lo; `engine.test` "attests an explicit deletion" + replay do `goalStatus` provaram ao vivo). RED-first: `tests/gate-provided-paths.test.ts` (4 testes, motor real) — RED provado no baseline `7c76632` e GREEN após a cura; `GateRecord` ganha `provided_missing_paths?` (domain); guard `DELETED_FILES_NOT_CHANGED` preservado na semântica original. Custo real da barata: flow 136 — 3 verdicts bloqueados + 6 emissões de review (155 targets = 154 reais + 1 typo). Camping EXCEPTION `urgent_hotfix` no ledger (38º record, RED real). Suíte 887→891.

- 2026-11-09 — **D-30 EMENDA 3 (consolidado automático da adversarial completou pós-reset; 22 achados agrupados 1P1/6P2/10P3, CONSOLIDADO.md primário)**: **P2 receipt re-ancorado** — head/tree_hash do CAPACITY.receipt.json estavam congelados no commit anterior (mesma classe do P2 pago na Onda 5, achado do revisor checklist com probe write-tree); curado com âncoras reais da árvore medida (head=009f780 + tree_hash write-tree staged). **P3 missing_context curado** — ramo do enum prometido no título e não exercitado (contratos): agora com fixture de 3 faltantes exatos (origin ausente, 2≤n<4). **P3 E2E SPT v2 estacionado** — golden-path prova o contrato legacy v2; versão v3 do ciclo completo = amplificação de corte próprio (EST emenda). **P2 CHANGELOG caiu** (entradas D-30 já no commit 009f780, como a ressalva do revisor previa). **Não-curados deliberados**: P3 acentuação inconsistente nos títulos de teste (cosmético, sem efeito comportamental), P3 freeze do ALVO.diff incompleto (lição de processo: o congelamento deve cobrir o pacote inteiro do corte, não só testes). Demais achados já curados na emenda 2.

- 2026-11-09 — **D-30 EMENDA 2 (consolidação adversarial 5 revisores — 23 achados 1P1/10P2/12P3 — com veredito do $oraculo-clean-code 🧬 confirmado_documental cap.9 "Tests are as important to the health of a project" + F.I.R.S.T. Self-Validating, range_0121_0180 sha b3a57786; 35/35 verde + tsc strict LIMPO nos 6 arquivos + check exit 0 suíte 887)**: **P1 fixture×schema (adversário)** — makeMeeting omite 10 campos obrigatórios de `Meeting` e makeResolution omitia `created_at`/`source` com cast `as`; curado SEM casts + prova `tsc --strict` pontual (que pegou DE GRAÇA 3 props fantasmas `phase` em goalAdvance que o vitest deixava passar — o motor ignora a prop silenciosamente); **causa-raiz estacionada**: tests/ fora do typecheck do pipeline (tsconfig só src/**, vitest não typechecka). **P2 teleporte de fase (adversário+revisor-codigo convergentes)** — E2E mutava store direto; curado: sequência canônica de 3 goalAdvance reais (pensamentos→planejamento→implementacao→revisao) + asserts exatos do persistido (phase revisao, status active pós-verdict pronto — advance TERMINAL é rota própria da suíte do motor). **P2 tool fantasma (contratos)** — `blockerOwner("librarian_status")` → `memory_recall` NÃO registrada nas 32 tools (bug de PRODUTO pré-existente exposto): SENTINELA deliberada no teste + EST-20261109-TOOL-FANTASMA (owner definido; decisão do conselheiro: cura de produto em Trilho próprio, não no corte de testes). **P2 tautologia do verdict (contratos+revisor-codigo)** — já curada na emenda 1 pela fonte persistida (validação dupla; revisor-codigo confirma que `verdict.status` do envelope é snapshot-objeto — a cura pela fonte era a rota certa). **P3s curados**: OR-assert com evento fantasma `review_evidence_attached` → forma fechada `evidence_attached`; double-casts flowsDir/ledgerPath removidos (props públicas readonly); documentais fixados: latestOpenMeeting vence por ORDEM do array (ignora opened_at), promotionScopeForDestinations theme-sem-theme → "tema" (guard mora no motor), validateProgressNumbers NÃO valida status ("failed" passa), falso-positivo de classe MAIOR que "validade"/"testemunha" ("rodoviaria" casa `rodar?`). **Emenda 1 mantida** (revisor testes: 4 curados + 1 qualificado). Consolidado manual pela sessão (fase auto do workflow parou no cap do provider 19:43Z; 5 relatórios em `.agents/EVIDENCIAS/2026-11-09-testes-integracao-e2e/`).

- 2026-11-09 — **D-30 EMENDA (adversarial, revisor testes: 5 achados — 4 curados + 1 qualificado, 34/34 verde)**: FAL-01 P2 assert do verdict vacuo (`?? "pronto"` sempre passava) → cura: verdict conferido pela FONTE persistida (`flow.verdicts.at(-1).status === "pronto"`); FAL-04 P3 `.not.toBe("open")` fraco → `.toBe("closed_unconsumed")` + `reusable: true`; FAL-05 P3 count `>0` → `.toBe(2)` exato (array e objeto); FAL-02 P2 falso-positivo "validade" consagrado → convertido em **SENTINELA deliberada** (nome do it anuncia: falhar = regex consertado, atualizar EST-ONDA6); FAL-03 P2 "graphify" textual sem binding → **qualificado como contrato textual por desenho** (nome do it + comentário: carregamento do grafo mora no motor, coberto pela suíte do engine — este teste não afirma cobertura de binding).

- 2026-11-09 — **D-30: testes de integração dos 4 módulos de política + E2E golden-path do ciclo GOAL** (Trilho `2026-11-09-testes-integracao-e2e-modulos.md`, flow 3982; GO único do dono "Precisamos teste end-to-end + teste-de-integração"; roteamento honrado: $interrogador-documental → mentor-documental-teste-de-integracao (FTS5 774 docs, lição Test Pyramid: E2E poucos conferindo efeitos REAIS) → RED primeiro): **4 suítes de integração com import DIRETO** — `tests/meeting-policy.integration.test.ts` (7), `tests/fiscal-blockers.integration.test.ts` (9), `tests/ppirtv-checkin.integration.test.ts` (8), `tests/memory-promotion.integration.test.ts` (8) — com helper `tests/helpers/policy-modules-fixture.ts` (Flow/Meeting/Cooperator/Evidence/Candidate mínimos reais) cobrindo ramos adversariais: gatilho negativo de reunião NÃO reativa blocker, `verdict_recorded` consome o sinal de meeting aberto, meeting elegível sem meeting_id exige retry, `latestFiscalBlock` RECONCILA blockers (anti falso-verde: blocker morto some do diagnóstico), famílias/owners/interpretações de blocker, falso-positivo CONHECIDO `validade`/`testemunha` do regex de future-action documentado fiel (ressalva estacionada), `validateProgressNumbers` rejeita totais/estados inválidos, eventos `work_progress_recorded` deformados filtrados sem quebrar o summary, resolução park sem when NÃO é rastreável, destino ÚNICO de promoção, `memoryV2CandidateId` determinístico (NFC+espaços; acento é semântica), `memoryV2Slug` com sufixo de identidade hex. **E2E `tests/goal-lifecycle.e2e.test.ts` (2)**: ciclo completo start→gate bloqueado (`review_evidence_coherent`)→review estrutural (fp pós-âncora)→gate verde→status→verdict pronto, com artefatos PERSISTIDOS conferidos no disco (flow `.json` com `goal_started`/evidence/`verdict_recorded` + ledger `.ndjson` contendo o flow) + idempotência do goal_start (mesmo flow_id, 1 arquivo). **Vigília provada por mutação 5/5** (meetingKindForType convergente→transversal, blockerOwner review_required→memory_recall, validateProgressNumbers total inválido passa, candidateId slice 23, fingerprint com nonce Date.now — cada RED flagrado pela suíte com revert imediato e src/ byte-igual). Interrogatório pagou: 2 suposições pegas pelos próprios testes (event type `fiscal_policy_blocked`, semântica do 2º parâmetro do slug). Suíte **852→886** (69 files); `npm run check` exit 0; **zero src/** (camping NOT_APPLICABLE, `no-change-signal`); LIMITES declarados: cobertura amostral por ramos (não exaustiva), camada stdio já coberta por 36 its do mcp.test.ts não é re-testada. D-30 registrado nos mapas de decisões (interno 261109b + público).

- 2026-11-09 — **Mapa de decisões público: `docs/architecture/FLOW_ENGINE_DECISIONS_MAP.md`** (skill dex-mapa-das-decisoes, modo Histórico; fotografia interna `261109b` em `.agents/MAPAS/` projetada para o repo a pedido do dono — "disponível no repo para esclarecer dúvidas de uso"): IDs estáveis **D-01..D-29** com fontes Git-permanentes (commits/CHANGELOG/ledger), **tabela dúvida-comum→decisão** no topo (9 atalhos: onde mora meetings/gate/fiscal/checkin/memory-promotion, por que o envelope de erro ensina, como confiar na preservação...), L1 índice executivo + L2 blocos `## D-xx` (formato de consumo por LLM: `rg "D-xx"` + leitura dirigida; JSON só para consumidor mecânico como o ledger). Publicação completa (regra `PPIRTV-DOCUMENTACAO-PUBLICADA-ACHAVEL`): README + docs/INDEX.md (2 seções) + docs/architecture/INDEX.md + rota no AGENTS.md (localizador `PPIRTV-FLOW-ENGINE-DECISIONS-MAP`) + INDEX raiz; PLAYBOOK regen (AGENTS é fonte — 8 regras). Regra de manutenção publicada: sessão que criar onda/cura nova atualiza o mapa na mesma entrega. Zero src; par CAPACITY com reavaliação `reavaliacao_decisions_map_publico`.

- 2026-11-09 — **Documentação pós-maratona: mapa de código por módulo** (skills dex-documentacao + projeto-doc-mapear-documentacao + documentacao-tecnica; mapeamento read-only antes da escrita): **`src/INDEX.md` NOVO** (núcleo de orquestração + 5 módulos de política + SSOTs, pós-maratona 8181→4933) com netos `src/memory/INDEX.md` e `src/security/INDEX.md`; INDEX raiz ganha a árvore (`src/`, netos, `docs/architecture/INDEX.md`); README "Documentation for agents" roteia o mapa de código; fix de links `.agents/MAPAS/{INDEX,HISTORICO-DESMONTAGEM}.md` (`../INDEX.md`→`../../INDEX.md`). Validação: `check-markdown-links.py` — doc viva limpa (219 quebrados são zonas históricas: BACKUPS/REPORTS congelados/REVIEWS com âncoras de linha/TMP). Fonte viva: FLOW_ENGINE_EVOLUTION.md (mapa de extrações) continua a âncora da arquitetura.

- 2026-11-09 — **Onda 7 emenda: adversarial consolidada (0 P1/3 P2/7 P3) — contagens reconciliadas 5341/−408 (linha fantasma pela 3ª vez), claim errorMessage qualificado** (mesma sessão, flow 3952; 5 revisores, confirmado ao vivo pela sessão): baseline real `601c8ac` = **5341L** (não 5342 — o número veio do `len(split('
'))` do script de corte DE NOVO, apesar da régua escrita; o mesmo arquivo é chamado de 5341 pela emenda Onda 6 no mesmo CHANGELOG), delta real **−408L**; range do bloco corrigido para **l.4837-5268** (432L; a última linha removida é branca). **Claim `errorMessage` qualificado**: fonte única para o MOTOR — restam 2 cópias privadas pré-existentes byte-idênticas em `memory/memory-graph-provider.ts:232` e `memory/memory-recall.ts:313` (duplicação pré-corte, risco de drift, estacionada). Estacionados: 33 símbolos sem teste direto + evidence_selectors do record sem seletor para mcp.test (tio-testador, junto com EST-20261109-ADV-ONDA5/6); robustez pré-existente fiel (branches mortos writtenIds, sameCandidateResolution order-sensível, memoryV2OperationId ordem de tags, densidade→light silencioso — todos byte-idênticos ao baseline, mitigados ou não-regressão). Suíte 848+4=852; tsc 0; zero mudança de código (a emenda é documental).

- 2026-11-09 — **Onda 7 (ÚLTIMA): eixo memory-v2/promotion sai do monólito — a maratona de famílias termina** (marker `FE-2026-11-09-ONDA7-MEMORY-PROMOTION-SHRINK`; Trilho `2026-11-09-onda7-memory-promotion.md`, flow 3952; GO único do dono): **33 símbolos** (32 funções + type `V2CommittedBoundaryError`) migram como bloco contíguo (l.4837-5267 do monólito pré-corte, 432L) para **`src/memory-promotion.ts`** (458L) — candidatos/resolução (`latestTraceableCandidateResolutionMap`, `applyMemoryCandidateResolution`, `sameCandidateResolution`), v2 IDs/receipts (`memoryV2Slug/CandidateId/OperationId/ReconciliationId`, `v2ReceiptsProveCommittedEffect`), escopo confinado (`requireConfiguredV2Root`, `confinedV2Workspace`, `requestedV2MiningClassification`), promotion (`isPromotionScope`, `promotionDestination/ScopeForDestinations/ThemeForDestinations`, `v2PromotionClassification`, `candidateScoreTotal/Identity/Lookup`), decisão de escrita (`memoryWriteDecision`, `memoryNonWriteAction/Reason`, `memoryEditSuggestion`) + ledger de candidatos. **`errorMessage` → lang-utils** (fonte única, molde requireText/nowIso). Motor importa 29 símbolos; dependência do bloco em função não-migrante era SÓ errorMessage (interrogada por probe pré-corte). **Monólito 5342→4933 (−409L)** *(emenda: baseline real 5341, delta −408 — ver entrada de emenda)*; suíte **848+4=852 SEM editar teste**; tsc 0; **vacina TOTAL pegou 9 mortos ANTES do commit** (6 do corte + 3 de linhas únicas gigantes). Camping SHRINK com **janela acumulada** defacc1→corte (record cobre emenda 3ff6d7e + playbook 601c8ac + corte — lição da Onda 6 embutida). **Depois desta onda resta apenas o núcleo de orquestração (por desenho) — a maratona de famílias fecha aqui.**

- 2026-11-09 — **Onda 6 emenda: adversarial consolidada (0 P1/3 P2/10 P3) — 42 imports mortos cortados (vacina aprende a varrer TODOS os blocos), contagens reconciliadas, `__stash__` documentado** (mesma sessão, flow 3917; 5 revisores, clusters confirmados ao vivo): a varredura anti-import-morto pegou 2 mortos no bloco NOVO mas **não revarria os imports antigos** — o corte mortificou **8 imports de blocos pré-existentes** (consumidores migraram) e a sonda TOTAL revelou **34 mortos acumulados das Ondas 1-5** que nenhuma onda varreu (barata nunca está sozinha): 42 cortados de uma vez, monólito 5503→**5341**; tsc 0; suíte **848+4=852**; vacina agora varre TODOS os blocos de import (parser por bloco completo, corpo = arquivo sem imports). **Contagens reconciliadas por medição**: baseline real `b5d5f95` = **6155L** (o 6156 era a linha fantasma do split de novo — a régua `wc -l` estava escrita e foi ignorada); import do motor = **12 símbolos** (não 13 — `checkInTrailAlignment` foi o morto que a vacina cortou e o contador textual ficou pré-corte); mensagem do commit b5d5f95 anunciava 25 imports, real **23** (15 monólito + 8 fiscal-blockers). **Campo `__stash__: true` vazou para o record ONDA6 selado** (artefato do script de preparação do ledger; sem produtor/consumidor; record imutável pós-selo) — documentado no FLOW_ENGINE_EVOLUTION.md como emenda textual. Estacionados: testes diretos dos símbolos migrados (3 P2 do revisor testes: legacy_unclassified, regex quando/future-action com falso-positivo "validade"/"testemunha", ~metade dos 23 símbolos; owner tio-testador), invariante parent→base_blob do validador para janela acumulada (Trilho futuro), README 5×6 components (pré-existente), robustez P3 (workProgressEvents data:null, progressText maxLength≤0, compactPpirtvCheckout null assimétrico, memoryLayersFromFiles caminho relativo).

- 2026-11-09 — **Onda 6: família check-in/check-out PPIRTV sai do monólito** (marker `FE-2026-11-09-ONDA6-PPIRTV-CHECKIN-SHRINK`; Trilho `2026-11-09-onda6-ppirtv-checkin.md`, flow 3917; GO único do dono com mesa QUESTIONADORES-ATIVADO e RESPIRA-ANTES-DE-CODAR — fotografia declarada antes do corte: 3 blocos contíguos, dependências cruzadas interrogadas): **23 funções + 2 consts** migram para **`src/ppirtv-checkin.ts`** (696L, módulo novo) — check-in/check-out (`ppirtvCheckIn/Out`, `checkInTrailAlignment`, `compactPpirtvCheckout`), accountability (evidence/learning/loop/memory/utility + `countBySignature`, `memoryLayersFromFiles`), sub-família evidence-quality que acompanha (`classifyEvidenceQuality`, `evidenceQualityReasons`, `goalEvidenceMetadataNote`, `mergeEvidenceNotes`, `hasFutureAction`, `hasQuando`, `missingQuandoGate`, `FUTURE_ACTION_PATTERN`/`QUANDO_INDICATOR`) e work-progress (`progressText`, `validateProgressNumbers`, `workProgressEvents`, `workProgressSummary`) + `memoryMiningStatus`. O bloco é **autônomo do monólito** (zero dependência de funções não-migrantes — interrogado por probe antes do corte); motor importa 13 símbolos. **Monólito 6156→5503 (−652L líquido; −666 brutos)**; suíte **848+4=852 SEM editar teste**; tsc 0. **Vacina Onda 5 aplicada e paga no primeiro uso: varredura anti-import-morto pegou 2 mortos ANTES do commit** (`checkInTrailAlignment` no monólito — todo chamador migrou; `path` preventivo no módulo). Camping SHRINK. Ficam por desenho: eixo memory-v2/promotion (l.5340-5771 — onda futura), utils do motor (`progressReceipt`, `assertPhase`, `normalizeSuggestedCooperators`, `materialActiveCredits`, `memoryWriterRuntimeSummary`, `collectTempFiles`).

- 2026-11-09 — **Onda 5 emenda: adversarial consolidada (0 P1/2 P2/8 P3) — 25 imports mortos cortados, contagens reconciliadas, CAPACITY receipt re-ancorado** (mesma sessão, flow 3874; 5 revisores independentes, clusters confirmados ao vivo pela sessão dona antes de curar): **imports mortos do corte mecânico removidos** — 15 no monólito (todo chamador migrou junto: `hasReviewEvidence`, `librarianRequired`, `isBlockerStillActive`, `blockerSources/Family/Interpretation`, `whyFiscalModeNotActive`, `memoryRequiredDiagnostics`, `memoryMiningVerdictStillBlocked/BlockedDiagnostics/BlockedSequence`, `librarianExplicitlyOutOfScope`, `librarianReason`, `graphifyReason`, `statusValue`) e 10 no módulo (`Scope`, `Verdict`, `writeMemoryCandidate`, `MemoryLibrarian`, `MemoryHookRunner`, `DexMemoriaV2FlowWriterConfig`, `PpirtvStore`, `assertNoSecretLikePayload`, `requireText`, `nowIso`); tsc não flagrava (sem `noUnusedLocals`). **Contagens reconciliadas por medição**: baseline real `db823f1` = **7071L** (não 7072 — o `len(split('\n'))` do script de corte contava linha fantasma), delta real **−901L**; símbolos movidos = **50 top-level** (44 no selo AST + 2 consts não-AST `FISCAL_POLICY_DEPS`/`MEETING_RESOLVABLE_BLOCKERS` + 4 tipos omitidos da lista do selo). **P2 receipt curado**: `CAPACITY.receipt.json` re-ancorado com `head`/`tree_hash` REAIS da árvore medida (write-tree staged; antes congelado em `db823f1` há 4 receipts). Estacionados (P2/P3): teste direto do módulo (owner tio-testador), asserção tautológica `expect(true)` na fixture RED, spawn git sem timeout, asserts fracos de presença, gramática "saem". Suíte **848+4=852**; tsc 0.

- 2026-11-09 — **Onda 5: diagnóstico de bloqueio fiscal + ações diretas sai do monólito** (marker `FE-2026-11-09-ONDA5-FISCAL-BLOCKERS-SHRINK`; Trilho `2026-11-09-onda5-fiscal-blockers.md`, flow 3874; GO único do dono, régua ESCOTEIRO-ONDA, eixo indicado pelo $oraculo-clean-code — SRP cap. 10/organizing for change): **~48 símbolos top-level** migram para **`src/fiscal-blockers.ts`** (995L, módulo novo) — família librarian (librarianRequired/ExplicitlyOutOfScope, latest/structuredLibrarianStatus, librarianReason, librarianCheckoutAccountability), blocker-diagnostics (blockerDiagnosticsFor/Sources/Family/Interpretation, isBlockerStillActive, reconciledBlockers, latestFiscalBlock, whyFiscalModeNotActive), memory-mining-blocked (verdictBlockers/StillBlocked/BlockedDiagnostics/BlockedAction/BlockedSequence, memoryRequiredDiagnostics), ações diretas (blockedDirectAction, phaseAdvance/blockedArchive, withDirectAction, fiscalBackTo, nextRequiredActionFor, blockerResolutionGuidance), loop/escalation (fiscalLoopMonitor, strongestLoopMonitor, loopEscalationFor, blockerLoopId, MEETING_RESOLVABLE_BLOCKERS, blockerOwner), hasReviewEvidence + FISCAL_POLICY_DEPS + statusValue + tipos (BlockerDiagnostics, RecallVisualStatus, MemoryMiningV2Summary, V2MemoryCandidateResolution); **`requireText`/`nowIso` viram exports de `lang-utils`** (fonte única; monólito importa). **Monólito 7072→6170 (−902L)**; suíte **848+4=852 SEM editar teste** (comportamento preservado); camping SHRINK. Ficam por desenho: evaluateFiscalPolicy e helpers diretos (a avaliação), check-in/graphify e promotion-scope (outros eixos). *(Emenda 2026-11-09, adversarial consolidada: contagens reconciliadas — baseline real 7071L, delta −901L, 50 símbolos movidos (44 selo AST + 2 consts + 4 tipos), 25 imports mortos cortados; ver entrada de emenda acima.)*

- 2026-11-09 — **Cura-6 emenda: P1 da adversarial curado — grandfathering de selo histórico no nascimento** (mesma sessão, mesa QUESTIONADORES-ATIVADO; P1 convergente de 3 revisores com probes reais): `committedSealKeys` (id+commit) lidos do manifest do HEAD — elo cujo selo já está commitado passou pelo gate do seu commit com as regras da época (parent pré-cura-3 não é crime retroativo); nascimento é o selo ainda não commitado. RED F (elo selado em commit intermediário sem parent — probe real 4bf8aab..HEAD: 5 falsos → **0**); P3 pago: `cat-file` do chain com blob loose vira `LEDGER_CHAIN_BLOB_UNREADABLE` estruturado (crash sem receipt, classe REGRESSAO-ERROR-PATH), `record.id ?? "unknown"` no birth loop, typo receipt, contador de suíte corrigido por medição viva **848+4=852**. Suíte 852; adversarial CONSOLIDADA (1 P1/3 P2/9 P3) em `.agents/AUDITORIAS/adversarial-261109-cura6/`.

- 2026-11-09 — **Cura-6: rede do fiscal + janelas restantes da selagem + vocabulário Provide Context** (marker `FE-2026-11-09-CURA6-SEAL-REMAINING`; Trilho `2026-11-09-cura6-seal-remaining.md`, flow 3834; GO único do dono no veredito do $oraculo-clean-code como mentor consultor — Simple Design Rule 1 aplicada ao fiscal): **P2-A** ledger encolhido — record selado removido do head reprova `LEDGER_PREFIX_RECORD_REMOVED:{id}` com reason próprio (o dereference cru `after.id` lançava TypeError engolido pelo catch e o receipt acusava `BASE_LEDGER_UNREADABLE` FALSO — "error handling que obscurece lógica" cap. 7); **P2-B** conferência de nascimento cobre TODOS os `chainRecords` (birthRecords), não só o declaration tail — intermediário novo com selo de blob mentiroso escapa de toda verificação (probe da adversarial: SEAL REASONS=[]); **P2-C** rede da cura-5: vacinas de invariância do `canonicalJson` — E discriminante (ordem de chaves NÃO-selo trocada no prefixo não é mutação; **RED-por-mutação provado**: stringify cru fabrica `LEDGER_HISTORY_MUTATED`) + D integração (selagem reordenada exit 0); **P3s Provide Context**: `COMMIT_SEAL_TARGET_MISSING:{id}` distinto de `COMMIT_SEAL_COMMIT_NOT_FOUND` (rev-list discrimina commit inexistente × commit-sem-target; o seal-diff reorganizado lê pais primeiro), enums unificados nos 3 paths (B2 e loop LEDGER_PREFIX migram de `LEDGER_PREFIX_COMMIT_SEAL_MISMATCH` genérico), typo MD, CAPACITY receipt em dict. 3 REDs baseline 1ed5dcb → GREEN; suíte **846+4=850**; camping NOT_APPLICABLE (fiscal puro).

- 2026-11-09 — **Cura-5: error-path do selo com receipt estruturado + janelas restantes da selagem** (marker `FE-2026-11-09-CURA5-SEAL-ERROR-PATH`; Trilho `2026-11-08-cura5-seal-diff-crash.md`, flow 3805; P1 da adversarial cura-4 — regressão do 8ad367a, lição `REGRESSAO-ERROR-PATH-TRY-CATCH`): **P1 crash do seal-diff FECHADO** — `rev-list` de linhagem mora no MESMO `try` do `rev-parse` do blob (commit inexistente devolve `COMMIT_SEAL_COMMIT_NOT_FOUND` estruturado; antes o CLI crashava SEM receipt); **P2 blob do nascimento** — o path de declaração (B2) agora confere `commit:TARGET` contra o `head_blob` declarado (`COMMIT_SEAL_BLOB_MISMATCH` — linhagem honesta + blob mentiroso era selo verde); **P2 deselagem** — guard do LEDGER_PREFIX olha o PAR (`after.commit || before.commit` com `recordChanged`): remover o commit de record selado em diff de motor reprova `COMMIT_SEAL_COMMIT_MISSING`; **P2 recordChanged canônico** — `canonicalJson` (chaves ordenadas recursivas) nas 3 comparações de record (LEDGER_PREFIX, `preservedPrefix`, `COMMIT_SEAL_RECORD_CHANGED`): re-serialização com outra ordem de chaves não fabrica nem esconde mudança. 3 REDs provados no baseline c7b2ed6 (fixtures exercitam seal-diff/B2/LEDGER_PREFIX de verdade — `--head WORKTREE` + declaration casando o par base/head do diff) → GREEN; suíte **842+4=846**; camping **NOT_APPLICABLE** (primeira cura 100% fiscal: `src/flow-engine.ts` intocado — sem record no ledger por desenho).

- 2026-11-08 — **Cura-4: linhagem de selagem incondicional (helper único nos 3 gates) + rede antes da pá** (marker `FE-2026-11-08-CURA4-SEAL-LINEAGE-UNICO`; Trilho `2026-11-08-cura4-seal-lineage-unico.md`, flow 3778; GO do dono aceitando recomendação do $oraculo-clean-code autenticada no corpus en-2008): **P1-1 motor-laundering FECHADO** — `sealLineageReasons` helper único consumido pelo LEDGER_PREFIX (dispara quando o record ENTRA ou MUDA no diff, não só quando commit muda), pelo path de declaração (record novo com commit fabricado nasce conferido — RED B2) e pelo seal-diff sem o continue que mascarava BLOB_MISMATCH; **P1-2/P2 fechados** — `selectorIsReplayable` (self-match `new RegExp(seletor).test(seletor)` fecha irmão colidente) + **grandfathering DECLARADO** (`LEGACY_SELECTOR_EXEMPT` com id CURA2 — o replay bootstrap volta verde com isenção visível, RED C); **F4/G9 pago** — `providedSatisfied` (morto com comentário falso) ENTERRADO; **G5 pago** — `backfillReattachLedger` helper único com ordem unificada (reattach→flow_created→goal_started nos 2 caminhos, aceita pelo dono) + imports do motor consolidados; **dialetos changed-files PINADOS** em teste (toStringArray coercivo × strictPathArray rejeitante — a "unificação proibida" vira contrato executável); bug latente corrigido: `importSpecifier(consumer, undefined)` lançava falso PRODUCT_CONSUMER_NOT_FOUND para EXCEPTION sem destination. 4 REDs provados no baseline 7d5b67b → GREEN; suíte **839+4=843 sem editar teste**; camping EXCEPTION.

- 2026-11-08 — **Onda 4: família verdict-coherence + wrappers de requisito migram para gate-resolution — higiene da Onda 3 paga no mesmo corte** (marker `FE-2026-11-08-ONDA4-GATE-RESOLUTION-SHRINK`; Trilho `2026-11-08-onda4-gate-resolution.md`, flow 3751; GO do dono, régua ESCOTEIRO-ONDA): **11 símbolos** saem do monólito para `src/gate-resolution.ts` (646→784L) — `hasRequirement`+`officialGoalNeedsCanonicalVerdict` (wrappers de `resolveGateRequirements`; este com 7 consumers), `reviewEvidenceRequested`/`structuredReviewAttestationRequested` e a família de coerência review×changed_files do VERDICT com **renomes anti-colisão** (`canonicalVerdictChangedFiles`, `verdictChangedFilesSnapshotAt`, `verdictChangedFilesAfterEvent` + `changedFilesMatchReview`/`reviewedChangedFilesForVerdict`/`reviewRemainsCurrent`/`verdictHistoryIndex`); as variantes irmãs de EVIDENCE que já moravam lá **coabitam SEM unificação** (stringArray+unique+sort × reviewPathArray+sameReviewPaths — dedup cego mudaria comportamento; laudo 2026-10-17) e a `stringArray` local (predicado-guard) ganha alias `toStringArray` para a conversora de lang-utils. **Higiene EST-20261108-ADV-ONDA3 itens 1-4 paga**: header do meeting-policy reescrito (família sequencer COMPLETA mora nele), 4 sequencers sem consumidor externo des-exportados, **par morto `hasMaterialMeetingOrRegress`+`hasMaterialMeeting` removido com rg de ausência**, imports duplicados consolidados, `truthy` privada renomeada `providedSatisfied` (dialeto PROVIDED com nota do laudo). **Motor 7223→7097 (−126L)**; suíte **835+4=839 sem editar teste**. Camping SHRINK reasons [].

- 2026-11-08 — **Cura-3: seletor validado como regex + parent_commit obrigatório na selagem + backfill no early-return terminal** (marker `FE-2026-11-08-CURA3-SELO-PARENT-OBRIGATORIO`; Trilho `2026-11-08-cura3-selo-parent-obrigatorio.md`, flow 3719; P1 da adversarial cura-2 confirmado por comando + P2s convergentes): o gate de `evidence_selectors`/`red_evidence` passa a validar que o seletor, **como REGEX**, casa o título declarado (`selectorRunsAsRegex`; `EVIDENCE_SELECTOR_REGEX_INVALID`/`RED_SELECTOR_REGEX_INVALID`) — o caso canônico dos parênteses literais casa `includes()` mas roda **0 testes com exit 0** no replay do `vitest -t` (falso verde de replay; o seletor do record CURA2 rodava 22 skipped/0). A selagem vira **opt-out fechado**: record que ganha `commit` sem `parent_commit` reprova `COMMIT_SEAL_PARENT_MISSING`, remoção do campo em seal-diff reprova `COMMIT_SEAL_PARENT_REMOVED`, e o path de declaração confere a **linhagem** de records selados no mesmo diff do motor (`LEDGER_PREFIX` agora invoca `sealedParentReasons` — fechando a rota same-commit que validava só blob). No motor: o **early-return reused&&terminal** ganha o mesmo backfill do re-attach do branch comum (a trilha do ledger não depende de qual caminho devolveu o status). Higiene: assert do backfill comum pina `_recovered`, typo P2/P2, prosa truncada do MD. 3 REDs → GREEN 38/38 nos 2 arquivos; suíte 835+4=839.

- 2026-11-08 — **Onda 3: política de meetings/required_cooperation mora fora do monólito — SHRINK que paga a FE-DEBT-006** (marker `FE-2026-11-08-ONDA3-MEETINGS-POLICY-SHRINK`; Trilho `2026-11-08-onda3-meetings-policy.md`, flow 3693; GO do dono): **49 símbolos top-level** do eixo meeting/required_cooperation saem do `flow-engine.ts` para **`src/meeting-policy.ts`** (941L) — sinais, material, diagnóstico, participantes, kind/type, ledger-data, apply/assert, **família sequencer COMPLETA** (requiredCooperation/loop/research/emergency/badLoop/reviewRequired + `LoopMonitor`; a dependência cruzada de `loopMeetingSequence` com as irmãs refutou a exclusão inicial), resolução de skills de cooperação e cooperators. Acompanharam por fonte única: `unique/truthy/stringArray/uniqueCooperators` → **`src/lang-utils.ts`** (motor+policy) e `latestFiscalBlockEvent`/`MEMORY_MINING_BLOCKED_VERDICT_REASON` → `verdict-fiscal-policy.ts`. **Monólito 8180→7210 (−970L, −12%)** com **zero símbolos adicionados** (AST diff); suíte **832+4=836 sem editar teste**; mensagens byte a byte. Camping **SHRINK com `pays_debt_id=FE-DEBT-006`** — a dívida sai do ledger. *(Emenda 2026-11-08, adversarial Onda 3 consolidada: contagens reconciliadas — 47 `removed_symbols` no record, 48 declarações em meeting-policy, 54 removidas no diff todo, delta medido 8179→7210 = −969L; ver emenda documental no FLOW_ENGINE_EVOLUTION.md.)*

- 2026-11-08 — **Cura-2: selo vivo confere linhagem + backfill do re-attach** (marker `FE-2026-11-08-CURA2-VALIDADOR-SELO-VIVO`; Trilho `2026-11-08-cura2-validador-selo-vivo.md`, flow 3667; P1 da adversarial da cura confirmado por prova executada): o **selo VIVO** (`evaluateCommitSealDiff`) agora reprova `COMMIT_SEAL_PARENT_MISMATCH` para record selado cujo `parent_commit` não casa nenhum pai real do rev-list — o helper antes vivia **só no replay de bootstrap** (caminho morto desde o manifesto existir; a rodada real devolvia PASS com `ledger_bootstrap: null`). Predicado de pai vira **fonte única** (`parentMatchesCommit`), `selectedParent` é sempre full sha do array de pais (prefixo cru nunca vai ao rev-parse), merge com pai mentiroso emite só MISMATCH, e o bootstrap ganha a isenção de EXCEPTION sem `destination_module` igual ao path de declaração. No motor: **backfill do re-attach** — o reuso confere history persistido × ledger e completa a trilha ausente via `ensureLedgerTransitionRecorded` (`spt_traceability_reattached_recovered`) quando o append falhou pós-save. Higiene: regex do teste sem cruzar critérios, MD da cura no rodapé cronológico + nota do red_command irrep rodável, commits curtos remanescentes em full sha. 2 REDs → GREEN 35/35; suíte 832+4=836.

- 2026-11-08 — **Corte de cura: ordem do evento de re-attach + linhagem do ledger de camping + validador de pai único** (marker `FE-2026-11-08-CURA-ADVERSARIAL-LINHAGEM-LEDGER`; Trilho `2026-11-08-cura-adversarial-linhagem-ledger.md`, flow 3637; achados CONFIRMADOS das adversariais Onda 2/2b): **P1 2b** — o ledger do evento `spt_traceability_reattached` passa a ser escrito somente **DEPOIS de `saveFlow` persistir o flow** (flag `reattachLedgerData`; history segue atômico com o save; actor `dex-code`) — trilha falsa impossível quando saveFlow ou o secret-gate falham (RED: ledger continha o evento de re-attach que nunca persistiu; retry gravava duplicado). **P1 Onda 2** — helper puro `sealedParentReasons` no validador reprova `COMMIT_PARENT_MISMATCH` para pai armazenado que não casa nenhum pai real **inclusive em pai único** (ponto cego), prefixo ≥7 aceito; **linhagem corrigida** (PATH-ATTRIBUTION `parent_commit`→`0bdd375` full — pai real dono do `base_blob`; CONVERGENCIA e commit do ONDA2B em full sha). Prosa do record selado imutável (`stripSeal`), correção documental no MD. **Higiene**: CAPACITY dedup, gaps de teste (fingerprint incondicional, ledger escopado por flow_id, conteúdo da admissão), hoist `traceIndexFor`, un-export `SptTraceIndex`. 2 REDs provados → GREEN 33/33 nos 2 arquivos.

- 2026-11-08 — **Onda 2b: evento de re-attach + pré-indexação — itens reais da FE-DEBT-006 entregues** (marker `FE-2026-11-08-ONDA2B-REATTACH-EVENTO-INDICE`; Trilho `2026-11-08-onda2b-fecha-fe-debt-006.md`, flow 3601): o re-bind que reata `spt_traceability` de flow órfão (cura da issue #10) deixa **trilha de auditoria** — evento `spt_traceability_reattached` no history E no ledger com flow_id e fingerprint do contrato (helper puro `sptTraceabilityReattachedEventData` + 4 linhas de cola no motor). Qualify/cobertura/declarative consultam o **índice pré-construído `SptTraceIndex`** (WeakMap, O(C+E) uma única vez; `traceabilityFromContract` pre-aquece) — **zero `.find` linear** no caminho de qualificação (rg exit 1 nos dois módulos); shape persistido `{requirements,tasks}` inalterado, flows antigos ganham índice lazy na 1ª consulta. RED provado (0 eventos no baseline 217c389) → GREEN 11/11; suíte 828+4=832. Pagamento estrutural do record FE-DEBT-006 (`pays_debt_id`) agendado no SHRINK verificado da Onda 3 (decisão do desenho com o fiscal: validador exige símbolo removido + saldo negativo).

- 2026-11-08 — **Onda 2: sentinela de admissão v3 mora no SSOT** (marker `FE-2026-11-08-ONDA2-SENTINELA-ADMISSAO-V3`; Trilho `2026-11-08-onda2-sentinela-admissao-v3.md`, flow 3570): `assertCriterionProofAdmission` exportada de `src/spt-traceability.ts` unifica as 4 checagens inline do `attachEvidenceUnlocked` (v2 rejeita / v3 sem mapa rejeita / v3 qualifica — mensagens preservadas byte a byte); monólito com **zero checagem SPT_V3 inline** (rg prova). RED→GREEN 10/10. Selagem pós-commit dos records da noite para o camping (retroativos).

- 2026-11-08 — **Convergência PR12: `review_scope_attribution` vira a única rota canônica** (marker `FE-2026-11-07-CONVERGENCIA-PR12`; Trilho `2026-11-07-convergencia-pr12-atribuicao-escopo.md`, flow 3501; GO do dono no veredito do $oraculo-pragmatico): merge do PR12 (evidência `review_scope_attribution` com binding v1 + `goal_verdict.scope_attribution_evidence_ids`, tipo `GoalVerdictInput` extraído, motor −26 linhas, QUICKSTART documentado) + **revert do `path_attribution`** do 080abdd (supersede o record `...-PATH-ATTRIBUTION-REGRESSAO-C01`), preservando T24b/Onda 1 e os records do ledger. Espelho do schema-index ganha `scope_attribution_evidence_ids`. RED real da convergência: 6 cenários MCP stdio do PR12 falhavam por forma de path (8.3×longo) — assert curada por **identidade fs (dev+ino)** preservando a intenção. **Validador de camping curado em 2 classes com RED** (20/20): `sealed_retroactive` (record selado ancestral do base = história, não corte novo) e `supersedes_record` (convergência explícita) — regra-mãe preservada. 12/12 no corroboration.

- 2026-11-07 — **Regressão C-01 da issue #11: `path_attribution` no goal_verdict** (marker `FE-2026-11-07-PATH-ATTRIBUTION-REGRESSAO-C01`; relato do dono com RED confirmado em 05e8563): a rota pública prometida pela cura da issue #11 agora existe no próprio veredito — `{path, sha256, justification}` por acréscimo legítimo dos `pending_review_additions`; política pura `applyPathAttribution` em `src/review-snapshot.ts` (triagem em sha divergente/caminho indeterminado/sensível — nada aplica), cola no verdict que amplia o snapshot, atualiza o fp do conjunto ampliado, audita `path_attribution_applied` (history+ledger) e anexa revisão derivada citada cobrindo o conjunto final; schema MCP com o campo opcional. Sem atribuição, fiscalização padrão preservada. RED→GREEN fiel ao roteiro do dono (fixture motor-direto) + teste de triagem: 8/8 no arquivo, suíte 821+4=825 (+2).

- 2026-11-07 — **Onda 1 da desmontagem: teto terminal consome o SSOT de goal_start** (marker `FE-2026-11-07-ONDA1-GOAL-START-SSOT`; Trilho `.agents/PLAN-TASKS/2026-11-07-desmontagem-flow-engine-ondas.md`, flow 3464): a 3ª cópia da sequência (`close_flow_with_reservation`, rota do teto terminal) ensinava `goal_start` com args locais **sem `evidence_required`/`source`** — reprovados pelo schema vivo; consumidor que copiasse a sequência do teto batia no falso-verde programado. Cura: `goalStartTaughtArgs` exportado do SSOT `src/error-envelope.ts` e o passo `order: 3` do motor consome o builder (diff líquido no monólito: 1 import + 1 linha). RED→GREEN `tests/engine.test.ts` T24b — motor REAL (3 regressos → verdict bloqueado → `goal_status`) até a rota terminal, sequência validada pelo oráculo `validateSequenceSteps` com schema-index espelhado; T24 inalterado; suíte do cluster 31/31. Camping EXCEPTION `public_compatibility` no ledger. FE-DEBT-006: item da 3ª cópia PAGO; seguem sentinelas + `evaluateExpectation` + meetings na fila do mapa de decisões.
- 2026-11-07 — **FE-2026-11-07-ISSUE11-ATTRIBUTION**. Atribuição explícita de caminhos externos por evidência `review_scope_attribution`, com revisor, origem e justificativa. O servidor vincula a atestação à base Git e ao conteúdo observado. `goal_verdict` seleciona as evidências por ID, protege caminhos declarados e rejeita atribuição obsoleta ou caminhos novos sem atribuição. O veredito registra os IDs usados e o mesmo snapshot avaliado. Regressões pela entrada MCP stdio cobrem aceitação de código revisado, mudanças no excluído e no alvo, caminho novo, alias de caminho protegido e fingerprint incorreto. Flows existentes mantêm seus IDs.

- 2026-11-07 — **Diretriz ESCOTEIRO-ONDA** (dono, noite): as ondas densas do mapa da maratona são executadas **a cada ajuste** — fix que tocar cluster já mapeado extrai a onda inteira daquele cluster no mesmo corte (exemplares vivos: fiscal-policy, spt-traceability, verdict-learning, mining-policy, review-snapshot), nunca a pedra minúscula; a maratona é contínua, não um bloco à espera de mega-GO. Cláusula emendada no `AGENTS.md` (CLAUSULA DE MARATONA). FE-DEBT-006 segue sendo paga pelos próximos escoteiros-onda que tocarem seus cantos (3ª cópia flow-engine:6087, sentinelas, evaluateExpectation).

- 2026-11-07 — **Issue #11: verdict bloqueado não persiste a ampliação do snapshot** (marker `FE-2026-11-07-ISSUE11-BLOCKED-VERDICT-SNAPSHOT`; Trilho `.agents/PLAN-TASKS/2026-11-07-issue11-verdict-bloqueado-nao-persiste-ampliacao.md`, flow 3428): em worktree compartilhado, o `goal_verdict` corroborava com git ANTES da avaliação e o `persistFiscalBlock` salvava o flow com o conjunto ampliado (4→6.475 paths; 2 flows reais presos) — a inflamação ficava persistida para sempre. Cura: no caminho de bloqueio, `restoreBlockedVerdictSnapshot` (função pura em `src/review-snapshot.ts`, FORA do monólito) restaura `changed_files`/`deleted_files` do último gate aprovado com snapshot (evidência histórica) e registra os acréscimos como `pending_review_additions` auditáveis no evento `fiscal_policy_blocked` (history+ledger, payload único fatorado); a AVALIAÇÃO continua honesta com o conjunto corrente. **Recuperação pública no mesmo flow**: `goal_status` expõe `pending_review_additions` — lean traz `count`+`restored_from`+receita de atribuição (teto <5KB preservado), full traz o array completo; a receita ensina a re-declarar os acréscimos legítimos como `provided.changed_files` no próximo gate (os alheios ficam como registro auditável). Vacina RED-first com o molde `commit-then-verdict` do relato da issue (commit pós-base + untracked pré-existente): RED 2/2 provado antes da cura, GREEN 6/6 com goal_status verificado nos 2 modos. Camping EXCEPTION (fix com RED real, lógica nova fora do monólito, helper `pendingReviewAdditionsFor` movida para review-snapshot.ts). Ressalva: a política de corroboração do verdict POSITIVO segue honesta (avalia o worktree inteiro) — atribuição por gate é a rota de saída documentada.

- 2026-11-07 — **Família completa de args ensinados executáveis em TODAS as rotas de goal_start** (smoke de régua do workflow `revisao-adversarial` perfil rapido, runs `dwfrun-75470f15`+`dwfrun-ffb1707d`, CONSOLIDADO `.agents/AUDITORIAS/adversarial-smoke-rapido-261107/`; Trilho `.agents/PLAN-TASKS/2026-11-07-envelope-familia-todas-rotas.md`): **P1** — a 4ª cópia da sequência morava no próprio SSOT: `terminalReservationTail` ensinava `goal_start` sem `evidence_required`/`source` na rota composta do teto terminal (probe real do adversário com esbuild+oráculo; nenhum teste cobria `attempt_regress_limit_reached`) — curada com `evidence_required: true` + `source` e vacinada (sequência inteira aprovada pelo oráculo + RED documentado da forma antiga). **P2#1** — builders ensinavam placeholder string `"<evidence_required>"` para campo `z.boolean()`: verbatim falhava por TIPO; agora `true` literal com replay verbatim-por-tipo provado nas 3 rotas. **P2#2** (3 lentes convergentes) — schema-index manual podia divergir do servidor em silêncio (já divergia: `flow_role` ausente, enums de `requested_verdict_policy`/`risk_level`/`mode` sem enum, `goal_verdict` sem `residual_risks`, `flow_archive` ausente): index movido para `tests/helpers/sequence-schema-index.ts` e **espelhado contra o tools/list real** no `mcp.test.ts` (required+type+enum por campo — evolução do servidor reprova a suíte, não a frota); o espelho caçou 2 drifts do index velho na 1ª rodada (`flow_id` das meetings é optional no vivo). FE-DEBT-006: 4ª cópia CURADA, 3ª (`flow-engine.ts:6087`) segue como única pendência — flow-engine intocado (camping NOT_APPLICABLE).

- 2026-11-07 — **P1 do workflow revisao-adversarial** (10/10 lentes, CONSOLIDADO `.agents/AUDITORIAS/adversarial-261107-review-fixes/`; Trilho `.agents/PLAN-TASKS/2026-11-07-envelope-executavel-evidence-required.md`): o `required_tool_sequence` de `SPT_V3_TRACEABILITY_MISSING` ensinava `goal_start` SEM `evidence_required` — obrigatório no schema vivo (`PPIRTV_INPUT_INVALID` na chamada verbatim; 3 revisores provaram com probe em servidor vivo). Cura em SSOT: builders `recoverTraceabilityRequiredAction` + `goalStartRequiredAction` movidos para `src/error-envelope.ts` (curados, com `evidence_required` e origem de leitura no passo 1); server consome sem duplicata inline. **Vacina da classe**: schema-index do `validateSequenceSteps` agora cobre `goal_start`/`spt_validate` com o required vivo — a forma antiga é REPROVADA em teste (RED documentado) e os builders curados aprovados; próxima evolução do schema quebra o envelope na suíte, não na frota. 3ª cópia (flow-engine:6087, teto terminal) registrada na FE-DEBT-006 — flow-engine intocado (camping NOT_APPLICABLE). Docs de fidelidade do corte anterior no mesmo commit: narrativa corrigida (o export morto removido foi o de `missingCriterionCoverage`; `cappedCoverageDetails` nunca foi exportada — nasceu privada), CAPACITY 809→810, MD `2710-2730` + proveniência `11d5eb0` aplicada no corpo + headings `###`.

- 2026-11-07 — Review-fixes da issue #10 (revisão adversarial 6 lentes; marker FE-2026-11-07-ISSUE10-REVIEW-FIXES): envelope MCP de `SPT_V3_TRACEABILITY_MISSING` agora aponta `goal_start` (única rota que reata a traceability — `goal_resume` não curava e mantinha o consumidor no loop original da issue); `goal_status` lean (detail default) expõe `spt_contract_version`/`spt_traceability_present`; reason fecha em 1 rodada (nomeia ER/task dona, ids citados, prova aprovada existente não citada, `|` entre provas, cap 4000 chars); uma única passada de `criterionCoverageDiagnostics` (wrapper morto `missingCriterionCoverage` removido); estreitamento de `goal_binding` no call-site. +5 testes (órfão-no-verdict com rota, misto aprovada-não-citada, âncora de formato `^SPT...missing=...; details=`, lean, verde multi-critério) — 9/9 no arquivo. Único P1 da revisão refutado na fonte (`fingerprintSptContract` cobre o contrato inteiro — fail-closed). **FE-DEBT-006 aberta** (CONTAIN): unificar sentinelas v3 + evento `spt_traceability_reattached` + O(C+E) + saneamento de evaluateExpectation — pagável pela onda densa EST-20261105. Trilho `.agents/PLAN-TASKS/2026-11-07-issue10-review-fixes.md`. **Emenda 2ª revisão adversarial (9 lentes, 8 relatórios; 1 cancelada pelo dono)**: P1 consenso corrigido — envelope agora ensina `required_tool_sequence` executável (goal_status lê `goal_envelope.idempotency_key` → spt_validate → goal_start completo; `args:{flow_id}` sozinho falhava no schema e key nova criaria flow duplicado); teste "lean" agora exercita o branch lean de verdade (default do ENGINE é full; lean é default da camada MCP); reason ação-primeiro ("cite a prova já aprovada <id>" antes de "anexe" — ordem anterior induzia re-anexo duplicado); `citedIds` hoisted (invariante do loop); export de `cappedCoverageDetails` sem consumidor removido; regex do misto ancorada no `evidence_id` real; jornada completa da cura provada no teste do re-bind (re-bind → prova passed → verdict positivo); contrato do envelope separou `SPT_INVALIDO` (rota `spt_validate`) e header do corte anterior corrigido SHRINK→EXCEPTION (drift MD×ledger). Refutado: `debt.responsibility` igual à `declaration.responsibility` é exigência do validador. 9/9 no arquivo após emenda.

- 2026-11-07 — Issue #10 (rotas A+B): verdict que ensina + diagnóstico de binding + cura de órfãos (Trilho `.agents/PLAN-TASKS/2026-11-07-issue10-verdict-diagnostico.md`, flow 3255; marker FE-2026-11-07-ISSUE10-VERDICT-DIAGNOSTICO): `SPT_V3_CRITERION_COVERAGE_REQUIRED` agora detalha POR QUE cada critério está descoberto (`proof_not_passed: <evd> (evaluation literal)` ou `no_criterion_proof: ...rota de correção`) — prefixo e `missing=` preservados para consumers existentes. `goal_status` expõe `spt_contract_version` e `spt_traceability_present`; re-bind do mesmo SPT v3 reata `spt_traceability` de flows órfãos (antes ficavam cegos para sempre). Camping EXCEPTION urgent_hotfix com extração embutida: gate SPT v3 do verdict (traceability+stale+cobertura, l.2710-2730 do baseline) extraído INTEIRO para `assertSptV3PositiveVerdictCoverage` em `src/spt-traceability.ts` (cluster da política SPT, anti-escoteiro: bloco coeso completo, não meio-cluster); `missingCriterionCoverage` vira wrapper fino de `criterionCoverageDiagnostics` (zero duplicação). RED 4/4 no baseline 25275b0 → GREEN 4/4 (receipt `.agents/receipts/2026-11-07-issue10-baseline.log`). Rota C (re-bind com contrato diferente) fica registrada como pendência do contrato de idempotência. Workflow `manutencao-iterativa-com-evidencia` 1.0.3 no mesmo corte: régua anti-escoteiro-minúsculo no passo 6 + Meta-análise questionadora (cura finding do fiscal) — origem: correção do dono 2026-11-05 + auto-análise `$dex-anti-autossabotagem` 2026-11-07 (onda densa EST-20261105 é o próximo bloco de decomposição).

- 2026-11-07 — Vacina da classe "Obsolete Comment" do preflight + revisão pós-merge do PR #9 (Trilho `.agents/PLAN-TASKS/2026-11-07-revisao-pr9-issues-vacina-banner.md`, flow 3217): novo teste `tests/spt-kit-banner.test.ts` casa o range anunciado no `--schema` (`S00..S10`) com os checks efetivamente emitidos no código (regex `add("Snn"`) e o cabeçalho com o shape máximo — check novo sem bump do banner reprova na suíte, não no usuário. RED provado por mutação do banner para S00..S09 (2 failed) antes do GREEN 2/2 (receipt `.agents/receipts/2026-11-07-banner-vacina.log`). Pull do PR #9 revisado: banner confere, hook post-merge imprimiu `INALTERADO` (1ª medição real em pull — paridade dos 4 pares globais provada viva fora do self-test), PLAYBOOK regenerado local (a projeção vinda do PR embutia fontes `.agents` locais da máquina de origem; drift entre máquinas declarado como limitação). Issues #8 (curada pelo PR #9), #6 (curada por `c481247`) e #5 (lapidações `c481247`+`423e89a`) fechadas com comentário de prova. Origem: veredito `$oraculo-clean-code` (Boy Scout Rule p.14 + C2 Obsolete Comment p.286, selo confirmado_documental).

- 2026-11-07 — Preserva `PAINEL-DE-FERRAMENTAS` e `PPIRTV-DOCUMENTACAO-PUBLICADA-ACHAVEL` no PLAYBOOK a partir de uma fonte versionada que acompanha o clone.

- 2026-11-06 — Faxina das dívidas estacionadas do dia (Trilho `.agents/PLAN-TASKS/2026-11-06-faxina-dividas-estacionadas.md`, flow 3171): novo workflow `workflow/fechamento-goal-worktree-compartilhado/` 1.0.0 (pacote 6 irmãos dex.workflow.v1; fiscal `check-workflow.py` OK, `check-schemas.py` 0 findings) capturando a receita do flow 3086 — review estrutural cobre o COLETADO do worktree vivo (`reviewed_targets` superconjunto de `flow.changed_files`), commit seletivo por proveniência e fechamento de coerência com a janela irmã via receipt real dela. Dívidas locais pagas no mesmo corte (superfícies `.agents/` gitignored): 37/37 espelhos dex-memoria COMMITTED (log `.agents/receipts/2026-11-06-espelhos-lote.log`), resíduo `.code-review-graph/` raiz removido com MANIFEST na LIXEIRA, ledger `PENDENTES.md` VALIDO com as 3 pendências abertas auditadas (todas de decisão humana, roteadas), 11 seções 5-campos no GATILHOS-VIVOS (15 campos E SE??), rota absoluta do fulltext clean-code no SKILL global do oráculo + fonte canônica no AprendizadoConsultado (commit lá `499ed2bb`, pathspec seletivo). Ressalva ER-04: procedure literal `grep -c E.se` (case-sensitive) não casa o molde "E SE??" da casa; contagem provada com `rg -c 'E SE\?\?|E se\?\?'` = 15 ≥ 15.

- 2026-11-06 — Atualizacao de frota em a8f90e0: corrige a cobertura anunciada por `spt-kit/preflight.mjs --schema` para S00..S10; S10 ja era executado. Fixture existente `plan-objeto.md` confirma rejeicao causal; provas em `.agents/receipts/frota-20261106/`.

- 2026-11-06 — Hook post-merge de paridade dos 4 pares globais (Trilho `.agents/PLAN-TASKS/2026-11-06-hook-post-merge-paridade-contratos.md`, flow 3142): após pull/merge, `tools/playbook/hooks/post-merge` (wrapper sh + `post-merge.impl.mjs`) sincroniza repo→`~/.agents` quando um dos pares muda, RECUSANDO sobrescrever global divergente de ORIG_HEAD e de HEAD (edição local viva) com instrução acionável; silencioso (INALTERADO) quando nada mudou. Lista dos 4 pares extraída para `scripts/canonical-pairs.mjs` (fonte única consumida também pelo `audit-canonical-sync.mjs`, sem mudança de comportamento). Self-test 4/4 RED→GREEN (COPIADO/JA-OK/RECUSADO/INALTERADO; receipt `.agents/receipts/2026-11-06-postmerge-selftest.log`); `npm run check` exit 0. Zero instalação: `core.hooksPath` já aponta para a pasta.

- 2026-11-06 — spt-kit cobertura total (Trilho `.agents/PLAN-TASKS/2026-11-06-spt-kit-cobertura-total.md`, flow 3086): S00 do preflight agora diagnostica a causa (primeiros 40 bytes do arquivo + causas provaveis: titulo antes do bloco, BOM, use o bloco do MOLDE) e tolera BOM UTF-8 como o parser oficial; novo S10 antecipa o shape dos 21 campos do `dex.spt.v3` (campo obrigatorio ausente, plan fora de array de strings, tasks sem objetos, uncertainties < 1 item, chave desconhecida citando as validas; lista espelhada do `SCHEMA/dex.spt.v3.schm.md`, bump junto). Instrucao de copia curada nas 3 superficies (GUIA passo 1, header do MOLDE, contrato GOAL_SPT global + copia local): copiar o BLOCO YAML, nunca o arquivo integral — o header de prosa gerava S00 mecanicamente (classe paga 2x em 2026-10-31 + print 2026-11-06). GUIA ensina copiar os `proof_skeletons` da saida do `spt_validate`. 5 fixtures adversariais RED->GREEN (falso verde x3 provado; receipt `.agents/receipts/2026-11-06-spt-kit-red-fixtures.log`); sha256 do MOLDE bumpado no `.schm.md` rev 3 no mesmo commit; suite 799|0|4, `npm run check` exit 0. Redirector do mentor clean-code global ganha a rota absoluta do fulltext.

- 2026-11-05 — Completa recuperacao publica para arquivos regulares ingeridos por corroboracao unborn legada. Ausencia de HEAD/base e declaracoes historicas positivas delimitam recuperacao; registro excluded_legacy_unborn_files preserva rastreabilidade. Status/review/verdict compartilham dedupe por identidade fisica. Prova causal em tests/review-snapshot-recovery.test.ts; flow real dos workflows preservado.

- 2026-11-05 — Recuperacao publica da issue #6: status e revisao usam a mesma projecao do snapshot legado. A evidencia aceita persiste exclusoes de repositorios aninhados automaticos com registro `review_scope_recovery`, sem reescrever historico. Dedupe preserva diretorios explicitamente declarados; arquivos ausentes, sensiveis, escapes e exclusoes declaradas permanecem protegidos. Testes causais incluem transporte MCP real e releitura do store; fonte em `tests/review-snapshot-recovery.test.ts`.

- 2026-11-05 — review_findings só viram mineração com texto forte (issue #5 lapidação 2, Trilho verdict-learning-filtro-findings): extração SHRINK de `deriveVerdictLearning`+`isStrongLearningText` para `src/verdict-learning.ts` (fachada ganha só o import); findings seguem a mesma regra do rationale (filtro `isStrongLearningText`) — promoção cega criava candidatos de confiança baixa (2 gerados ao vivo pelo flow 2950). RED 1/1 no baseline; guard mining-policy verde sem edição; registro FE-2026-11-05-VERDICT-LEARNING-FILTRO-FINDINGS.

- 2026-11-05 — Corrige coletor de corroboração em `src/review-snapshot.ts` (issues GitHub #6 P1 + #5.1, Trilho `.agents/PLAN-TASKS/2026-11-05-snapshot-unborn-aninhado.md`, flow 2950, veredito pronto_com_ressalvas): repos unborn (sem HEAD) não têm mais corroboração por status (`gitChangedFiles` null — mantém declaração com limitação, precedente do próprio contrato); parser do porcelain -z descarta entrada com barra final (repo aninhado nunca foi revisável e congelava verdict em REVIEW_SNAPSHOT_FILE_REQUIRED persistido); `dedupeChangedFilesByFsIdentity` deduplica por identidade fs (win32 case-insensitive preservando casing da declaração, Linux exato) e saneia flows feridos na próxima visita; early-return do merge compara conteúdo (2===2 escondia troca dir↔untracked). RED 4/4 no baseline; caracterização nova 5/5; 2 guards com fixture unborn adaptados com commit-base (provas ipsis literis); suíte 781|0|4 (60 files); `npm run check` exit 0; strict do snapshot intocado. Push fora do corte.

- 2026-11-02 — Workflow local1.0.1 declara preflight/dependencias e adocao seletiva do global1.2.0; perfil PPIRTV v1 preservado. Retrofit global comprovou cinco pacotes relocalizados, perfis CC consumidos e falha explicita por dependencia ausente; nao altera runtime fiscal ou flows. Skills externas exigem verificacao no computador consumidor.

- 2026-11-02 — Integrada correcao fiscal terminal423e89a preservando workflow0e566b1; contratos globais sincronizados, check776/4 e rota real Hub com nao_pronto/arquivo/sucessor de reconciliacao. Transporte desktop exige reconexao apos encerrar launcher antigo; MCP stdio corrigido comprovado. Produto consumidor nao recebe aceite implicito.

### Documentado — 2026-11-02

- Implanta workflow de manutencao continua1.0.0, derivado do global reconciliado1.1.0; perfil PPIRTV v1 com CC5/nesting2 e metas90/80 report-only. Wrapper local consome CRG existente, exporter1.2.0 e medidor0.4.2; contato v1 validado pela skill owner. Snapshots e metricas reais preservam limites; sem alteracao do runtime fiscal ou flows consumidores.

- README explicita o conteúdo esperado de um PR de rascunho e distingue
  publicação de aceitação. Recorte documental usado no ensaio real da
  dex-gerar-pull-request; sem alteração de runtime ou contrato MCP.

### Corrigido — 2026-11-02

- Veredito não-positivo não desarma mais a recorrência fiscal (P1 da revisão
  em dupla do merge 2e63c8c): o scan de `recurringRisk` encerra o relato
  pendente somente com `verdict_recorded` positivo (`pronto`/`pronto_com_ressalvas`);
  `nao_pronto`/`bloqueado`/veredito rejeitado não apagam a declaração.
  `recurring_risk: false` só persiste quando o veredito grava
  (`reportRecurringRiskCleared` — veredito rejeitado não grava sinal); retry
  com mesmo valor efetivo não duplica `recurring_risk_reported`. Teto de
  regressão `attempt_regress_limit_reached` vira terminal por desenho
  (decisão do dono, opção b): envelope e `next_required_action`
  (`close_flow_with_reservation`) prescrevem encerrar com ressalva +
  `flow_archive` + flow novo — nunca "repita o veredito" com
  `locked_by_limit=true`. Trilho
  `2026-11-02-fiscal-verdict-nao-positivo`; provas:
  `tests/fiscal-recurrence.test.ts` 29/29 (RED 4|24 no baseline),
  `tests/engine.test.ts` (4 asserts do teto adaptados ao contrato novo),
  contrato do envelope atualizado (ponteiro morto corrigido) e 3 dívidas
  registradas no PENDENTES.
- Recorrencia fiscal deixa de ser inferida de texto livre: `goal_verdict`
  aceita `recurring_risk` boolean opcional. Omissao preserva relato pendente,
  `false` o encerra, verdict registrado encerra a avaliacao. Regressos
  persistidos prevalecem sobre contagem menor e sobre `false`; suite verde,
  negacoes e citacoes nao criam `attempt_regress_count`. Relatos invalidos
  sao rejeitados conjuntamente antes de escrita. Contadores e persistencia
  fiscal saem da fachada (FE-2026-11-02-FISCAL-SIGNALS-SHRINK, FE-DEBT-005).
  Provas: `tests/fiscal-recurrence.test.ts`, T10/T26/T26b, MCP schema real.
- `goal_status full` reaplica o fingerprint corrente depois do reload do
  primeiro recall. Corrige hash stale comprovado em dois testes e preserva a
  rejeicao strict de hash divergente. A copia documental local do contrato
  GOAL/SPT foi sincronizada com a emenda global do kit de 2026-10-30.

### Adicionado

- Kit SPT válido-por-construção (2026-10-30, GO do dono — Trilho
  `kit-spt-valido-por-construcao-261030`, SPT local
  `.agents/PLAN-TASKS/2026-10-30-kit-spt-valido-por-construcao.md`; PRD
  aprovado por arena cega de 20 modelos no registry): novo
  `SCHEMA/dex.spt.v3.schm.md` (schema documental rev 1 no padrão `.schm.md`
  da casa, com checksum do molde registrado) e `spt-kit/` — `MOLDE.md`
  (21 slots TODO-PREENCHER), `RULES.md` (R1-R08, uma verificação cada),
  `GUIA.md` (1 página), `preflight.mjs` (S01-S09, sem MCP) e fixtures RED
  (S03 critério inchido, S09 drift de checksum). Bateria ER-01..ER-10 10/10
  verde (receipt local `.agents/receipts/2026-10-30-kit-spt-er-battery.log`);
  dogfood: o próprio Trilho nasceu `valid=true` de primeira (receipt local
  `.agents/receipts/2026-10-30-kit-spt-validate-1a-execucao.log`). Memórias
  do bloco pendentes de gravação dex (owner: sessão de fechamento).

### Alterado

- GUIA do kit cita a tríade documental do preflight (2026-11-01, revisão de
  print de sessão irmã em outra máquina — Trilho demo-e2e; o tropeço
  `--help` → ENOENT era da versão pré-`1239263`): `spt-kit/GUIA.md` ganha a
  seção "Ajuda viva" (`--help`/`--schema`/`--usage`, exit 0 antes de ler
  qualquer arquivo), fechando a regra 3 do padrão documental da casa — tríade
  citada como fonte viva. Comportamento já entregue em `1239263`; aqui só a
  fonte viva de uso foi completada.

- Parsers de corroboração imunes a C-quoting do git (2026-10-30, GO do dono —
  Trilho `git-porcelain-nul-quoting`, SPT
  `.agents/PLAN-TASKS/2026-10-30-git-porcelain-nul-quoting.md`, consumo da
  pendência `PPIRTV-GIT-QUOTING-UNWRAP-001`): git C-quoteia paths (espaços no
  `status --porcelain` — `core.quotePath=false` não cura; non-ASCII com
  escapes octais no `diff --name-only`, divergência D1 da recepção) e o parser
  `line.slice(3)` mantinha aspas literais — impossíveis no Windows (lstat
  ENOENT) — congelando entries no `changed_files` e matando o strict review
  com `REVIEW_SNAPSHOT_FILE_REQUIRED`. Cura estrutural: `gitChangedFiles` e
  `gitCommittedFilesSince` consomem saída `-z` NUL-delimited (git nunca
  quoteia; rename/copy consumido mantendo o alvo novo; slice(3)-antes-do-trim
  preservado — trim na entry inteira comia o XY " M" e expunha runtime como
  não-doc); ponte legacy no loop de entries: entry congelada com aspas
  resolve o arquivo REAL via prefer-exact-then-unquoted (exact primeiro;
  nome real quotado no Linux nunca mis-hash; entry com path despido + sha
  real); ambas ausentes seguem fail-closed. Suíte nova RED-first
  `tests/git-porcelain-quoting.test.ts` 6/6 (5 causais | 1 guard no RED);
  suíte integral 737|4 (58 arquivos) sem edição de teste; barata do trim-slice
  pega ao vivo pela suíte irmã `git-corroboration-commits` (lição do corte
  anterior aplicada pelo spt-revisor). Workspace consumidor ConfigurarWindows
  intocado (restrição da recepção); flow-engine intocado (camping sem visita
  nova).
- Snapshot redige sensível não-declarado de terceiro (2026-10-29, GO do dono —
  Trilho `env-snapshot-sensitive-redaction`, SPT
  `.agents/PLAN-TASKS/2026-10-29-env-snapshot-sensitive-redaction.md`, consumo
  da pendência `PPIRTV-ENV-SNAPSHOT-001` sobre o laudo do workspace
  consumidor): untracked sensível (.env) varrido pela corroboração git não
  congela mais flow oficial para sempre — `filterCorroborationFiles` também
  descarta `isSensitiveWorkspacePath` (prevenção no merge);
  `fingerprintReviewedImplementation` ganha a opção aditiva
  `redactedSensitivePaths` (entry `redacted_sensitive`, conteúdo nunca lido
  nem hasheado) e a proveniência de declaração (`redactableSensitivePaths`:
  provided.changed_files de todos os gates + revision_set de criterion_proof)
  separa TERCEIRO não-declarado (redigido, flow destrava) de PRODUTO PRÓPRIO
  declarado (segue fail-closed, guard `revision_path_sensitive` intacto).
  Emenda barata 2: as rotas corrente e ESTRITA de atestação de review
  compartilham o wrapper SSOT `strictReviewSnapshotFingerprint` — visita
  CONTAIN ao camping (`FE-2026-10-29-ENV-SNAPSHOT-REDACTION-CONTAIN`), debt
  `FE-DEBT-005` aberta e pagável. Suíte nova RED-first
  `tests/env-snapshot-sensitive.test.ts` (vítima e2e destrava; guardas
  declarados preservados); suíte integral verde sem edição de teste
  existente. Consumidor `ConfigurarWindows` deve re-executar o
  `ppirtv-close-harness-v3.mjs` para o verdict do flow vítima.
- Egress de mining e sequência de unblock saem da fachada (2026-10-28, GO do
  dono — Trilho `mining-egress-shrink`, SPT
  `.agents/PLAN-TASKS/2026-10-28-mining-egress-shrink.md`): pagamento da debt
  de camping `FE-DEBT-004` com SHRINK verificado — `memoryMiningRequiredSequence`
  migra de `src/flow-engine.ts` para o SSOT `src/memory/mining-policy.ts`
  (Mover Função; a fachada consome por import nos 2 call sites
  `required_tool_sequence` e `executable_route`) e o par de projeção
  `nuggets_collected`/`deposit_guidance` colapsa no helper único
  `miningVisibilityEgress` do SSOT, espalhado nos 4 pontos da fachada (legacy
  summary/return + v2 summary/return). Comportamento preservado: BASELINE
  725|4 no HEAD `a678a1a`, suites de rede 222/222 sem edição de teste
  (mining-deposit 9 + engine 198 + mining-policy 15). Record
  `FE-2026-10-28-MINING-EGRESS-SHRINK` no ledger com
  `pays_debt_id=FE-DEBT-004` (a debt deixa de estar aberta); selagem
  pós-commit no commit seguinte. Próximo candidato da maratona destravado:
  sub-eixo meetings (`PPIRTV-VERDICT-MEETINGS-TREE`).
- Mining expõe a entrada vazia e ensina o depósito (2026-10-27, GO do dono — Trilho
  `mining-deposit-visibility`, SPT
  `.agents/PLAN-TASKS/2026-10-27-mining-deposit-visibility.md`): fim do
  0-anestesiante do `mm_memory_mining` — summary e retorno passam a expor
  `nuggets_collected` e, quando nenhum depósito sobrevive à coleta,
  `deposit_guidance` ensinando a depositar; a política mora no SSOT
  `src/memory/mining-policy.ts` (`EMPTY_MINING_DEPOSIT_GUIDANCE` +
  projeção pura `emptyMiningDepositGuidance`), consumida pelos dois caminhos
  de writer (legacy e `mineMemoryV2`) como cola de projeção sem decisão nova
  no monolito (visita CONTAIN do camping, debt `FE-DEBT-004` pagável em
  SHRINK futuro). As DUAS rotas de unblock de `memory_required_but_empty` —
  `memoryRequiredErrorAction` em `src/server.ts` (agora exportada) e
  `memoryMiningRequiredSequence` no flow-engine — ganham passo 1
  `evidence_attach` com `gold_mining` modelo antes de minerar, via builder
  SSOT `miningDepositStep` em `src/memory/mining-policy.ts` (única verdade do
  passo; mining/status/verdict reordenados para 2/3/4; colateral declarado:
  asserts de índice da sequência em `tests/engine.test.ts` atualizados para a
  nova ordem). `THEME_RULES`
  delphi reconhece vocabulário de build (`dcc32|dpr|dproj` — ouro real
  pontuava 4 e caía em `ledger_only` silencioso). Description do
  `mm_memory_mining` declara que o classificador lê somente texto depositado
  em `gold_mining`/`parking_lot`. Suite nova RED-first
  `tests/mining-deposit-visibility.test.ts` (9 casos; RED 9/9 preservado em
  `.agents/AUDITORIAS/EVIDENCIAS/2026-10-27-mining-deposit-red.log`). O
  comportamento "vazio satisfaz o fiscal" é PRESERVADO de propósito (decisão
  MGL 2026-10-18) — a cura é visibilidade + rota, não bloqueio.
- Eixo fiscal do verdict sai do monolito (2026-10-26, GO do dono — árvore CCP P1
  `verdict-fiscal-policy-tree`, SPT
  `.agents/PLAN-TASKS/2026-10-26-verdict-fiscal-policy-tree.md`): o núcleo
  fiscal do veredito (`evaluateFiscalPolicy`, `fiscalResult`, `requiredCoo`,
  `cooReason`, `fiscalMateriality`, `fiscalText`, `materialRiskText`,
  `explicit/negative/positiveMeetingTrigger`, `codeReviewRequired`,
  `hasReviewEvidence`, `recurringRisk`, `hasEnoughAttempts`,
  `regressLimitReached`) migra para `src/verdict-fiscal-policy.ts` com
  dependências explícitas (`FiscalPolicyDeps`) dos eixos vizinhos até os
  cortes futuros de cada eixo; a fachada mantém wrappers finos e a cola de
  chamada (7 call sites de `evaluateFiscalPolicy` e 2 de `hasReviewEvidence`
  intactos). `src/flow-engine.ts`: 8428 → ~8200 linhas (−11 símbolos
  próprios). Prova de comportamento: suite integral **716|4 sem nenhuma
  edição de teste** + probe A–F v2 **6/6** no dist rebuildado. Record
  `FE-2026-10-26-VERDICT-FISCAL-POLICY-SHRINK` no ledger de camping (SHRINK;
  selagem pós-commit no commit seguinte). Sub-eixo meetings fica no monolito
  (eixo CCP próprio, corte futuro). Premissa da pendência corrigida pela
  Onda 0: `changedFilesContainCode` já vivia exportado em
  `src/gate-resolution.ts:60`.
- Rito de fechamento da pendência P0 gate-integrity consumido no ledger (2026-10-26, GO do dono; HEAD `113713a`, zero código de produto tocado): bateria A–F do laudo de revalidação reexecutada black-box MCP contra o contrato vigente — **6/6 verde** (A bloqueia `changed_files` inválido com rejeição tipada na fronteira; B same-path bloqueia com `review_current`; C declarativa v3 resolve `evidence`; D extensionless mechanical exige review no veredito; E segredo rejeitado com resposta/flow/ledger limpos; F forward return rejeitado), harness adaptado ao contrato vigente (`declarative_proof` exige `paths`; review estruturada obrigatória no gate de revisão), receipts em `.agents/AUDITORIAS/EVIDENCIAS/2026-10-26-*`; camping cumulativo **PASS ×2** (`5e7d5df..HEAD`, `067d975..HEAD`; cadeia de 7 records); suites **17/17** (revalidation 13 + hardening-3 4) e ER-1..ER-4 do SPT exit 0; pendência `PPIRTV-GATE-INTEGRITY-REVALIDATION-2026-10-18` consumida com prova (`pendencias.py --valida` exit 0); flow `flow_20261018140649700_2948_0001` (goal `gate-integrity-hardening-3`) encerrado com veredito `pronto_com_ressalvas` — objetivo executado por janelas diretas com commits selados, flow fechado como registro honesto com ressalva; Trilho hardening-3 CONCLUIDO; laudo de revalidação ganhou Addendum §22 e `REVIEWS/INDEX` aponta o fechamento atual (nenhum laudo antigo citado como fechamento). Exceções documentadas no addendum: camping per-commit retroativo das janelas de 2026-10-18 é estruturalmente impossível (selagem pós-commit dos records instituída depois daqueles commits; cobertura viva pelo cumulativo PASS ×2, superconjunto) e observação menor não reprodutível de declarativo sem `paths` aceito 1× em diagnóstico. Próxima: pendência P1 `verdict-fiscal-policy-tree` (próximo SHRINK da maratona).
- Snapshot fantasma redigido: path sensível sob dot-dir de runtime de
  terceiro nunca mais bloqueia o verdict (2026-10-23, GO do dono — cura da
  pendência PPIRTV-VEREDITO-TERMINAL-GATES-SNAPSHOT-FANTASMA, flows
  0568/0602 do jev): `GIT_CORROBORATION_EXCLUDED_PREFIXES` ganha `.codex/`
  e `.zcode/` (ruído automático de runtime de qualquer host, igual
  .git/.ppirtv/.agents); `fingerprintReviewedImplementation` REDIGE path
  sensível sob esses prefixos como entrada `state:"redacted_runtime"`
  (conteúdo NUNCA lido nem hasheado — teste de independência prova) em vez
  de lançar `REVIEW_SNAPSHOT_SENSITIVE_PATH`, curando flows já envenenados
  (o merge não-filtrado tinha sido persistido no `changed_files` — 416
  paths no flow 0568; remover o arquivo/reiniciar o servidor não curava);
  sensível de produto próprio (`.env`, `.npmrc`, `config.toml` na raiz,
  `vendor/*/.git/config`) continua fail-closed; o envelope
  `REVIEW_SNAPSHOT_PATH_INVALID` ensina a causa real (path de terceiro
  corroborado) e a rota. Prova da vítima real: fingerprint do flow 0568
  com os 416 paths persistidos computa sem throw no build novo. RED 2/3;
  suite 714|4. `src/flow-engine.ts` intocado. Rodada adversarial (1, fixes
  aplicados): redação passa a valer para TODO path sob prefixo de runtime
  após resolução lexical — não apenas sensível-por-nome — o que cura também
  o modo strict do attach de review (path runtime ausente não gera mais
  REVIEW_SNAPSHOT_FILE_REQUIRED; prova da vítima real em modo strict
  resolve), impede leitura/hash de runtime não-sensível (`.zcode/` etc.),
  fecha o traversal `.codex/../.env` (resolve para produto → fail-closed) e
  despirra aspas literais de path persistido sujo (família input-unwrap);
  description de goal_verdict atualizada com a lista nova. Suite 716|4.
- Fiscal auto-ressalva do `required_cooperation` + liderança do
  `review_required` no bloqueio composto (2026-10-21, GO do dono — menor
  corte, maior ganho, sem skill nova): o envelope de erro passa a ensinar a
  receita real de satisfação (`goal_meeting_open` → `goal_meeting_close`
  com `satisfies_blockers=["required_cooperation"]` + `participants_present`
  + decisão, consumida pelo `goal_verdict` via `meeting_id` com
  `evidence_ids`; preencher apenas `cooperators` nunca satisfez — o filtro
  eligible não lê esse campo); a nova branch
  `attach_structural_review_before_meetings` (primeira da cadeia) declara
  que `review_required` lidera qualquer composto e ensina a rota completa
  `goal_status` full → `evidence_add` kind `code_review` (espelhando
  `reviewRequiredSequence`: `scope_classification`/`scope_reference`,
  arrays de substituição não vazios, fingerprint vigente) → cooperação →
  veredito (sem `meeting_id` no review puro); a description viva e o
  `.describe()` de `satisfies_blockers` na `goal_meeting_close` ensinam via
  `tools/list`; o branch `provide_meeting_id_for_verdict` do
  `classifyToolError` respeita a liderança do review; o contrato canônico
  `GOAL_SPT_CANONICAL_CONTRACT.md` (global+local) ganha a forma de
  satisfação + pointer para `GOAL_EXECUTION_BRIDGE`. RED provado (3 testes
  novos falharam antes) + revisão adversarial com probes vivos (F1–F8
  corrigidos: open na sequência, participants_present, payload com
  scope_*, evidence_ids no verdict, precedência sobre attempt-branches,
  guarda no server, fixture alinhado ao schema vivo, meeting_id condicional;
  rodada 2: rationale do verdict com o literal "cooperacao material" rearma o
  blocker — literais neutralizados + teste de regressão);
  suite 711|4, audit-error-envelope 0 códigos sem rota / 8 sequências
  válidas, probe tools/list 7/7. `src/flow-engine.ts` intocado.
- Fronteira de input nunca bloqueante — frentes 2 e 3: unwrap profundo +
  leitura que responde + SHRINK FE-DEBT-001 pago (2026-10-18, GO do dono
  após auditoria por print): o desembrulho do artefato `{"value": X}` passa
  a valer para TODOS os níveis (elementos de array e objetos aninhados —
  causa do `provided.changed_files` inválido e do `[object object]` no
  laudo do consumidor), em UM ponto no módulo novo `src/input-unwrap.ts`;
  as tools de diagnóstico cujos handlers toleram shape arbitrário
  (`goal_status`, `flow_status` — as rotas que o consumidor usa para
  destravar) nunca rejeitam por forma; as demais mantêm o envelope
  ensinante (campo/recebido/esperado/exemplo/rota — identificação com
  referência, não loop); o replay de `provided`
  persistido sujo em flows velhos é saneado antes do merge
  (`sanitizePersistedProvided` — drop de lixo nunca adiciona satisfação, o
  gate segue fail-closed), `normalizeReviewPathForPlatform` tolera não-string
  (fim do `value.trim is not a function`) e o helper `unique` do monolito
  descarta não-strings de flows legados. Critério de aceite = replay do
  transcript real do consumidor: `tests/consumer-replay-jumper.test.ts`
  (goal_status full responde no flow sujo + evidence_add aceito com arrays
  embrulhados chegando flat). A visita ao monolito é SHRINK: os
  classificadores de `spt_path` (`resolveSptPath`, `isDirectory`, `isFile`,
  `isInsideOrEqual`, `isSensitivePath`) migram para
  `src/spt-path-diagnostics.ts` e pagam a dívida FE-DEBT-001.
- Fronteira de input nunca bloqueante (2026-10-18, laudo do consumidor na
  máquina jumper + diretiva do dono): o artefato de serialização de cliente
  `{"value": X}` (objeto de uma chave `"value"`, medido 2026-10-17 e
  2026-10-18 com o consumidor preso em 14 retries) é desembrulhado em UM
  ponto (`installTeachingInputValidation`) para TODAS as tools e campos de
  topo; nas seis chaves de review o par de domínio
  `src/review-input.ts` (92 linhas, extraído do monolito `src/server.ts`,
  −83 linhas) desembrulha e o validador existente passa a gerar
  `review_input_ressalvas` no receipt (campo/recebido/esperado/referência
  para corrigir a serialização do chamador) em vez de rejeitar com
  `PPIRTV_INPUT_INVALID`. O gate de veredito continua fail-closed no
  substancial. Desenho lapidado com ponytail + chato + jev-gate-principios
  (VERIFICAR→corrigido: sair do meio, barata vizinha em outras tools,
  limite sem evidência). Provas: `tests/review-input.test.ts` 3/3,
  `tests/evidence-add-review-wire.test.ts` 5/5 RED-first (rejeição antiga
  provada contra dist anterior), `tests/mcp-tool-describe.test.ts` com
  frases literais; suíte 691 passed | 4 skipped.
- Contratos de corroboração documentados no help vivo (2026-10-18): as
  descriptions de `goal_start` e `goal_verdict` no `tools/list` agora
  ensinam `git_head_base` congelado, corroboração `git diff base..HEAD`,
  fail-closed em base órfã e a rota de resolução de `review_required`;
  `--help/--schema/--usage/--describe/--list` herdam da mesma fonte.
  `tests/mcp-tool-describe.test.ts` 4/4 com asserts documentais.
- Corroboration Git por commit no verdict (NOVO-1/NOVO-2) + SHRINK FE-DEBT-003 pago (2026-10-18): `goal_start` congela `git_head_base` e `goal_verdict` corrobora commits via `git diff base..HEAD` (fail-closed em base orfa exige review); runtime `.git/`/`.ppirtv/`/`.agents/` sai do ruido de corroboration; `flowWithCurrentImplementationFingerprint` deixa o monolito (`src/review-snapshot.ts`). `tests/git-corroboration-commits.test.ts` 4/4 RED-first.

### Adicionado

- CAPACITY com recibo canonico `dex.capacity.snapshot.v1` (2026-10-18):
  `CAPACITY.receipt.json` passa a ser a fonte machine-readable do gate;
  `CAPACITY.md` fica como vista humana validada por
  `tests/capacity-receipt.test.ts`. O gate le o recibo, nao a tabela Markdown.
- Entrypoint help (2026-10-18): `dist/index.js` e `dist/launcher.js`
  aceitam `--describe/--schema/--usage/--list/--help` sem iniciar o stdio;
  sem tool imprimem help e falham com exit 1, sem hang.
  `tests/tool-cli-entrypoint.test.ts` 4/4.
- Review scaffold boundary (2026-10-18): `goal_status` remove alvos
  `[object Object]`/nao-string de `reviewed_targets` e `scope_reference`,
  caindo para placeholder explicito em vez de ensinar payload invalido.
  `tests/server-review-scaffold.test.ts` 2/2.

- Help/schema/usage read-only por tool MCP (2026-10-18): `dist/index.js` e
  `call-mcp-tool.mjs` com `--describe/--schema/--usage` leem `tools/list` e
  imprimem descricao, JSON Schema e usage sem invocar a tool; quickstart ganhou
  o wire flat de review e o FAQ deixou de mandar o agente ao codigo-fonte.
  `tests/mcp-tool-describe.test.ts` 3/3; suite 681 passed | 4 skipped.
- Gate integrity hardening-3: changed_files estrito, review currency e corroboracao Git (2026-10-18
  `gate-integrity-hardening-3`, SPT
  `.agents/PLAN-TASKS/2026-10-18-gate-integrity-hardening-3.md`): R2 valida
  `changed_files`/`deleted_files` como array estrito de paths no SSOT; R3 exige
  review estruturada atual quando o gate de revisao ficou stale same-path; R6
  corrobora `changed_files` contra o diff Git real no veredito; SPT e laudo de
  re-review referenciados. Suite 671 passed | 4 skipped; build/audit e camping
  CONTAIN PASS; FE-DEBT-003 aberto para extrair a cola restante da fachada.
  R5 fica como decisao documentada: evidence generico aceita criterion_proof
  aprovado; o gate de revisao stale e contido por R3 (review estruturada
  atual), nao por um filtro de fase. R7: 598ae5d per-commit continua FAIL
  porque o commit do record foi selado em 76e9c94; replay cumulativo PASS e
  a excecao fica documentada. Novo gate PPIRTV-CAPACITY-COMMIT-GATE:
  `npm run check:capacity` + hook pre-commit exigem CAPACITY.md staged com
  `## Reavaliação` em todo commit; teste `tests/capacity-gate.test.ts` 1/1.
  Pendencia P0 nao consumida.
- Revalidacao gate-integrity fecha os residuos F1-F6 (R1-R10) (2026-10-18
  `gate-integrity-hardening-2`, SPT
  `.agents/PLAN-TASKS/2026-10-18-gate-integrity-hardening-2.md`, laudo
  `.agents/REVIEWS/2026-10-18-laudo-gate-integrity-hardening-2.md`):
  (R1) `flow_return`/`goal_regress` nao avancam — destino posterior a fase
  atual rejeita com `PPIRTV_PHASE_RETURN_MUST_GO_BACK` antes de mutar
  (retorno para a propia fase segue legal: e o gatilho de regresso fiscal);
  (R2) requisito `source=flow` so e satisfeito pelo TIPO contratado
  (`GateRequirementKind` no perfil; `[]`/`"false"`/`0`/`{}` nunca valem) e
  chave provided desconhecida falha fechada; (R3) `GateRecord` grava
  `implementation_fingerprint` e o recheck de revisao/teste/validacao julga a
  review contra o conteudo ATUAL (`reviewCurrencyAppliesToPhase`) — mudanca
  same-path bloqueia o reuse; (R4) os risks do CONTRATO SPT passam pelo guard
  central no choke point `validateSpt` (goal_start e tool publica);
  (R5) `criterion_proof.passed` aprovado satisfaz o requisito generico de
  evidence (rota declarativa documentada no quickstart); (R6) allowlist
  invertida — so extensao documental explicita e doc; `scripts/deploy`,
  `Makefile`, `Dockerfile` e sem extensao sao codigo e exigem review no
  veredito mechanical; (R8) o diagnostico
  `field`/`received`/`expected` prometido chega ao consumidor no
  `goal_gate_preflight.required`. RED causal (10 failed | 2 passed em
  598ae5d) em
  `.agents/AUDITORIAS/EVIDENCIAS/2026-10-18-hardening2-red.log`; bateria em
  `tests/gate-integrity-revalidation.test.ts` (13 testes); suite completa 666
  passed | 4 skipped. Guards de segredo consolidados no SSOT
  `src/security/secret-redaction.ts` (EXCEPTION
  `FE-2026-10-18-GATE-INTEGRITY-HARDENING-2`, +12 linhas nao-vazias, 2 simbolos saem da fachada).

- Loop de mineracao pos-veredito deixa de ser insolvel (history append-only por tentativa; SHRINK MGL) (2026-10-18
  `memory-gate-loop-solubility`, SPT
  `.agents/PLAN-TASKS/2026-10-18-memory-gate-loop-solubility.md`): (decisao A)
  o history do flow e 100% append-only — cada mineracao registra um evento
  `memory_mined` proprio, mesmo com resultado identico — e a idempotencia vive
  SOMENTE no ledger V2 por reconciliation id; o loop monitor so reseta a
  janela quando o reconciliation id muda (re-mining duplicado nao e progresso),
  enquanto eventos legados sem id continuam resetando. Doze predicados de
  politica de mineracao e a matematica da janela de loop sairam da fachada
  para `src/memory/mining-policy.ts` (SHRINK
  `FE-2026-10-18-MEMORY-GATE-LOOP-SHRINK`, -142 linhas nao-vazias). RED causal
  em `.agents/AUDITORIAS/EVIDENCIAS/2026-10-18-memory-gate-loop-red.log`;
  bateria em `tests/memory-gate-loop.test.ts` (4 testes) e suite completa
  653 passed | 4 skipped.

- Segredo no envelope, gate stale e evidencia vazia falham fechado (F4/F5/F6) (2026-10-18
  `gate-integrity-f4f5f6`, SPT
  `.agents/PLAN-TASKS/2026-10-18-gate-integrity-f4f5f6.md`, laudo
  `.agents/REVIEWS/2026-10-17-laudo-gate-integrity-hardening.md`): (F4)
  `createFlow`, `update_flow_facts` e `goal_start` rejeitam payload
  secret-like ANTES de persistir — segredo nao chega mais ao flow JSON nem ao
  ledger; (F5) `GateRecord` grava `changed_files_snapshot`, gates downstream
  (`revisao`/`teste`/`validacao`) passados sao invalidados quando
  `changed_files` muda e o reuso exige snapshot identico; (F6) o requisito
  generico `evidence` exige evidencia relevante (`satisfies` cobrindo
  `expected_evidence` OU receipt de teste com `passed`/`failed`/`exit_code`),
  nao a existencia de qualquer evidencia. Replay black-box dos cenarios C/D e
  bateria em `tests/gate-integrity-f4f5f6.test.ts` (8 testes). Rebaixado em
  2026-10-18: a revalidacao
  (`.agents/REVIEWS/2026-10-18-laudo-gate-integrity-fix-revalidation.md`)
  achou residuos de F1/F3/F4/F5 so fechados pelo `gate-integrity-hardening-2`
  abaixo — o fechamento original valia pelos cenarios C/D testados, nao pelos
  residuos.

- Gates de prova tipados, retorno cross-profile e mechanical com codigo falham fechado (2026-10-18
  `gate-integrity-hardening`, SPT
  `.agents/PLAN-TASKS/2026-10-17-gate-integrity-hardening.md`, laudo
  `.agents/REVIEWS/2026-10-17-laudo-gate-integrity-hardening.md`): (F1) requisitos
  `provided` agora tem tipo contratado em `src/gate-resolution.ts` —
  `implementation_done`/`diff_reviewed`/`barata_scan`/`test_executed`/
  `memoria_viva_reconciled` exigem boolean `true`, `next_step` texto nao vazio,
  `residual_risks` lista de textos (lista vazia valida) e `regression_risks`
  ao menos um texto (strings `"false"`/`"no"`, `[]`, `{}`, `0` nao valem mais
  como prova; diagnostico `field`/`received`/`expected` no gate bloqueado);
  (F3) fast-track `mechanical` so e honrado sem arquivo de codigo em
  `changed_files` (`CODE_FILE_EXTENSIONS` + `changedFilesContainCode`
  centralizados em `src/gate-resolution.ts`) — codigo auto-declarado mechanical
  exige review estruturada no veredito; (F2) `flow_return` cross-profile
  rejeita com `PPIRTV_INVALID_PHASE_FOR_PROFILE` antes de persistir,
  transicao de fase desconhecida lanca `PPIRTV_UNKNOWN_PHASE_TRANSITION` e
  `phaseAdvanceAllowed` falha fechado em fase fora do perfil
  (`src/flow-engine.ts`, EXCEPTION `FE-2026-10-18-GATE-INTEGRITY-TYPED-PHASES`);
  `goal_advance` (`src/server.ts`) ensina os tipos no contrato da tool.
  RED preservado em
  `.agents/AUDITORIAS/EVIDENCIAS/2026-10-17-gate-integrity-red.log`
  (7 failed | 4 passed); bateria em `tests/gate-integrity-hardening.test.ts`
  (11 tests: tabela requisito x valor, cenario A compact mechanical, cenario B
  cross-profile, F3 codigo x doc-only, nao-regressoes). Suite integral: 41
  files, 641 passed | 4 skipped.
- Review gate a prova de loop (2026-10-17 `review-gate-loop-proof`, SPT
  `.agents/PLAN-TASKS/2026-10-17-review-gate-loop-proof.md`): o
  fiscal de loop conta retry de review invalida e snippet de review_required ensina a forma completa
  — evidencia de review invalida carrega `review_valid: false` no evento
  `evidence_attached` e deixa de resetar a janela do `loop_monitor`
  (`src/flow-engine.ts`, EXCEPTION `FE-2026-10-17-REVIEW-LOOP-FISCAL-SANE`,
  validade computada em `src/gate-resolution.ts`); o snippet de
  `required_tool_sequence` lista TODOS os `changed_files` em
  `reviewed_targets`, expoe `reviewed_implementation_fingerprint` e
  `operator_must_replace` completo; e o wire do `evidence_add`
  (`src/server.ts`) rejeita `observed_result` aninhado com
  `PPIRTV_INPUT_INVALID` ensinando campo, recebido e esperado (incidente
  2026-10-17: ~60 retries invalidas em ~2h). Caracterizacao do comportamento
  preservado em `tests/loop-monitor-preserved.test.ts`; ciclo do incidente
  escalando em `tests/loop-monitor-escalation.test.ts`; snippet em
  `tests/review-snippet.test.ts`; wire em `tests/evidence-add-review-wire.test.ts`;
  diagnostico de forma em `tests/review-diagnostics-shape.test.ts`. Prova
  black-box com receipt
  `.agents/AUDITORIAS/EVIDENCIAS/2026-10-17-review-gate-loop-proof-replay.json`
  (nested morre no wire; snippet lista todos os changed_files; ciclo invalido
  acumula `loop_monitor.count` e ativa escalonamento). Suite integral:
  40 files, 630 passed | 4 skipped.
- Trilho B do validador que ensina (2026-10-15 `validador-que-ensina`, flow
  `flow_20261015172738769_2700_0001`, veredito positivo): quatro defeitos de
  ensino corrigidos fora do monolito. (R-01) a cascata do `spt_validate` morreu
  — `SPT_CONTRACT_INVALID` (causa raiz de semantica/schema) agora vem ANTES de
  `SPT_CONTRACT_WORKSPACE_MISMATCH`/`OBJECTIVE_MISMATCH` em
  `src/spt-path-diagnostics.ts`, porque workspace/objective so sao avaliaveis
  com contrato valido (antes: semantica quebrada gerava WORKSPACE_MISMATCH
  falso via `contract=null` cascateando o check); (R-02) precedencia
  existencial — `spt_exists`/`spt_is_file` antes de `spt_under_plan_tasks` no
  validador e no `ppirtv_trace` (`src/provenance-trace.ts`), entao path
  inexistente fora de PLAN-TASKS recebe `SPT_PATH_NOT_FOUND` em vez da
  afirmacao falsa "The SPT exists outside"; (R-03) branch `FLOW_NOT_FOUND` no
  `classifyToolError` (`src/server.ts`): ENOENT de `flows/flow_*.json` vira
  envelope com `flow_id`, hint e `next_required_action` apontando
  `goal_status detail=full` — ENOENT cru sobrevive apenas em
  `details.original_error`; (R-04) `presentGate` (`src/presentation.ts`)
  anexa `review_evidence_diagnostics` recalculado quando o gate de revisao
  bloqueia com review anexada — o escopo movel por `changed_files` fica
  visivel (`scope_reference_not_authorized`) sem tocar o engine. Suíte nova
  `tests/spt-validator-teaching.test.ts` (7 testes) + regressao do teste
  antigo de trace que codificava o bug (expectativa atualizada para
  `spt_path_missing`). Bateria 616/616 (35 suites); `src/flow-engine.ts`
  intocado. Re-medição do baseline fase 2 com agente virgem
  (`.agents/AUDITORIAS/2026-10-15-fase2-remedicao-baseline.json`): o envelope
  sustentou a jornada black-box inteira (74 chamadas, zero leitura de
  src/docs, `required_tool_sequence` executado sem arqueologia); novo achado
  estacionado `EST-20261015-FINGERPRINT-NAO-EXPOSTO` (P1: fingerprint do
  review_required nao exposto de forma enxuta).

- Fase 2A do envelope que ensina (Trilho 2026-10-15 `envelope-fase2-a`, flow
  `flow_20261015160535398_2663_0001`): (1) oracle de sequencia no
  `scripts/audit-error-envelope.mjs` valida os steps ensinados pelas mensagens
  fiscais contra o `inputSchema` vivo de `tools/list` (duas testemunhas
  independentes; `--strict` exit 0; o RED historico do enum `decisao` virou
  teste permanente no vitest); (2) o fio real do erro de input na fronteira —
  override feature-detected de `McpServer.validateToolInput` em
  `src/server.ts` transforma a falha de validacao zod no envelope
  `PPIRTV_INPUT_INVALID` com `field/received_type/expected_type/example` e
  `next_required_action` (antes o SDK devolvia a message crua), com teste de
  fronteira spawn real (`tests/server-boundary.test.ts`) que pinta RED se o
  override sumir em upgrade do SDK; (3) o contrato do envelope agora documenta
  o fio real em vez de prometer validacao server-side inexistente e os campos
  quentes `cooperators`, `active_credits` e `write_policy` ganharam
  `.describe()` no `tools/list`; (4) fiscal camping reconhece cadeia coberta
  no diff acumulado `origin-main..HEAD` (`scripts/validate-flow-engine-boundary.mjs`):
  sufixo contiguo do ledger conectando `base_blob` a `head_blob` com
  diff-replay por janela + markers por record + ultimo record integral — a
  janela local commit->push deixa de ficar vermelha sem causa no codigo
  (reason renomeado `LEDGER_REQUIRES_APPENDED_RECORDS_COVERING_DIFF`;
  teste e2e com fixture origin/main). Bateria: 34 suites / 609 testes verdes,
  `npm run check` exit 0, `flow-engine.ts` intocado.

- Erro que ensina (Trilho 2026-10-15 `erro-que-ensina`): a
  mensagem fiscal bloqueada agora ensina split, numeros e rota de destravamento
  — `attempt_regress_count` e acompanhado dos codigos desambiguados
  `attempt_regress_limit_reached`/`attempts_insufficient_before_positive_verdict`
  com `attempt_count/regress_count/max/meetings` no blocker, o envelope
  `src/error-envelope.ts` projeta `next_required_action` com sequencia literal
  (`goal_meeting_open(suggested_cooperators=...) -> goal_meeting_close ->
  goal_verdict(meeting_id)`) no lugar da rota circular `goal_status`, segmentos
  `required_cooperation=` vazios sao omitidos na superficie MCP, familias de
  codigo sem tradutor ganham rota de destravamento, `goal_advance` blocked
  expoe `gates_pending`, erros de input ensinam
  `field/received_type/expected_type/example` e o parse de SPT anexa hint de
  quote para itens YAML com dois-pontos. Contrato:
  `docs/contracts/MCP_TOOL_ERROR_ENVELOPE_CONTRACT.md`.
- Correcao da bateria adversarial (2026-10-15, 11 revisores + kimi CLI): a
  sequencia literal ensinada usava `type: "decisao"` (valor invalido no enum
  `MEETING_TYPES`; correto: `"decision"`) e omitia campos obrigatorios
  (`meeting_id` no `goal_meeting_close`; `status`/`rationale`/`next_step` no
  `goal_verdict`) — copiar a sequencia ao pe da letra quebrava no schema vivo.
  Corrigido em `src/error-envelope.ts` (meetingSequence); 602 testes verdes,
  audit `codigos_sem_next_required_action=0`. Dividas honestas da bateria
  estacionadas: envelope de input sem call site na fronteira (SDK valida antes
  do handler), cascata hint x workspace-mismatch, precedencia S05 e familia
  MEETING_LOCK sem regra UNBLOCK.
- Rota declarativa com autenticacao server-side no `evidence_add`
  (Trilho 2026-10-14 `evidencia-declarativa-server-side`): o campo opcional
  `declarative_proof` recebe `{task_id, evidence_requirement_id,
  observed_value, paths}` e o servidor deriva requirement/criterion do SPT
  vinculado, computa o `revision_set` com SHA-256 dos paths, carimba o
  timestamp do servidor, aplica defaults sobrescriveis de
  environment/producer/limits e expande para um `criterion_proof` completo por
  criterio em `evidence_requirement.proves` (modulo novo
  `src/spt-declarative-proof.ts`; `src/flow-engine.ts` intocado e continua
  validando cada prova). Tipo de `observed_value` incompativel com o
  expectation falha largo com `SPT_V3_DECLARATIVE_OBSERVED_TYPE` ensinando o
  tipo cru esperado; `declarative_proof` e `criterion_proof` sao mutuamente
  exclusivos. `spt_validate` de SPT v3 valido agora emite `proof_skeletons`
  por evidence_requirement e `scripts/validate-spt.mjs` os expoe, para o
  agente nao adivinhar o payload de prova. Contrato canônico atualizado
  (docs/contracts + copia global, `npm run audit:canonical` verde).

- O contrato de tag governada agora vive em um unico helper
  `src/memory/governed-tag.ts`: o padrao aninhado `#tema/assunto` e a assercao
  de rejeicao deixam de existir em quatro copias independentes (schemas MCP,
  FlowEngine e adapter Dex Memoria V2) e passam a ter definicao unica, com
  rejeicao provada na fronteira MCP stdio, no adapter e nas duas camadas do
  engine. A politica de metadados de promocao V2
  (`requireV2PromotionMetadata`) deixou a fachada para
  `src/memory/mining-policy.ts` no mesmo trilho e o SHRINK do ledger de
  evolucao paga `FE-DEBT-001`.

- A identidade do lock de meeting voltou a distinguir `dev:ino` em caminhos
  normais, mantendo `dev`-only apenas em pastas compartilhadas VirtualBox
  (`\\VBoxSvr`), onde o inode oscila entre `lstat`: o guard detecta troca de
  arquivo no filesystem comum sem gerar falso `MEETING_LOCK_IDENTITY_CHANGED`
  no VBoxSvr (teste focal `tests/lock-identity-vbox.test.ts`).

- A mineracao posterior ao ultimo veredito agora precede o fechamento de um
  GOAL oficial: `goal_advance` bloqueia a conclusao enquanto o ultimo
  `verdict_recorded` for posterior ao ultimo `memory_mined`, sem cursor, campo
  persistente, blocker publico ou schema novo. Um teste MCP preserva o RED
  causal e confirma que a guarda temporal sai depois da nova mineracao.

- Reparo governado do Estacionamento para o piloto semântico: uma ficha já
  promovida teve status, lifecycle e closure reconciliados sem apagar
  proveniência. O writer oficial voltou a aceitar capturas e criou três riscos
  P2 separados para isolamento causal, delta B-A de loops e identidade do
  score receipt. Um P2 lateral sobre itens terminais nos gatilhos de retomada
  foi roteado ao owner do writer; o índice passou a 29 itens e valida sem issues.

- Piloto de nao inferioridade do revisor semantico executado em Mini/Sol low
  A/B e preservado sem rerun cosmetico. A auditoria dos eventos supersedeu o
  primeiro verde: Mini ARM_A leu tres artefatos do tratamento e houve tres
  leituras externas ao snapshot. O resultado correto e
  `causal_comparable=false`, `inconclusive`/`no_promotion`, sem atribuir
  degradacao causal a candidata. O renderer agora prende receipt, manifesto
  normalizado, manager terminal, run, summary, oracle e matriz Mini/Sol 4/4;
  a suite focal passa 57/57. Auditoria lexical detecta violacoes observadas, mas isolamento futuro
  exige workspace fisicamente separado ou telemetria completa.
  `src/flow-engine.ts` permaneceu intocado.

- Contrato experimental de não inferioridade do revisor semântico com matriz
  Mini/Sol low A/B, delta único, fingerprint explícito de ambiente e paths
  observados, rubrica por eixos e limites de custo separados. O novo gate
  `validate-spt-semantic-causal-comparison.mjs` acumula falhas independentes em
  `diagnostics[]` para correção em lote; RED por módulo ausente virou 25/25
  GREEN e a validação suplementar da CLI estruturada fechou 26/26. O scorer
  separado de não inferioridade distingue degradação, benefício e inconclusão
  em sete eixos; as três suítes combinadas passam 33/33. Nenhuma lane,
  promoção, MCP de produto ou `src/flow-engine.ts` foi acionado.

- Contrato experimental do piloto semantico endurecido para ligar ARM,
  fixtures, manifesto normalizado, manager terminal e run root exato. A suite
  focal rejeita manager em execucao, terminal com erro e `artifact_root`
  cruzado; o piloto v5 autentico permaneceu valido 4/4. O resultado nao foi
  promovido: score estrito 0/4, reviewer timeout sem decisao semantica e gaps
  prospectivos de `recoverable`, `candidate_evaluation` e budget permanecem
  documentados. `src/flow-engine.ts` nao foi tocado.

- Squad local `squad-spt-semantic-admission` com autoria publica de SPT,
  separacao entre produtor, operador, validator e reviewer, e piloto A/B
  read-only em Mini/Sol. O forward-test preservou um RED: tres lanes completas
  ignoraram os fixtures e pontuaram `0/3`, uma expirou e o schema de
  `benchmark_ok` aceitou completude superficial. A candidata nao foi promovida
  e o MCP completo permaneceu bloqueado; o proximo corte deve exigir fixture
  IDs/ARM exatos e terminal fail-fast do reviewer.

- Skill candidata local `dex-ppirtv-validate-spt` para revisar viabilidade
  semantica depois de `spt_validate`, sem alterar o SPT ou o runtime MCP. Um
  forward-test cego com tres fixtures estruturalmente validas aceitou o caso
  feliz e detectou uma ambiguidade material e uma impossibilidade contratual;
  scorer independente 3/3 e review terminal liberam apenas um futuro Trilho de
  admissao, mantendo instalacao global bloqueada.

- Experimento isolado `EvaluatePhaseGate` sob `src/vnext/phase-gate/`, sem
  consumidor de producao e sem alterar `src/flow-engine.ts`. O slice compara
  decisoes semanticas com o oraculo atual, cobre blockers de fase e fechamento
  terminal, impede escalada por historico/fingerprint ausente, recupera resumo
  serializado por port read-only e preserva rollback pela remocao integral da
  fronteira. O microbenchmark mede core e oraculo separadamente e nao representa
  ganho de velocidade do produto.

- Decisão arquitetural pública para a vNext do PPIRTV: compara evolução do
  runtime atual, núcleo compatível isolado e greenfield; preserva a versão
  funcional como oráculo/rollback, define gate proporcional para novo
  repositório, separa fases visíveis de evidências exclusivas e propõe um
  primeiro experimento `EvaluatePhaseGate` side-by-side. O mapa também registra
  a capacidade parcial existente de escalada de loops e a lacuna de cobertura
  percebida entre classes de erro e consumidores, sem implementar produto.

- Catálogo tipado e fail-closed de efeitos MCP para as 32 tools públicas. O
  `tools/list` agora expõe `readOnlyHint`, `destructiveHint`,
  `idempotentHint` e `openWorldHint` em todas elas; `runtime_probe` é declarado
  leitura idempotente de mundo fechado e usa inspeção do adapter que não
  inicializa `.ppirtv` nem o ledger; seu receipt declara `mutated=false`. A
  matriz pelo efeito máximo contém 3 tools
  somente leitura, 11 aditivas e 18 mutantes: consultas que ainda inicializam o
  store são declaradas aditivas, evidências que podem substituir o fingerprint
  de implementação são mutantes e retries terminalmente congelados preservam
  idempotência. O contrato público explica a fronteira
  de aprovação headless e proíbe resolver cancelamentos com filtro, proxy,
  wrapper ou renomeação exclusiva de laboratório. Testes e smoke validam o
  transporte real das annotations; a dívida comum de inicialização em APIs de
  leitura do store permanece explícita para Trilho próprio.

- Snapshot público e imutável do sistema em 2026-08-03, com identidade Git e
  runtime, CRG sincronizado, limites do benchmark Compact v3, mapa da
  arquitetura atual e caminho sequenciado para a próxima versão. Um contrato
  público de versionamento agora separa versão declarada, release comprovada,
  versões de contrato e versões documentais; `0.2.0` é somente candidata
  condicional até a auditoria de compatibilidade, sem bump, tag ou release
  neste corte.

- Gate `PPIRTV-FLOW-ENGINE-RESPONSIBILITY-BALANCE` para toda edição de
  `src/flow-engine.ts`: o fiscal read-only classifica o diff como `SHRINK`,
  `CONTAIN`, `EXCEPTION` ou `FAIL`, vincula a declaração a blobs Git, rejeita
  crédito por formatação/exclusão alheia e exige consumidor, evidência, dívida
  e próxima ação. O ledger é append-only daqui em diante; comparação explícita
  não oculta worktree sujo, somente `SHRINK` paga dívida, e consumidor, RED,
  expiração e marcadores precisam de prova verificável. O desenho arquitetural vivo e o ledger público registram
  extrações já realizadas, `FE-DEBT-001`, próximos seams e a obrigação de
  atualizar este changelog; consultas sem alteração retornam
  `NOT_APPLICABLE`.

- Índice público de documentação, quickstart/FAQ operacional para agentes
  pequenos e contrato reproduzível de relatos cross-repo. Os dois documentos
  novos são publicados por links em `README.md`, `AGENTS.md`, `docs/INDEX.md`
  e `INDEX.md`, com teste contra regressão de achabilidade.

- O contrato puro de consumo de recall agora vive em
  `src/memory/recall-consumption-contract.ts`, com normalização, validação,
  limites, erro e comparação testados diretamente. `FlowEngine` preserva a
  fachada pública e mantém somente a orquestração de ledger/store, sem mudar
  schemas, mensagens, idempotência ou o consumidor MCP existente.
- Mapa de missão do acampamento `src/flow-engine.ts`, apoiado por Code Review
  Graph sincronizado no HEAD `03423df`: documenta 8.678 linhas, sete regiões
  de responsabilidade, consumidores reais, hotspots, seams de extração por
  ondas e um primeiro experimento reversível, sem alterar código de produto.
- Receipt local do Code Review Graph reconciliado para 1.710 nós, 27.751
  arestas e 64 arquivos, com `head_matches_build=true`, backup do registry,
  hash do banco e limite explícito da consulta divergente de fluxos afetados.

- Trilhos SPT v3 agora possuem um grafo canônico de requisitos, critérios,
  tasks e requisitos de evidência. `spt_validate` publica
  `contract_version=3` e `execution_eligible=true`; provas por critério derivam
  a expectativa do SPT vinculado, e vereditos positivos permanecem bloqueados
  até cobrir todos os critérios mínimos. SPT v2 continua legível e reutilizável
  por retry exato, recovery ou reconciliation explícitos, mas não inicia nova
  execução oficial.

### Corrigido

- O fiscal de higiene V2 deixou de classificar o índice histórico
  `conhecimento/INDEX.md` como rota V2 rejeitada. A detecção agora reconhece
  como candidato L3 apenas uma rota aninhada sob `conhecimento/`, mantendo
  bloqueio para traversal, URI, anchor, backslash e sufixo invalido em rotas V2 L2/L3. O RED e
  o GREEN cobrem parser e `hygiene_scan`; corpora de memória permanecem
  intocados e processos MCP persistentes ainda exigem rebuild/reconexão para
  carregar o reparo.

- `spt_path` agora tem ownership acionavel de ponta a ponta: `spt_validate`,
  `goal_start` e `ppirtv_trace` devolvem `code`, `owner`, `field`, `reason`,
  `next_required_action` e `recoverable` nas falhas cobertas. O trace resolve
  paths relativos contra `project_root`, deixa de silenciar SPT existente fora
  de `PLAN-TASKS` e distingue binding persistido sem path de arquivo SPT
  ausente, sem reescrever flows ou ledger historicos.
- `GOAL_EXECUTION_BRIDGE.md` deixou de ensinar SPT v2 como contrato de nova
  execucao e agora aponta SPT v3, a cadeia de ownership e a obrigacao de repetir
  a chamada corrigida. O contrato canonico global/local publica a matriz A-J.

- O README agora ensina corretamente que novas execuções exigem SPT v3 e
  limita v2 a histórico, retry exato, recovery e reconciliation, alinhando a
  introdução pública ao contrato canônico e ao schema vivo de `goal_start`.

- `evidence_add` agora rejeita `reviewed_implementation_fingerprint` sem uma
  atestação estruturada de review, em vez de retornar sucesso e descartar o
  fingerprint silenciosamente. O contrato MCP e o contrato SPT canônico
  documentam a exigência de `kind`/`satisfies`, o erro acionável e o nesting
  estrito de `criterion_proof`, com exemplo JSON completo e sincronizado entre
  a fonte global e a cópia versionada.
- O detector fiscal de risco recorrente agora exige contexto de falha para
  `recorrente`, evitando que o nome legítimo `Recorrentes V2` gere
  `attempt_regress_count`. O controle `Erro recorrente` permanece bloqueado;
  `tentativa` e `regress` foram preservados por compatibilidade até RED causal
  próprio. A correção é geral e não altera produto, UI, dados, schema ou deploy
  do PremierFinanceiro.
- Evidências de review de flows com `changed_files` agora usam somente esses
  paths como autoridade e deixam de publicar ou aceitar frases operacionais de
  `scope.in` como alvos revisáveis. A cobertura integral dos arquivos e dos
  critérios SPT v3 permanece fail-closed; flows legados sem `changed_files`
  preservam o fallback histórico comprovado para `scope.in`.
- O fechamento de SPT entrega a prestação de contas aos owners:
  `garimpeiro` classifica, `estacionamento` persiste itens ativos,
  `napkin-projeto` avalia o runbook e `dex-memoria` grava memoráveis com
  validação de `consciencia-memorias`; exibição no checkout não conta como
  receipt de destino.
- O fechamento de SPT agora possui defesa local explícita em `AGENTS.md`: antes
  de fornecer `memoria_viva_reconciled=true`, o executor deve aplicar
  `memoria-viva`, despachar para `garimpeiro`, `estacionamento`,
  `napkin-projeto`, `dex-memoria`/`consciencia-memorias` e reabrir ACTIVE,
  HANDOFF e PLAN-TASKS/ACTIVE para provar o efeito. A reconciliação pós-fechamento também
  rotulou instruções antigas como históricas superseded, impedindo que uma nova
  janela receba próximos passos já concluídos.
- A validacao `full` e `compact` substitui o booleano generico `clean_house`
  pela atestacao unica `memoria_viva_reconciled`. `memoria-viva` permanece
  owner da reconciliacao de continuidade e da orquestracao de
  todos os owners de fechamento; `mm_pipeline_run` deixa de fabricar o
  fechamento e agora bloqueia ate a atestacao externa.
- As suites do seletor de memoria e da propagacao do launcher agora registram
  e removem todas as raizes temporarias criadas por teste. O cleanup tenta
  todas as raizes, falha de forma visivel quando nao conclui e execucoes
  repetidas deixam saldo zero de diretorios `ppirtv-*` em `%TEMP%`.
- Gates de fase deixam de incorporar prematuramente blockers fiscais de
  fechamento, permitindo Pensamentos/Concepcao avancar enquanto review,
  memoria, hygiene e cooperacao continuam visiveis e bloqueiam o veredito.
- A conclusao terminal agora exige veredito canonico positivo e ausencia de
  blockers de fechamento antes de executar o hook pos-fase ou registrar
  `flow_completed`; o veredito positivo, sozinho, nao publica mais um
  `status=complete` prematuro.
- O guard terminal agora preserva `required_cooperation` quando uma reuniao
  elegivel ainda precisa ser vinculada por `meeting_id` ao novo veredito.
- A terminalizacao foi serializada e tornou-se idempotente; retries e chamadas
  concorrentes nao repetem hook nem evento de conclusao.
- Metadados de review aceitos por `goal_verdict` agora persistem no veredito e
  permanecem consultaveis, mas nao satisfazem mais `review_required` por
  autodeclaracao. Evidencia estruturada de review e veredito agora carregam o
  fingerprint SHA-256 reproduzivel do conteudo dos `changed_files`; status,
  veredito e fechamento recalculam o snapshot vivo, invalidando review quando
  os bytes mudam mesmo que os caminhos permaneçam iguais. Flows pre-upgrade sem
  fingerprint ficam fail-closed, caminhos Windows equivalentes usam identidade
  canonica e plataformas case-sensitive preservam diferencas de casing. A
  atestacao agora precisa citar o fingerprint observado, rejeita arquivo
  sensivel, externo, ausencia nao declarada ou diretorio antes de conceder
  credito e o veredito precisa citar o `evidence_id` de review consumido.
  Delecao legitima usa `deleted_files`, colecao vazia ganha identidade propria,
  flows concluidos congelam sua proveniencia e recusam mutacao posterior por
  fatos, gate persistente, resume, progresso, regresso, reuniao, evidencia,
  veredito ou memoria; hygiene terminal e somente leitura, `goal_start`
  idempotente nao toca o terminal e archive tem retry sem duplicacao. Delecao
  declarada cujo path ainda exista, inclusive symlink quebrado, falha
  explicitamente; `deleted_files: []` remove tombstone quando um arquivo e
  restaurado em REWORK. A rota legada `verdict_record` nao opera sobre GOAL
  oficial.
- Tentativas de conclusao bloqueadas agora registram
  `goal_terminal_blocked` no historico e ledger, com assinatura contada pelo
  monitor de loops mesmo quando o gate local acabou de passar.
- O monitor de loops preserva o escalonamento causado por blockers locais
  mesmo quando o status fiscal usa uma identidade agregada equivalente.
- O resolvedor de candidatos de memoria passou a aceitar identidades V2 em
  `candidate_id`, preservar compatibilidade com `id` legado e rejeitar
  identidades ausentes, divergentes ou duplicadas antes de mutacao.
- As resolucoes `accept_ledger_only`, `park`, `discard` e `promote` agora sao
  reaplicadas pela mineracao V2, preservadas apos reload e idempotentes em
  repeticoes.
- Findings e turns com o mesmo aprendizado deixam de produzir memorias
  duplicadas apenas por diferenca de prefixo editorial; a proveniencia de
  ambas as origens permanece observavel.
- A leitura concorrente do flow lock passa a repetir uma troca legitima de
  identidade durante aquisicao, limitada pelo deadline existente, em vez de
  tratar churn ABA como corrupcao terminal.
- O primeiro `goal_start` concorrente agora reivindica a
  `idempotency_key` por hash antes de criar o flow; apenas uma chamada cria e
  bindings duplicados preexistentes falham fechados.
- O primeiro estado persistido por `goal_start` agora ja nasce com
  `goal_binding`. Falhas entre save e ledger sao reconciliadas no retry por
  eventos append-only `flow_created_recovered`, `goal_started_recovered`,
  `flow_completed_recovered` e `flow_archived_recovered`, com `original_at`
  derivado do estado vivo; recovery nao reexecuta hooks nem regrava flow
  terminal. Se o append original persistiu antes de uma falha de retorno, o
  retry preserva um evento original e nao duplica recovery.
- O primeiro binding de um flow legado ativo continua sendo um
  `goal_started` original, mas exige objetivo literalmente igual, recusa
  veredito advisory preexistente e revalida o binding depois do lock para que
  chamadas concorrentes com chaves diferentes nao criem duas autoridades.
  Flow terminal sem binding falha explicitamente. Recovery de conclusao
  preserva `evidence_ids`, e o archive reconcilia uma conclusao persistida
  antes de tornar o flow irrecuperavelmente terminal.
- Bindings duplicados para a mesma chave agora geram receipt MCP estruturado
  `GOAL_IDEMPOTENCY_DUPLICATE_BINDINGS`, com IDs conflitantes sanitizados,
  proxima acao por `ppirtv_trace` e zero mutacao.

### Alterado

- `src/flow-engine.ts` passa a ter owner evolutivo
  `$refactoring-fowler-rich`, com `$clean-code` como lente e pequenas extracoes
  comportamentalmente verificadas por visita; `src/review-snapshot.ts` e o
  primeiro modulo coeso extraido sob essa regra, seguido por
  `src/goal-ledger-recovery.ts` para isolar reconciliacao append-only e erro de
  binding duplicado. Lixo ou metodo legado no
  recorte so pode ser removido depois de busca de consumidores, garimpo,
  checkpoint temporario e comparacao antes/depois; o checkpoint e restaurado
  no RED e removido depois do GREEN. Referencia somente em teste nao conta
  automaticamente como uso real: a analise separa consumidor de produto,
  infraestrutura necessaria e teste autorreferente. Codigo novo precisa
  declarar responsabilidade, owner, modulo de destino e consumidor real antes
  de crescer o monolito; export sustentado apenas por teste isolado e RED
  arquitetural.
- Receipts de status, preflight, checklist e mutacao separam
  `phase_blockers`, `closure_blockers` e `phase_advance_allowed`; a acao fiscal
  existente permanece em `next_required_action` e o avanco local aparece em
  `phase_next_required_action`.
- A descricao e o prompt publicos de `goal_verdict` agora explicitam que um
  veredito positivo nao conclui GOAL oficial sozinho e que o cliente deve
  consultar `phase_advance_allowed`/`closure_blockers` antes do
  `goal_advance` terminal. O recibo positivo tambem devolve esses campos e
  `next_required_action.tool=goal_advance`, protegendo clientes com descriptor
  antigo ou em cache.
- `ppirtv_checkout` lean/full/compact preserva a mesma separacao, e receipts
  compactos nao declaram `active` ou `advanced=true` quando o resultado real
  ficou bloqueado.
- A promocao publica de candidato `destinations_required` aceita metadados
  explicitos de destino, densidade, tags, tema e owner; promocao deep continua
  fail-closed sem `owner_skill`.
- O schema MCP e o contrato documentado agora expoem os campos necessarios
  para promocao V2 sem adivinhar decisoes de dominio.
- O estado agregado da mineracao distingue candidatos resolvidos, ledger-only,
  estacionamento, descarte, destino promovido e bloqueio residual.

### Documentado

- A limpeza histórica das fixtures temporárias congelou 1.574 alvos em
  manifesto, moveu-os para quarentena reversível e, após autorização e suíte
  estável com 490 aprovados/4 ignorados, removeu a raiz exata. Cinquenta e oito
  junctions internos foram tratados como folhas; cinco entradas externas
  permaneceram invariantes. Uma execução anterior foi descartada como prova
  porque a fonte viva mudou durante a suíte.
- Novo handoff cross-repo confirmou que a separacao fase/fechamento permite
  chegar oficialmente a Validacao, mas `hygiene_scan` ainda mistura dez
  findings rich externos ao SPT e acopla `memory_required_but_empty` quando o
  writer do flow está `unconfigured`. O laudo preserva flow, evidence/event
  IDs, hashes, limites e RED sintético recomendado; nenhum código foi alterado.

### Compatibilidade e riscos

- O patch isolado de annotations MCP é candidato a mudança `MINOR` aditiva,
  mas a auditoria do conteúdo acumulado em `Unreleased` encontrou risco
  `MAJOR` por contratos anteriores de SPT v3, defaults e fechamento. Nenhum
  bump, tag ou release foi autorizado; o owner de release ainda deve decidir
  migração compatível ou declaração explícita da quebra.
- Nao houve bump de versao, tag ou release. O risco de incompatibilidade
  acumulada permanece explícito e a versão continua a confirmar pelo owner de
  release; nenhuma quebra foi publicada por este Trilho.
- Locks vivos de outro processo e locks estaveis malformados continuam
  fail-closed.
- A recuperacao simultanea de lock morto possui risco TOCTOU vizinho fora
  deste corte, registrado no estacionamento com owner e gatilho.

### Validacao

- Correcao de gates fase/fechamento: engine 168/168; contrato MCP focal 2/2;
  `npm run check` com build, auditoria canonica, 455 testes aprovados e 4
  ignorados.
- Mineracao V2 focal: 51 testes aprovados.
- Contrato MCP focal: 2 testes aprovados com roots temporarios.
- Compatibilidade legada filtrada: 1 teste executado e aprovado.
- Runtime MCP recarregado provou candidato real, resolucao aplicada,
  idempotencia e `blocked_verdict=false` em `classify_only`, sem escrita no
  vault vivo.
- O RED concorrente `MEETING_LOCK_IDENTITY_CHANGED` foi reproduzido na suite e
  isoladamente antes da correcao.
- O conjunto focal de locks passou com 12 testes; `npm run check` passou com
  auditoria canonica, build, 442 testes aprovados e 4 ignorados.

## [0.1.0] - 2026-06-06

### Adicionado

- Criado o changelog inicial do projeto para acompanhar mudancas a partir desta
  versao.
- Adicionada preservacao runtime do `operational-contract.json` v4, incluindo
  metadados, definicao de pronto, Gate Final PPIRTV, modelo de relatorio final,
  severidade operacional e detalhes por principio.
- Adicionados campos opcionais em `checklist_render` e `ppirtv_checkout`:
  `ready_definition`, `gate_final_output`, `final_report_model` e
  `contract_accountability`.
- Adicionados testes cobrindo contrato v4, checklist, checkout, prompt
  `final-verdict` e compatibilidade MCP.

### Alterado

- `final-verdict` agora orienta uso de `goal_verdict` para fluxo GOAL/SPT e
  inclui modelo de relatorio final PPIRTV.
- `clean-house-review` agora inclui orientacao derivada da definicao de lixo
  operacional.

### Corrigido

- O runtime deixou de descartar silenciosamente campos top-level do contrato v4.
- `version: "1.0"` deixa de ser convertido implicitamente para numero sem
  preservar `numeric_version`.
- `docs/contracts/GOAL_SPT_CANONICAL_CONTRACT.md` deixou de listar
  `goal_meeting_record` como tool oficial e passou a apontar para o contrato
  vivo `goal_meeting_add_turn`/`goal_meeting_close`/`goal_regress`.

### Interno

- Mantida compatibilidade com contratos v1 minimos usados em fixtures.
- `goal_verdict` permanece sem novos bloqueios fiscais neste corte; endurecimento
  por Gate do Quando e Definicao de Pronto fica para trilho posterior.

### Validacao

- `npm run check` passou com build TypeScript e 108 testes verdes.
- MCP real/list_tools validado por teste contra `dist/index.js`.

### Lacunas

- Bump de versao ainda nao foi decidido.
- Mudancas anteriores a este changelog nao foram retrocatalogadas.
