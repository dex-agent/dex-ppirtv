## Reavaliação 2026-12-31 — A-09 régua de escala SPT: gatilho de escala no MOLDE do spt-kit (P-301230-13)

> Delta sobre `480b8515`. TOCA só `spt-kit/MOLDE.md` (6 linhas do GATILHO ESCALA DO TRILHO, apontador puro do contrato REGUA-ESCALA-SPT-REVISORES-CURA.md 1.1.0) e o par CAPACITY. Sem código de produto: `spt-kit/` não é capability path (prefixos src/tests/scripts/workflow/tools/ do gate).

| Superfície | Delta observado | Evidência |
|---|---|---|
| MOLDE spt-kit | topo ganha o gatilho de escala (QUANDO/O QUE/ONDE LER) apontando o contrato, sem thresholds em prosa | ER-04 exit 0 re-medido pelo fechador (aponta o contrato; sem `16-40`/`5-15`) |
| Checksum S09 | sha256 do MOLDE em dia no SCHEMA desde commit anterior | ER-03 exit 0 re-medido: `node spt-kit/preflight.mjs --checksum spt-kit/MOLDE.md` → achados=0 |
| Gates do commit | par CAPACITY re-avaliado entra no commit (gate cobra `--staged` em todo commit) | hook tools/playbook/hooks/pre-commit; ensaio-fechamento exit=1 CAPACITY_REEVALUATION_REQUIRED antes da cura |
| Limite | MESMO-COMMIT do sha S09 = exceção declarada (PEND-U6: sha novo já posto em commit anterior); julgamento semântico da régua fica para a A-12 da sessão | Trilho 2026-12-30-regua-escala-spt-consumidores |

## Reavaliação 2026-12-30 — ISSUE-LOCAL-0062: faxina do INDEX do tracker (20 linhas R10)

> Delta sobre `eb19ad4c`. TOCA só `CHANGELOG.md` e o par CAPACITY (+ a ficha 0062 e o Trilho, gitignored). Sem código de produto; o INDEX do tracker é gitignored e a prova mora no Trilho (ER-01..ER-09 exit 0) e em `.agents/TEMP/issue0062/`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Dor (R10) | 20 linhas do INDEX fora do enum do R10 | validador: R10 INDEX = 20 na A-01 (base.json/a01-r10.json) |
| Cura | as 20 linhas migradas para a forma literal (status no enum, prioridade P1-P3, link = id, era:: → segmento único) | ER-03 exit 0: 20/20 na forma literal, 20 linhas diferentes, 0 token perdido |
| Sentinela | não-piora: total 297 → 278; único novo = R4 esperado da 0032; nada fora do R10 do INDEX sumiu | ER-05 exit 0 |
| Limite | dívida pré-existente de outras classes (R5 101, R7 44, R9 39…) segue; 0059 com R4 próprio fica para a janela dona; 32 linhas de tabela = Trilho próprio se o dono quiser | A-06 do Trilho |

## Reavaliação 2026-12-23 — ISSUE-LOCAL-0046 (L1-L3): execução do bloco — testes de integração documentados, mutações versionadas, triagem 29 exports

> Delta sobre 9f02b11b. TOCA tests/ (4 novos), package.json, tools/mutacoes/, docs/guides/, docs/architecture/ledger-evidence/2026-12-20-issue0046-cobertura-regressao/, README.md, docs/INDEX.md e o par CAPACITY; sem código em src/.

| Superfície | Delta observado | Evidência |
|---|---|---|
| L1 | guia docs/guides/testes-integracao-dex-memoria.md + 4 comentários it.runIf + 4 ponteiros (README, docs/INDEX, INDEX raiz, AGENTS local) + anticorrosão 5/5 | tests/testes-memoria-fora-do-ci-0046.test.ts (3 controles internos) |
| L2 | 16 mutações reexecutáveis em tools/mutacoes/ + comando local npm run test:mutacoes: 16/16 PEGA exit 0; controles: sobrevivente exit 1, sem ela exit 0 | docs/architecture/ledger-evidence/2026-12-20-issue0046-cobertura-regressao/MUTACOES/ (2 lotes + mapa + controle) |
| L3 | triagem 29 exports: 12/12 PEGA (9 por consumidor + 3 testes diretos RED→GREEN); vereditos congelados | TRIAGEM-L3.md, RAZOES-L3.md, RED-GREEN-L3.md + l3-*.veredito.json no mesmo diretório |
| Vigília (L1) | anticorrosão pega guia sem variável, ci.yml citando variável, e "LIGADO NO CI" positivo | 5/5 verdes |
| Limite declarado | defeito do mutacao-amostra.py (sem baseline na rota --espec) fica FORA deste bloco: issue no tracker, comando npm roda a base antes | MUTACOES-RECONSTRUCAO.md § defeito |

## Reavaliação 2026-12-23 — ISSUE-LOCAL-0070: porteira S13 propaga o stderr do verificador (bronca-com-custo)

> Delta sobre `c63e93a`. TOCA `spt-kit/porteira-repertorio.mjs` + `tests/spt-kit-porteira-repertorio.test.ts` (e este par CAPACITY + CHANGELOG). Sobre a suíte: +1 it (RED→GREEN pago).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Comportamento do S13 `--conferir` | achado do rejeito agora carrega o stderr do verificador (BRONCA-COM-CUSTO); stdout `--json` intacto | `spt-kit/porteira-repertorio.mjs` l.395-398 (concatenação antes do split/slice) |
| Vigília | it novo com stub que grita bronca no stderr + exit 1: RED 10/11 → GREEN 11/11 | `tests/spt-kit-porteira-repertorio.test.ts` (run local 2026-12-23) |
| Limite declarado | o modo humano do verificador e o parse do JSON não mudam; a bronca vem do dex-testemunha (cura 0331 do registry, já paga lá) | ISSUE-LOCAL-0070 (ficha fechada; `registry:ISSUE-LOCAL-0331`) |

## Reavaliação 2026-12-20 — fechamento do bloco ISSUE-LOCAL-0053: tropeços do fecho no napkin

> Delta sobre `673202d`. TOCA só `PLAYBOOK.md` + `PLAYBOOK.index.json` (regenerados; fonte `.agents/napkin.md`) e o par CAPACITY. Sem código de produto.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Napkin | 4 tropeços do fecho acrescentados ao runbook | .agents/napkin.md, seção de 2026-12-20 (fecho) |

## Reavaliação 2026-12-20 — fechamento do bloco ISSUE-LOCAL-0053 (CHANGELOG + PLAYBOOK)

> Delta sobre `b7ac12d`. TOCA só `CHANGELOG.md`, `PLAYBOOK.md` + `PLAYBOOK.index.json` (regenerados) e o par CAPACITY. Sem código de produto; a missão pousou em `c19eeabd`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CHANGELOG | entrada datada do fechamento da 0053 (escopo, evidencias, lacunas) no topo do Unreleased | CHANGELOG.md l.11 |
| PLAYBOOK | projeção regenerada das fontes vivas (napkin + ACTIVE) | generate-playbook.py --check = FRESCO |

## Reavaliação 2026-12-20 — resíduo da receita `manutencao-iterativa-com-evidencia` 1.0.5 (uso na ISSUE-LOCAL-0058)

> Delta sobre `c19eeabd`. TOCA só `workflow/manutencao-iterativa-com-evidencia/WORKFLOW.md` + `CHANGELOG.md` da receita e o par CAPACITY. Sem código de produto; commit separado por ser outra missão (uma missão por commit).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Receita | WORKFLOW.md 1.0.5 (+21/-2) e CHANGELOG da receita (+2): emenda do uso na 0058 | git diff --stat -- workflow/: 21 insercoes, 2 delecoes |
| Limite | nenhum arquivo de src/, tests/, scripts/ nem package* é tocado | lista de caminhos do commit |

## Reavaliação 2026-12-20 — ISSUE-LOCAL-0053: `AGENTS.md` sem grafo datado como vivo (R9)

> Delta sobre `84a795d`. TOCA só `PLAYBOOK.md` + `PLAYBOOK.index.json` (regenerados) e o par CAPACITY. Sem código de produto; nenhum arquivo de `src/`, `tests/`, `scripts/` nem `package*`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Dor (R9) | bloco `GRAPHIFY-LOCAL` do `AGENTS.md` listava 4 grafos datados com `Status: ativo` | scan do padronizador: `R9 grafo-datado — 4 referencia(s)` |
| Cura | faixa entre os marcadores vira só a rota para `.agents/GRAPHIFY/INDEX.md`; 4 anotações de proveniência no INDEX (sintaxe que o gerador preserva); fora dos marcadores byte a byte idêntico, 14 CR preservados | Trilho 0053 (ER-09, ER-10, ER-11); `scan-a08.txt` sem linha R9 |
| Limite | cura **MITIGADA**: o scanner do registry regrava o bloco a cada rodada (regressão provada 3× em cópia) | ISSUE-LOCAL-0290 do registry (P1, aberta) |

## Reavaliação 2026-12-19 — EMENDA P1 da ISSUE-LOCAL-0058 (pós-revisor-5): `skipped` satisfaz required check

> Delta sobre `28bba6b`. TOCA `.github/workflows/ci.yml` + `tests/`. Sem código de produto.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Falso verde | SEM `if`, need falho deixava o agregado **SKIPPED** — e `skipped` SATISFAZ required check (doc GitHub) | revisor-5: doc oficial citada; nenhum run vermelho pós-7553bb7 (nunca exercitado) |
| Cura | `if: always()` + step `falhar quando a matrix não passa` (`needs['check-matrix'].result != 'success'` → `exit 1`) | ci.yml job `check` |
| Vigia | `tests/issue-0058-agregado-skipped.test.ts` (3 its) — parseia a **árvore** YAML (regex crua casa comentário: ER-06) | RED 2F\|1P → GREEN 4/4 (+0014) |

## Reavaliação 2026-12-18 — ISSUE-LOCAL-0058: required check da main

> Delta sobre `7006d47`. TOCA `.github/workflows/ci.yml` (job agregado).
> Sem código de produto.
> **NOTA 2026-12-19 (supersessão parcial)**: a linha "agregado `check` com
> `needs`, sem `if`" abaixo está CORRIGIDA pela emenda P1 acima — sem `if`,
> need falho = `skipped`, que SATISFAZ o required check (falso verde).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Cura A | job `check-matrix` (name preservado) + agregado `check` com `needs`, sem `if` | parse Node: jobs/needs/name |
| Proteção | NÃO tocada (contexts [check] lidos de saída gh api gravada) | protecao-main-0058.json |
| Prova | PR da própria cura: check em success + `gh pr checks --required` + merge sem `--admin` | A-03 |

## Reavaliação 2026-12-18 — emenda pós-revisor-13 da ISSUE-LOCAL-0068

> Delta sobre `d821a7e`. TOCA `src/` (fiscal-blockers + error-envelope +
> server) e `tests/` (2 its novos) e `SCHEMA/` (sha do MOLDE rev 9).

| Superfície | Delta observado | Evidência |
|---|---|---|
| P1 corrigido | `nextRequiredActionFor` (fiscal-blockers:509) espalha help_hint quando `regressCount > 0` — o caminho do goal_status blocked (caso real 5249_0001) | its P1 (com/sem regresso) |
| P2 corrigido | ramo `provide_meeting_id_for_verdict` com `helpHintFromMessage`; memoryRequired volta ao sinal (1ª ocorrência byte-igual) | it C-06 redesign |
| P2 sha MOLDE | registro rev 9 + supersessão; `--checksum` exit 0 | preflight |
| Vigília | mutação da v1 paga; focais 82/82 em 7 suítes | focais-0068-emenda.txt |

## Reavaliação 2026-12-18 — ISSUE-LOCAL-0068: blocked encaminha oráculo

> Delta sobre `c385b2b`. TOCA `src/` (lang-utils + error-envelope + server) e
> `tests/` (+1 suíte) e `spt-kit/` (MOLDE + GUIA). Motor INTOCADO.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Fonte única | `BLOCKED_HELP_HINT` em `lang-utils` (palavra do dono 18/12: oráculo do eixo + perguntas discriminantes) | tests/blocked-help-hint-0068.test.ts 5/5 (RED 3 falhas antes) |
| Disparo | `regress_count > 0` JÁ chega pela mensagem (parseNumberAfter l.267) — sem estender assinatura | C-03/C-04: com regresso carrega; sem = byte-igual |
| memoryRequired | carrega sempre (o caso real dele é loop de mining) | C-06 |
| spt-kit | MOLDE linha TRAVOU (critério 2: rg ≥1 hit com nomes) + GUIA seção "Travou?" | rg MOLDE.md:3 |
| Vigília | mutação (disparo desligado) → RED 1 failed; restaurado → GREEN | mutacao-0068-*.txt |
| Suíte | focais 55/55 em 6 suítes; audit strict 0 | focais-0068.txt |

## Reavaliação 2026-12-13 — emenda pós-revisor-5 da ISSUE-LOCAL-0066

> Delta sobre `77c57f8`. TOCA `src/` (mesmos 3 módulos) e `tests/` (a mesma
> suíte estendida). Motor INTOCADO.

| Superfície | Delta observado | Evidência |
|---|---|---|
| P2-1 corrigido | texto das 9 keys de source flow REESCrito com o mecanismo real (provided do mesmo tipo SATISFAZ — gate-resolution l.245/311; spt_validate só valida) | medido pelo revisor-5 (satisfied=true nas 9) |
| P2-2 corrigido | +3 entradas (diff_reviewed/barata_scan/regression_risks) com a rota da review estruturada | teste novo com os 3 expected |
| VACINA ESTRUTURAL | varredura de TODAS as keys dos profiles full/compact + flags do engine = zero fallback (pega key futura) | it P2-2 da varredura |
| P2-3 | teste do provided_ignored com as keys não-provided + forma do receipt | it C-09 estendido |
| Vigília | mutação da varredura PEGA (diff_reviewed removido = RED) | mutacao-0066-v2-red/green.txt |
| Suíte | focais 76/76 em 6 suítes | focais-0066-emenda.txt |

## Reavaliação 2026-12-13 — ISSUE-LOCAL-0066: expected por mecanismo real (sem fallback genérico)

> Delta sobre `967e58e`. TOCA `src/` (lang-utils + error-envelope +
> gate-resolution) e `tests/` (+1 suíte). `src/flow-engine.ts` INTOCADO —
> camping NOT_APPLICABLE.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Fonte única | +2 constantes em `lang-utils.ts` (verdict; review coherence) + prefixo para source flow | tests/gate-expected-formato-0066.test.ts 6/6 (RED 4 falhas reais antes) |
| Mapa | +3 entradas (verdict, review_evidence_coherent, review_current) + 9 keys de source flow | audit-error-envelope --strict exit 0 |
| provided_ignored | `providedIgnoredKeys` desconta evidence/verdict do accepted | teste C-05/C-09 + D-34 intocado (47/47 focais em 5 suítes) |
| Vigília | mutação (verdict removido do mapa) → RED; restaurado → GREEN | receipts mutacao-0066-*.txt |
| Suíte | check integral com env limpo e par staged | receipts check-integral-0066.txt |

## Reavaliação 2026-12-13 — emenda pós-aceite-final do registry (0067)

> Delta sobre `ecc2704`. O consumidor provou a infra ao vivo (byte-igual) e
> devolveu a lacuna: 2 codes do incidente de lá fora do mapa.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Mapa +2 codes | `EVIDENCIA_AUSENTE` e `SPG_ATRASADO` com as fontes reais do aceite (napkin FORMA-MOTOR do registry, memória cerimônia/retomada, receita spg-grafo-contexto, mentor graphrag, oráculo) | tests/reject-forwarding.test.ts C-01 estendido (8 codes, mix gravado+especialista) 7/7 |
| Informação de volta | `PPIRTV_FISCAL_BLOCKED` JÁ tinha entrada exata (l.82) — corrigido ao registry | src/reject-forwarding.ts:82 |

## Reavaliação 2026-12-13 — emenda pós-revisor-13 da ISSUE-LOCAL-0067

> Delta sobre `9124941`. TOCA `src/reject-forwarding.ts` + `tests/` (a mesma
> suíte do corte). Gancho e motor INTOCADOS.

| Superfície | Delta observado | Evidência |
|---|---|---|
| P2 corrigido | família `REVIEW_SCOPE_` ganha o especialista (oráculo clean-code); mix gravado+especialista testado em TODAS as 4 famílias | tests/reject-forwarding.test.ts (it de irmãos estendido) 7/7 |
| Defesa | `rejectForwardings` devolve CÓPIA (alias mutável contaminaria rejects seguintes) | implementação l.185-195 |
| Prova | C-04 mede same-REFERENCE (`depois === antes`), não cópia rasa | teste atualizado |
| Conteúdo | paráfrases alinhadas às fontes (evidence_add; protectedReviewPaths em review-scope-attribution.ts:101); trilho A-02 emendado (PPIRTV_FISCAL_BLOCKED = code exato) | trilho + revisor-13 |

## Reavaliação 2026-12-13 — ISSUE-LOCAL-0067: rejects encaminham fontes de solução

> Delta sobre `d197e54`. TOCA `src/` (1 módulo novo + server) e `tests/`
> (+1 suíte). `src/flow-engine.ts` INTOCADO — camping NOT_APPLICABLE.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Mapa novo | `src/reject-forwarding.ts`: 6 codes do incidente + fallback por família; helper puro + wrapper + validador de forma | tests/reject-forwarding.test.ts 7/7 (RED antes da cura) |
| Gancho único | saída de `classifyToolError` (server.ts) — atende todos os ramos (regex + UNBLOCK_RULES + fallback); `REVIEW_SCOPE_*` não passa por unblockFor (medido) | codes-0067-final.txt (29 sítios) |
| Compatibilidade | code sem entrada = payload byte-igual (campo ausente, nunca null/[]) | teste C-04 contra payload real |
| Vigília | mutação (gancho removido) → RED; restaurado → GREEN; saídas guardadas | receipts mutacao-0067-*.txt |
| Fronteira | lente + mentor SDB (l.429) pagos; conteúdo do mapa = semântico curado | DECISAO DE GANCHO REGISTRADA (A-02) no trilho |
| Suíte | focais error-envelope+0065 29/29; check integral pós-par staged | receipts check-integral-0067.txt |

## Reavaliação — dependências npm lane 2: vitest 5.1.2 (2026-12-09, ISSUE-LOCAL-0059)

Delta sobre `bf812b8`: `npm install --save-dev --save-exact vitest@5.1.2`
(dois majors, 3.2.7→5.1.2) remedia os 2 críticos restantes — `tinypool`
(prototype pollution → RCE, absorvido pelo vitest 5) e `vitest` (path
traversal via @vitest/mocker). Audit: 4→**1** vulnerabilidade (critical
**0**; resta 1 high — `zod` <4.6.6, fix 4.6.7 também major, fora do escopo
da 0059 → pendência com o dono no fechamento). **Zero reparo**: a suíte de
109 arquivos rodou sob o vitest 5 sem tocar `vitest.config.ts` nem
`tests/**` — 1205 total, 1201 passed, 0 failed, 4 skipped (idêntica à lane
1; suite-diff por nome exit 0). Tipos limpos sob os tipos novos
(check:types exit 0). src/** intocado pela lane (o src sujo da árvore é a
0065 da janela irmã). Decisão registrada em
`.agents/TEMP/0059-dependencias/decisao-lane2.md`. Execução: lane 1 commitada em `bf812b8`; cadeia check SEM o passo capacity verde em árvore limpa (`npm ci` + audit:canonical + flow-engine + build + types + suíte, ER-19 exit 0). Ressalva de corrida: este par CAPACITY entrou no HEAD via o commit `7119507` da janela irmã (0065), que o carregou no meio da operação da lane 2 — este commit adiciona o delta de execução. Nenhuma capability entra
ou sai: os 37 ids e estados seguem iguais. Recibo
`reavaliacao_dependencias_lane2_0059_20261209`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| `package.json` + `package-lock.json` | vitest 5.1.2 exato; tinypool absorvido | `npm ls vitest tinypool` |
| npm audit | 4→1 (critical 2→0; resta zod high, pendência) | `.agents/TEMP/0059-dependencias/audit-lane2.json` + audit-count exit 0 |
| Suíte sob vitest 5 | 1201\|0\|4 in-place, zero reprovado novo, zero reparo | suite-diff exit 0; `decisao-lane2.md` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados | `tests/capacity-receipt.test.ts` |

## Reavaliação — dependências npm lane 1 patch/minor (2026-12-09, ISSUE-LOCAL-0059)

Delta sobre `c73d030f`: `npm update` dentro dos ranges do `package.json` remedia
2 dos 4 críticos do npm audit — `cross-spawn` 7.0.6→7.1.2 (fora de
7.0.0-7.1.0; injeção de comando no Windows) e `proxy-addr` 2.0.7→2.0.8 (fora de
1.1.0-2.0.7; IP spoofing), com os pais subindo de minor
(`@modelcontextprotocol/sdk` 1.32.2, `express` 5.3.0, `vitest` 3.2.7).
Audit: 17→4 vulnerabilidades (critical 4→2; restam tinypool+vitest, remediação
na lane 2 com major do vitest 5.1.2 e saída B tipada). Suíte: 1197|0|4 →
1201|0|4 in-place (zero reprovado novo; baseline por nome de teste) e 1197|0|4
em árvore limpa (`npm ci` + `npm run check` sem o passo capacity, que é
cobrado aqui pelo par staged — desvio declarado no Trilho). Majors diretos
intactos (majors-iguais OK). Trilho `2026-12-09-dependencias-npm-0059`
(plano da bancada CRG, execução aqui). Nenhuma capability entra ou sai: os
37 ids e estados seguem iguais. Recibo
`reavaliacao_dependencias_lane1_0059_20261209`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| `package.json` + `package-lock.json` | patch/minor dentro dos ranges; majors diretos iguais ao HEAD | `.agents/TEMP/0059-dependencias/majors-iguais.mjs` exit 0 |
| npm audit | 17→4 (critical 4→2: restam tinypool, vitest) | `.agents/TEMP/0059-dependencias/audit-lane1.json` + audit-count exit 0 |
| Suíte | 1197\|0\|4 → 1201\|0\|4 in-place; árvore limpa 1197\|0\|4 | suite-diff exit 0; worktree lane1 |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados | `tests/capacity-receipt.test.ts` |

## Reavaliação — ONDA 3 auditoria: testezinho frio aprovado e superfícies stale curadas (2026-12-10)

Delta sobre `a46ffb0` (registry `onda3-auditoria-ppirtv-261210`, 4 passos):
COMBINADOS 0 fichas; DEMANDAS 1 ficha (ENGENHARIA-DENSA) **VIVA** sem emenda;
PROMPT sha `616f725c` CONFIRMADO; **testezinho frio** (`glm53-flash-leve`,
`injectAgentsMd false`) **APROVADO 3/3** — TERMO-SET declarado, fonte
`arquivo:linha` por afirmação, 3 lacunas explícitas — e **exposição real**: o
disco dizia "0065 EXECUTANDO" quando `7119507` já tinha pousado (ACTIVE/HANDOFF
stale, curados na hora). Protocolo+prova versionados em
`evidencias/onda3-auditoria-261210/testezinho-frio.md`. Closeout
`chato-261210-auditoria.json` valid:true; `aprendizado_fresco: ok`. Sem
capability nova na matriz (37 ids). Recibo
`reavaliacao_onda3_auditoria_261210`.

## Reavaliação — decisão entre bancadas: AGENTS gitignored é o desenho (2026-12-10)

Registro da decisão do dono (registry `onda3-decisao-desenho-agents-261210`):
**opção (a)** — AGENTS.md da raiz permanece gitignored e o PLAYBOOK é a
superfície versionada que carrega as regras (leis LEIS-JANELA-FRIA vivas por
injeção e no clone via PLAYBOOK, `415fdc3`); nada de revisão de .gitignore.
Emenda de 1 parágrafo na lição 4 da receita v1.0.4 + PLAYBOOK regen. Sem
capability nova na matriz (37 ids). Recibo
`reavaliacao_decisao_agents_gitignored_261210`.

## Reavaliação — ONDA 3: LEIS-JANELA-FRIA no AGENTS + receita v1.0.4 (2026-12-10)

Delta sobre `9f0e371` (lote do registry; dono autorizou AGORA): AGENTS.md da
raiz ganhou a plaquinha **LEIS-JANELA-FRIA-261210** (espelhada do global) —
**AGENTS.md e o PROMPT-ABERTURA-JANELA em `.agents/` são GITIGNORED aqui por
desenho** (provado: `git show HEAD:AGENTS.md` fatal + `check-ignore`), então a
emenda deles viaja pela projeção PLAYBOOK; receita
`manutencao-iterativa-com-evidencia` emendada **v1.0.4** (diretriz do dono:
receita auto-evolui a cada uso — auditoria quente × frio) com 5 lições do
corte 0065 (`check-workflow` OK; `check-schemas` findings 0 em 2 `.schm.md`);
recibo de retomada 2C versionado. Sem capability nova na matriz (37 ids).
Recibo `reavaliacao_onda3_261210`.

## Reavaliação — ISSUE-LOCAL-0065: blocker do requisito evidence ensina o mecanismo (2026-12-09)

Delta sobre `c73d030` (GO-PADRAO do dono; método INICIAR-ESPECIFICAR +
desenhista): o blocker do requisito `source: evidence` mandava preencher
`provided.evidence` — caminho que **por construção nunca satisfaz**
(`genericEvidenceSatisfied`: evidence anexada com `satisfies` ∩
`expected_evidence`, OU receipt de teste, OU `criterion_proof`), e o `expected`
gerado era genérico ("forneca evidence no provided desta fase") — o flow do
registry ficou em `loop_evidence` com escalation sem saída. Cura DOCUMENTAL
(semântica intocada — camping): constante `EVIDENCE_REQUIREMENT_EXPECTED` em
`src/lang-utils.ts` (fonte única; `error-envelope` é módulo puro por design),
entrada `evidence` no `GATE_FIELD_EXPECTED` do envelope e
`providedRequirementDiagnostic` emitindo o mecanismo para a key (antes nascia
null). RED pago (EXIT=1, 3 falhas reais) → GREEN 4/4; `check:types` EXIT=0;
`check:flow-engine` EXIT=0 (motor intocado); `audit-error-envelope --strict`
EXIT=0. Sem capability nova na matriz (37 ids). **Emenda pós-revisor-5
(ACEITAR_COM_CORRECOES, nenhum P1/P2 de código):** integridade — o commit
`bf812b8` da lane 0059 (dependências, OUTRA missão no mesmo worktree) levou o
par CAPACITY desta reavaliação SEM o código da 0065 (audit trail afirmava cura
sem histórico); o commit da 0065 leva o par novo e a ficha declara a
contaminação; P3 código morto removido; import no topo; vizinho P2 da classe
virou ISSUE-LOCAL-0066. Escopo do commit SELETIVO (sem package/lock — lane
0059 em curso). Recibo `reavaliacao_issue0065_gate_evidence_formato_261209`.

## Reavaliação — P3-1 do 2º revisor: porteira rejeita forma inválida como forma (2026-12-09)

Delta sobre `3610854` (veredito revisor-20, ACEITAR_COM_CORRECOES): a porteira
silenciava o parse do YAML e derivava `recall_nivel_ausente` (classe repetida
pela 0261 como `fronteira_ausente`) em trilho com YAML malformado — rota não
acionável num bloco que nem parseia. Cura: parse único no topo com reject
tipado `forma_invalida` apontando o preflight (S00/S10 mostra os erros reais),
antes das cobranças de campo. RED pago (EXIT=1 com a rota errada) → GREEN 45/45
nos 5 focais + asserção fraca do teste irmão fortalecida
(`recall_nivel_ausente` literal). Sem capability nova na matriz (37 ids).
Recibo `reavaliacao_p31_porteira_forma_invalida_261209`.

## Reavaliação — emenda CI da paridade 0064: workspace dinâmico no fixture (2026-12-09)

Delta sobre `9ccc819` (run 48371461111, ubuntu failure): o fixture cravava
`workspace: 'C:/CodexProjetos/dex-PPIRTV'` no YAML do trilho de teste — no
runner linux o workspace real é `/home/runner/...` e o `spt_validate` reprova
por workspace mismatch (`contract_version: 3` = parse ok, semântica reprovada;
`execution_eligible: true` mascarava). Cura: workspace dinâmico
(`repoRoot.split(path.sep).join("/")`) + bruto do expect ampliado para 600
caracteres (diagnóstico). Sem capability nova na matriz (37 ids). Recibo
`reavaliacao_issue0064_emenda_workspace_ci_261209`.

## Reavaliação — ISSUE-LOCAL-0064: teste de paridade kit×MCP (2026-12-09)

Delta sobre `43bafd2`: `tests/issue-local-0064-paridade-kit-mcp.test.ts` (3/3)
— o `spt_validate` REAL (spawn de `dist/index.js`, protocolo 2024-11-05) contra
trilho com `abertura.fronteira` (valida), sem (D1 valida) e vazia (reprova com
`fronteira`, mesma forma da porteira). Vacina da classe do ouro da 0063: check
verde não prova paridade kit×MCP. Sem capability nova na matriz (37 ids).
Recibo `reavaliacao_issue0064_paridade_kit_mcp_261209`.

## Reavaliação — ficha spt-preflight re-ancorada ao sha da emenda fronteira (2026-12-09)

Delta sobre `a566700`: a emenda 0261 mudou `spt-kit/preflight.mjs` e o CI run
48367385241 derrubou o P2-8 da 0021 (`expected 201a5b16… vs actual
ea98184a…`) — a ficha `spt-preflight` no TOOLSBOOK ficou com o sha do blob
antigo. Cura: re-ancoragem para `ea98184a…` + `--render`/`--index`
regenerados com redirecionamento real. Nenhuma capability entra ou sai da
matriz (37 ids). Sem suíte nova de produto: o P2-8 lê o TOOLSBOOK do índice e
valida após o commit. Recibo
`reavaliacao_toolsbook_reancora_spt_preflight_261209`.

## Reavaliação — emenda ISSUE-LOCAL-0261: abertura.fronteira cobrada pela porteira (2026-12-09)

Delta sobre `a05a2d3` (GO do dono via registry, emenda do MOLDE spt-kit na
lane): o bloco `abertura` ganha o campo `fronteira` — pergunta condicional de
fronteira semântico×determinístico com CONVOCAÇÃO de especialistas (texto
reconstrucao fiel do refinamento do dono (registry 0261 l.59, que e prosa; o unico literal, l.58, foi superado de proposito), na ficha registry 0261): resposta `nao` segue;
`sim` inclui `dex-auditoria-fronteiras` +
`mentor-documental-fronteira-estocastico-deterministica` como cooperadores das
fases que tocam a fronteira e finca a bandeira (teste de regressão na dor).
TRANSIÇÃO COMPATÍVEL D1 irmã do `recall_nivel` (0061): motor zod aceita
`requiredText.optional()`; porteira S13 cobra PRESENÇA não-vazia fora de
RASCUNHO com reject tipado `fronteira_ausente` (depois da cobrança do
`recall_nivel`); preflight S10 acusa valor presente vazio + rota de motor
antigo + repasse da rota S13; MOLDE ganha o campo + seção de prosa; RULES S10
declara o irmão; SCHEMA rev 8 supersede rev 7 com sha256 novo do MOLDE (S09
conferido exit 0); fixtures irmãs (repertório/paridade) ganham `abertura` com
`fronteira`; modo `--nascimento` intocado (fluxo próprio, igual ao irmão).
Trilho 0061 emendado com `fronteira` respondida (recibo re-paga no
goal_start retroativo da próxima janela). Nenhuma capability entra ou sai da
matriz (37 ids). **Revisão independente (revisor-16, ACEITAR_COM_CORRECOES,
curada no mesmo corte):** P2-1 tipo `fronteira?: string` em `src/domain.ts`
(zod optional engolia o furo de tipo — `check:types` verde NÃO provava
paridade tipo×schema; vacina: grep/linha, não compilador); P3-1 GUIA ganha
seção irmã; P3-2 preflight S10 cobre null/não-texto (`typeof`; vacina: caso
null no teste do motor); P3-3 frase "literal" corrigida para reconstrução
fiel (registry 0261 l.59 é prosa). Suíte: teste novo 10/10 com RED provado
antes (EXIT=1, 2 falhas reais). Recibo `reavaliacao_fronteira_0261_20261209`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Motor zod + tipo | `abertura.fronteira` opcional (requiredText) + `fronteira?: string` | `src/spt-contract.ts`, `src/domain.ts` |
| Porteira S13 | reject `fronteira_ausente` fora de RASCUNHO | `spt-kit/porteira-repertorio.mjs` |
| Preflight | S10 vazio-quando-presente + rota motor antigo + repasse S13 | `spt-kit/preflight.mjs` |
| Forma pública | campo no abertura + seções de prosa | `spt-kit/MOLDE.md`, `spt-kit/RULES.md`, `spt-kit/GUIA.md`, `SCHEMA/dex.spt.v3.schm.md` (rev 8) |
| Suíte | 9/9 novo + fixtures irmãs curadas | `tests/spt-contract-fronteira.test.ts`, `tests/spt-kit-porteira-repertorio.test.ts`, `tests/spt-kit-porteira-paridade-off-by-one.test.ts` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados | `CAPACITY.receipt.json` |

## Reavaliação — CI Windows: timeout 60s no spawn python frio e render sem extrato vazio (2026-12-09)

O `gh run 48335577210` (job `check`, `windows-latest`; `ubuntu-latest`
passou) reprovou `tests/issue-local-0031-playbook-parser.test.ts` com
`Test timed out in 15000ms` no 1º caso: `python` frio no runner limpo do
Windows estourou o teto global de 15s do vitest (infra, não asserção; local
~170ms). Cura: `timeout: 60000` nos `describe` dos 3 arquivos que spawnam
python (issue-local-0031, issue-0030, issue-0042-0043), com comentário citando
a medição de hoje. No render do gerador, `- Extrato:` é omitido quando vazio
(cura 0031 que faltava no transplante); PLAYBOOK regenerado e FRESCO (2
regras). Nenhuma capability entra ou sai da matriz: os 37 ids e estados
seguem iguais. Sem suíte nova além do re-run dos 3 arquivos, verdes. Recibo
`reavaliacao_ci_timeout_python_frio_20261209`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CI Windows | timeout 60000 nos 3 describes que spawnam python; comentário com a medição | `tests/issue-local-0031-playbook-parser.test.ts`, `tests/issue-0030-playbook-clone-consumidor.test.ts`, `tests/issue-0042-0043-playbook-consumidor.test.ts` |
| Render do gerador | `- Extrato:` omitido quando vazio (cura 0031) | `tools/playbook/generate-playbook.py` |
| Projeção | PLAYBOOK.md/index regenerados, FRESCO (2 regras) | `PLAYBOOK.md`, `PLAYBOOK.index.json` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados | `CAPACITY.receipt.json` |

## Reavaliação — corte ISSUE-LOCAL-0061: recall_nivel no Trilho SPT (2026-12-09)

Delta sobre `a0a3494`: `recall_nivel` tipado no Trilho SPT — enum
`N1|N2|N3|N4|N5`, default `N1` aplicado no motor
(`src/spt-contract.ts` + `src/domain.ts`), código próprio
`RECALL_NIVEL_INVALIDO` (N0 proibido); porteira de repertório cobra a
DECLARAÇÃO fora de RASCUNHO com rejects tipados; preflight S10 trata a chave
como CONHECIDA sem torná-la obrigatória (transição compatível D1) e checa o
enum; SCHEMA rev 7 supersede rev 6; MOLDE/GUIA/fixtures/RULES alinhados. Teste
novo com 6 casos (motor, porteira, preflight) pago RED→GREEN; regressão da
porteira nos testes existentes PROVADA pelo revisor independente (baseline
HEAD 10/10+2/2) e curada com `recall_nivel: 'N1'` nas fixtures, sem enfraquecer
a porteira. Nenhuma capability entra ou sai da matriz (37 ids); `spt-preflight`
(S10/S13) e `spt-kit` ganham detalhe. Recibo `reavaliacao_recall_nivel_0061_20261209`.

## Reavaliação — ficha do motor da retomada no TOOLSBOOK (2026-12-09)

Delta sobre `39699f9`: `inspected` ganha `tools/pos-compactacao.py`; as
chamadas de `--render` e `--index` passam a gravar de verdade em
`TOOLSBOOK.md` e `TOOLSBOOK.index.md` (as anteriores absorviam o stdout; o
"byte-idêntico" era não-gravado, não projeção igual). A ficha
`pos-compactacao` aparece agora com 9 hits em `TOOLSBOOK.md` e 2 em
`TOOLSBOOK.index.md`; `--check` segue `structural_fresh`. Nenhuma capability
entra ou sai da matriz: os 37 ids e estados seguem iguais. Sem execução de
suíte neste corte (delta de livro e projeção; não toca
`src/tests/scripts/package`). Recibo
`reavaliacao_toolsbook_pos_compactacao_20261209`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Cobertura do livro | `inspected` lista `tools/pos-compactacao.py` | `TOOLSBOOK.json` |
| Projeção humana | `--render`/`--index` gravados de verdade; ficha com 9 hits no `.md` e 2 no `.index.md` | `TOOLSBOOK.md`, `TOOLSBOOK.index.md` |
| Frescor estrutural | `--check` = `structural_fresh` | `toolsbook.py --check TOOLSBOOK.json` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados | `CAPACITY.receipt.json` |

## Reavaliação — base de retomada 2C + ferramentas do playbook na versão dos templates novos (2026-12-09)

Delta sobre `bbd2b31`: (a) `tools/pos-compactacao.py` nasce como motor da
retomada pós-compactação geração 2C (lê combinados, demandas e o índice de
memórias do disco; recibo preenchido pela ferramenta, não pela sessão;
evidência em `evidencias/pos-compactacao/recibo-733425e9-2c-1796601450546.md`);
(b) `tools/playbook/generate-playbook.py` e `tools/playbook/judge-playbook.py`
passam à versão dos templates da `dex-playbook-entrada`, com sha256 do conteúdo
com fim de linha normalizado (CRLF -> LF; cura da classe ISSUE-LOCAL-0051) e
rebasing de links relativos de fonte em subpasta (ISSUE-LOCAL-0061);
(c) `tools/playbook/hooks/pre-commit` é preservado com +1 linha do drift gate
(`generate-playbook.py --check` ao fim); (d) `tools/playbook/playbook-sources.txt`
deixa de declarar `docs/PLAYBOOK-RULES.md`; (e) `principles/PRINCIPLES.md`
recebe o carimbo do dono de 2026-12-08; (f) as projeções `PLAYBOOK.md` e
`PLAYBOOK.index.json` são regeneradas. Nenhuma capability entra ou sai da
matriz: os 37 ids e estados seguem iguais. Sem execução de suíte neste corte
(o gate CAPACITY cobrou o par; a última medição viva segue a do corte 0060).
Recibo `reavaliacao_base_retomada_2c_playbook_20261209`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Retomada 2C | motor novo da retomada pós-compactação; recibo preenchido pela ferramenta | `tools/pos-compactacao.py`, `evidencias/pos-compactacao/` |
| Gerador/julgador do playbook | templates novos; sha por conteúdo com EOL normalizado; links rebasados | `tools/playbook/generate-playbook.py`, `tools/playbook/judge-playbook.py` |
| Hook do playbook | preservado, +1 linha do drift gate | `tools/playbook/hooks/pre-commit` |
| Fontes do playbook | `docs/PLAYBOOK-RULES.md` sai da lista | `tools/playbook/playbook-sources.txt` |
| Princípios | carimbo do dono de 2026-12-08 | `principles/PRINCIPLES.md` |
| Projeções | PLAYBOOK.md/index regenerados | `PLAYBOOK.md`, `PLAYBOOK.index.json` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados | `CAPACITY.receipt.json` |

## Reavaliação — porteira deriva o desafio só entre linhas elegíveis (2026-12-08, ISSUE-LOCAL-0060)

Delta sobre `8e8cca2`: a `linhaDesafio()` de `spt-kit/porteira-repertorio.mjs`
passa a considerar somente linhas com ≥ 20 caracteres aparados (o piso que o
verificador dex-testemunha aceita); antes derivava entre TODAS as não-vazias e
podia anunciar trecho curto que o verificador reprovaria — recibo inconvergível
por construção (caso real medido: trilho CRG 71dfe17f, desafio derivado
`## uv (reviewed)`, 16 chars; pós-cura o mesmo trilho deriva a linha 45/78 com
trecho de 99 chars). Índice sem linha elegível vira desafio `null` com NÃO
MEDIDO honesto. Teste novo `spt-kit/tests/porteira-desafio.test.mjs` (400
variantes + caso degenerado) prova RED→GREEN; as réplicas dos testes vitest
(`linhaDesafioFixture`, `desafioContador`) foram atualizadas ao contador
elegível (12/12 GREEN) e o wording da recusa da porteira passou de
`-nao-vazia` para `-elegivel`. Nenhuma capability entra ou sai da matriz: os
37 ids e estados seguem iguais. Suíte viva medida nesta janela:
`npx vitest run` → 109 arquivos, 1161 passed | 15 failed | 4 skipped (1180)
(log `.agents/TEMP/0060-porteira-desafio/suite-full.log`) — as 15 falhas são
de 3 arquivos de playbook (issue-0030, issue-0042/43, issue-local-0031) em
estado em voo de outra janela, fora do escopo deste corte; as 3 falhas de
porteira existentes antes eram réplicas stale e foram curadas neste corte.
Recibo `reavaliacao_porteira_desafio_0060_20261208`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Porteira `linhaDesafio()` | filtro de elegibilidade ≥ 20 chars; sem elegível → desafio `null` | `spt-kit/porteira-repertorio.mjs` l.273-282 |
| Propriedade | 400 variantes de trilho: nenhum trecho < 20; degenerado honesto | `spt-kit/tests/porteira-desafio.test.mjs` |
| Réplica dos testes | `linhaDesafioFixture`/`desafioContador` espelham o contador elegível | `tests/spt-kit-porteira-repertorio.test.ts` · `tests/spt-kit-porteira-paridade-off-by-one.test.ts` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados — sem re-foto | `tests/capacity-receipt.test.ts` |

## Reavaliação — frente C: ajudas anunciam as flags e rota --espec (2026-12-06, ISSUE-LOCAL-0048/0047)

Delta sobre `211c948`: (a) ISSUE-LOCAL-0048 — `scripts/smoke-mcp-tools.mjs` e
`scripts/audit-canonical-sync.mjs` passam a anunciar em `--help`/`--schema`/
`--usage` todas as flags que o parser lê, inclusive `--local-only` no audit e
`--mcp-json`/`--config-toml`/`--server`/`--audit-config-toml`/`--flow-smoke`/
`--require-memory-v2`/`--audit-only`/`--fail-on-config-conflict` no smoke;
(b) ISSUE-LOCAL-0047 — `tools/mutacao-amostra.py` ganha a rota `--espec`
(lote `{nome, arquivo, alvo, novo, vezes}` em qualquer arquivo de texto) com as
invariantes I1 contagem conferida antes de mutar, I2 restauração em `finally`,
I3 sha pós-lote conferido e I4 SOBREVIVEU nunca é ok (exit 0 = todos PEGARAM,
1 = houve SOBREVIVENTE, 2 = INVALIDO/guarda); (c) `TOOLSBOOK.json` migra ao
contrato v3 com `corte` declarado (dono, prazo, motivo) e as três fichas
tocadas re-ancoradas por sha256. Nenhuma capability entra ou sai da matriz: os
37 ids e estados seguem iguais. Suíte viva medida nesta janela: `npx vitest run`
→ 109 arquivos, 1175 passed | 4 skipped (1179), exit 0 (log
`.agents/TMP/fechamento-cf/suite-full.log`). Recibo
`reavaliacao_frente_c_ajudas_espec_20261206`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Tríade do audit | anuncia `--local-only`, flag que o parser lê | `scripts/audit-canonical-sync.mjs` |
| Tríade do smoke | anuncia todas as flags do parser (config, flow, audit) | `scripts/smoke-mcp-tools.mjs` |
| Rota `--espec` | lote textual com I1–I4 e exit tipado (0 PEGA, 1 SOBREVIVEU, 2 INVALIDO) | `tools/mutacao-amostra.py` |
| TOOLSBOOK v3 | `version: 3` + `corte` com dono/prazo/motivo; fichas re-ancoradas | `TOOLSBOOK.json`, `toolsbook.py --check` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados — sem re-foto de capability | `tests/capacity-receipt.test.ts` |

## Reavaliação — frente F: porteira anuncia a linha que confere (2026-12-06, ISSUE-LOCAL-0054)

Delta sobre `a931edf`: o modo `--desafio` de `spt-kit/porteira-repertorio.mjs`
passa a imprimir `linha_nao_vazia` em base 1 (`n + 1`), a mesma linha que o
modo `--conferir` exige; antes anunciava `n` (base 0) e o recibo gravado na
linha anunciada era recusado por off-by-one. O teste novo
`tests/spt-kit-porteira-paridade-off-by-one.test.ts` cobre a paridade do número
anunciado e o `--conferir` na linha anunciada. Nenhuma capability entra ou sai
da matriz: os 37 ids e estados seguem iguais. Suíte viva medida nesta janela:
`npx vitest run` → 109 arquivos, 1175 passed | 4 skipped (1179), exit 0 (log
`.agents/TMP/fechamento-cf/suite-full.log`). Recibo
`reavaliacao_frente_f_porteira_0054_20261206`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Porteira `--desafio` | número anunciado passa de `n` (0-based) para `n + 1` (1-based) | `spt-kit/porteira-repertorio.mjs` l.280 |
| Paridade | teste novo exige anúncio == linha que `--conferir` usa | `tests/spt-kit-porteira-paridade-off-by-one.test.ts` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados — sem re-foto de capability | `tests/capacity-receipt.test.ts` |

## Reavaliação — cura da ISSUE-LOCAL-0051: frescor do TOOLSBOOK lê o índice (2026-12-06)

Delta sobre `ecd5a96`: `tests/issue-0021-corte-d.test.ts` troca a leitura do
catálogo e dos blobs de `git show HEAD:<path>` por `git show :<path>` (índice),
para a trava de frescor do TOOLSBOOK não ler o HEAD no meio de um merge. A cura
acrescenta testes de integração de merge (HEAD antigo + índice novo), cartão
velho e staging parcial. Nenhuma capability entra ou sai da matriz: os 37 ids e
estados seguem iguais. Suíte viva medida nesta janela: `npx vitest run` →
108 arquivos, 1173 passed | 4 skipped (1177), exit 0, 254,17 s. Recibo
`reavaliacao_cura_0051_indice_20261206`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Frescor do TOOLSBOOK | leitura canônica passa a ser o índice (`:path`), não o HEAD | `tests/issue-0021-corte-d.test.ts` |
| Merge | teste simula HEAD antigo + índice novo e exige verde | `tests/issue-0021-corte-d.test.ts` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados — sem re-foto de capability | `tests/capacity-receipt.test.ts` |

## Reavaliação — allowlist R10 dos stubs de nascimento (2026-12-04)

Delta sobre `2bd0d40`: `tools/duplicacao-allowlist.json` registra a exceção R10 para o par
`stub-verificador.py:main` × `verificar-recibo.py:main` — os dois stubs das fixtures de
nascimento simulam o mesmo verificador `dex-testemunha` com comportamento idêntico e não são
duplicação de código de produção. Nenhuma capability entra ou sai da matriz: os 37 ids e
estados seguem iguais. Suíte viva reexecutada neste bloco; recibo
`reavaliacao_allowlist_r10_20261204`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Allowlist | par R10 versionado com motivo e data | `tools/duplicacao-allowlist.json` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados | `tests/capacity-receipt.test.ts` |

## Reavaliação — Trilho de nascimento SPT 0212 (2026-12-04)

Delta sobre `caedd55`: a frente 0212 tornou o check S13 da porteira de repertório
capaz de distinguir um Trilho em `RASCUNHO` de um Trilho que **nasce** com 3+
passos materiais. Entraram o schema `dex.spt.v3`, o `MOLDE`, as fixtures
`sem-trilho`/`trilho-pago` com verificador stub, a lógica em
`porteira-repertorio.mjs` + `preflight.mjs`, a suíte
`tests/spt-kit-porteira-nascimento.test.ts` e a porta de configuração do
workflow de manutenção. **Nenhuma capability nova entra na matriz**: as 37 ids e
os 37 `state` seguem idênticos ao receipt — o teste
`tests/capacity-receipt.test.ts` exige essa igualdade. Suíte viva nesta janela:
`npx vitest run` → 108 arquivos, 1170 passed | 4 skipped (1174), exit 0,
283,84 s. Recibo `reavaliacao_trilho_nascimento_spt_0212_261204`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Porteira S13 | modo de nascimento passa a cobrar Trilho para trabalho de 3+ passos | `spt-kit/porteira-repertorio.mjs`, `spt-kit/preflight.mjs` |
| Schema e molde | `dex.spt.v3` + `MOLDE.md` com YAML na linha 1 e `uncertainties >= 1` | `SCHEMA/dex.spt.v3.schm.md`, `spt-kit/MOLDE.md` |
| Fixtures | casos `sem-trilho` e `trilho-pago` com verificador stub | `spt-kit/fixtures/nascimento/` |
| Suíte | 15 casos novos; repo 108/1170\|4 (1174) exit 0 | `tests/spt-kit-porteira-nascimento.test.ts`, `npx vitest run` |
| Matriz CAPACITY | 37 capabilities, mesmos ids e estados — sem re-foto de capability | `tests/capacity-receipt.test.ts` |

## Reavaliação — matriz humana de CAP-37 (2026-11-30)

Delta sobre `f2d8655`: a capability `CAP-37` entrou no
`CAPACITY.receipt.json`, mas faltou a linha correspondente na matriz humana
deste `CAPACITY.md`. O CI do run `46398938473` reprovou em
`tests/capacity-receipt.test.ts` (IDs e `state` do receipt devem ser iguais aos
da matriz). Cura: linha `| CAP-37 | … | **parcial** | … |` adicionada.
Recibo `reavaliacao_matriz_cap37_261130`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Matriz humana | linha `CAP-37` no estado `parcial` | `CAPACITY.md` (tabela de capabilities) |
| Prova | teste de consistência receipt × matriz verde | `npx vitest run tests/capacity-receipt.test.ts` |

## Reavaliação — regen PLAYBOOK pós-tropeços da auditoria (2026-11-30)

Delta sobre `90a70b8`: a projeção PLAYBOOK foi regenerada porque
`.agents/napkin.md` (fonte declarada, não versionada) recebeu os 3 tropeços da
sessão de auditoria — `workflow_dispatch` pré-merge exige o arquivo na branch
default; `gh api` sem `--slurp` subestima contagem; receita `slurp` + `flatten`.
Sem mudança de código/teste. Recibo `reavaliacao_playbook_pos_napkin_auditoria_261130`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| PLAYBOOK | projeção regenerada byte-a-byte das fontes | `generate-playbook.py --write` (2 regras, 11 não decodificadas) |
| Código/teste | inalterados; suíte 1155 \| 4 (1159) permanece | `npx vitest run` no commit anterior |

## Reavaliação — automação de auditoria semanal do GitHub (2026-11-30)

Delta sobre `9aaa3e8`: nasce o workflow `Auditoria semanal` com dois scripts
determinísticos em `.github/scripts/`. Escopo: medir as 7 frentes do GitHub
(repositório/branches, PRs, issues, Actions, timeline via notificações,
segurança read-only, drift local × remoto), publicar o relatório como artifact
e escrever **uma única issue** de auditoria (comenta se já existir aberta;
nunca abre uma por semana). O agendamento é segunda 07:00 em
America/Sao_Paulo — cron `0 10 * * 1` (07:00 + 3h = 10:00 UTC; sem horário de
verão). `src/`, `tests/`, `scripts/`, `tools/` e `package.json` **intocados**;
nenhuma capacidade MCP mudou. Recibo
`reavaliacao_auditoria_semanal_github_261130`; capability nova `CAP-37`
declarada `parcial`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Coleta | `gh` + `jq`; coleta obrigatória que falha aborta com exit ≠ 0 (fail-closed); item sem permissão vira seção `NAO MEDIDO` | `.github/scripts/auditoria-semanal.sh` |
| Publicação | artifact `relatorio/` + issue única por título; segunda execução comenta, não duplica | `.github/scripts/publicar-auditoria.sh` |
| Agendamento | `schedule: 0 10 * * 1` + `workflow_dispatch`; permissões mínimas (`contents: read`, `issues: write`, `actions: read`, `pull-requests: read`, `security-events: read`) | `.github/workflows/auditoria-semanal.yml` |
| Sintaxe | `bash -n` exit 0 nos dois scripts; YAML carrega com o cron e as permissões esperados | sessão (2026-11-30) |
| Suíte | 107 arquivos, 1155 passed \| 4 skipped (1159), exit 0, 194 s | `npx vitest run` |
| Limite | execução real por `workflow_dispatch` só é aceita com o workflow na branch default: prova completa depende do merge (decisão do dono) | limitação declarada |

## Reavaliação — documentação de record/replay no fiscal (2026-11-30, issue #54)

Delta sobre `6155bb9`: `scripts/validate-flow-engine-boundary.mjs` passa a
declarar, em `--schema` (chave `record_replay`) e em `--help`, que record/replay
é API JS (cwd + chamada da API), não flag CLI — alinhando a documentação ao
contrato que removeu `--cwd` (#38). Só documentação: nenhuma regra de validação
mudou. Sha da fonte atualizado na ficha do TOOLSBOOK. Recibo
`reavaliacao_issue54_record_replay_261130`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Fiscal do motor | `--schema` e `--help` passam a responder a pergunta de record/replay | `node scripts/validate-flow-engine-boundary.mjs --schema` (chave presente) e `--help` |
| Regra de validação | inalterada | os 7 arquivos de teste que tocam o fiscal |
| TOOLSBOOK | sha da fonte atualizado | `--check` exit 0 |

## Reavaliação — gate de tipos no pre-commit (2026-11-30)

Delta sobre `186b71a`: `tools/playbook/hooks/pre-commit` ganha o TYPES-DRIFT
GATE — `npm run check:types` fail-closed, antes dos gates lentos, com escape
declarado `TYPES_CHECK_SKIP=1`. Causa: o typecheck não rodava no commit;
`c17daf4` (S13) entrou com 11 erros TS2322 e só o CI viu (run 46376370151),
mesma classe do `dcd05f0`, emendado em `af8b3fb`. Custo medido do passo:
4,7 s. `src/flow-engine.ts` INTOCADO. Recibo
`reavaliacao_gate_tipos_precommit_261130`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Gate de commit | commit com tipo quebrado passa a ser ABORTADO; commit verde segue; repositório sem script `check:types` recebe aviso de não aplicável (fixture mínima não quebra) | prova RED: commit-controlado com erro de tipo abortado pelo gate; GREEN: commit real passa; `tests/issue-0021-corte-c` 10/10 e os 3 testes que tocam o hook 78/78 |
| Demais gates | inalterados | hook anterior preservado, só com o bloco novo |
| TOOLSBOOK | sha do hook atualizado nas 3 fichas que o citam | `--check` exit 0 |
| PLAYBOOK | regenerado no commit seguinte ao do gate, porque o `ACTIVE.md` mudou depois | `--check` FRESCO |

## Reavaliação — tipos da porteira S13 (2026-11-30)

Delta sobre `d2fbb3e`: `tests/spt-kit-porteira-repertorio.test.ts` recebe o tipo
local `Testemunha` e `testemunhas: [] as Testemunha[]`. O `check:types` estava
vermelho no `main` desde o commit `c17daf4` (S13): `cumprido: { testemunhas: [] }`
era inferido como `never[]` e as atribuições de testemunhas reprovavam com
TS2322; o CI do `d2fbb3e` (run 46376370151) caiu exatamente nesse passo. Sem
mudança de comportamento de produto. Recibo
`reavaliacao_tipos_porteira_s13_261130`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Tipos | `npm run check:types` exit 0 (antes: 11 erros TS2322) | `npm run check:types` |
| Porteira S13 | os 10 testes continuam passando | `npx vitest run tests/spt-kit-porteira-repertorio.test.ts` |

## Reavaliação — renome sprinter → paula-planeja-spt (2026-11-30)

Delta sobre `d2fbb3e`: renomeação determinística do identificador do agente de
planejamento, por ordem direta do dono em período de transição. Tocou 4 arquivos
de `src/` (`domain.ts`, `verdict-fiscal-policy.ts`, `spt-path-diagnostics.ts`,
`server.ts`), 7 de `tests/`, `AGENTS.md`, `README.md`, 3 documentos, 5 fixtures
do `spt-kit`, `TOOLSBOOK.json` (3 `owner`) e as projeções regeneradas; também
corrigido o sha da fonte `spt-kit/preflight.mjs`, que estava stale desde o
commit S13. Sem mudança de regra: o valor `paula-planeja-spt` substitui o antigo
nos mesmos lugares. `src/flow-engine.ts` INTOCADO. Recibo
`reavaliacao_renome_sprinter_paula_planeja_261130`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CAP-13 / cooperação fiscal | nome do cooperador de planejamento atualizado nas listas e na condição; comportamento igual | testes alvo verdes; `npm run check` no commit |
| Diagnóstico de `spt_path` | `owner` das mensagens passa a `paula-planeja-spt` | testes de diagnóstico verdes |
| TOOLSBOOK | 3 `owner` renomeados; sha de `spt-kit/preflight.mjs` corrigido (stale do S13) | `toolsbook.py --check` exit 0 |
| Histórico | `CHANGELOG.md`, `CAPACITY*.json` e ledger de runtime preservam o nome antigo onde ele é o objeto da frase | exclusão declarada no Trilho `2026-11-30-renome-sprinter-paula-planeja-spt` |

Entrega em dois commits: `6fe89f3` (cura de tipos da porteira S13, pré-requisito
do `check:types`) e este (o renome em si). O `npm run check` completo foi medido
na árvore dos dois juntos: 107 arquivos, 1155 aprovados, 4 pulados, exit 0.

## Reavaliação — metadado de revisão dos princípios (2026-11-30)

Delta sobre `c17daf4`: só metadados de revisão, nos dois lados. O P12 entrou em
`81972ee` (25/11; revisão de 24/11) sem atualizar os campos que o
`PRINCIPLES_SYNC_CONTRACT` exige: `Principles-Revision`/`Last-Updated` em
`PRINCIPLES.md` e `principles_revision`/`updated_at` em
`operational-contract.json` continuavam `2026-08-23.1`/`2026-08-23`. Foram
atualizados para `2026-11-24.1`/`2026-11-24`, com `numeric_version` 11 → 12
(convenção observada no histórico). Nenhum arquivo de `src/`, `tests/` ou
`scripts/` tocado. Recibo `reavaliacao_metadado_revisao_principios_261130`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| 36 capacidades | inalteradas: metadado de documentação, sem mudança de regra | `npm run audit:canonical` exit 0 com os 4 pares iguais; os dois JSON parseiam |
| Playbook | em dia | `generate-playbook.py --repo . --check`: FRESCO |

## Reavaliação — porteira de repertório S13 no spt-kit (2026-11-28)

> Delta sobre `125a7bc`. TOCA `spt-kit/` (porteira nova + S13 no preflight + RULES/GUIA) e `tests/` (+1 suíte). `src/` INTOCADO.

| Superfície | Delta observado | Evidência |
|---|---|---|
| spt-kit | `porteira-repertorio.mjs` (triade, --molde/--desafio/--conferir) + check S13 no preflight (banner S00..S13) | spt-kit/porteira-repertorio.mjs, spt-kit/preflight.mjs |
| Cobrança | recibo `dex.repertorio.spt.v1` por `trilho_sha256`, cobrado fora de RASCUNHO; kit parcial = nota (#51) | ISSUE-LOCAL-0157 do registry (GO do dono 261128) |
| Suíte | porteira 10/10; banner+paridade+porteira 26/26; `npm run check` exit 0 | tests/spt-kit-porteira-repertorio.test.ts |

## Reavaliação — união da cura do prefixo ao main (2026-11-25)

Delta sobre `81972ee`: merge do ramo `prefixo-artefato-review-red-261125`
(cabeça `c498ce3`, com GO do dono), sem conflito. Código:
`src/memory/mining-policy.ts` e `src/verdict-learning.ts`; testes:
`tests/mining-policy.test.ts` e `tests/verdict-learning-filter.test.ts`.
`PLAYBOOK.md` e `PLAYBOOK.index.json` regenerados porque a fonte
`.agents/PLAN-TASKS/ACTIVE.md` mudou (só a soma da fonte e a revisão geral; as
2 regras continuam iguais). `src/flow-engine.ts` INTOCADO. Recibo
`reavaliacao_merge_cura_prefixo_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CAP-13 resolução de candidatos de memória | alterada pela cura (ver a entrada da cura abaixo); a união não acrescenta mudança | `tests/mining-policy.test.ts` e `tests/verdict-learning-filter.test.ts` |
| Suíte e tipos | sem regressão | medido no ramo (`c498ce3`): `npm run check` exit 0, 106 arquivos, 1145 aprovados, 4 pulados; a trava do merge mede de novo a árvore unida |
| Playbook | em dia | `generate-playbook.py --repo . --check`: FRESCO |

## Reavaliação — cura do prefixo "Artefato de review para consulta" (2026-11-25)

Delta sobre `df4279c` (ramo `prefixo-artefato-review-red-261125`):
`src/memory/mining-policy.ts` (chave nova `artefatoReviewConsulta` em
`VERDICT_BOOKKEEPING_PREFIX`), `src/verdict-learning.ts` (usa a constante) e
`tests/verdict-learning-filter.test.ts` (teste do registro preservado). O
filtro `isBookkeepingNugget` não mudou: já montava a lista a partir da
constante. `src/flow-engine.ts` INTOCADO. Recibo
`reavaliacao_cura_prefixo_artefato_review_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CAP-13 resolução de candidatos de memória | **alterada:** o caminho do artefato de review deixa de virar candidato de memória, cru e embrulhado pela promoção; o registro segue no parking_lot do veredito | os 3 testes do RED passam (`tests/mining-policy.test.ts` 15/15); `tests/verdict-learning-filter.test.ts` 2/2; mutação da chave → 4 testes falham, restaurada → 17/17 |
| Fonte única do prefixo | o texto aparece 1 vez em `src/` | `rg -n -F "Artefato de review para consulta" src`: 1 linha, em `src/memory/mining-policy.ts` |
| Suíte e tipos | sem regressão | `npm run check` exit 0 na árvore deste commit: 106 arquivos, 1145 aprovados, 4 pulados; build e tipos sem erro |

## Reavaliação — união do main (P12) ao ramo do prefixo (2026-11-25)

Delta sobre `72cb244`: só documentação vinda do main (`81972ee`):
`principles/PRINCIPLES.md` com o P12, PLAYBOOK regenerado e CHANGELOG.
Conflito em `CAPACITY.md` e `CAPACITY.receipt.json`, resolvido mantendo as
duas entradas. Nenhum arquivo de `src/`, `tests/` ou `scripts/` entra neste
commit. Recibo `reavaliacao_uniao_main_no_ramo_prefixo_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| 36 capacidades | inalteradas por este commit | `npm run check` exit 0 na árvore unida, medido com a cura do prefixo ainda por commitar no ramo (os números já incluem a cura): 106 arquivos, 1145 aprovados, 4 pulados |
| Playbook | em dia | `generate-playbook.py --repo . --check`: FRESCO |

## Reavaliação — RED do prefixo "Artefato de review para consulta" (2026-11-25)

Delta sobre `f42be47` (ramo `prefixo-artefato-review-red-261125`): só
`tests/mining-policy.test.ts`. Três expectativas novas pedem que o caminho do
artefato de review seja tratado como registro operacional (bookkeeping) e não
vire candidato de memória, cru e embrulhado pela promoção; a expectativa antiga
que pedia o contrário foi invertida. **Suíte VERMELHA de propósito neste
commit** (3 falham, 12 passam no arquivo): é o RED que a mudança de
comportamento exige. A cura (o prefixo passar à fonte dona
`VERDICT_BOOKKEEPING_PREFIX`) ainda não foi escrita. Recibo
`reavaliacao_red_prefixo_artefato_review_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CAP-13 resolução de candidatos de memória | só o teste muda de expectativa; o código segue igual e o caminho do artefato de review ainda vira candidato | `npx vitest run tests/mining-policy.test.ts`: 3 falham, 12 passam |
| Demais superfícies | inalteradas | nenhum arquivo de `src/` tocado |

## Reavaliação — PRINCIPLES com o P12 e PLAYBOOK regenerado (2026-11-25)

Delta sobre `f42be47`: só documentação. `principles/PRINCIPLES.md` recebe o
P12 (46 linhas: 1 na lista de frases e a seção nova) e fica idêntico ao
global `~/.agents/memories/principles/PRINCIPLES.md` (562 linhas cada).
`PLAYBOOK.md` e `PLAYBOOK.index.json` regenerados porque a fonte
`.agents/PLAN-TASKS/ACTIVE.md` mudou (só a soma da fonte e a revisão geral; as
2 regras continuam iguais). Nenhum arquivo de `src/`, `tests/` ou `scripts/`
tocado. Recibo `reavaliacao_principles_p12_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| 36 capacidades | inalteradas: mudança só de documentação | `npm run check` completo exit 0 com o P12 aplicado (medido antes da regeneração do PLAYBOOK): auditoria canônica, motor, capacidade, build, tipos e suíte com 106 arquivos, 1144 aprovados, 4 pulados |
| Playbook | projeção em dia | `generate-playbook.py --repo . --check`: FRESCO |

## Reavaliação — união da onda 1 do untangle rodada 2 ao main (2026-11-25)

Delta sobre `32750e0`: merge do ramo `untangle-onda1-261125` (commit `e13d150`)
por cima do PR 58. Nenhum arquivo de código além dos da onda 1:
`src/memory/memory-store.ts`, `src/memory/mining-policy.ts`,
`src/memory/parking-lot.ts` e `src/verdict-learning.ts`, mais 7 arquivos de
teste e 1 novo. Conflito só em `CAPACITY.md`, `CAPACITY.receipt.json` e
`CHANGELOG.md`: resolvido mantendo as entradas dos dois lados (PR 58 e onda 1)
e acrescentando esta. `src/flow-engine.ts` INTOCADO. Recibo
`reavaliacao_merge_untangle_onda1_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CAP-10 segredo rejeitado antes de persistir | alterada pela onda 1 (redação de chave pela fonte dona); a união não acrescenta mudança | `tests/memory-store-redaction.test.ts`; entrada da onda 1 abaixo |
| CAP-13 resolução de candidatos de memória | inalterada na união; prefixos com uma fonte só (entrada da onda 1) | `tests/mining-policy.test.ts` |
| Superfícies do PR 58 (#55–#57) | inalteradas: a onda 1 não toca os arquivos do PR 58 | diff da união limitado aos 14 arquivos da onda 1 |
| Suíte na árvore unida | 106 arquivos, 1144 aprovados, 4 pulados (main antes da união: 105, 1140, 4) | `npm test` exit 0 |
| Projeção do PLAYBOOK | regenerada: a fonte `.agents/napkin.md` mudou (nota sobre a trava de merge); só a soma da fonte e a revisão geral mudam, as 2 regras continuam iguais | `generate-playbook.py --repo . --check` exit 0; diff de 2 linhas por arquivo |
| Build e tipos | sem erro | `npm run build` e `npm run check:types` exit 0 |

## Reavaliação — correções da auditoria #55–#57 (2026-11-25)

Delta sobre `6f08943`. O schema de `canonical-pairs` continua disponível
por caminho direto e por junção e os importadores emitem os próprios
schemas. `validate-spt` descreve a comparação normalizada da CLI, coberta
por teste com servidor real. No Playbook, produtor e consumidor continuam
com modos próprios. O consumidor agora verifica os hashes das fontes
enviadas, preservando as duas projeções.

O TOOLSBOOK mantém a referência externa do Everything, cuja fonte global
fica fora do clone.

Validação focada no Windows: três regressões falharam antes das correções e
41 testes passaram depois, em seis suítes. As 36 capacidades já
inventariadas permanecem. Recibo `reavaliacao_issues_55_57_261125`.

## Reavaliação — Untangle rodada 2, onda 1: redação de segredo pela fonte dona, prefixos em uma só fonte, testes com âncora (2026-11-25)

Delta sobre `6f08943` (ramo `untangle-onda1-261125`, fora do `main` até GO):
`src/memory/memory-store.ts` (redação por chave usa `isSecretKeyName` da fonte
dona), `src/memory/mining-policy.ts` (passa a exportar
`PARKING_PROMOTION_PREFIX`, `PARKING_ONLY_PATTERN` e
`VERDICT_BOOKKEEPING_PREFIX`; o filtro deriva a lista dela),
`src/memory/parking-lot.ts` e `src/verdict-learning.ts` (importam as
constantes); 7 arquivos de teste e 1 novo. `src/flow-engine.ts` INTOCADO
(`check:flow-engine`: `no-change-signal`). Receipt
`reavaliacao_untangle_rodada2_onda1_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| CAP-10 segredo rejeitado antes de persistir | **alterada:** o runtime de memória redigia chaves por regex privada mais estreita que a dona; `credential`, `private_key`, `client_credentials`, `PRIVATE-KEY` não eram redigidas nos streams `recalls`/`hooks`/`candidates`/`parking-lot`. Agora segue `SECRET_KEY_PATTERN`. | `npx vitest run tests/memory-store-redaction.test.ts`: RED 4 de 5 antes da cura (controle positivo `token` passava), GREEN depois |
| CAP-13 resolução de candidatos de memória | inalterada em comportamento; prefixos de promoção e de bookkeeping passam a ter uma fonte só | `tests/mining-policy.test.ts`, `tests/verdict-learning-filter.test.ts` verdes |
| CAP-04 retorno sem salto para frente | teste T-HARD-P1 tinha a asserção central em bloco que nunca rodava; reescrito | mutação (delete do gate desligado) → vermelho |
| Suíte | 106 arquivos, 1140 aprovados, 4 pulados (antes: 105, 1136, 4) — +5 do teste novo, −1 teste de medição sem consumidor | `npm test` exit 0 |
| Tipos e compilação | sem erro | `npm run build` e `npm run check:types` exit 0 |

Fora desta onda (declarado no Trilho e no `.agents/UNTANGLE-LOG.md`):
utilitários duplicados U1-U9, casos especiais do motor E1-E9, testes T6, T7,
T12 e T13.

## Reavaliação — fechamento da janela 261125 (2026-11-25)

Delta sobre `65ef302`: SÓ a projeção do PLAYBOOK (`PLAYBOOK.md`,
`PLAYBOOK.index.json`), regenerada porque `.agents/PLAN-TASKS/ACTIVE.md` e o
`INDEX.md` dos Trilhos mudaram — o Trilho E1 entrou como próximo passo e a
frase "flow 6464 ativo" saiu. `src/`, `tests/`, `scripts/`, `tools/` INTOCADOS
(camping NOT_APPLICABLE). Nenhuma capacidade nova, alterada ou removida: as
36 capacidades do recibo anterior continuam valendo. Sem mudança de
código/teste; a suíte NÃO foi rodada neste delta (nenhum arquivo de código
entrou). Receipt `reavaliacao_fechamento_janela_261125`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| PLAYBOOK | regen a partir das fontes novas; 2 regras, 0 itens runbook | `generate-playbook.py --repo . --check` → FRESCO no hook do commit |

## Reavaliação — régua de projeto e regra de publicação versionada (2026-11-23)

Delta sobre `af6ddd7`: SÓ documentação e `.gitignore` — `src/`, `tests/`,
`scripts/`, `tools/` INTOCADOS (camping NOT_APPLICABLE). Nasce a régua de
projeto `docs/regua-projeto.md` (candidata; molde `regua-projeto-casa` v1 da
skill global; fiscal 1.2.0). A regra de "documentação publicada" passa a
exigir que o Git leve o documento, conferida por `git ls-files
--error-unmatch` e `git cat-file -e HEAD:` (só código 0 conta), em três
superfícies. Exceções nomeadas no `.gitignore`: `!docs/regua-projeto.md`; por
decisão do dono, `!docs/adr/` + `!docs/adr/**` e `!/INDEX.md`. O link
`(INDEX.md)` de `docs/PLAYBOOK-RULES.md` virou caminho (a projeção copia links
sem rebasar para a raiz — registry ISSUE-LOCAL-0061). Sem mudança de
código/teste; a suíte de testes NÃO foi rodada neste delta (os arquivos de
teste do Trilho E ficam fora deste commit). Receipt
`reavaliacao_regua_projeto_publicado_versionado_261123`.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Links no clone | árvore pós-commit (índice temporário, repositório novo): 100 links locais nos 72 `.md` rastreados, 0 quebrados (no clone do `af6ddd7`: 3 de 100) | auditoria em clone limpo; ISSUE-LOCAL-0050 |
| Fiscal da régua | `forma_ok`, 0 achados de forma, `git_leva: sim`, dentro da árvore pós-commit | check-regua-projeto.py 1.2.0 (43 testes; reversão da suíte: 6 falhas contra a versão anterior) |
| PLAYBOOK | regen com o item 3 da regra de publicação e sem o link quebrado | generate-playbook.py --check FRESCO |

## Reavaliação — Trilho R: disputa de lock lida como disputa e ajuda de CLI casada com o parser (GitHub #46, #47) (2026-11-23)

Delta: `src/store.ts` — `withFlowLock`: (1) tentativa `EEXIST` no meio da
sequência zera `epermEnoentRounds` (disputa comprovada interrompe a contagem de
permissão negada); (2) `EPERM` na LEITURA do lock durante a aquisição (o outro
titular remove o arquivo entre o `lstat` e o `readFile`; o Windows devolve
EPERM no open com remoção pendente) repete com a pausa de 10 ms da disputa
clássica em vez de virar erro fatal. Permissão real na criação segue falhando
rápido (limite 3; os its de `tests/store-lock-eperm.test.ts` não mudaram).
Cabeçalhos `--usage`/`--schema` alinhados ao parser, parsers intocados:
`scripts/record-goal-progress.mjs`, `tools/playbook/judge-playbook.py`,
`tools/test-symbol-coverage.py` e as três baratas irmãs da varredura semântica
uso × parser (`scripts/check-capacity.mjs`, `scripts/render-ppirtv-phase.mjs`,
`scripts/validate-flow-engine-boundary.mjs`). Fichas do TOOLSBOOK re-ancoradas
(sha do disco LF) e `how` corrigidos. Novos
`tests/issue-0046-lock-disputa-intercalada.test.ts` (2 its) e
`tests/issue-0047-ajuda-casa-parser.test.ts` (8 its). RED 6F|4C → GREEN 37/37
com `store-lock-eperm` e `meeting-outcome`; `check:types` exit 0; mutação de
sessão 6/6 PEGA (a M6 sobreviveu até o teste cobrar uso e schema separados).
`src/flow-engine.ts` intocado (camping NOT_APPLICABLE).
Receipt `reavaliacao_aud2_r_remanescentes_261123`.

## Reavaliação — emenda de tipos no teste do Trilho V (2026-11-23)

Delta: `tests/issue-0041-0045-fronteira-revisao-avaliada.test.ts` — o helper
`record` passa a devolver `Registro` (`Record<string, unknown> & { id }`) e o
parâmetro de selo do elo aceita `Record<string, unknown>`; dois erros de tipo
(TS2339 em `head_blob`, TS2353 em `parent_commit`) que o vitest não vê e o
`check:types` e o CI do commit `dcd05f0` acusaram. Sem mudança de
comportamento: 11/11 verdes nos dois arquivos; `check:types` exit 0.
Lição: typecheck e execução são provas distintas — rodar `npm run check:types`
logo depois de escrever teste em TypeScript.
Receipt `reavaliacao_emenda_tipos_trilho_v_261123`.

## Reavaliação — Trilho V: validador de fronteira (GitHub #41, #44, #45) (2026-11-23)

Delta: `scripts/validate-flow-engine-boundary.mjs` — `isGitTracked` ganhou o
parâmetro de revisão: em janela explícita (`--base`/`--head`) o gate da
declaração pergunta à árvore da revisão que fecha a janela; o record-check à
árvore do commit que selou o record (HEAD sem selo); em stage segue o índice.
Destino de redirecionamento precisa estar versionado (record-check em HEAD;
diff do ledger pela revisão da janela). Busca da cadeia de trás para frente a
partir do record que fecha a janela. O teste da #35 deixou de consagrar o
defeito. Novo `tests/issue-0041-0045-fronteira-revisao-avaliada.test.ts` (10
its, começa pela caracterização do ledger real). RED 5F|5P → GREEN 60/60 com
os vizinhos; mutação de sessão 4/4 PEGA. Medição antes: 85 evidências de
records selados na árvore do commit; 12 redirecionamentos com destino em HEAD.
`src/` intocado.
Receipt `reavaliacao_aud2_v_validador_fronteira_261123`.

## Reavaliação — Trilho K: forma do SPT v3 (GitHub #48 a #53) (2026-11-23)

Delta: `spt-kit/preflight.mjs` — quando `dist/spt-contract.js` está ao lado do
kit, o preflight pergunta ao motor (`parseSptDocument`) e reporta cada
rejeição como S10 com rota (paridade; fecha a classe da #51); rota própria
para motor anterior ao bloco `abertura` (#49); sem o build, imprime a nota de
paridade desligada; S11 aceita separador do shell colado (#50).
`templates/SPEC-PLAN-TASKS.template.md` e `docs/guides/MCP_AGENT_QUICKSTART.md`
ganham o bloco `abertura` (#48); `spt-kit/GUIA.md` publica a capacidade exigida
e a ordem de atualização; `spt-kit/RULES.md` (R9 e S10);
`docs/architecture/FLOW_ENGINE_EVOLUTION.md` alinhado ao ledger (#53);
`tests/issue-r19-abertura.test.ts` com fixtures em YAML válido (#52). Novos:
`tests/issue-0048-0053-forma-spt-paridade.test.ts` (14 its) e a fixture
versionada `spt-kit/fixtures/trilho-valido-v3.md`. RED 9F|4P → GREEN 31/31;
mutação de sessão 9/9 PEGA (5 arquivos restaurados byte a byte). `src/`
intocado (sem camping).
Receipt `reavaliacao_aud2_k_forma_spt_v3_261123`.

## Reavaliação — Trilho P: gerador do Playbook (GitHub #42 + #43 + ISSUE-LOCAL-0031) (2026-11-23)

Delta: `tools/playbook/generate-playbook.py` — `resolve_sources` só marca
ausente a fonte DECLARADA (manifesto ou `--sources`); `projecoes_ausentes()`
exige o par recebido em `--check` e `--check-sent`; parser reorganizado em
funções puras (`tokens_of`, `locator_of`, `gatilho_of`, `extrato_of`,
`dedupe_rules`) — token só nomeia regra por declaração. Projeção do repo
regenerada: 2 regras + 11 seções não decodificadas (antes 9 + 4). Testes
novos: `tests/issue-0042-0043-playbook-consumidor.test.ts` (4 its) e
`tests/issue-local-0031-playbook-parser.test.ts` (10 its). RED 11F|3P →
GREEN 18/18 (com o 0030); mutação de sessão 7/7 PEGA (gerador restaurado
byte a byte, sha `fc539327…`). Fichas do TOOLSBOOK: `generate-playbook`
re-ancorada. `src/` intocado (sem camping).
Receipt `reavaliacao_aud2_p_playbook_gerador_261123`.

## Reavaliação — regen PLAYBOOK pós-TRACKER 0030 (2026-11-22)

Projeção regenerada no fechamento do 0030 (fontes `.agents` atualizadas:
PLAN-TASKS/ACTIVE com Trilho 0030 CONCLUÍDO + checklist do Trilho marcado).
Sem mudança de código/teste. Receipt `reavaliacao_playbook_pos_0030_261122`.

## Reavaliação — TRACKER 0030 modo consumidor do PLAYBOOK no clone (2026-11-22)

Delta: tools/playbook/generate-playbook.py (resolve_sources devolve
declaradas+ausentes; collect propaga; main ramifica MODO CONSUMIDOR) +
tests/issue-0030-playbook-clone-consumidor.test.ts NOVA (4 its; fixture
clone limpo real). No clone do destinatário: --check exit 0 c/ aviso
nomeando fontes ausentes (hook destrava commit de terceiro), --write RECUSA
exit 2 preservando byte-a-byte a projeção (degradava 9→2), --check-sent
coerente; projeto fonte idêntico (drift real segue exit 2; repo FRESCO
9 regras). RED 2F|2P → GREEN 4/4; mutação (guarda desligada) PEGA 2
vermelhos, restaurada por bytes. Trilho born-with bloco abertura (1ª prova
viva do S12). Receipt `reavaliacao_0030_playbook_modo_consumidor_261122`.

## Reavaliação — emenda CI R19: sha canônico da ficha spt-preflight (2026-11-22)

Delta da emenda: spt-kit/preflight.mjs normalizado para LF no disco (disco ==
blob canônico do HEAD — um sha só nos dois gates) + TOOLSBOOK.json/md/index
com o sha completo REAL medido por comando (a cauda do sha anterior havia
sido digitada de cabeça; vacina número-só-depois-de-comando). P2-8 local
5/5; TOOLSBOOK --check 0 violações; sem mudança de lógica (EOL apenas).
Receipt `reavaliacao_emenda_ci_r19_sha_canonico_261122`.

## Reavaliação — R19 abertura obrigatória: S12 + warning no motor (2026-11-22)

Delta: transição compatível por alerta do dono — `abertura{contexto,ferramentas,mentor}`
opcional no zod (spt-contract.ts + domain.ts); ausência vira check
`spt_abertura_present=false` + WARNING `spt_v3.abertura ausente (R19)` em
`validateSpt` (DECISÃO em sptAberturaPresent/sptAberturaWarning em
spt-contract.ts; motor em cola pura — árvore, não remendo). Porta DURA de
criação: S12 do spt-kit/preflight (REQUIRED_FIELDS 22; banner S00..S12;
MOLDE com bloco; RULES S12 + SCHEMA rev 5, S09 re-ancorado). Camping:
EXCEPTION public_compatibility (CONTAIN bloqueado pela dívida aberta
FE-DEBT-007 — fora do escopo R19); selagem pós-commit honesta do
CORTE-B-PRIME (ae8b86f/c9a3196, blobs conferidos no git real). Prova da
compatibilidade: suíte completa com o campo opcional verde sem patch nenhum
nos helpers v3 (103→0); RED 3 its → GREEN; mutação dupla PEGA (3 vermelhos:
2×S12 + 1×warning) restaurada por bytes. Testes: issue-r19-abertura (3 its,
títulos regex-safe) + it motor em spt-contract-v3.
Receipt `reavaliacao_r19_abertura_obrigatoria_261122`.

## Reavaliação — regen PLAYBOOK pós-GRUPO auditoria 11/11 (2026-11-22)

Projeção regenerada no fechamento do grupo (fontes: frente H concluída).
UAT-1: A1+A2 medidos (check 1080|4; tools/list 32; diagnóstico que ensina);
A3 = janela própria. Receipt `reavaliacao_playbook_pos_grupo_auditoria_261122`.

## Reavaliação — regen PLAYBOOK pré-commit Frente H (2026-11-22)

Projeção regenerada ANTES do commit da Frente H (fonte editada na abertura:
Trilho frenteh + napkin UAT-1 + GATILHOS vivos). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pre_commit_frente_h_261122`.

## Reavaliação — Frente H #39: S11 por nomes completos (2026-11-22)

Delta: spt-kit/preflight.mjs (regex do S11 com boundary de fim de token —
`check:capacity`/`check:flow-engine` MANTÊM o diagnóstico; `check:types` e
`check` inteiro limpam) + tests/issue-0039 nova (5 casos: RED 2F|3P → GREEN
5/5; mutação PEGA) + ficha NOVA spt-preflight no TOOLSBOOK (R18). Motor
intocado (camping NOT_APPLICABLE — spt-kit/). Vizinho ppirtv-checkin.ts:236
avaliado e não mudado (heurística de visibilidade, contrato distinto).
Receipt `reavaliacao_frente_h_prefixo_capacity_261122`.

## Reavaliação — regen PLAYBOOK pós-Frente G (2026-11-22)

Projeção regenerada após o fechamento (fontes `.agents` atualizadas: napkin
5 tropeços frente G + decisão UAT por grupo grande + Trilho G CONCLUÍDO com
fila H=#39). Sem mudança de código/teste. Liberação final 10/10 issues da
auditoria pelas lentes teste-de-integração + sistema-e2e (selos documentais).
Receipt `reavaliacao_playbook_pos_frente_g_261122`.

## Reavaliação — Frente G #36+#37+#38: tríade honesta de CLIs (2026-11-22)

Delta: 6 scripts (.mjs) + tests/issue-0036-0037-0038 nova + TOOLSBOOK
re-ancorado. #36: `assertJsonParses` no ramo `--local-only` do
audit-canonical-sync (JSON ilegível reprova nomeando o arquivo; era só
size-check → exit 0 "passed"). #37: guard de entrypoint
(`pathToFileURL(argv[1]) === import.meta.url`) no bloco TRIADE-DOC do
canonical-pairs — o doc do módulo importado interceptava `--schema` dos
consumidores (audit/post-merge devolviam contrato alheio). #38: helps
alinhados AO PARSER REAL (validate-spt `--workspace/--spt-path`; record 7
flags; export `--flow-id`/`--out <arquivo>`; validador sem `--cwd`).
Python ×2 conferidos já-pagos. RED 7F|2P → GREEN 9/9; mutação 3 classes
PEGA 5F|4P. Motor intocado (camping NOT_APPLICABLE).
Receipt `reavaliacao_frente_g_triade_clis_261122`.

## Reavaliação — regen PLAYBOOK pós-Frente F (2026-11-22)

Projeção regenerada após o fechamento (flow 6167_0001 complete; fontes
`.agents` atualizadas: napkin tropeços frente F + PLAN-TASKS/ACTIVE com
Trilho F concluído e fila G=#36-#38). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pos_frente_f_261122`.

## Reavaliação — Frente F #33+#34: replay determinístico (2026-11-22)

Delta: validate-flow-engine-boundary (cwd no spawn --is-ancestor da selagem
l.989 — 1 token) + tests/issue-0033-0034 nova (RED #33: selo ancestral vira
CONSECUTIVE_EXCEPTION com processo fora do repo; #34 conferida JA-PAGA:
append posterior preserva recibo). Motor intocado (camping
NOT_APPLICABLE). RED→GREEN + mutação PEGA; suíte 1066|4 (1070).
Receipt `reavaliacao_frente_f_replay_determinismo_261122`.

## Reavaliação — regen PLAYBOOK pós-Frente D (2026-11-22)

Projeção regenerada após o fechamento (flow 6132_0001 complete; fontes
`.agents` atualizadas: napkin tropeços frente D + PLAN-TASKS/ACTIVE com
Trilho D concluído e fila F=#33+#34). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pos_frente_d_261122`.

## Reavaliação — ficha TOOLSBOOK do validador re-ancorada no blob HEAD (2026-11-22)

Adds do commit 0957c80 abortaram silenciosamente (TOOLSBOOK.index.json
inexistente com stderr engolido) — o commit saiu sem os TOOLSBOOK e o CI
ubuntu pegou o frescor P2-8 (ficha velha vs blob novo). Re-ancorada
c4cd94d6. Sem mudança de código/teste.
Receipt `reavaliacao_toolsbook_ficha_boundary_261122`.

## Reavaliação — regen PLAYBOOK pré-commit Frente D (2026-11-22)

Projeção regenerada ANTES do commit da Frente D (fonte editada na abertura:
PLAN-TASKS/ACTIVE com seção Em andamento do Trilho D). Sem mudança de
código/teste. Receipt `reavaliacao_playbook_pre_frente_d_261122`.

## Reavaliação — Frente D #35: versionabilidade REAL por índice do Git (2026-11-22)

Delta: validate-flow-engine-boundary (helper isGitTracked via ls-files
--error-unmatch reusando git() l.516; ramo EVIDENCE_NOT_VERSIONED novo no
record-check e no declaration gate gêmeo — presente no disco mas fora do
índice reprova) + tests/issue-0035 nova (3 janelas do motor: ignorado,
untracked, versionado). Motor intocado (camping NOT_APPLICABLE — scripts/).
RED -> GREEN + mutação helper return-true PEGA; suíte 1064|4 (1068).
Receipt `reavaliacao_frente_d_versionabilidade_261122`.

## Reavaliação — regen PLAYBOOK pós-Frente E (2026-11-22)

Projeção regenerada após o fechamento (flow 6100_0001 complete; fontes
`.agents` atualizadas: napkin tropeços frente E + PLAN-TASKS/ACTIVE com
Trilho E concluído e fila D=#35). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pos_frente_e_261122`.

## Reavaliação — Frente E #32: ENOENT entre EPERM e lstat vira retry limitado (2026-11-22)

Delta: store (withFlowLock — contador epermEnoentRounds consecutivo com
EPERM_ENOENT_LIMIT=3, continue no ENOENT do lstat do ramo EPERM, reset na
rodada com arquivo presente, message do EPERM original enriquecida com
MEETING_LOCK_EPERM_PERSISTENT preservando code) + tests/store-lock-eperm
+1 it (liberação ANTES da consulta) e controle persistente reescrito
(mockImplementation com restore em finally). Motor intocado (camping
NOT_APPLICABLE — check:flow-engine no-change-signal). RED 2/3→GREEN 3/3 +
mutação if(true) PEGA; suíte 1063|4 (1067). Receipt
`reavaliacao_frente_e_eperm_lstat_261122`.

## Reavaliação — regen PLAYBOOK pré-commit Frente E (2026-11-22)

Projeção regenerada ANTES do commit da Frente E (fonte editada na abertura
do bloco: napkin régua de abertura finders+CRG+o-arquiteto; ACTIVE com
Trilho E). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pre_frente_e_261122`.

## Reavaliação — regen PLAYBOOK pós-Frente B-2 (2026-11-22)

Projeção regenerada após o fechamento (flow 6064_0001 complete; fontes
`.agents` atualizadas: napkin tropeços frente B-2 + PLAN-TASKS/ACTIVE com
#32 PROMOVIDA). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pos_frente_b2_261122`.

## Reavaliação — Frente B-2 #31: atribuição parcial completável (2026-11-22)

Delta: review-scope-attribution (protectedReviewPaths filtra pendente
não-declarado via pendingReviewScopeForAttach + declaredReviewPaths; import)
+ tests/issue-0022 +2 its (receita da issue + controle legítimo). Motor
intocado (camping NOT_APPLICABLE). RED 9/10→GREEN 10/10 + mutação PEGA;
suíte 1062|4 (1066). Receipt `reavaliacao_frente_b2_atribuicao_parcial_261122`.

## Reavaliação — regen PLAYBOOK pós-Frente C (2026-11-22)

Projeção regenerada após o fechamento (flow 6028_0001 complete; fontes
`.agents` atualizadas: napkin tropeços frente C + PLAN-TASKS/ACTIVE fila
B-2=#31). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pos_frente_c_261122`.

## Reavaliação — Frente C #30: anchors distintos p/ prefixo comum >64 (2026-11-22)

Delta: memory/mining-policy (memoryAnchor slug>64 → 56+sha7 determinístico;
import node:crypto) + tests/memory-writer +3 its (colisão RED→GREEN,
idempotência, título curto). Writer/motor intocados (camping
NOT_APPLICABLE). RED 5/6→GREEN 6/6 + mutação PEGA; suíte 1060|4 (1064).
Ressalva: transição de títulos longos da era do bug (duplicata 1x p/
consciencia-memorias). Receipt `reavaliacao_frente_c_anchor_colisao_261122`.

## Reavaliação — emenda timeout it janela viva replay (2026-11-22)

CI windows do a1ef0c8 (run 44975462717) mediu 16.8s > 15s default no it de
janela viva (6 elos; merge-base por record selado). Emenda: teto declarado
60s no it — determinístico, não flaky-tolerado. Apenas tests/.
Receipt `reavaliacao_emenda_timeout_janela_261122`.

## Reavaliação — regen PLAYBOOK pós-Frente B + selagem ledger (2026-11-22)

Projeção regenerada após o fechamento (flow 5987_0001 complete; fontes
`.agents` atualizadas: napkin tropeços frente B + PLAN-TASKS/ACTIVE fila C).
Selo do record CONTAIN FE-2026-11-22-FRENTE-B gravado no ledger (commit
a1ef0c8 + parent f90638d). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pos_frente_b_261122`.

## Reavaliação — Frente B #29: anexo pendente recusa diretório/ausência (2026-11-22)

Delta: review-snapshot (`assertPendingReviewScopeReviewable` nova —
corroboração por status do Git + deleted_files de gate) + motor 1 sítio
(chamada incondicional de cola; camping CONTAIN glue-only, dívida FE-DEBT-007;
selo CORTE-B-PRIME vence neste diff) + teste +2 its na fixture pending (RED
6/8 → GREEN 8/8; mutação da chamada PEGA; it 24 controle positivo intacto) +
ledger/CHANGELOG/EVOLUTION markers. Descoberta:
`withGitCorroboratedChangedFiles` não classifica deleted_files — exclusão
commitada mora só em changed_files. Emenda: janela viva do replay agora usa
`--head HEAD` (dinâmico; hash de commit auto-referencia não existiria no
próprio commit — com HEAD resolve o blob do motor no checkout vigente).
Receipt `reavaliacao_frente_b_review_pending_261122`.

## Reavaliação — regen PLAYBOOK pós-bloco 0015 (2026-11-21)

Projeção regenerada após o fechamento (flow 5842_0001 complete; fontes
`.agents` atualizadas pela memoria-viva). Sem mudança de código/teste.
Receipt `reavaliacao_playbook_pos_0015_261121`.

## Reavaliação — cura 0015: it pre-upgrade fail-closed cross-platform (2026-11-21)

Causa-raiz decifrada com probe no FS Linux real (runs 44617044985 RED +
44939060784 diagnóstico): entrada Windows-flavored `src\flow-engine.ts` não
resolvia no Linux (backslash não é separador → ressalva
`provided_missing_paths` → union vazia → scope autorizado caía no fallback
`scope.in` → `scope_reference_not_authorized` → `review_required`). Motor
honesto (fail-closed D-31 por desenho); causa na **fixture**: path portável,
it volta a `it` normal, helper `itWindowsOnly` órfão removido; probe e
workflow descartáveis removidos no mesmo commit. Suíte **1047+4 (1051), 93
arq** (medida no `npm run check` da sessão). Receipt
`reavaliacao_cura_0015_261121`.

## Reavaliação — probe de diagnóstico 0015 (Trilho cross-platform, 2026-11-21)

Instrumento da task A-01 do Trilho `2026-11-21-issue0015-pre-upgrade-cross-platform`
(TICKET-LOCAL-0015): `tools/diagnose-0015.mjs` reproduz o cenário do it
pre-upgrade fail-closed contra `dist/` com dumps (fp review × fp flow ×
corroborado; reviewEvidenceDiagnostics; resultado do verdict) — baseline win32
VERDE com fps idênticos; workflow `diag-0015.yml` (dispatch ubuntu, node 24)
executa no FS Linux real (RED histórico run 44617044985). Probe e workflow
DESCARTÁVEIS (remoção na task A-03). PLAYBOOK regen (fontes 19-21/11).
Re-foto da suíte: **1047+4 (1051), 93 arquivos** (nenhum teste alterado).
Receipt `reavaliacao_probe_diag_0015_261121`.

## Reavaliação — corte E docs: regen PLAYBOOK pós-terminal (2026-11-19)

Projecao regenerada apos as superficies vivas (flow 5758_0001 complete).
Receipt `reavaliacao_corte_e_docs_261119`.

## Reavaliação — corte E: R9 tipos no spt-kit + matrix Linux no CI (2026-11-19)

0009: R9 (ER de tipos = `npm run check:types`/`check` INTEIRO, nunca `tsc -p`
parcial) + âncora no MOLDE + S11 no preflight (vacina provada por mutação) +
sha rev 4 no schm. 0014: matrix windows+ubuntu + 3 portes (gêmeo LEMBRANCA,
ramo PLAYBOOK, de-skip com probe de isomorfismo — "divergência" era afirmaza).
RED 3 → GREEN (vigias 3/3; zero itWindowsOnly). Receipt
`reavaliacao_corte_e_molde_linux_261119`. Emenda pós-1º-run (44617044985,
ubuntu): guard INDEX.md no living-architecture; pre-upgrade volta a skipIf
declarado com a divergência REAL medida (review_required no verdict legado) —
porte vira sub-item do TRACKER-0014.

## Reavaliação — janela de fechamento #21: P2-6+P2-8+P3 + CI + portabilidade (2026-11-19)

P2-6 stringsOnly (fim de null→"null"/objeto→"[object Object]"); P2-8 .gitattributes
-text + re-sha blob + vigia EOL; P3 hint honesto sem lista; CI audit --local-only +
capacity; portabilidade decidida (skipIf + TRACKER-0014); garimpo (0 órfãos). RED 3/5 →
GREEN 5/5; suíte 1041/1045. Receipt `reavaliacao_corte_d_fechamento21_261119` (emenda: entrada CHANGELOG + regen PLAYBOOK no mesmo pacote documental).

## Reavaliação — corte C issue 21: hooks de merge gated nos DOIS fluxos + 100755 (2026-11-19)

P1-2: merge AUTOMÁTICO gated (MERGE_HEAD ausente no hook = merge em andamento —
suíte no worktree; vermelha bloqueia; sem suíte = no-op P10) e RESOLUÇÃO MANUAL
pela mesma fonte (pre-commit delega ao merge-resolve-gate.sh quando MERGE_HEAD
presente; A3f delega ao mesmo script — veredito único). Hooks 100755. RED 5/8 →
GREEN 8/8 (tests/issue-0021-corte-c.test.ts). EMENDA DE EXECUÇÃO: paga a tríade
documental (--help/--schema/--usage, intercept TRIADE-DOC-261119) nos 16
scripts das fichas do TOOLSBOOK — blocker real do gate (motor registry 3.531.0,
janela paralela); re-sha das 16 fontes + lapidação do motor (errors=replace,
UnicodeDecodeError cp1252 flaky). Check completo exit 0 1039/1043. EMENDA CI (run 44592021021): teste EPERM flaky no runner — aquisição agora COORDENADA no 2º mock (zero disputa real); real writeFile capturado pré-Once. Receipt
`reavaliacao_corte_c_issue21_261119`.

## Reavaliação — corte B issue 21: PRUNE prova por símbolo + espelho d.mts PRUNE (2026-11-19)

P1-3: validador confronta metrics.symbols.removed × declaração
(PRUNE_SYMBOL_UNDECLARED:<símbolo> — fim do PASS com remoção oculta; positivo
preservado). P2-7: d.mts ganha PRUNE nos 2 unions + ALLOWED_MODES exportado +
vigia espelho-superset-vivo (vacina conselheiro clean-code). RED 3/4 → GREEN
4/4 (tests/issue-0021-corte-b.test.ts); suíte 1031/1035. Receipt
`reavaliacao_corte_b_issue21_261119`.

## Reavaliação — corte D′ sentinela #26: ponto de intercepção completo (2026-11-19)

Issue 26: PAR_INLINE/PAR_INLINE_INVERSO só engoliam ?.\w+ — o par inline com
flow.status direto escapava da varredura E da contagem. Cura: grupo
intermediário \w+(?:\?\.\w+|\.\w+)* (nu/.y/?.y/encadeado). Delta:
tests/onda-verdict-d50b1.test.ts (+2 its: 4 formas × 2 ordens + fronteira sem
falso positivo). RED 6/7 → GREEN 7/7; suíte no check. Receipt
`reavaliacao_corte_d_prime_261119`.

## Reavaliação — withFlowLock EPERM transitório: cura do CI run 5 (2026-11-19)

Run 44509417046: sharing violation de corrida no .meeting.lock chega como
EPERM (não EEXIST) no Windows; loop só tolerava EEXIST → disputa legítima
explodia. Cura: EPERM+lock presente = disputa (retry); EPERM real (lstat
ENOENT) = fail-fast. RED→GREEN 2 its (tests/store-lock-eperm.test.ts);
suíte 1025/1029. Receipt `reavaliacao_lock_eperm_261119`.

## Reavaliação — gate EVIDENCE_NOT_VERSIONED: cura do CI run 4 (2026-11-19)

Causa-raiz decodificada pelo log do run 44505736533 (REPLAY_RECEIPT):
declaration citava `.agents/` (gitignored por design) como evidence —
existsSync passa na máquina local (falso verde do pre-commit), morre no clone.
Delta: validador (gate EVIDENCE_NOT_VERSIONED nos 2 sítios) + declaration
B′ higienizado + it novo (fixture com path existindo no disco reprova) +
CHANGELOG/EVOLUTION/TOOLSBOOK. RED→GREEN 5/5; suíte 1023/1027. Receipt
`reavaliacao_evidence_not_versioned_261119`.

## Reavaliação — log de diagnóstico no replay (2026-11-19)

it loga receipt no FAIL (run 44504361626 veio mudo). 4/4 local. Receipt
`reavaliacao_replay_diag_log_261119`.

## Reavaliação — portabilidade CI (2026-11-19)

Run 44502835971: it da arquitetura skipa sem AGENTS.md (local por design); it
do replay com root relativo ao teste. 44/44 local. Receipt
`reavaliacao_ci_portabilidade_261119`.

## Reavaliação — CI runner windows-latest (2026-11-19)

3 testes Windows-bound medidos no 1º run (AGENTS.md gitignored; FS case;
fail-closed). Frota Windows-first — suíte integral como barreira; portabilidade
Linux na fila. Receipt `reavaliacao_ci_runner_windows_261119`.

## Reavaliação — bloco P1 blindagem + C′ replay (2026-11-19)

Delta: validador (marcaSealedAncestors extraída + selagem no CHAIN_REPLAY por
HEAD da janela + blob ausente nomeia record) + workflow ci.yml NOVO + teste 4
its + EVOLUTION com a decisão de semântica. Protection/toggles via gh api
(força do commit). RED 2/4 → GREEN 4/4; suíte 1022/1026. Detalhe no receipt
`reavaliacao_p1_c_prime_261119`.

## Reavaliação — corte B′ ciclo pending completo: issues 22 23 24 25 (2026-11-18)

Delta: review-scope-attribution (pendingAttachScope: recompute corroboração +
attribution vigente, fallback união A2) + motor (anexo usa a fonte e as opções
do fiscal; grava changed_files/deleted_files JUNTO com o fingerprint;
goal_status publica pending_review_scope) + teste novo 6 its + ledger (selo
RESTORATIONDATA-FIX pago c9a3196/047e147 + record EXCEPTION B′). Fiscal sem
diff. RED 5/6 → GREEN 6/6; M1 PEGA. Detalhe no receipt
`reavaliacao_corte_b_prime_pending_cycle_261118`.

## Reavaliação — fix restorationData (emenda da emenda A2, 2026-11-18)

Delta: motor (spread condicional no restorationData) + ledger (selo
EMENDA-A2 + record do delta). Receipt `reavaliacao_emenda_a2_restorationdata_261118`.

## Reavaliação — Emenda A2 deadlock anexo×fiscal (2026-11-18)

Delta: review-snapshot (pendingReviewScopeForAttach pura) + motor (bloqueio
registra escopo corroborado; anexo valida união) + teste 4 its. Fiscal sem
diff. Detalhe no receipt `reavaliacao_emenda_a2_261118`.

## Reavaliação — Corte A issue #21 attribution (2026-11-18)

Delta: review-scope-attribution (snapshot sempre no positivo + crivo de colisão
extraído + DECLARED_PATH nomeia paths) + verdict-fiscal-policy (hint 3º
parâmetro) + motor 1 sítio (hint recebe adotáveis) + teste novo 8 its +
ledger (selo D50B1 + record EXCEPTION). Detalhe no receipt
`reavaliacao_issue21_corte_a_261118`.



## Reavaliação — recepção pacote schemas 261118: porta dex.spt.v3 + workflow SCHEMA (2026-11-18)

Delta documental da recepção do Sincronizacao_2026.11.18 (registry f62adb4f): o
SCHEMA/dex.spt.v3.schm.md aponta a porta estável check-schemas/SKILL.md do registry
(norma de autoria); workflow SCHEMA mesclado em 3 vias sem conflito. Issue remota
dex-agent/dex-ppirtv#20 (TRACKER local 0014, offline pois .agents/ é gitignored
aqui). Sem mudança de runtime.

## Reavaliação — onda cluster verdict d50b1 + selos (2026-11-18)

Delta: src/flow-engine.ts (swap de 8 sítios p/ `isPositiveVerdict` + import)
+ teste novo 5 its (TABELA viva, molde D-33) + selos nos 2 records do ledger.
Fonte única intocada; fronteira vigiada (singulares + flow.status fora).
RED 3/5 → GREEN 5/5; vigília M1 PEGA; detalhe no receipt
`reavaliacao_onda_verdict_d50b1_261118`.

## Reavaliação — cura ISSUE-LOCAL-0012: verdict reutiliza attribution + restauro atômico (2026-11-17)

Delta: 4 arquivos src (review-scope-attribution, verdict-fiscal-policy,
review-snapshot, flow-engine região verdict) + teste novo com 5 its.
(a) adoção automática de attribution aprovada com binding válido no
early-return (predicado extraído, reuso do crivo de citação explícita);
mensagem `PPIRTV_FISCAL_BLOCKED` ganha `attributionHint` — reason-string
intacto. (b) `withRestoredBlockedVerdictSnapshot`: restauro atômico com
fingerprint recomputado (Substituir Variável Derivada por Consulta, Fowler
cap. 9 autenticado). RED 3/5 → GREEN 5/5; vigília M1 PEGA; camping
EXCEPTION PASS reasons []. Detalhe no receipt
`reavaliacao_verdict_attribution_0012_261117`.

## Reavaliação — modo PRUNE do camping (2026-11-17)

> Delta do worktree sobre o HEAD `33a34b9`. TOCA `scripts/` (fiscal +4º modo,
> só-adições), `tests/` (+4 its), `src/flow-engine.ts` (SÓ a remoção do morto
> `materialActiveCredits`) e docs do camping. Fronteira 0012 zero diff.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Fiscal | 4º modo `PRUNE`: death_proofs por símbolo, sem destination, tetos do SHRINK; SHRINK/CONTAIN/EXCEPTION intocados (OCP) | bloco l.~406 + isenção l.652/l.1152 |
| RED→GREEN | 4 its PRUNE: reprovavam (`DECLARATION_MODE_INVALID` ×6) → **40/40** | `RED-vitest.txt`; vigília M1 PEGA |
| Uso real | `materialActiveCredits` REMOVIDO (0-callers ×2 builds CRG) — **0013 + EST-UNTANGLE fechados**; elo BINDING selado `33a34b9` | camping `PASS mode PRUNE reasons []` |
| Cadeia | 36027ec→`8f04e30c` encadeia com a maratona | ledger 47 records |

## Reavaliação — onda da maratona: clusters pipeline + binding (2026-11-17)

> Delta do worktree sobre o HEAD `a12c49a`. TOCA `src/` (2 extrações SHRINK +
> helper p/ lang-utils, comportamento preservado) e `tests/` (+20 its de
> caracterização). Fronteira TRACKER-0012 intocada (l.2500-2650 zero diff).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Cluster pipeline | `src/pipeline-policy.ts` novo: normalizePipelineItem (58L>50) + pipelineEvidenceText + tipo; helpers das fontes donas | 9 its + M1/M2 PEGA; SHRINK `FE-…-PIPELINE` |
| Cluster binding | `src/goal-binding-compat.ts` novo: assert **CC 18→6** (Decompor Condicional, predicates por campo; mensagens/ordem EXATAS) + sameStringSet | 10 its + M3/M4 PEGA; SHRINK `FE-…-BINDING` |
| Helper | `normalizeComparable` → `lang-utils` (consumidor duplo motor+binding) | teste direto `lang-utils-compat.test.ts` |
| Camping | **PASS mode SHRINK reasons []** — cadeia 2 elos (9e83d59→blobA→36027ec) com evidence_selectors | `check:flow-engine` |
| Suíte | 966/970 → **984/988** (+18; depois +2 diretos = conta auditada), 80/80 arq | vitest; tsc duplo 0 |
| Régua CC | defs das 2 árvores **zero no motor** (rg exit 1); medir_cc_engine (canônico) | `.agents/TMP/maratona-depois-cc.json` |
| Detect-changes | gaps das árvores zerados; residuais: `normalize` (lambda interna — falso positivo do parser) + `MemoryRuntimeStore` (lateral pré-existente, rg-zero em tests/, fora do diff) | CRG update+detect |

**Limites:** `materialActiveCredits` permanece (TRACKER-LOCAL-0013 — camping
sem modo para dead-code sem destination; EST-UNTANGLE-261117 emendado);
2 test gaps residuais classificados (linha acima).

## Reavaliação — untangle estrutural CRG-driven (2026-11-17)

> Delta do worktree sobre o HEAD `f247579`. TOCA `src/` (−6 sobras/cópias em
> 6 arquivos, zero mudança de comportamento) e `tests/` (−1 it tautológico).
> Fronteira TRACKER-0012 intocada (motor revertido por bytes).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Sobras | −resolvePpirtvHome, −PositiveVerdictStatus, −NullMemoryGraphProvider(+it), −MemoryRuntimeStore.append | rg zero-consumidor + dead-code pós-build + varredora |
| Cópias | stringArray (principles) e unique (verdict-learning) → lang-utils (dona) | importers_of lang-utils = 8, direção correta |
| Camping | NOT_APPLICABLE — materialActiveCredits REVERTIDA (sem modo sem destination) | EST-UNTANGLE-261117; check:flow-engine exit 0 |
| Suíte | 967→**966** \| 4 skipped (**970**; −1 = it podado), 78/78 | vitest 2×; tsc duplo 0; check COMPLETO exit 0 |
| Grafo | build full purgou 26 nós stale; detect-changes risk **0.00**, 0 gaps | `.agents/UNTANGLE-LOG.md` |

**Limites:** 2 árvores pendentes no motor (normalizePipelineItem 58L,
assertCompatibleGoalBinding CC18 — clusters da maratona, Trilho próprio);
varredura de comments proporcional ao recorte (vacuidade).

## Reavaliação — instalação do gate merge-check + fichas staleness (2026-11-16) + fichas staleness (2026-11-16)

> Delta do worktree sobre o HEAD `0f92f79`. NÃO TOCA `src/`. TOCA `tools/`
> (hook `pre-merge-commit` + `merge-check.conf` + INDEX). Instalação por
> pedido do dono (paste 2 partes) — Parte A gate de git, Parte B fichas.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Gate merge | hook novo em `tools/playbook/hooks/` (hooksPath vigente preservado); suíte `npm test`; escapes; resolved-merge no worktree | `bash -n` OK; fora de merge exit 0; smoke `outcome: passed` |
| Fichas | STALENESS emendada (MAPAS real + TOOLSBOOK + doctor 2026-11-16) + MERGE-CHECK nova 5W2H + linha AGENTS.md | `rg` hits l.105/107/163 |
| PLAYBOOK | estava drift (exit 2) → regen → exit 0 | generate-playbook `--check` |

**Limites:** o próximo `git merge` real exercita o gate (não houve merge no
bloco); merge por PR remoto não passa por hook local (E-se da ficha).

## Reavaliação — D-52 corte de rede ppirtv-checkin + janela 0011 + barata de fixture (2026-11-16) + janela 0011 + barata de fixture (2026-11-16)

> Delta do worktree sobre o HEAD `4c2fcb7`. NÃO TOCA `src/` (corte behavioral
> puro — 0 mortos). TOCA `tools/` (hook 1 linha de comentário + régua ganha
> ppirtv-checkin) e `tests/` (+6 its e vacina de fixture). Trilho
> `.agents/PLAN-TASKS/2026-11-16-rede-checkin-d52.md` (flow 5112).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Rede | 21 = 12 (c-import) + 1 (c-interno M5 PEGA) + 2 (a-mutação-PEGA) + 6 (b PAGAS) + **0 mortos** | `.agents/AUDITORIAS/2026-11-16-rede-checkin/TABELA.md` + 15 receipts MUTACOES/ |
| (b) pagas | 6 its toEqual/toBe (`tests/checkin-rede-d52.test.ts`) + **6/6 vigílias PEGA** | m1/m2/m3/m4/m6b/m7 `-vigia.json` |
| Janela 0011 | hook l.54 cita a dona real do motor (dex-complexidade-ciclomatica); TRACKER 0011 fechado | `rg dex-complexidade tools/playbook/hooks/pre-commit` |
| Régua | ppirtv-checkin **15/21** (6 sem-ref = 5 c-import + 1 c-interno, todos decididos); TOTAL 99→**114/278→299**, sem ref 175→**181** | tools/test-symbol-coverage.py |
| Suíte | 961→**967 passed** \| 4 skipped (971), 77→78 arq — medida 2× (78/78) + captura | npx vitest run |
| Barata fixture | `expires: "2026-11-15"` (3×) expirou e virou a suíte vermelha sem diff real — vacina `futureExpiry()` (+14d, teto 30d l.331-338) | boundary 36/36; classe impossibilitada por construção |

**Limites:** fronteira checkin↔verdict apenas MAPEADA (insumo TRACKER-0012 —
sítios reais na TABELA.md §Fronteira); nenhum sítio tocado. Camping flow-engine
NOT_APPLICABLE (motor intocado).

## Reavaliação — D-51 corte de rede principles.ts: 31 decididos (2026-11-15)

> Delta do worktree sobre o HEAD `6d66278`. TOCA `src/` (−2 mortos) e `tests/`
> (+5 its) e `tools/` (régua ganha principles) — behavioral de rede. Trilho
> `.agents/PLAN-TASKS/2026-11-15-rede-principles-d51.md` (flow 5076).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Rede | 31 = 5 (a: 1 nominal + 4 mutação-PEGA) + 5 (b PAGAS) + 19 (c) + 2 MORTOS | TABELA.md + 14 receipts MUTACOES/ |
| Mortos | `loadOperationalContract` (async) + `principleChecklistSync` removidos com RED (tsc src+tests 0 + engine 199/199) | rg repo-wide zero-consumidor |
| (b) pagas | 5 its toEqual (`tests/principles-rede-d51.test.ts`) + **5/5 vigílias PEGA** | M1v/M3v/M4v/M5v/M6v |
| Suíte | 956→**961 passed** \| 4 skipped (965), 76→77 arq — medida 2× | npx vitest run |
| Régua | principles 6/29; TOTAL 93→**99/249→278**, sem ref 152→**175** | tools/test-symbol-coverage.py |

**Limites:** 23 sem-ref do principles = 19 (c) + 4 (a-mutação sem nominal) —
decididos por evidência, não pendência. Sub-famílias medidas para onda futura
(que também destrava EST-D50B-1).

## Reavaliação — D-50b closure de VERDICTS: fonte única do par-positivo (2026-11-15)

> Delta do worktree sobre o HEAD `1f6f75b`. TOCA `src/` (4 arquivos) — corte de
> COESÃO (CCP l.5895): o conhecimento "veredito positivo" ganha fonte única.
> Trilho `.agents/PLAN-TASKS/2026-11-15-closure-verdicts-d50b.md` (flow 5039).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Fonte única | domain.ts: +`POSITIVE_VERDICTS` +`PositiveVerdictStatus` +`isPositiveVerdict(string \| undefined)`; `PipelineFlowStatus = VerdictStatus \| "pending"` (redeclaração manual morta — EST-D50-R6-1 PAGO) | src/domain.ts |
| Consumidores | 5 de 13 sítios: meeting-policy 3 (incl. forma negada l.30 — 12º sítio achado no corte) + review-scope-attribution 1 + verdict-fiscal-policy 1 (Set privado morto — 13ª cópia) | rg isPositiveVerdict |
| Estacionado | 8 sítios flow-engine revertidos ao HEAD — camping fiscal: detector assina condição por STRING (promoção-a-função = decision added); EXCEPTION bloqueado (consecutivo + sem RED honesto). EST-D50B-1 | .agents/ESTACIONAMENTO.md |
| Prova fechamento | PRE documental (1f6f75b l.364) + POS executável: mutação remove "pronto" de VERDICTS → tsc exit 2, 3 erros nos consumers | FECHAMENTO.json 366e5389 |
| Suíte | 956 passed \| 4 skipped (960), 76 arq — medida 2× (123s); tsc src+tests exit 0; camping NOT_APPLICABLE | npx vitest run |
| Régua | domain 18/82 (+3 exports); TOTAL 93/249, sem ref 152 | tools/test-symbol-coverage.py |

**Limites:** isPositiveVerdict/POSITIVE_VERDICTS sem code_ref nominal (decisão do
Trilho: prova do closure é o tsc pós-derivação — sem teste teatro; VERDICTS já
tem vigília toEqual do D-50). Incidente do turno: restauração de mutação com
working tree sujo exige backup de BYTES (git checkout apagou as edições;
recriado por patch com asserts).

## Reavaliação — D-50 domain.ts + TOOLSBOOK v2 (2026-11-14)

- Suíte medida na sessão: **956 passed | 4 skipped (960), 76 arquivos**
  (`npx vitest run tests/`, 2 medidas — a segunda para o número citável).
- Typecheck: `tsc -p tsconfig.json` OK + `tsc -p tsconfig.tests.json` OK
  (após remoção do NEXT_PHASE morto).
- Régua rodada 10: TOTAL **93/246 code, 149 sem ref** (domain 18/79).
- TOOLSBOOK v2 na raiz: `--check` structural_fresh exit 0.
- Deltas: src/domain.ts (−NEXT_PHASE, +comentário), tests/domain-rede-d50.test.ts
  (+4 its), tools/test-symbol-coverage.py (+domain), tools/playbook/hooks/pre-commit
  (gate 4 v2), TOOLSBOOK.json/.md/.index.md (raiz), tools/TOOLSBOOK.md removido.
## Reavaliação — pre-commit duplicação-delta: 5º gate do hook (2026-11-14)

- **Deltas**: `tools/check-duplicacao-delta.py` NOVO (gate de commit
  anti-duplicação Type-2; consome o motor vivo `medir-duplicacao.py` da skill
  global `dex-complexidade-ciclomatica` por rota — R6/R16, zero medição
  própria; R13: só .py) · `tools/duplicacao-allowlist.json` NOVA (schema
  `dex.duplicacao.allowlist.v1`, par+motivo+desde — R10) · 5º bloco do
  `tools/playbook/hooks/pre-commit` (padrão P10: motor ausente = aviso
  não-bloqueante). Receita da skill `dex-duplicacao-codigo` (registry 3.502.0,
  cc2c18d5); Trilho `.agents/PLAN-TASKS/2026-11-14-precommit-duplicacao-delta.md`.
- **RED/GREEN provados ao vivo** (fixture Type-2 gerada por AST — clone de
  `span_simbolo` com identificadores trocados): gate `--check` exit 1 com as
  DUAS localizações (`zz-fixture-duplicata.py:12 fixture_clone_prova_red <->
  mutacao-amostra.py:104 span_simbolo`, 44 linhas); com par na allowlist exit 0
  (evidências em `.agents/AUDITORIAS/EVIDENCIAS/2026-11-14-precommit-duplicacao-delta/`).
  Commit real com a fixture staged ABORTADO pelo hook (prova do chokepoint).
- **Baseline verde**: 6 .py tracked / 31 funções / 0 grupos entre-arquivos
  (allowlist commitada vazia). Custo medido R17: **0.274s**/commit com .py
  staged. Bug de nascimento pego na prova: motor reporta BASENAME nos membros
  — filtro do gate casa por basename (memorizado no napkin).

## Reavaliação — D-47 corte de rede spt-traceability (2026-11-13)

- **Deltas**: `tests/spt-declarative-proof.test.ts` (+20 its: ownership com
  código+detail, provenance com código, measurement, projeções,
  requiresGoalEvidence, stale na admissão) · `tools/mutacao-amostra.py` CURADO
  (INVALIDO silencioso; emendas adversarial R2) · TOOLSBOOK regen.
- **Rede por evidência**: 7 (a) · 6 (b→PAGAS) · 2 (c); 7 mutantes
  repo-sobreviventes pagos; 9/9 vigias PEGA no arquivo final. Suíte
  **938 (934+4)** (+20). Régua: spt-traceability 2/15→8/15; TOTAL 61/167,
  101 sem ref.

## Reavaliação — TOOLSBOOK R18 instanciado (2026-11-13)

- **Deltas**: `tools/TOOLSBOOK.md` NOVO (17 ferramentas de tools/+scripts/,
  projeção do motor `dex-toolsbook`; gerada, nunca editada à mão) ·
  docstrings `Reuso:/Perigo:/Custo:` nos 17 scripts do escopo (comentários,
  zero lógica; `node --check` 15/15) · 4º gate no `tools/playbook/hooks/
  pre-commit` (TOOLSBOOK `--check`, fallback de frota sem a skill) ·
  AGENTS.md cita o `--buscar` antes de criar ferramenta.
- **Critério de pronto (medido)**: `--check` exit 0 (FRESCO 17/17); 7 buscas
  reais exit 0 (2 cabeçalhos lapidados na sessão para o alvo certo no topo);
  hook ativo; bootstrap no AGENTS.md. Suíte 918 inalterada (914+4).

## Reavaliação — corte de rede verdict-fiscal-policy: 14 por evidência + harness promovido (D-46), 2026-11-13

- **Deltas do corte**: `tools/mutacao-amostra.py` NOVO (harness-v2 do D-45
  promovido — R17: 2º consumidor real; emendado pela adversarial: restauração
  byte-exata, timeout→INVALIDO, vitest sem resumo→INVALIDO, span tolera tipo
  de retorno objetual) + `tools/INDEX.md` NOVO; `src/` e `tests/` intocados
  (mutações restauradas byte-exatas, sha256 do alvo conferido pré/pós-lote).
- **Rede por evidência**: 11 (a) · 1 (b) subcampo `meeting_policy` de
  `fiscalResultWithDeps` (M6/M6b sobrevivente repo-wide 80+199 its — código
  morto de saída; limpeza estacionada EST-D46-MEETING-POLICY-SUBCAMPO) · 2 (c)
  types. 9 mutações congeladas (4 PEGAS focais + 2 engine + 1 pós-fix-span +
  2 sobreviventes). Campo-zero nominal ≠ campo-zero comportamental
  (M1/M2 PEGAS). Adversarial: R1 "reprovado como documentado" (2 P1 citação
  fantasma) + R2 resselvas de harness — TUDO emendado na sessão, lote
  re-rodado; cena latente `nao_pronto+false` estacionada (EST-D46-NAO-PRONTO-FALSE).
- **Régua**: 107 sem ref INALTERADO por design (corte behavioral: sem
  des-export — todos os 14 têm consumidores externos; sem it nominal —
  nenhuma lacuna de rota). Suíte 914 passed + 4 skipped = 918 (provenance
  viva re-rodada, 147.9s; zero its novos).

## Reavaliação — corte de rede memory-promotion: 18 por evidência + incidente do harness (D-45), 2026-11-13

- **Deltas do corte**: `src/memory-promotion.ts` (des-export do type
  V2CommittedBoundaryError, 31→30 exports; comportamento intocado — typecheck exit 0) e
  `tests/flow-engine-dex-memoria-v2.test.ts` (+5 its D-45 de caracterização; 59/59 no
  arquivo; suíte 914 passed + 4 skipped = 918, provenance viva re-rodada).
- **Rede por evidência**: 16 (a) · 1 (b) declarada (memoryCandidateLedgerDataWithResolution
  — embed mora inline no engine l.1831, cena clássica não observável; dívida
  $tio-testador) · 1 (c). 11 mutações LITERAIS (count==1 + viva no disco): 10 PEGAS
  (M5 22f, M6 10f, M10 6f, demais 1f) + M8 sobrevivente real.
- **Incidente do harness pago ao vivo**: 1ª rodada de mutações (gerador regex de
  assinatura) reportou 10/10 sobreviventes FALSOS — `str.replace` sem match não aplica
  nada; vacina da classe no gatilho REDE-CORTE-POR-MODULO (literal verificado + releitura
  do disco). Régua: 108→107 sem ref (TOTAL 55/167 code).

## Reavaliação — D-44 EMENDADO pela adversarial, 2026-11-12

- requiredMeetingKind = LACUNA REAL (mutação sobrevivente 232/232) → it novo
  da escada + re-mutação falha; 5 mutações congeladas em MUTACOES/; 6
  citações corrigidas; contradição do scope emendada (reason = comportamento
  observável por ESCOTEIRO-ONDA). Suíte 913 = 909+4 (provenance no receipt).

## Reavaliação — corte de rede meeting-policy: 29 por assert exato (D-44), 2026-11-12

- Escopo: src/meeting-policy.ts (des-export 14 — 40→26 exports; P3 textual
  da Onda 3 pago; comportamento intocado) + TABELA (15a/0b/14c) com 2
  mutações de amostra EXECUTADAS e PEGAS (3 e 8 failed).
- Capacidade do produto: sem alteração de comportamento (interface-only +
  reason textual sem asserts); régua 54/168, 109 sem ref; suíte 912 = 908+4.
- Limites: liveness acumulada 33 des-exports; cadeia interna de helpers pode
  esconder par morto (dívida de liveness futuro).

## Reavaliação — D-43 EMENDADO pela adversarial, 2026-11-12

- 2 mutações de amostra executadas (canonicalVerdict→1 failed;
  reviewCurrencyMissing→2 failed — ramos vigiados); mergePathFacts = lacuna
  de ASSERT real → it novo de caracterização (3 ramos) + mutação de vigília
  (fallback→1 failed). Citações fantasma corrigidas; nota honesta:
  encolhimento parcial por cirurgia de denominador (−19 acumulados).
  Suíte 912 = 908+4 (provenance no receipt).

## Reavaliação — corte de rede gate-resolution: 27 símbolos por sonda de CAMPO (D-43), 2026-11-12

- Escopo: `src/gate-resolution.ts` (DES-EXPORT dos 10 sem consumidor externo —
  35→25 exports; comportamento intocado) + TABELA por símbolo
  (17a/0b/10c, sonda por CAMPO com evidência citável) em
  `.agents/AUDITORIAS/2026-11-12-rede-gate-resolution/`.
- Capacidade do produto: SEM alteração de comportamento (interface-only);
  typecheck exit 0 prova consumidor; régua: gate-resolution 8/25,
  TOTAL 53/182, 124 sem ref (evolução 94→106→144→134→124). Suíte 911.
- Limites: sonda por campo prova o CAMPO coberto, não cada ramo interno;
  liveness acumulada 19 des-exports fora do denominador (flag = corte próprio).

## Reavaliação — corte de rede fiscal-blockers EMENDADO pela adversarial (D-42), 2026-11-12

- Emenda P1: loopEscalationFor reclassificado (a→nominal) — o T25c/T25d de
  engine.test.ts já assertava os 6 ramos com thresholds exatos; 0 lacunas
  comportamentais provadas; o it novo paga o endereço NOMINAL (mutação em
  escopo real quebra T25c E o it — a suíte nunca foi cega).
- Risco registrado: os 9 des-exportados saíram do denominador da régua e o
  tsconfig (sem noUnusedLocals) não vigia morte de helper interno — flag é
  corte próprio. Suíte 911 = 907 passed + 4 skipped (provenance no receipt).

## Reavaliação — corte de rede fiscal-blockers: 35 símbolos decididos (D-42), 2026-11-12

- Escopo: `src/fiscal-blockers.ts` (DES-EXPORT dos 9 helpers sem consumidor
  externo — função permanece, interface 48→39) + `tests/fiscal-blockers.integration.test.ts`
  (it novo de caracterização `loopEscalationFor` 6 ramos, vigília por mutação
  provada) + TABELA por símbolo (35: 25 a / 1 b / 9 c) em
  `.agents/AUDITORIAS/2026-11-12-rede-fiscal-blockers/`.
- Capacidade do produto: SEM alteração de comportamento (des-export +
  caracterização); typecheck exit 0 é a prova de consumidor; régua re-medida:
  fiscal-blockers 14/39 code, TOTAL 53/192, 134 sem ref nominal (era 144).
- Limites: classe (a) julgada por efeito-característico citável (TABELA);
  a fronteira a×b é julgamento documentado por linha, revisável na adversarial.

## Reavaliação — estacionamentos tio-testador: régua perene da rede símbolo×suíte (D-41), 2026-11-12

- Escopo: `tools/test-symbol-coverage.py` NOVO, EMENDADO pela adversarial
  (2P1+6P2: code_refs × mention_refs — 6 das 49 refs originais eram prosa;
  gate-resolution devolvido à lista; exports de tipo no denominador 155→201;
  exit 2 se a âncora não resolve; try no `--json`; `errors=replace` no src) +
  `.agents/AUDITORIAS/2026-11-12-rede-simbolos-suporte/` (REDE.md +
  rede.json; salvaguardas contra quota/remoção-por-métrica) + decisões dos 4
  estacionamentos owner tio-testador (Ondas 5/6/7 item 1 CONSUMIDO-com-régua
  — dívida de rede segue ABERTA como fila mensurada; Onda 3 item 5
  NÃO-REPRODUZIDO por vigília) + D-41 nos 2 mapas + CHANGELOG + GATILHOS-VIVOS.
- Capacidade do produto: SEM alteração — zero src, zero tests, suíte 910
  inalterada (a régua LÊ a suíte, não a executa). Medição pós-emenda:
  **52/201 code_refs, 57/201 mention_refs, 144 sem referência nominal**;
  CWD-independência provada rodando de C:/.
- Limites: métrica nominal com falso-negativo comprovado (calibração n=2,
  direção declarada); título de `it()` conta como code (limitação declarada);
  glob não-recursivo = hoje coincide com o runner (73 arquivos planos);
  módulos fora da lista da maratona não medidos (lista no topo do script).

## Reavaliação — Playbook local reconciliado, 2026-11-12

- Escopo: `PLAYBOOK.md` e `PLAYBOOK.index.json`, regenerados a partir das fontes atuais.
- Capacidade do produto: sem alteração. Validação documental com `--check`, `--check-sent` e `npm run audit:canonical`.

## Reavaliação — ISSUE #18 diferenciar rebind de rastreabilidade x fingerprint divergente (D-39), 2026-11-11

## Reavaliação — ISSUE #14 sentinela de headroom budgets 5120 (D-40), 2026-11-12

FECHAMENTO (superfícies + PLAYBOOK): cerimônia flow 4548 completa — re-atestações pós-emenda (evd_4570..4573), review v2 (evd_4575, fp 9db4be3e), verdict vrd_4576 pronto_com_ressalvas, re-mining pós-verdict, Trilho CONCLUSAO, superfícies reconciliadas; #14 CLOSED ⇒ issues online zeradas. Suíte 910; zero src neste commit.


Capability path tocado: tests/mcp.test.ts APENAS (asserts de caracterização
de margem nos mesmos 2 its — checkout compact l.~1557 e display compact
l.~2711; zero its novos, contagem 910 inalterada; zero src, camping N/A).
Sentinela: headroom = floor((5120−len)/max(ecos,1)) >= 2 chars/eco do
flow_id (PID de 6 dígitos cabe; tetos 5120 MANTIDOS — aumento só com
reprodução, rito do precedente 5500). Estacionamento EST-20261013-
BUDGETS-5120-PID resolvido; #14 CLOSED; D-40 nos 2 mapas; npm run check
exit 0 (suíte 910).
EMENDA adversarial (3 revisores: P2 off-by-one — headroom>=2 aceitava len+2*ecos==5120 exato contra teto ESTRITO; P2 narrativa falsa — driver de largura e o COUNTER do flow_id (store.ts:94-101), nao PID do SO, herdada do precedente e corrigida la; P2 largura controlada diluida): blocos reescritos com PROJECAO de ID largo no payload real (split(flowId).join(flowId+'99') = +2 chars por eco, assert projected < 5120 estrito) + echoes >= 1 exigido; suíte 910 inalterada.



OPS #15 RODADA 3 (família 3 flow-a-flow, zero src): 9 flows arquivados SOMENTE via API com motivo individual citando evidência reabrível; verificador rodada 3 VERDE (9/9 + 33/33 + 0 restantes; emendado pela adversarial: lista explícita de executores + identidade da saga); adversarial 5 revisores 2P1/5P2/4P3 com emenda (2367 honesta: experimento inconclusive/no_promotion, adoção por GO do owner 2026-10-31); SAGA #15 FECHADA 33/33 (issuecomment-6809215340); suíte 910 inalterada; verificador velho SUPERSEDED.


FECHAMENTO (superfícies + PLAYBOOK): cerimônia flow 4460 completa — re-atestações pós-emenda (evd_4482..4485), review v2 (evd_4487, fp 78f462ec), verdict vrd_4490 pronto_com_ressalvas (nra topo run_memory_mining — a cura D-38 anunciando), re-mining pós-verdict, Trilho CONCLUSAO checklist 100%, superfícies reconciliadas, #18 CLOSED. Suíte 910 inalterada; zero src neste commit.


EMENDA adversarial (5 revisores 1P1/5P2/8P3, claim sobreviveu): Passo 0 novo
na doc (ler os 8 campos possíveis na própria mensagem do MISMATCH; demais
campos = envelope divergente → goal_status.goal_envelope + mesma decisão);
flow sucessor SEM reusar a flow_id do preso; "(decisão de owner)" movida
para dentro da sub-rota 2; ponte com o envelope vivo
(restore_original_binding_or_start_new_goal); ppirtv_trace discriminador
ANTES das sub-rotas (seletor goal_id); spt_contract_fingerprint_missing
legacy → sub-rota 2; typos. Continua DOC-ONLY, suíte 910 inalterada; global
re-sincronizado (audit:canonical pass).

Corte DOC-ONLY (zero src, camping flow-engine NOT_APPLICABLE): edits em
docs/contracts/MCP_TOOL_ERROR_ENVELOPE_CONTRACT.md (GOAL_BINDING_MISMATCH em
linha própria com as 2 sub-rotas + diferenciação de
SPT_V3_TRACEABILITY_MISSING + diagnóstico por ppirtv_trace) e
docs/contracts/GOAL_SPT_CANONICAL_CONTRACT.md (seção conectando os dois
mundos ortogonais + exemplo apontando para o teste vivo mcp.test.ts +
nota ppirtv_trace do consumidor) — fonte GLOBAL sincronizada na mesma
sessão (audit:canonical pass). D-39 nos 2 mapas + CHANGELOG; #18 CLOSED
com comentário de prova. Suíte 910 INALTERADA (doc-only); npm run check
exit 0. Nenhum capability path de src tocado.

## Reavaliação — ISSUE #17 verdict anuncia mineracao pos-verdict (D-38), 2026-11-11

FECHAMENTO (commit de superfícies + PLAYBOOK): cerimônia flow 4417 completa —
5 critérios re-atestados 1x (STALE por CRLF; conteúdo == blob do corte;
evd_4444..evd_4448), review estrutural v2 (evd_4451, fp pós-emenda
f9106ebc), gate test_executed 910 re-persistido, verdict vrd_4455
pronto_com_ressalvas (a resposta demonstrando a própria cura:
next_required_action run_memory_mining + phase_advance_allowed false),
re-mining pós-verdict, Trilho CONCLUSAO checklist 100%, superfícies vivas
reconciliadas, #17 CLOSED com comentário de prova (issuecomment-6807292027).
Suíte 910 inalterada (zero src neste commit — PLAYBOOK/README de superfície).

Capability paths tocados: src/flow-engine.ts (bloco de retorno de
goalVerdictUnlocked: predição requiresPostVerdictMining com o predicado
EXATO hasVerdictAfterLatestMemoryMining sobre flow recarregado pós-verdict +
next_required_action run_memory_mining com reason do ciclo completo —
~19 linhas; camping EXCEPTION integrity record
FE-2026-11-11-ISSUE0017-VERDICT-NEXT-ACTION-MINING-EXCEPTION selado com RED
provado no baseline 9a8d2c2) e src/server.ts (descriptions de goal_verdict e
goal_advance: predição da mineração pós-verdict + memoria_viva_reconciled
atestando o checklist do Trilho vinculado antes da imutabilidade terminal).
Testes: 2 its novos em tests/memory-gate-loop.test.ts (caso RED→GREEN +
controle fase não-terminal) + sentinelas de description em tests/mcp.test.ts.
Suíte 908→910; npm run check exit 0. Guard do advance terminal intocado
(fonte única preservada).
EMENDA adversarial (5 revisores 0P1/5P2/9P3; high já curado no corte — diff
congelado pré-correção; 2 P2 refutados na fonte): clareza do contrato
mudou-se para as descriptions (server.ts — monólito restaurado ao blob do
corte; camping NOT_APPLICABLE na emenda, padrão D-37): closure_blockers +
primazia do next_required_action do topo sobre o snapshot; assert do
controle pinado; ramo writer morto removido; record 43 selado
commit 8f677b4/parent 9a8d2c2; EVOLUTION título; CHANGELOG espaçamento.

## Reavaliação — ISSUE #15 reconciliação de flows históricos (OPS + emenda + rodada 2), 2026-11-10

RODADA 2 (GO do owner na pergunta da #15): nenhum capability path. +20
arquivamentos administrativos via API (18 stubs externos + 2 SPT ausente)
com motivo citando a classe e a autorização; readback 24 archived pelo
corte / 9 da família 3 preservados para decisão flow-a-flow (lista no
comentário da issue). PLAYBOOK regen pós-rodada2 (ACTIVE/HANDOFF/PLAN-TASKS
atualizados 24 archived / 9 família 3).

EMENDA (commit seguinte): nenhum capability path tocado (ops; adversarial 5
revisores 0P1/4P2/5P3 sem quebra material). Deltas: `CHANGELOG.md` (ponteiros
da prova para o destino perene `.agents/AUDITORIAS/2026-11-10-issue15-verify.py`
— verificador CWD-ancorado por `__file__` + detector de 5º arquivado implícito,
P2s curados e provados verdes de CWD externo) + este par. Suíte 908 inalterada.
PLAYBOOK regen pós-fechamento (ACTIVE/HANDOFF/PLAN-TASKS INDEX da #15).

Capability paths tocados: NENHUM (corte de ops sem src — camping flow-engine
NOT_APPLICABLE por desenho; suíte 908 inalterada re-medida no ciclo). Deltas
do commit: `CHANGELOG.md` (entrada OPS da #15: 4 flows arquivados por
fechamento DOCUMENTAL via `flow_archive` com motivo citando o status do SPT +
readback, evidências/verdicts preservados 9/5/4/17 ev; 29 ambíguos/externos
intactos para decisão do owner; tabela de classificação por flow com evidência
em `.agents/AUDITORIAS/2026-11-10-issue15-reconciliacao-flows.md` — gitignored;
prova executável `.agents/TMP/verify-issue15.py` → 4/4 archived com motivo +
29 intactos, exit 0) e o par CAPACITY deste receipt. Distinção publicada:
fechamento documental ≠ conclusão oficial — mora no motivo de cada
arquivamento. Nenhuma edição manual de arquivo de flow: tudo pela API com
readback (eventos `flow_archived` nos 4; zero eventos nos 29).

## Reavaliação — ISSUE-LOCAL-0007 gerador MM × charset L1 da dex-memoria 0.1.17 (D-37), 2026-11-10

Capability paths tocados: src/memory/dex-memoria-v2-adapter.ts
(`sanitizeCandidateText` exportada — o item da mineração citando shape-MM
`^{slug}-[hash8]$` não pode mais levar `^`/`[`/`]`/CR/LF em title/trigger;
body permanece cru; caso bom sai idêntico), src/memory-promotion.ts
(`freshOperationIdForRetry` — id fresco sufixado `-retry-N` quando o id base
está PRESO: status não-COMMITTED e não-PARTIAL_PENDING; PARTIAL_PENDING
segue o RESUME canônico pelo mesmo id, contrato preservado pela suíte que
PEGOU A REGRESSÃO no primeiro desenho) e src/flow-engine.ts (1 linha de cola
na montagem do operationId; camping fiscal: consulta ao validador antes do
commit). Testes RED-first (adapter charset + engine charset-retry) + 2
achados pagos pela execução: helper partialReceipt assume rota global
(fixture) e sufixo `::` quebra paths de receipt no Windows (":" proibido em
nome de arquivo — ENOENT ao vivo; separador é hífen). PROVA REAL: mineração
com hash no item commitando COMMITTED na dex-memoria 0.1.17 REAL
(`theme=COMMITTED`, receipt mmv2_617f...520e9c8, memory_home temporário
isolado; harness .agents/TMP/prova-real-0007.mjs). Suíte 906→908 (904+4,
files 72).

SELAGEM: record 42 do camping selado com commit ab1c63ea (parent 4326322)
— sem dívida oculta de CONSECUTIVE_EXCEPTION; commit B persiste a selagem.

EMENDA adversarial D-37 (5 revisores, 1P1/2P2/5P3, 3 classes convergentes;
probes de 2 revisores contra o código real; consolidado em
`.agents/TMP/adversarial-issue0007/`): **(P1, contratos+adversário
convergentes)** `freshOperationIdForRetry` REESCRITA por família com contador
no SUFIXO numérico — o primeiro desenho regenerava id já queimado na 3ª
tentativa (loop base↔retry-1; `v2_receipts` é SUBSTITUÍDO por rodada, a
contagem por receipts nunca via o id sufixado) — RED ao vivo no teste de 3
rodadas antes do fix; **(P2)** último PARTIAL_PENDING da família devolve o
MESMO id (resume canônico preservado inclusive em id sufixado — o desenho
antigo perdia o resume na rodada seguinte); **(P2 vocabulário)** o receipt
canônico real é "COMMITTED"|"PARTIAL_PENDING"|"FAILED" — o teste fabricava
"PENDING" (impossível no caminho real; preso real = FAILED): corrigido +
assinatura da função tipada com `Pick<DexMemoriaV2CanonicalReceipt>`;
**(P3s)** guard `DEX_MEMORIA_V2_CANDIDATE_TITLE_EMPTY` no writer (item só de
metacaracteres saneia para vazio — falha perto da causa em vez de
INVALID_CANDIDATE do outro lado do CLI), assert de VALOR do title saneado no
teste adapter (trava vazio/aparado), contadores de suíte "(906+2)" nos 2
arquivos (checklist: decomposição não batia com o diff). Zero flow-engine
na emenda (camping N/A para este diff).

FECHAMENTO: CHANGELOG com emenda + D-37 nos 2 mapas + Trilho CONCLUSAO +
ACTIVE/HANDOFF + TRACKER 0007 FECHADA com receipt da prova real COMMITTED
na 0.1.17 (mmv2_617f...520e9c8) + playbook regen; commits ab1c63e (corte)
+ a804545 (selagem) + b2b58be (emenda) + fechamento. TRACKER local zerado
(0001..0008).

## Reavaliação — ISSUE #16/ISSUE-LOCAL-0008 contrato goal_advance × path inexistente (D-36), 2026-11-10

Capability paths tocados: src/server.ts (apenas a description da tool
goal_advance no tools/list — a frase "an absent changed file without
deleted_files fails closed" mentia sobre o desenho D-31 deliberado de
gate-provided-paths.ts) e tests/mcp.test.ts (NOVO it
contrato-goal-advance-path-inexistente: RED-provado na sentinela ANTES do
fix — caracterização antes da mudança; caso + controle no MESMO advance;
sentinela de classe). Zero motor (gate-provided-paths/flow-engine
intocados; camping N/A). Suíte 905→906 (re-medida: 902 passed + 4 skipped,
files 72).

EMENDA adversarial D-36 (5 revisores, 0P1/4P2/7P3, 2 classes convergentes;
consolidado em .agents/TMP/adversarial-issue16/CONSOLIDADO.md): (P2
adversário, probe MCP real) frase emendada com ESCOPO DE FASE — "when the
implementation gate advances ... (changed_files paths are only inspected
during the implementation gate)": fora de implementacao o receipt não nomeia
(5/6 fases), e a frase herdara a mesma classe de mentira que o corte veio
matar; mesma emenda cobriu o caso diretório ("or not a regular file" —
statSync isFile), a âncora legível (gate.provided_missing_paths) e os
markers negativos do next_step ("such as false/no/null/0/off"). (P2 testes)
caso SOLO por MCP no mesmo it — 2º flow com changed_files único inexistente:
ressalva nomeada, snapshot vazio, fase persistida (a claim "even when it is
the only declared path" agora tem it onde a claim mora). (P2 checklist)
suite.total re-medido no receipt (905→906; classe congelamento paga 2x na
casa). (P3, 3 revisores convergentes) sentinela BIDIRECIONAL —
not.toContain("fails closed") — provada por MUTAÇÃO CASO E (campo citado +
mentira ao lado → RED exato na sentinela; restore → GREEN). (P3 testes)
fail-near: advance de setup asserta phase implementacao antes do advance
alvo. Não-curados deliberados: dedup case-variant da ressalva e resultOf
opaco (motor/harness pré-existentes fora do escopo do corte); vacina de
atualidade do suite.total (corte próprio).

FECHAMENTO: CHANGELOG D-36 + mapas (2) + Trilho CONCLUSAO + TRACKER 0008
com remote_url + #16 fechada online + playbook regen; commits bee93ea
(corte) + 79549cc (emenda) + docs de fechamento.

## Reavaliação — ISSUE-0006 E2E golden-path SPT v3 (D-35), 2026-11-10

Capability paths tocados: tests/goal-lifecycle.e2e.test.ts (NOVO it golden-path
SPT v3 canônico: fixture v3 molde memory-gate-loop com 2 critérios;
addDeclarativeEvidence expande 1 evidência por critério — Evidence.criterion_proof
é SINGULAR; gate revisão bloqueado→review estrutural fp pós-âncora→verde;
verdict pronto citando provas+review; fonte persistida + artefatos no disco). O
it v2 legacy PERMANECE verde (contrato legado aceito). Zero src (camping N/A).
Suíte 904→905 (901+4, files 72).

EMENDA adversarial D-35 (5 revisores, 0P1/3P2/6P3): (P2 mapa = timing — mapa
gravado na mesma entrega, persiste no fechamento); (P2 testes) fail-near —
cada goalAdvance assertado na fase; (P2 receipt, vacina de CLASSE)
`CAPACITY_RECEIPT_GENERATED_AT_STALE_CITED_HEAD` no fiscal (generated_at não
pode preceder a criação do commit head — RED ao vivo pegando o congelamento
de >=2 reavaliações; generated_at agora real); (P3s) `as never` ×2 e cast
flowsDir MORTOS (acesso direto compila — engine satisfaz estruturalmente as
interfaces), asserts fortes (flowId `^flow_`; .sort() na ordem de critérios),
timeout 30s no it. Não-curados deliberados: vocabulário `status` do SPT
(texto livre por desenho — enum é corte de schema próprio), tree_hash
write-tree intermediário (protocolo do gate: confere o STAGED).

FECHAMENTO: superfícies vivas + Trilho CONCLUSAO + TRACKER 0006 (revisão D-30 6/6, TRACKER zerado); generated_at atualizado junto do head ao re-ancorar (vacina em ação).

## Reavaliação — ISSUE-0001+0003 diagnóstico-que-ensina (D-34), 2026-11-09

Capability paths tocados: src/gate-resolution.ts (função pura providedIgnoredKeys
+ PROVIDED_PATH_KEYS — reuso do mapa PROVIDED_REQUIREMENT_KINDS; julga chaves de
provided que nenhum requisito da fase conhece), src/flow-engine.ts (COLA pura:
import + cálculo + spread condicional de provided_ignored no GateRecord —
camping EXCEPTION FE-2026-11-09-ISSUE0001-PROVIDED-IGNORED-EXCEPTION, RED real
baseline 4c693c6), src/domain.ts (GateRecord.provided_ignored? aditivo),
src/review-scope-attribution.ts (filter no lugar do some() nos 2 erros de
escopo + helper de truncagem offending_paths até 10 com contador — molde da
irmã STALE), tests/gate-provided-ignored.test.ts NOVO (2: typo plural nomeado
no receipt sem reprovar; chaves válidas nunca avisadas), tests/
review-scope-offending-paths.test.ts NOVO (3: UNATTRIBUTED nomeia 2 paths,
UNDISCOVERED nomeia, truncagem 12→10 +2 more). Suíte 896→901 (892+5 passed,
4 skipped, files 72). RED-first 1+3 provados no baseline antes das curas.
FECHAMENTO: selagem do record 41 commitada (9ea8ef6); superfícies vivas + TRACKER + mapa D-34; playbook regen (ACTIVE.md é fonte). Suíte medida 904 (900+4, files 72) no check exit 0.

EMENDA adversarial D-34 (5 revisores, 0P1/3P2/7P3, 3 classes convergentes;
probe do adversário no motor real): (P2) PROVIDED_REVIEW_INPUT_KEYS mata o
falso positivo (review_findings/review_artifact_path lidas por
needsReviewCoherence fora do mapa); (P2, 3 revisores) SIMETRIA do preflight —
goal_gate_preflight também emite provided_ignored (cola adicional no motor,
record 41 EXCEPTION integrity); (P3s) paths entre aspas no offending_paths,
amarração PROVIDED_PATH_KEYS×sanitizePersistedProvided por teste, timeout no
git do teste, satisfies Pick real. Suíte 901→904 (897→900 passed, +3 its de
emenda; files 72).

## Reavaliação — ISSUE-0004 tool fantasma no guidance (D-33), 2026-11-09

Capability paths tocados: src/fiscal-blockers.ts (1 linha: blockerOwner
librarian_status memory_recall→ppirtv_checkout, tool REAL do registro —
veredito documental oraculo-clean-code cap2 l.906-920), tests/
fiscal-blockers.integration.test.ts (SENTINELA CONSUMIDA: RED provado ao vivo
quando a cura chegou; teste novo julga a TABELA INTEIRA contra o registro VIVO
de tools do server.ts — nenhuma tool fantasma passa). flow-engine.ts
intocado (camping N/A). Suíte INALTERADA em 896 (892+4, files 70 — a
sentinela foi reescrita 1:1, não somada). EMENDA adversarial (0P1/1P2/6P3):
vacina por CONSTRUÇÃO no teste (pares if/return extraídos por regex + TODO
guidance tool: do módulo varrido contra o registro vivo — mutation probe
do adversário pagou a classe da lista hardcoded).

## Reavaliação — ISSUE-0005 typecheck de tests/ no pipeline (D-32), 2026-11-09

Capability paths tocados: tsconfig.tests.json (NOVO: extends base, noEmit,
lib ES2023, include src+tests), package.json (script check:types entrando no
check ANTES do vitest), scripts/validate-flow-engine-boundary.d.mts (NOVO:
declarações do validador .mjs para o typecheck consumir), tests/ (curadoria
de ~130 erros herdados em 18 arquivos: fixtures completas — Meeting 8 campos,
GoalVerdictInput.next_step, GateRequirement.kind; imports de tipos; as const
dos profiles; casts de envelope dinâmico; ! só em asserts). Baseline RED
congelado (251 linhas tsc, src/ puro 0 — BASELINE-RED.txt reabrível na pasta
de evidências). tsc 0 erros; suíte 896 (892 passed + 4 skipped, files 70)
VERDE sem mudança de comportamento; zero src/*.ts de runtime no corte.
EMENDA adversarial (5 revisores, 0 P1/4 P2/10 P3): receipt suite corrigido
(892+0+4=896, files 70, comando atual — o total 852 e o rótulo "Onda 5"
estavam congelados há 4 cortes; 2aad953 gravou total-como-passed) +
VACINA no fiscal check-capacity.mjs (cruzamento passed+failed+skipped===total,
CAPACITY_RECEIPT_SUITE_TOTAL_MISMATCH); d.mts com vocabulários FECHADOS
espelhados do .mjs (probe provou tsc aceitando mode SHRINKGG) e sem label
fantasma; README com o pipeline real do check; spawn git sem timeout =
duplicata de classe já estacionada (EST ADV-ONDA5).

## Reavaliação — D-31 emenda adversarial: aviso unconfirmed + fronteira envelope + preflight simétrico, 2026-11-09

Capability paths tocados: src/flow-engine.ts (cola pura — julgamento extraído;
nonblank +10, decisões −1), src/gate-provided-paths.ts (NOVO: julgamento de
provided paths — ressalva na nascente, aviso provided_unconfirmed_deletions do
par canônico changed+deleted, fronteira = workspace do envelope, isExistingFile),
src/domain.ts (GateRecord.provided_unconfirmed_deletions?), tests/
(gate-provided-paths.test.ts 4→9: bypass P1 RED no baseline 0c6dda9 + sem-binding
+ diretório + preflight + V5 documental; asserts reforçados: status passed,
envelope.workspace, ressalva sem deleted legítimo). Camping EXCEPTION integrity
(record 39; 38 selado com commit 0c6dda9 + parent 7c76632). Suíte 891→896.
Limits vigentes: existsSync→statSync isFile NO workspace do envelope; SEM
envelope a ressalva fica ausente (nunca CWD do servidor); par changed+deleted
simultâneo entra por atestação com aviso quando não confirmável (indistinguível
de deleção real no disco — decisão documental cap7/cap8).

## Reavaliação — D-31 ISSUE-0002: ressalva provided_missing_paths + expurgo da union, 2026-11-09

Capability paths tocados: src/flow-engine.ts (gate implementacao: union só com
paths existentes + ressalva provided_missing_paths no GateRecord + expurgo por
deleted_files com assert pré-expurgo), src/domain.ts (GateRecord.provided_missing_paths?),
tests/ (+1 arquivo gate-provided-paths.test.ts, 4 testes RED-first; expurgo literal
testado e rejeitado com regresso medido — #6 preservado). Camping EXCEPTION
urgent_hotfix (record 38, RED real baseline 7c76632). Suíte 887→891.

## Reavaliação — D-30 emenda 3: receipt re-ancorado + missing_context, 2026-11-09

Consolidado automático da adversarial completou (22 agrupados): P2 do receipt
(head/tree_hash congelados — mesma classe da Onda 5) curado com âncoras reais
write-tree; P3 missing_context exercitado (ramo 3 faltantes); E2E v3
estacionado; acentuação/freeze declarados não-curados deliberados. Suíte 887.

## Reavaliação — Testes de integração dos 4 módulos de política + E2E golden-path, 2026-11-09

Capability paths tocados: tests/ (+6 arquivos: helper fixture + 4 suítes
integration + 1 e2e; 35 testes novos após emendas adversariais). Cobertura
direta onde era indireta: meeting-policy/fiscal-blockers/ppirtv-checkin/
memory-promotion agora com consumidor de teste próprio; E2E do ciclo completo
(start→advances reais→gate/review→status→verdict) com artefatos persistidos
conferidos no disco + idempotência. Vigília provada por mutação 5/5 (RED +
revert imediato, src/ byte-igual). Emendas adversariais (5 revisores, veredito
$oraculo-clean-code): fixture completa SEM casts + tsc strict pontual LIMPO,
E2E pela máquina de estados (3 goalAdvance), formas fechadas, sentinelas de
bugs conhecidos (tool fantasma librarian_status, falso-positivo rodoviaria).
Zero src/ no corte final. Suíte 852→887 (medido: 883 passed + 4 skipped).

## Reavaliação — Mapa de decisões público FLOW_ENGINE_DECISIONS_MAP, 2026-11-09

Documental: docs/architecture/FLOW_ENGINE_DECISIONS_MAP.md (projeção pública
versionada do mapa D-01..D-29; tabela dúvida-comum→decisão + L1/L2 `rg "D-xx"`
para consumo por LLM). Publicação completa: README + docs/INDEX (2 seções) +
docs/architecture/INDEX + AGENTS (rota) + INDEX raiz; PLAYBOOK regen (AGENTS é
fonte). Zero src; fotografia interna .agents/MAPAS/261109b não versiona por design.

## Reavaliação — Rodada documental pós-maratona, 2026-11-09

Documental: src/INDEX.md + netos memory/security (mapa de código local por
design do gitignore), INDEX raiz em árvore, README roteia o mapa, fix links
MAPAS. Validado check-markdown-links (doc viva limpa). Zero src.

## Reavaliação — Onda 7 emenda: adversarial 0 P1/3 P2/7 P3 — contagens 5341/−408, 2026-11-09

Owner $oraculo-refatoracao (mesma sessão, flow 3952): baseline real 601c8ac =
5341L (linha fantasma do split pela 3ª vez — o número da prosa veio do script
de corte, não do wc -l), delta −408L; range l.4837-5268; claim errorMessage
qualificado (2 cópias privadas pré-existentes em memory/ ficam). Zero mudança
de código (emenda documental). Estacionados: testes diretos dos 33 símbolos +
seletor mcp.test no record (tio-testador); robustez pré-existente fiel.

## Reavaliação — selagem pós-commit da Onda 7 (última), 2026-11-09

Documental: record FE-2026-11-09-ONDA7-MEMORY-PROMOTION-SHRINK selado no
ledger (commit=c99ef481, parent=601c8aca) após push do corte; janela
acumulada defacc1→c99ef48 (emenda 3ff6d7e + playbook + corte). Suíte e
receipts unchanged (852). Zero src no commit (ledger + par CAPACITY).

## Reavaliação — Onda 7 (ÚLTIMA): eixo memory-v2/promotion fora do monólito, 2026-11-09

Owner $oraculo-refatoracao (Trilho onda7-memory-promotion, flow 3952; GO único
do dono — última família da maratona): 33 símbolos (32 funcs + 1 type) →
src/memory-promotion.ts (458L); errorMessage → lang-utils (fonte única);
motor 5342→4933 (−409L) com zero símbolo novo; suíte 848+4=852 SEM editar
teste; tsc 0; vacina TOTAL pegou 9 mortos antes do commit (6 do corte + 3 de
linhas únicas). Camping SHRINK com janela acumulada defacc1→corte. Maratona
de famílias ENCERRA aqui; resta núcleo de orquestração por desenho.

## Reavaliação — Onda 6 emenda: adversarial 0 P1/3 P2/10 P3 — 42 imports mortos, 2026-11-09

Emenda documental adicional: projeção PLAYBOOK regen commitada (fontes
napkin/ACTIVE da Onda 6; worktree limpo para a corroboração do verdict).
Suíte/receipts unchanged (852).

Owner $oraculo-refatoracao (mesma sessão, flow 3917; mesa QUESTIONADORES-ATIVADO):
vacina anti-import-morto revelou que só varria o bloco NOVO — 8 mortificados
pelo corte + 34 acumulados das Ondas 1-5 = **42 cortados**; monólito
5503→5341; tsc 0; suíte 848+4=852 sem editar teste. Contagens reconciliadas
(baseline 6155 real; import 12 símbolos; msg b5d5f95: 23 imports, não 25).
`__stash__` do record selado documentado no EVOLUTION.md (imutável pós-selo).
Estacionados: testes diretos (tio-testador), invariante parent→base_blob
(Trilho futuro), README stale.

## Reavaliação — selagem pós-commit da Onda 6, 2026-11-09

Documental: record FE-2026-11-09-ONDA6-PPIRTV-CHECKIN-SHRINK selado no ledger
(commit=defacc1f1, parent=b5d5f9514) após push do corte; janela acumulada
e0ec9d1..cobre emenda b5d5f95 (imports) + corte defacc1. Suíte/receipts
unchanged (852). Zero src no commit (ledger + par CAPACITY).

## Reavaliação — Onda 6: check-in/check-out PPIRTV fora do monólito, 2026-11-09

Owner $oraculo-refatoracao (Trilho onda6-ppirtv-checkin, flow 3917; GO único
do dono, mesa QUESTIONADORES-ATIVADO, RESPIRA-ANTES-DE-CODAR): 23 funções + 2
consts (check-in/out + accountability + evidence-quality + work-progress +
memoryMiningStatus) → src/ppirtv-checkin.ts (696L); bloco autônomo (zero
função não-migrante consumida, probe pré-corte); motor 6156→5503 (−652L
líquido) com zero símbolo novo; suíte 848+4=852 SEM editar teste; tsc 0.
Vacina Onda 5 paga no primeiro uso: varredura anti-import-morto pegou 2
mortos ANTES do commit. Camping SHRINK. Ficam: memory-v2/promotion (onda
futura) e utils do motor.

## Reavaliação — Onda 5 emenda: adversarial 0 P1/2 P2/8 P3 curada no corte, 2026-11-09

Owner $oraculo-refatoracao (mesma sessão, flow 3874): **P2 receipt re-ancorado**
(head=87981d9 + tree_hash=6cba77f5 write-tree da árvore staged medida pela
suíte 848+4=852; antes congelado em db823f1 há 4 receipts); **25 imports
mortos cortados** (15 monólito + 10 módulo — tsc não flagrava sem noUnusedLocals);
**contagens reconciliadas por medição**: baseline real 7071L → **−901L**;
50 símbolos movidos (44 selo AST + 2 consts + 4 tipos). Estacionados: teste
direto do módulo (tio-testador), tautologia expect(true) na fixture RED,
spawn git sem timeout, asserts fracos.

## Reavaliação — selagem pós-commit da Onda 5, 2026-11-09

Documental: record FE-2026-11-09-ONDA5-FISCAL-BLOCKERS-SHRINK selado no
ledger de camping (commit=e0ec9d17, parent=db823f1d) após push do corte;
suíte e receipts unchanged (852). Zero src no commit (docs + par CAPACITY).

## Reavaliação — Onda 5: diagnóstico de bloqueio fiscal fora do monólito, 2026-11-09

Owner $oraculo-refatoracao (Trilho onda5-fiscal-blockers, flow 3874; GO único
do dono, régua ESCOTEIRO-ONDA): ~48 símbolos (librarian/blocker-diagnostics/
memory-mining-blocked/ações diretas/loop) → src/fiscal-blockers.ts (995L);
requireText/nowIso → lang-utils (fonte única). Motor 7072→6170 (−902L) com
zero símbolo novo; suíte 848+4=852 SEM editar teste; tsc 0 erros. Camping
SHRINK. Ficam: avaliação (evaluateFiscalPolicy), check-in/graphify,
promotion-scope (eixos futuros).

## Reavaliação — Cura-6 emenda: P1 da adversarial curado (grandfathering) + P3s, 2026-11-09

Owner $oraculo-refatoracao (mesma sessão, mesa QUESTIONADORES-ATIVADO): P1
convergente de 3 revisores (birthRecords re-julgava selos legados sem
parent_commit — probes reais 4bf8aab..HEAD com 5-15 COMMIT_SEAL_PARENT_MISSING
falsos) CURADO com RED F + grandfathering por selo já commitado no manifest do
HEAD (committedSealKeys id+commit; nascimento = selo ainda não commitado);
probe real pós-fix: 0 falsos. P3 pago no mesmo corte: cat-file do chain com
blob loose (LEDGER_CHAIN_BLOB_UNREADABLE estruturado), record.id ??
"unknown" no birth loop, typo receipt. Contador da suíte corrigido por
medição viva: 848+4=852 (o +4 anterior estava congelado pré-vacina E).
P2/P3 estacionados: teste legado cwd, cobertura merge (resistiu por probe),
timeout spawns, /dev/null, vacina da 3ª comparação, trio de reasons do
encolhido, assimetria pós-TARGET_MISSING.

## Reavaliação — Cura-6: rede do fiscal + janelas + vocabulário, 2026-11-09

Owner $oraculo-refatoracao (Trilho cura6-seal-remaining, flow 3834; GO único
do dono no veredito do oráculo-clean-code): P2-A RECORD_REMOVED com reason
próprio (fim do BASE_LEDGER_UNREADABLE falso); P2-B birthRecords=chainRecords
(todos os records da chain nascem conferidos); P2-C vacinas de invariância do
canonicalJson (E discriminante RED-por-mutação + D integração); P3s
TARGET_MISSING distinto de NOT_FOUND + enums unificados + typo + receipt
dict. 3 REDs baseline 1ed5dcb -> GREEN; suíte 846+4=850; camping
NOT_APPLICABLE (fiscal puro). Suíte medida antes do incidente do stash
conflitado (resolvido restaurando HEAD; stash antigo preservado).

## Reavaliação — Cura-5: error-path do selo estruturado + janelas de selo, 2026-11-09

Owner $oraculo-refatoracao (Trilho cura5-seal-diff-crash, flow 3805; P1 da
adversarial cura-4): rev-list de linhagem no MESMO try do rev-parse do blob
(commit inexistente devolve COMMIT_SEAL_COMMIT_NOT_FOUND — crash sem receipt
era regressão do 8ad367a; lição REGRESSAO-ERROR-PATH-TRY-CATCH); blob do
nascimento no path de declaração (COMMIT_SEAL_BLOB_MISMATCH); deselagem
fechada no LEDGER_PREFIX (guard do par + COMMIT_SEAL_COMMIT_MISSING);
canonicalJson nas 3 comparações de record. 3 REDs no baseline c7b2ed6 ->
GREEN; suíte 842+4=846; camping NOT_APPLICABLE (motor intocado — primeira
cura 100% fiscal, sem record por desenho). Aprendizado de fixture: --head
WORKTREE faz o seal-diff ler o worktree sujo; declaration só é selecionado
quando base_blob/head_blob casam o par do diff.

## Reavaliação — Cura-4: linhagem incondicional + rede antes da pá, 2026-11-08

Owner $oraculo-refatoracao (Trilho cura4-seal-lineage-unico, flow 3778; GO do
dono aceitando recomendação $oraculo-clean-code): sealLineageReasons helper
único nos 3 gates (motor-laundering B1 + fabricado B2 fechados);
selectorIsReplayable com self-match + grandfathering LEGACY_SELECTOR_EXEMPT
(C); providedSatisfied enterrado (F4); backfillReattachLedger único com ordem
unificada (G5); dialetos pinados; guard importSpecifier(consumer, undefined).
4 REDs no baseline 7d5b67b -> GREEN; suíte 839+4=843 sem editar teste. Camping
EXCEPTION PASS reasons []; selagem 8ad367a COM parent_commit 7d5b67b; exempt
completo com 12 ids medidos (probe da mesa QUESTIONADORES-ATIVADO).

## Reavaliação — Emenda adversarial Onda 4 (0 P1 consolidada), 2026-11-08

Owner $projeto-manter-changelog: conferência na sessão dona — 62/62 eram as 3
suítes do eixo (receipt completado); 7 consumers de officialGoalNeedsCanonicalVerdict
(não 9; MD+CHANGELOG emendados); prosa das variantes precisa (canonicalizadores
equivalentes por probe; divergência real = coerção+comparação);
providedSatisfied CONFIRMADO morto (remoção na cura-4); header meeting-policy
stale REFUTADO. Suíte permanece 835+4=839 @4aed637.

## Reavaliação — Onda 4: eixo gate-resolution migra + higiene Onda 3 paga, 2026-11-08

Owner $oraculo-refatoracao (Trilho onda4-gate-resolution, flow 3751; GO do
dono, ESCOTEIRO-ONDA): 11 símbolos do eixo (wrappers de requisito, atestação
de review, família verdict-coherence com renomes anti-colisão) →
src/gate-resolution.ts (646→784L); variantes de EVIDENCE coabitam SEM
unificação (laudo 2026-10-17); higiene EST-ADV-ONDA3 itens 1-4 no mesmo corte
(header, des-exports, par morto com rg, imports, providedSatisfied). Motor
7223→7097 (−126L); suíte 835+4=839 sem editar teste. Camping SHRINK PASS reasons [] (−11 símbolos, −116 linhas
não-vazias, 0 exports); selagem pós-commit 8505275 COM parent_commit 6e0ce92.

## Reavaliação — Emenda documental contagens Onda 3 (adversarial consolidada), 2026-11-08

Owner $projeto-manter-changelog (consolidação da adversarial Onda 3 na sessão
dona, 0 P1): FLOW_ENGINE_EVOLUTION.md + CHANGELOG recebem as contagens
reconciliadas por medição (47 removed_symbols / 48 decls meeting-policy / 54
removidas no diff / 8179→7210 = −969L) + nota de convenção consumers
(importador direto). Sem mudança de código; suíte permanece 835+4=839 @ad82485.

## Reavaliação — Cura-3: seletor-regex + parent obrigatório + backfill terminal, 2026-11-08

Owner $oraculo-refatoracao (Trilho cura3-selo-parent-obrigatorio, flow 3719; GO
do dono): gate de seletores valida REGEX de fato (selectorRunsAsRegex; parens
literais rodavam 0 testes com exit 0 — falso verde de replay); selagem exige
parent_commit (MISSING/REMOVED) e o path de declaração confere linhagem
same-commit (LEDGER_PREFIX + sealedParentReasons); early-return terminal ganha
o backfill do re-attach. Suíte 835+4=839 (3 REDs provados no baseline d46a415).
Camping EXCEPTION integrity PASS reasons []; selagem pós-commit em cb0b4aa COM
parent_commit d46a415 (full) — exigido pelo próprio gate novo; decision_sites +1
(reattachHistory no early-return terminal).

## Reavaliação — Onda 3: política de meetings fora do monólito (SHRINK paga FE-DEBT-006), 2026-11-08

Owner $oraculo-refatoracao (Trilho onda3-meetings-policy, flow 3693; GO do
dono): 48 símbolos top-level do eixo meeting/required_cooperation →
src/meeting-policy.ts (941L, família sequencer completa — dependência cruzada
refutou exclusão por eixo); lang-utils (fonte única) + fiscal-policy ganham
latestFiscalBlockEvent/MEMORY_MINING. Motor 8180→7210 (−970L, −12%) com ZERO
símbolos adicionados (AST); suíte 832+4=836 sem editar teste; camping SHRINK
reasons [] com pays_debt_id=FE-DEBT-006 — a dívida sai do ledger.
Record selado pós-commit em 9ad23ee **com parent_commit** (mitigação P2 adversarial).
Emenda: one-liner gravou path por bug; o **selo vivo pegou o falso**
(COMMIT_SEAL_PARENT_MISMATCH) e o pai real e809b054 foi gravado e validado
na mesma sessão.

## Reavaliação — Cura-2: selo vivo confere linhagem + backfill do re-attach, 2026-11-08

Owner $oraculo-refatoracao (Trilho cura2-validador-selo-vivo, flow 3667; GO do
dono): selo VIVO reprova COMMIT_SEAL_PARENT_MISMATCH (P1 da adversarial da
cura — helper vivia só no bootstrap morto); fonte única parentMatchesCommit;
selectedParent sempre full sha; bootstrap isento como o path de declaração;
backfill do re-attach via ensureLedgerTransitionRecorded; higiene (regex, MD,
CAPACITY espaçamento, commits full). 2 REDs → GREEN 35/35; suíte 832+4=836.
Record selado pós-commit em 49524c3.

## Reavaliação — Corte de cura adversarial 2/2b: ordem do evento + linhagem do ledger, 2026-11-08

Owner $oraculo-refatoracao (Trilho cura-adversarial-linhagem-ledger, flow 3637;
GO PADRAO do dono): P1 2b — ledger de spt_traceability_reattached só após
saveFlow (flag reattachLedgerData, actor dex-code; history atômico com o save);
P1 Onda 2 — sealedParentReasons no validador confere pai armazenado inclusive
em pai único (COMMIT_PARENT_MISMATCH, prefixo ≥7); linhagem do ledger corrigida
(0bdd375 full / full shas). Higiene: CAPACITY dedup, 3 gaps de teste, hoist,
un-export. 2 REDs → GREEN 33/33; suíte 830+4=834.
Record selado pós-commit em 9facae1.

## Reavaliação — Onda 2b: evento de re-attach + pré-indexação SptTraceIndex, 2026-11-08

Owner $oraculo-refatoracao (Trilho onda2b-fecha-fe-debt-006, flow 3601; GO
PADRAO do dono): evento spt_traceability_reattached (history+ledger) no
re-bind de flow órfão via helper puro; índice SptTraceIndex (WeakMap, O(C+E))
consumido por qualify/cobertura/declarative — zero .find linear no caminho de
qualificação; shape persistido inalterado (índice lazy para flows antigos).
RED→GREEN 11/11 (+1 teste); suíte 828+4=832; camping EXCEPTION integrity
 reasons []; record selado pós-commit em 145ac4e; pagamento do record FE-DEBT-006
agendado no SHRINK verificado da Onda 3.

## Reavaliação — Onda 2: sentinela de admissão v3 no SSOT, 2026-11-08

Owner $oraculo-refatoracao (Trilho onda2-sentinela-admissao-v3, flow 3570;
GO PADRAO do dono): assertCriterionProofAdmission no SSOT spt-traceability
(3 casos, mensagens preservadas byte a byte); monólito com zero checagem
SPT_V3 inline (rg prova). RED→GREEN 10/10; suíte 827+4=831 (+1); build
verde; camping reasons [] (selagem pós-commit da noite classificou os
records como retroativos — a cura do validador provada em corte real).

## Reavaliação — Convergência PR12 (rota canônica única) + cura do validador de camping, 2026-11-08

Owner $oraculo-refatoracao (Trilho convergencia-pr12, flow 3501; GO do dono no
veredito do $oraculo-pragmatico): review_scope_attribution é a ÚNICA rota
canônica — merge do PR12 (binding v1 revisor+base+fp, tipo extraído, motor
-26) + revert do path_attribution (supersede record; preservados T24b/Onda 1,
records, schema-status). RED real: 6 cenários MCP stdio falhavam por forma de
path 8.3×longo — assert curada por identidade fs (dev+ino). Validador de
camping curado em 2 classes com RED (20/20): sealed_retroactive (marcado em
cópia pelo CLI via merge-base) + supersedes_record — regra-mãe preservada.
Camping da convergência VERDE (reasons: []). Suíte 826+4=830 (65 files; +5).

## Reavaliação — Regressão C-01 issue #11: path_attribution no goal_verdict, 2026-11-07

Owner $oraculo-refatoracao (relato do dono, RED confirmado em 05e8563): rota
pública `path_attribution` {path, sha256, justification} no verdict para aceitar
inclusão legítima de pending_review_additions — política pura
`applyPathAttribution` + `applyPathAttributionUnblock` + `readWorkspaceFileAt`
em src/review-snapshot.ts (triagem sha divergente/indeterminado/sensível SEM
aplicar; unblock lança PATH_ATTRIBUTION_TRIAGE); cola mínima no motor
(helper deps); schema MCP com campo opcional documentado. RED→GREEN fiel ao
roteiro do dono + teste de triagem: 8/8 no arquivo; suíte 821+4=825 (+2);
build verde. Camping EXCEPTION public_compatibility: line/decision limits OK —
resta apenas CONSECUTIVE_EXCEPTION_FORBIDDEN (lacuna de classe já estacionada:
validador não modela selagem retroativa). Drift [status] do
SCHEMA/dex.spt.v3.schm.md ('vivo'→'ativo') curado no mesmo commit
(check-schemas 0 findings).

## Reavaliação — selagem pós-commit da Onda 1, 2026-11-07

Selagem do record FE-2026-11-07-ONDA1-GOAL-START-SSOT no ledger (commit
115d7e5, parent 05e8563) — sem mudança de código; suíte 819+4=823/64 do
corte segue valendo. Ritual do ledger: o sha só existe depois do commit
(stripSeal do validador permite append de commit/parent_commit).

## Reavaliação — Onda 1 desmontagem: teto terminal consome SSOT de goal_start, 2026-11-07

Owner $oraculo-refatoracao (Trilho desmontagem-flow-engine-ondas, flow 3464):
RED→GREEN T24b `tests/engine.test.ts` — motor REAL na rota `close_flow_with_reservation`,
sequência validada pelo oráculo `validateSequenceSteps` + schema-index espelhado
(RED: `evidence_required` undefined na cópia; GREEN: `true`+`source`+sequência
aprovada). Diff líquido no monólito: 1 import + 1 linha; suíte 819+4=823/64
(+1 teste). Camping EXCEPTION `public_compatibility` no ledger (record
FE-2026-11-07-ONDA1-GOAL-START-SSOT) + selagem retroativa: FE-DEBT-006 item
3ª cópia PAGO. Finding de classe registrado: CONSECUTIVE_EXCEPTION_FORBIDDEN
não modela selagem retroativa (record ISSUE11 entrando depois do commit 5b66f56
— cadeia quebrou no 5b66f56 sem record; validador precisa distinguir corte
novo × selagem de histórico; estacionado com owner $oraculo-refatoracao).

## Reavaliação — issue 11, atribuição fiscal, 2026-11-07

O runtime recebe a atribuição explícita por `evidence_add`, vincula a evidência
à base Git e aos arquivos observados, e revalida essa identidade no veredito.
O teste público usa MCP stdio com código legítimo, exclusão externa, alterações
posteriores, caminho novo, alias de caminho protegido e fingerprint divergente.
O veredito registra os IDs usados e o conjunto efetivamente avaliado.
Proveniência semântica continua sendo atestação do revisor. O flow real do
consumidor foi preservado durante a prova em fixtures sintéticas.
Build e `npm run check` passaram após integração a `main` em `0bdd375`:
**825 passed + 4 skipped = 829, 64 files, exit 0**. Gate do motor: SHRINK,
26 linhas não vazias removidas, zero novas decisões. Seis cenários MCP stdio
passaram. Os scripts do gate histórico permanecem iguais aos de `main`.

## Reavaliação — pacote workflow desmontagem-monolito-ondas, 2026-11-07

Owner $oraculo-refatoracao/executor: nascimento do pacote local (dex.workflow.v1
rev 1.7 — WORKFLOW/RULES/SCHEMA/USAGE/CHANGELOG/CAPACITY; validador
check-workflow.py OK exit 0). Sem mudança de código: suíte 818+4=822/64 segue
valendo. Fotografia ANTES da desmontagem registrada no corte 4d75dd2 (CRG
2618n/39471a/58com, receipt captured built_at==HEAD) + MAPAS/INDEX.md +
HISTORICO-DESMONTAGEM.md retroativo (12 ondas com símbolos→destino→commit→prova).
Onda 1 (3ª cópia goal_start → SSOT error-envelope) fica na fila do flow 3464.

## Reavaliação — diretriz ESCOTEIRO-ONDA (docs/régua), 2026-11-07

Owner AGENTS local: emenda à cláusula de maratona — ondas densas executam A
CADA AJUSTE (fix que toca cluster mapeado extrai a onda inteira; maratona
contínua, não bloco). Sem mudança de código: suíte 818+4=822/64 continua
valendo; superfícies: AGENTS.md local (gitignored, fonte do PLAYBOOK),
CHANGELOG, PLAYBOOK regen.

## Reavaliação — issue #11: verdict bloqueado não persiste ampliação, 2026-11-07

Owner review-snapshot/flow-engine: fix com RED real (molde commit-then-verdict
do relato da issue, 2 casos — RED 2/2 provado antes da cura, GREEN depois).
Cura: `restoreBlockedVerdictSnapshot` + `pendingReviewAdditionsFor` (funções
puras NOVAS em review-snapshot.ts, FORA do monólito) — o verdict REJEITADO
restaura changed_files/deleted_files do último gate aprovado com snapshot e
registra os acréscimos como `pending_review_additions` auditáveis no evento
fiscal_policy_blocked (history+ledger, payload único fatorado); a avaliação
continua honesta com o conjunto corrente. Recuperação pública: goal_status
expõe pending (lean=count+receita <5KB; full=array). Vizinho atualizado com
intenção preservada: git-porcelain-quoting C-2 agora observa o espaçado
desquotado no PENDING (contrato sem-aspas vale em conjunto fiscal nenhum).
Camping EXCEPTION (fix com RED real; flow-engine só cola ~26 linhas; marker
FE-2026-11-07-ISSUE11-BLOCKED-VERDICT-SNAPSHOT no MD). Suíte medida:
**818 passed + 4 skipped = 822, 64 files, exit 0**. Escopo:
src/review-snapshot.ts, src/flow-engine.ts, tests/git-corroboration-commits.test.ts,
tests/git-porcelain-quoting.test.ts, CHANGELOG, FLOW_ENGINE_EVOLUTION.md, Trilho.

## Reavaliação — envelope família todas as rotas (smoke de régua), 2026-11-07

Owner error-envelope/tests: **P1** — 4ª cópia da sequência no próprio SSOT
curada: `terminalReservationTail` agora ensina `goal_start` com
`evidence_required: true` + `source` (rota composta do teto terminal;
vacina da rota `attempt_regress_limit_reached` com GREEN da sequência
inteira + RED documentado da forma antiga). **P2#1** — builders com `true`
literal (placeholder string em `z.boolean()` falhava verbatim por tipo);
replay verbatim-por-tipo nas 3 rotas. **P2#2** — schema-index movido para
`tests/helpers/sequence-schema-index.ts` e espelhado contra o tools/list
REAL no `mcp.test.ts` (required+type+enum por campo; index completado com
enums de goal_start, `flow_role`, `goal_verdict` integral, `flow_archive`;
espelho caçou 2 drifts do index velho: `flow_id` das meetings é optional).
Suíte medida: **816 passed + 4 skipped = 820, 64 files** (antes 813/817 —
o contador `files: 59` do receipt anterior estava congelado; achado P2#4
do smoke corrigido de passagem). +3 testes (error-envelope 22→25).
flow-engine.ts INTOCADO (3ª cópia l.6087 segue na FE-DEBT-006;
camping NOT_APPLICABLE). Escopo: src/error-envelope.ts,
tests/error-envelope.test.ts, tests/helpers/sequence-schema-index.ts (novo),
tests/mcp.test.ts, CHANGELOG, FLOW_ENGINE_EVOLUTION.md, Trilho novo.

## Reavaliação — P1 workflow revisao-adversarial evidence_required, 2026-11-07

Owner error-envelope/server: builders `recoverTraceabilityRequiredAction` +
`goalStartRequiredAction` movidos para `src/error-envelope.ts` (SSOT curado:
`evidence_required` nos args ensinados, origem de leitura no passo 1); server
consome sem duplicata inline (bloco TRACEABILITY_MISSING e GOAL_NAO_ATIVO).
Vacina: schema-index do `validateSequenceSteps` cobre `goal_start` (required
vivo: workspace/spt_path/objective/idempotency_key/evidence_required/source) e
`spt_validate`; RED documentado (forma do P1 REPROVADA em teste) + GREEN dos
builders — 22/22 no arquivo. flow-engine.ts INTOCADO (3a copia l.6087 →
FE-DEBT-006; camping NOT_APPLICABLE). Escopo: src/error-envelope.ts,
src/server.ts, tests/error-envelope.test.ts, CHANGELOG, CAPACITY (2),
FLOW_ENGINE_EVOLUTION.md, Trilho novo. Docs de fidelidade do corte anterior
corrigidas (narrativa cappedCoverageDetails/missingCriterionCoverage; 810/814;
2710-2730; 11d5eb0 no corpo; headings ###).

## Reavaliação — issue #10 review-fixes (+2ª revisão 9 lentes), 2026-11-07

Owner engine/server: correções da revisão adversarial (6 lentes) — envelope
`SPT_V3_TRACEABILITY_MISSING` aponta `goal_start` (única rota que reata;
`goal_resume` não curava — mantinha o loop original da issue); `goal_status`
lean (default) expõe binding via `sptBindingStatus` único (spread nos 3
details, SRP); reason fecha em 1 rodada (ER/task dona, ids citados, aprovada
não citada, pipe entre provas, cap 4000); 1 passada de diagnostics (wrapper
morto removido); estreitamento de `goal_binding` no call-site. 9/9 testes (4+5
novos: órfão, misto, âncora, lean, verde-multi). Camping CONTAIN PASS
(FE-DEBT-006 aberta — sentinelas/evento de auditoria/O(C+E)/saneamento —
pagável pela onda densa). P1 da revisão refutado na fonte (fingerprint cobre
contrato inteiro). Escopo: src (3) + teste + arquitetura (2) + contrato (1).

2ª revisão adversarial (9 lentes, 8 relatórios; mimo cancelada pelo dono)
aplicada no mesmo corte: envelope agora com `required_tool_sequence`
executável (goal_status lê `goal_envelope.idempotency_key` → spt_validate →
goal_start completo — `args:{flow_id}` sozinho falhava no schema e key nova
criaria flow duplicado); teste lean exercita o branch lean real
(`detail:"lean"` explícito); reason ação-primeiro (cite a aprovada antes de
anexe); `citedIds` hoisted; export de `cappedCoverageDetails` removido;
regex do misto ancorada no id real; jornada da cura (re-bind → prova →
verdict) provada no teste do órfão. Delta medido: receipt goal_start
5173→5229 chars (56 bytes dos 2 escalares de binding) — teto do teste de
orçamento lean 5200→5300 com bump DECLARADO e comentário dono-do-gasto;
suíte 810/814 (4 skip preexistentes; 809 era snapshot pre-6o-it — corrigido pela revisao do workflow). Docs: contrato separou `SPT_INVALIDO`
(rota spt_validate); header corte anterior SHRINK→EXCEPTION (drift
MD×ledger); FLOW_ENGINE_EVOLUTION com emenda da 2ª revisão. Refutado:
`debt.responsibility === declaration.responsibility` é exigência do
validador (l.323).

## Reavaliação — issue #10 verdict que ensina, 2026-11-07

Owner spt-traceability/flow-engine: rotas A+B da issue #10 — erro de cobertura
detalha por critério (`proof_not_passed` com evaluation literal /
`no_criterion_proof` com rota de correção); `goal_status` expõe
`spt_contract_version`/`spt_traceability_present`; re-bind do mesmo SPT v3
reata traceability de flows órfãos. Camping `check:flow-engine` PASS
(EXCEPTION urgent_hotfix com extração embutida: gate SPT v3 do verdict saiu
inteiro para `assertSptV3PositiveVerdictCoverage`; engine −6 linhas, −2
decisões; RED 4/4 → GREEN 4/4, receipt baseline). Pacote
`manutencao-iterativa-com-evidencia` 1.0.3: régua anti-escoteiro-minúsculo
(passo 6) + Meta-análise (cura finding do fiscal). Escopo: src (2) + teste +
arquitetura (2) + workflow (2).

# CAPACITY — Mapa de Capacidades dex-PPIRTV

> Fotografia estática gerada pela skill `dex-mapa-capacidades` no corte
> **commit `947fdb4` (2026-10-18)**. Não é checklist vivo: nova medição exige
> novo pedido/execução da skill. Não editar à mão o veredito das linhas —
> regenerar. Espelho comentado (matriz de 10 colunas com limites por linha):
> `.agents/AUDITORIAS/2026-10-18-mapa-capacidades-947fdb4.md` (local, não
> versionado).

## Identidade da fotografia

## Reavaliação — vacina banner + revisão PR #9, 2026-11-07

Owner tests/spt-kit: vacina da classe Obsolete Comment (issue #8) — teste
`tests/spt-kit-banner.test.ts` casa o range anunciado no `--schema` do
preflight com os checks emitidos no código (`add("Snn"`) e o cabeçalho com o
shape máximo. RED provado por mutação (banner S00..S10→S00..S09: 2 failed)
antes do GREEN 2/2 (receipt `.agents/receipts/2026-11-07-banner-vacina.log`).
Pull do PR #9 revisado pós-merge (banner confere; hook post-merge
`INALTERADO` — 1ª medição real em pull; PLAYBOOK regen FRESCO — a projeção do
PR #9 embutia fontes `.agents` locais da máquina de origem, drift entre
máquinas declarado). Issues #5/#6/#8 fechadas com comentário de prova. Escopo:
tests/spt-kit-banner.test.ts + PLAYBOOK regen.

## Reavaliação — localizadores publicados no PLAYBOOK, 2026-11-07

Owner playbook: fonte versionada para os dois localizadores do PR #9.
Escopo: lista de fontes, projeção gerada e índice documental. A prova usa
`--check` local, `--check-sent` em cópia entregue e busca em Markdown e JSON.
O painel aponta para `docs/INDEX.md`, que acompanha a entrega.

## Reavaliação — anuncio S10 do preflight, 2026-11-06

Owner spt-kit: `--schema` anuncia S00..S10, alinhado ao shape S10 ja
implementado. Somente texto e comentario; nenhum algoritmo alterado.
Fixture `plan-objeto.md`: achados=1/S10. Check anterior:799passed/4skipped;
revalidacao focal na base bc3f9b6 antes do envio. Escopo: preflight e CHANGELOG.

## Reavaliação — faxina dívidas estacionadas, 2026-11-06

Owner workflow/executor: workflow novo 1.0.0
`workflow/fechamento-goal-worktree-compartilhado/` (pacote 6 irmãos
dex.workflow.v1) capturando a receita do flow 3086 — review estrutural cobre
o COLETADO do worktree vivo, commit seletivo por proveniência, fechamento de
coerência com a janela irmã via receipt real. Fiscal `check-workflow.py` OK;
`check-schemas.py workflow/` 2 schemas, 0 findings. Dívidas locais
(`.agents/` gitignored) pagas no mesmo corte: 37/37 espelhos dex-memoria,
resíduo `.code-review-graph/` na LIXEIRA com MANIFEST, `PENDENTES.md` VALIDO
(3 abertas = decisão humana, roteadas), 11 seções 5-campos no
GATILHOS-VIVOS (15 E SE??), rota absoluta do fulltext clean-code no oráculo
global + fonte AC (commit `499ed2bb`). Escopo: workflow/ + INDEX + CHANGELOG.

## Reavaliação — hook post-merge paridade contratos, 2026-11-06

Owner playbook/hooks: hook post-merge auto-curativo sincroniza os 4 pares
globais (repo -> ~/.agents) apos pull; RECUSA sobrescrever global divergente
de ORIG_HEAD e de HEAD (edicao local viva). Lista de pares extraida para
scripts/canonical-pairs.mjs (fonte unica com o audit). Self-test 4/4
(COPIADO/JA-OK/RECUSADO/INALTERADO) RED->GREEN (receipt
.agents/receipts/2026-11-06-postmerge-selftest.log); audit:canonical e npm run
check verdes. Escopo: tools/playbook/hooks/post-merge(.impl.mjs) +
scripts/canonical-pairs.mjs + audit-canonical-sync.mjs (import).

## Reavaliação — spt-kit cobertura total, 2026-11-06

Owner spt-kit: preflight S00 agora diagnostica causa (bytes de abertura + causas
provaveis) e tolera BOM UTF-8 (alinhado ao parser oficial); novo S10 antecipa
presenca/shape dos 21 campos do dex.spt.v3 (campo ausente, plan array de
strings, tasks objetos, uncertainties>=1, chave desconhecida citando validas;
lista espelhada do SCHEMA). Instrucao de copia curada (GUIA/MOLDE/contratos:
copiar o BLOCO YAML, nunca o arquivo integral). 5 fixtures adversariais
RED->GREEN (falso verde x3 provado); suite 799|0|4 com npm run check exit 0;
sha256 do MOLDE bumpado (.schm.md rev 3) no mesmo commit. Escopo: spt-kit/ +
SCHEMA + docs/contracts; nenhum arquivo de src/ ou tests/ tocado por este corte.

## Reavaliação — arquivos unborn legados, 2026-11-05

Owner review-snapshot: recuperacao publica de arquivos regulares automaticos
nao declarados em repo ainda unborn e flow sem base; declaracoes historicas,
delecoes, HEAD/base e paths invalidos preservados. RED causal1/14GREEN antes
do reparo, focal20/20 depois; provas em .agents/receipts/snapshot-publica-20261105/.
Consumidor real workflows em validacao nesta sessao; nao antecipar verdict.
Fechamento 2026-11-06 (janela ZCode, commit de coerencia): o codigo dos 3
arquivos foi commitado apos suite focal 17/17 e suite completa 799|0|4 verdes;
receipts reais em
C:\Users\Administrator\.agents\skills\.agents\SYNC-LAB\Sincronizacao_2026.11.05\evidencias\ppirtv\
(o path .agents/receipts/snapshot-publica-20261105 citado acima estava desatualizado).

## Reavaliação 2026-11-05 — recuperação pública do snapshot (#6)

Base `ada0c0d`, Trilho `2026-11-05-recuperacao-snapshot-publica`.
Delta focal em `src/review-snapshot.ts` e no tipo Flow: status projeta o escopo
recuperado sem escrita; evidencia aceita persiste a mesma lista e o registro
de exclusoes legadas. Declaracoes, delecoes e fronteiras continuam estritas.
RED preservado em `.agents/receipts/snapshot-publica-20261105/red.log`;
GREEN e replay em `tests/review-snapshot-recovery.test.ts`.
Validacao final: 17 focais; `npm run check` com 794 passed/4 skipped/62 arquivos;
MCP novo com 32 tools. Uma rodada anterior falhou por EPERM no lock de reuniao;
log preservado e bateria isolada 24/24, sem alterar o lock neste corte.
Limite: recuperacao sintetica nao certifica fechamento do consumidor externo;
runtime persistente exige carregar o build final. Neste host, reinicio nativo
foi confirmado depois do build. Publicacao para revisao no PR #7; atualizacao
documental de fechamento sem novo comportamento. Matriz historica abaixo preservada.

## Reavaliação 2026-11-05 — verdict-learning SHRINK (issue #5.2)

Trilho `2026-11-05-verdict-learning-filtro-findings` (flow
`flow_20261105192958447_2993_0001`): SHRINK do camping flow-engine —
`deriveVerdictLearning`+`isStrongLearningText` extraídas para
`src/verdict-learning.ts` (módulo puro, tipos por import de
mining-policy/domain, sem ciclo; fachada ganha só o import/l.2767).
Comportamento (issue #5.2): review_findings só viram gold_mining com texto
forte (mesma regra do rationale) — a promoção cega criava candidatos de
confiança baixa (2 gerados ao vivo pelo flow 2950). RED 1/1 no baseline;
guard mining-policy verde SEM edição; porta explícita verdict_gold_mining
inalterada; registro FE-2026-11-05-VERDICT-LEARNING-FILTRO-FINDINGS
(SHRINK PASS). Suíte 782|0|4 (61 files); `npm run check` exit 0. Push fora
do corte.

Fechamento (mesma sessão): flow 2993 **complete** (veredito
`vrd_20261105194113176_3002_0001` pronto_com_ressalvas, camping SHRINK PASS,
mining 2 nuggets); ressava do dono: onda DENSA do cluster learning estacionada
(EST-20261105-ONDA-DENSA-VERDICT-LEARNING).

## Reavaliação 2026-11-05 — merge PR #7 (review-scope-recovery da irmã)

Trilho `.agents/PLAN-TASKS/2026-11-05-merge-pr7-review-scope-recovery.md`
(flow 3051 complete, veredito `vrd_20261105204506565_3058_0001`
pronto_com_ressalvas): merge consciente do PR #7 — recuperação de flows
LEGADOS pela rota pública (`recoverLegacyReviewScope` com **proveniência**:
diretório declarado permanece; dedupe volta a *Do One Thing*); suíte no main
62 files / **794|0|4**; conflitos só em PLAYBOOK (regen); PR #7 **MERGED**
(20:47) com comentário de prova; CRG-FRESH-GATE rodou sozinho no pre-commit
do merge. 3 lapidações menores registradas.

## Reavaliação 2026-11-05 — CRG-FRESH-GATE no pre-commit (diretriz do dono)

Trilho `2026-11-05-crg-gate-precommit` (flow 3022): hook pre-commit ganha
bloco CRG-FRESH-GATE — todo commit tocando src/tests/scripts atualiza o banco
CRG automaticamente (auto-curativo; CLI ausente = aviso não-bloqueante,
frota/P10). BARATA MORTA ao vivo: `update --base HEAD` é NO-OP (diff
HEAD..HEAD vazio) — banco estava preso em `339e3ca`/agosto com receipts de
falso verde; base DEFAULT (last_built) é a rota; pós-cura: built_at
`ada0c0d`, 2536 nós, 130 arquivos. INDEX do CRG e napkin atualizados
(superfícies locais). Gate que dependia de memória agora é engenharia
(impossibilitar o erro). Fechamento: flow 3022 **complete** (veredito
`vrd_20261105195738696_3030_0001` **pronto**, sem ressalvas).

Causa incendiária eliminada (mesma sessão, barata-scan do dono): o
`capture-cut.py` do método gerava os falsos verdes (`--base HEAD` NO-OP) —
curado com base DEFAULT + **pós-condição no receipt** (`built_at_commit` ==
`rev-parse HEAD`; divergindo nasce `failed`). Baseline honesta:
`regularizacao-261105` (2536 nós/130 arquivos). CRG-FRESH-GATE e lista do
capacity gate alinhados: `src/tests/scripts/workflow/tools` (barata irmã
do scan). Teste capacity-gate 1/1 sem edição.

## Reavaliação 2026-11-05 — snapshot unborn/aninhado/casing (issues #6 + #5.1)

Fechamento (mesma sessão): flow 2950 **complete** (veredito
`vrd_20261105191612400_2965_0001` pronto_com_ressalvas, gates de fase
passed, mining 2 nuggets ledger_only, memória-viva reconciliada);
documentação de selagem (CHANGELOG + playbook regen) no commit de docs da
mesma data.

Coletor e merge de corroboração saneados em `src/review-snapshot.ts` (Trilho
`2026-11-05-snapshot-unborn-aninhado`, flow `flow_20261105185901479_2950_0001`):
(1) repo **unborn** (sem HEAD) não tem mais corroboração por status
(`gitChangedFiles` = null — sem base não há diff atribuível; issue #6: 8.075
paths vs 105 declarados); (2) entrada com barra final do porcelain -z
(repo aninhado `book-to-skill/`) é descartada — diretório nunca foi revisável e
congelava o verdict com `REVIEW_SNAPSHOT_FILE_REQUIRED`; (3) merge deduplica
por identidade fs (`dedupeChangedFilesByFsIdentity`: win32 case-insensitive
preservando casing da declaração, Linux exato — issue #5.1) e descarta
trailing-slash de todas as fontes, saneando flows feridos na próxima visita;
(4) early-return do merge compara CONTEÚDO (contagem igual escondia troca
dir↔untracked 2===2). Strict do snapshot intocado: arquivo real ausente segue
fail-closed. RED 4/4 provado no baseline; caracterização nova
`tests/git-corroboration-unborn.test.ts` 5/5; 2 guards com fixture unborn por
conveniência adaptados com commit-base (provas ipsis literis:
`review-snapshot-redaction`, `git-porcelain-quoting`). Zero mudança em
flow-engine/server. Push fora do corte (GO separado).

## Reavaliação 2026-11-02 — corte de manutenção 01 (assertToolEffectDeclaration)

Retrofit do template (mesma sessao): global 1.2.0->1.2.1 (3 gotchas +
nota PPIRTV) e instancia 1.0.1->1.0.2 (passo 9 do config; medidor 0.4.3
minimo). Documental; checkers OK nos dois lados; nenhum schema. Selagem:
commit `2e24584` fixa os blobs; HANDOFF reconciliado com o push efetivo
(ate `e0395c5`) e regra anti-drift: estado de push NAO se registra no
HANDOFF — a verdade mora no git log/origin/main.


Primeiro corte real do método (Trilho `manutencao-corte-01-tool-effects`):
`assertToolEffectCatalog` 16→**4** (mismatch + loop) com helper privado
`assertToolEffectDeclaration` 13 (6 regras verbatim, sem export novo).
Comportamento preservado: `tests/tool-effects.test.ts` 9/9 sem edição.
Trade-off: soma src/mcp 22→23, max 16→13 (observação, não veto — PERFIL
observacional). Evidência comparável: baseline `pos-fix-01` vs
`corte-manutencao-01` no mesmo motor 0.4.3.

## Reavaliação 2026-11-02 — medidor 0.4.3 (P1 do oráculo, corte medidor-ts-range-corpo)

Selagem do corte: commits `8f51e98` (USAGE+CAPACITY) e o HANDOFF fixam
os blobs desta medição; nenhuma lógica de produto alterada.

Corte **documental** (zero `src/` do produto): fix na fonte do medidor
`dex-complexidade-ciclomatica` 0.4.2→0.4.3 (range do corpo TS com return
type anotado; sintoma CC=1 da irmã era bug de range), suíte da skill 38/38,
re-medição src/mcp 22/16 com ranges disjuntos, captura `pos-fix-01`
(provenance engine 0.4.3, revision f6daafa=HEAD), USAGE do pacote com seção
Remediação, backup 0.4.2 em CHECKPOINT. Nenhuma capacidade MCP alterada;
`recurring_risk`/teto terminal intactos. Raws 0.4.2 = fotografia histórica
do motor (R13 — não comparáveis). Verdict
`vrd_20261102165109623_3210_0001` pronto_com_ressalvas.

## Reavaliação 2026-11-02 — portabilidade do workflow

Delta documental: instancia local1.0.1 adota seletivamente global1.2.0, com dependencias/preflight e regua PPIRTV v1 preservada. Cinco templates globais relocalizados com perfis reais CC-only e fixtures CC2; cinco negativos de dependencia ausente; contato owner15/15 e consumidores29/29. Nenhuma nova capacidade MCP ou alteracao fiscal. Schemas11/0, acervo49/49; prova .agents/receipts/workflow-retrofit-20261102/FINAL-REPORT.md. Nao certifica instalacao na maquina irma, cobertura, ciclos ou ganho longitudinal.

## Reavaliação 2026-11-02 — integracao e prova real da rota terminal

Integracao fbf7d9d preserva workflow0e566b1 e correcao423e89a. Check completo776pass/4skip; contratos global/local sincronizados. Consumidor Hub real arquivado com nao_pronto, contador4/3 preservado e sucessor de reconciliacao aberto. Prova de runtime via MCP stdio real; transporte nativo desta janela ficou fechado apos encerrar launcher antigo e depende de reconexao cliente. Delta desta selagem limitado a capacidade, changelog e PLAYBOOK regenerado; nao altera codigo fiscal nem aceita produto Hub. Receipt .agents/receipts/runtime-fiscal-closeout.md.

## Reavaliação 2026-11-02 — metodo de manutencao continua

Base77c019d, escopo workflow/, .code-review-graphignore, README, changelog e projecao PLAYBOOK. Instancia1.0.0/global1.1.0; consumo real de CRG2.3.7/exporter1.2.0/medidor0.4.2 com perfil PPIRTV v1. Nenhuma capacidade MCP ou politica fiscal alterada. Suite do checkout769passed4skipped/59arquivos; consumidor local5/5, contato15/15, checker37/37, exporter24/24 e medidor37/37+fixtures. Cobertura/ciclos e ganho longitudinal nao medidos; extracao TS suspeita reproduzida e encaminhada ao owner. Fotografia historica das capacidades de produto abaixo preservada; isto reavalia somente o delta de metodo/ferramentas.

## Reavaliação 2026-11-02 — ensaio de PR de rascunho

Base `2e63c8c0411ae96686f62cd5ea65d6b221117b32`. Delta limitado ao README,
changelog e registro dos gates de publicação; nenhum código, tool ou contrato
MCP alterado. A fotografia e os oráculos históricos abaixo ficam preservados.
Este corte não certifica capacidade adicional do servidor: o ensaio mede a
skill externa dex-gerar-pull-request e seu transporte Git/GitHub. Resultados
locais executados constam no corpo do PR; o estado remoto é conferido depois
do envio e não é antecipado por este registro pré-commit.

## Reavaliação 2026-11-02 — contrato canônico ensina a rota terminal do teto

Cura da deriva que ensinava o loop: GOAL_SPT_CANONICAL_CONTRACT (global +
cópia local, linha ~952) ainda EXIGIA `open_decision_meeting` no teto de
regressões — o mapa da "reunião sem saída" que janelas consumidoras
reportaram. Contrato agora ensina o terminal por desenho (opção b):
`close_flow_with_reservation` (nao_pronto → flow_archive → flow novo);
reunião NÃO é rota de saída do teto. `audit:canonical` PASS. Zero mudança de
código — somente a fonte que os consumidores seguem.

## Reavaliação 2026-11-02 — verdict não-positivo + teto terminal

Corte `2e63c8c+working-tree` (Trilho
`2026-11-02-fiscal-verdict-nao-positivo`, revisão em dupla do merge 2e63c8c),
owner PPIRTV. CAP-35 reavaliada no delta: fechamento do relato de recorrência
somente por verdict positivo gravado (`pronto`/`pronto_com_ressalvas`);
`false` só persiste com veredito consumado; retry não duplica evento; teto de
regressões terminal por desenho (opção b do dono) com saída provada
`close_flow_with_reservation` → `flow_archive` + flow novo — envelope não
prescreve mais repetir veredito. Provas: `tests/fiscal-recurrence.test.ts`
29/29 (RED 4|24 no baseline), suíte integral 774 testes, 4 skipped, 59
arquivos; fronteira MCP intacta. `src/verdict-fiscal-policy.ts`,
`src/flow-engine.ts` (glue), `src/error-envelope.ts` e os 3 arquivos de teste
foram reavaliados neste delta. Camping: EXCEPTION integrity PASS (+21
nonblank, +2 decisões, RED causal ligado ao blob base 52d5e72); nenhuma
dívida paga ou aberta por este corte; janela lexical de materialidade tabuada
em PENDENTES. Outras linhas abaixo preservam fotografias históricas.

Selagem documental do corte: commit `6629f0f` fixa os blobs desta medição;
nenhuma lógica ou capacidade adicional foi alterada na selagem.

Fix-up da revisão adversarial do commit (code-reviewer, APPROVED_WITH_NITS →
consumido): descrição do `recurring_risk` na fronteira MCP atualizada para a
semântica positivo-only (superfície de ensino era o próprio bug corrigido) e
composto review+teto do envelope termina na rota terminal (nunca
`goal_verdict pronto` impossível); 2 testes de composto novos. Suíte integral
776 | 4 skipped | 59 arquivos; camping NOT_APPLICABLE (flow-engine intacto
após a selagem).

## Reavaliação 2026-11-02 — recorrencia fiscal tipificada

Corte `f4443d3+working-tree`, owner PPIRTV. CAP-35 observada em fixtures:
24 testes de recorrencia e 26 da fronteira fiscal passaram. MCP real anuncia
boolean opcional; check consolidado passou: 769 testes, 4 skipped, 59 arquivos.
`src/flow-engine.ts`, modulo fiscal, tipo compartilhado, schema e testes
foram reavaliados neste delta. SHRINK PASS: -17 linhas nao vazias, -1 decisao
na fachada, FE-DEBT-005 paga. Outras linhas abaixo preservam fotografias
historicas e nao recebem nova certificacao por este corte.

Selagem documental do PR: commit `27f500c` fixa os blobs desta medição;
nenhuma lógica ou capacidade adicional foi alterada na selagem.

| Capacidade | Delta observado | Evidencia |
| --- | --- | --- |
| CAP-35 recorrencia | Declaracao booleana, omissao/reload, false, encerramento, tipos e teto real inclusive mechanical | `tests/fiscal-recurrence.test.ts`, MCP schema real |
| CAP-16 camping | Contadores e relato saem da fachada | receipt SHRINK do corte |


| Dimensão | Valor |
| --- | --- |
| Objeto | dex-PPIRTV — servidor MCP executor PPIRTV (goal/flow/gate/evidence/memory) + launcher global + dex-agent local |
| Fotografia/revisão | commit `947fdb4`, suite 666 passed \| 4 skipped, build verde, tools/list 32 ao vivo |
| Ambiente | Windows Server, Node 24.16, workspace `C:\CodexProjetos\dex-PPIRTV`, MCP stdio local |
| Fontes vivas | `dist/index.js` + `dist/launcher.js`, `src/`, `tests/` (44 arquivos), ledger camping (10 records selados), receipts em `.agents/AUDITORIAS/EVIDENCIAS/` |
| Escopo | Capacidades acionáveis por consumidores (agente MCP, dono, casa) |
| Fora de escopo | Skill registry global, projetos consumidores, vNext não decidido |

**Convenção de estado (honestidade)**: `comprovada` = oráculo independente ao
vivo no corte OU suíte dedicada verde; `parcial` = implementada + suíte verde,
sem jornada de consumidor viva no corte; `não comprovada` = sem oráculo no
corte (não é ausência).

## Reavaliação 2026-11-01 — GUIA do kit cita a tríade (fonte viva de uso; doc pura)

> Revisão de print de sessão irmã (outra máquina, Trilho demo-e2e): `--help`
> deu ENOENT na versão pré-`1239263` e a dica gravada apontava para
> `spt-kit/GUIA.md` — que não citava a tríade (regra 3 do padrão documental
> da casa: tríade citada como fonte viva). Cura doc: seção "Ajuda viva" no
> GUIA com os 3 comandos. Zero `src/`/`tests/`/`scripts/`; nenhum estado de
> capacidade muda — comportamento já entregue em `1239263`.

| Capacidade | Delta observado | Evidência |
|---|---|---|
| CAP-23 autoria de SPT (preflight) | fonte viva de uso completa: `GUIA.md` cita `--help`/`--schema`/`--usage` (comportamento unchanged, entregue em `1239263`) | probes ao vivo nesta janela: 3 flags exit 0 (`--schema` devolve JSON `dex.spt.preflight.doc.v1`) |
| CAP-16 fiscal camping | `src/flow-engine.ts` FORA do diff; consulta read-only | `npm run check:flow-engine` `NOT_APPLICABLE` |

## Reavaliação 2026-11-01 — preflight do kit ganha tríade documental (docs+kit, zero src)

> Lapidação em voo do kit, fechada por `dex-git-fechamento` sob ordem do dono:
> `spt-kit/preflight.mjs` responde `--help`/`--schema`/`--usage` com exit 0
> ANTES de qualquer leitura de arquivo (padrão help vivo da casa — tríade
> documental; contrato `dex.spt.preflight.doc.v1`). Resíduo do corte anterior
> garimpado: backup `MOLDE.md.bak-20261031-uncertainties` idêntico ao
> `8e72830:spt-kit/MOLDE.md` (sha256 conferido — valor já preservado no
> histórico) → `.agents/LIXEIRA/` com MANIFEST.

| Capacidade | Delta observado | Evidência |
|---|---|---|
| CAP-23 autoria de SPT (preflight) | tríade documental viva: `--help`/`--usage` devolvem texto e `--schema` devolve JSON (`dex.spt.preflight.doc.v1`) com exit 0 sem tocar arquivo (nunca ENOENT por flag); caminhos normais intactos (flags desconhecidas seguem tratadas como path) | probes ao vivo: 3 flags exit 0; `--checksum MOLDE.md` `achados=0` (S09 anti-drift); fixtures `criterio-inchido` (S03) e `molde-drift` (S00) com exit 1 |
| CAP-16 fiscal camping | `src/flow-engine.ts` FORA do diff; gatilho read-only | `npm run check:flow-engine` exit 0, `NOT_APPLICABLE` |

**Evidência do corte:** suíte integral re-medida VIVA — 737 passed | 4 skipped
(741), 58 arquivos, 61.8s, zero edição de teste; `npm run check:capacity
-- --staged` PASS com este recibo. **Limitações:** a tríade do preflight é
local ao script (o preflight não é tool MCP — não herda do `tools/list`);
o texto da tríade não é congelado por teste (contrato declarado no
`--schema`).

## Reavaliação 2026-10-31 — cura do MOLDE uncertainties rev 2 (docs-only, zero src)

> Corte do Trilho skills `2026-10-31-fechar-ciclo-teto-1024` (task A-04). Dor:
> o MOLDE ensinava ERRADO — "senao remover esta linha" em `uncertainties`,
> mas o schema `dex.spt.v3` exige min 1 item (erro pago 2x no mesmo dia,
> plaquinha `SPT-TRILHO-NASCE-DO-MOLDE-261031`). Cura: frase substituída por
> `TODO-PREENCHER` com a regra explícita (NUNCA remova a chave; declare a
> ressalva residual); registro do schema bumped para rev 2 com
> `MOLDE.md sha256:8b8d5761`; `preflight.mjs --checksum` verde (S09 anti-drift).

| Capacidade | Delta observado | Evidência |
|---|---|---|
| CAP-23 autoria de SPT | molde curado (a causa incendiária do erro de uncertainties morre na fonte que ensina); dogfood do molde curado ao vivo: Trilho do corte nasceu do MOLDE rev 2 — preflight `achados=0` e `spt_validate valid=true` | receipt `spt_validate` do Trilho skills (fingerprint `ef75d7d8`); S09 `achados=0` |
| Matriz CAP-23 (dívida do `8e72830`) | linha da matriz principal ainda `**parcial**` enquanto receipt dizia `comprovada` — `tests/capacity-receipt.test.ts` vermelho na suíte integral; alinhada para `**comprovada**` (transição já declarada na Reavaliação 2026-10-30 do kit) | suíte integral re-medida viva no fechamento deste corte |

**Evidência do corte:** suíte integral re-medida (números no
`CAPACITY.receipt.json` desta revisão); zero `src/` no diff — docs+kit apenas.

## Reavaliação 2026-10-30 — kit SPT válido-por-construção (autoria fill-first, zero src)

> Corte do Trilho `2026-10-30-kit-spt-valido-por-construcao.md` (PRD aprovado
> por arena cega). Dor: SPTs nasciam prose-first e reprovavam ~100% de primeira
> no validador machine-first; o kit inverte a autoria para fill-first (molde de
> slots + preflight local SEM MCP). Docs+kit apenas — zero `src/`/`tests/` no
> diff; suíte re-medida viva no fechamento.

| Capacidade | Delta observado | Evidência |
|---|---|---|
| CAP-23 autoria de SPT (upstream do spt_validate) | kit `spt-kit/` no repo: `MOLDE.md` com 21 slots `TODO-PREENCHER` (preencher, nunca interpretar), `RULES.md` R1-R08 com rótulos de cobertura declarada, `GUIA.md` 1 página (instalação, ordem de preenchimento, gate único), `preflight.mjs` S01-S09 sem MCP (graph check requisito/critério/task, cobertura, LF, anti-drift S09 por sha256), fixtures adversariais (`criterio-inchido`, `molde-drift`); schema `SCHEMA/dex.spt.v3.schm.md` (padrão `.schm.md` da casa) com checksum anti-drift; `.gitattributes` `eol=lf` para `spt-kit/**` e `SCHEMA/**`. **Transição de estado: `parcial` → `comprovada`** — o limit da fotografia ("chamada standalone não ocorreu") caiu ao vivo: o dogfood chamou `spt_validate` standalone via MCP stdio no `dist/index.js` real | bateria ER 10/10 verde (`.agents/receipts/2026-10-30-kit-spt-er-battery.log`: preflight `achados=0`, `valid:true`, `execution_eligible:true`, ER-10 pipeline exit=0); dogfood `valid=true` de PRIMEIRA (`.agents/receipts/2026-10-30-kit-spt-validate-1a-execucao.log`) |
| CAP-01 goal_start (consumidor final) | upstream da revalidação resolvido na autoria: SPT nascido do molde com preflight verde chega ao `goal_start` sem reprovação de primeira por forma (a dor prose-first × machine-first) | dogfood do corte (validação de primeira acima); suíte integral 737 \| 4 intocada |
| CAP-16 fiscal camping | `src/flow-engine.ts` FORA do diff (corte docs+kit); gatilho read-only | `npm run check:flow-engine` exit 0, `NOT_APPLICABLE` (sem declaration nova) |

**Evidência do corte:** suíte integral re-medida VIVA — 737 passed | 4 skipped
(741), 58 arquivos, 66.5s, zero edição de teste; PLAYBOOK fresco
(`generate-playbook.py --check` exit 0); `npm run check:capacity -- --staged`
PASS com este recibo. **Limitações:** preflight cobre a forma estrutural
(R1-R08 → S01-S09), não a semântica de fondo (segue com dono/`spt-revisor`);
`preflight.mjs` depende do pacote `yaml` (já presente no repo); S09 vale
enquanto molde e schema mudarem no mesmo commit (GUIA §Anti-drift).

## Reavaliação 2026-10-30 — git-porcelain-nul-quoting (parsers -z + ponte legacy)

> Corte do Trilho `2026-10-30-git-porcelain-nul-quoting.md` (consumo da
> pendência PPIRTV-GIT-QUOTING-UNWRAP-001). Deltas sobre a fotografia 947fdb4;
> recibo atualizado (`dex.capacity.snapshot.v1`).

| Capacidade | Delta observado | Evidência |
|---|---|---|
| CAP-11 corroboração git | `gitChangedFiles` e `gitCommittedFilesSince` consomem saída `-z` NUL-delimited (git NUNCA quoteia com -z) — imunidade estrutural ao C-quoting de espaços (status) e non-ASCII/escapes octais (diff, divergência D1 da recepção); rename/copy do -z consumido mantendo o ALVO novo; ordem slice(3)-antes-do-trim preservada (trim na entry inteira comia o XY " M" e manava ".ppirtv/..." em "pirtv/..." — barata pega ao vivo pela suíte irmã) | `tests/git-porcelain-quoting.test.ts` 6/6 (parser cru ×3, e2e strict sem FILE_REQUIRED e zero entry quotada congelada, ponte legacy fp(quoted)==fp(real), guard fail-closed) |
| CAP-07 review estrutural | ponte legacy no loop de entries: entry congelada com aspas (parser pré--z) resolve o arquivo REAL via prefer-exact-then-unquoted (exact primeiro — nome real quotado no Linux nunca mis-hash; entry registrada com path despido + sha real); ambas ausentes seguem fail-closed | idem (C-3) + `tests/consumer-replay-jumper.test.ts` + `tests/git-corroboration-commits.test.ts` verdes sem edição |
| CAP-16 fiscal camping | flow-engine.ts FORA do diff (toda a mudança no SSOT review-snapshot.ts); gate verde sem visita nova | `npm run check:flow-engine` PASS (sem declaration nova) |

**Evidência do corte:** `npm run check` verde (audit + camping + capacity +
build + suíte 737 passed | 4 skipped, 58 arquivos, zero edição de teste
existente); RED preservado em
`.agents/AUDITORIAS/EVIDENCIAS/2026-10-30-git-quoting-red.log` (5 causais |
1 guard). **Limitações:** comportamento `-z` em git antigo/Linux/macOS não
testado localmente (contrato documentado; X-01 do Trilho); workspace
consumidor ConfigurarWindows intocado (restrição da recepção).

## Reavaliação 2026-10-29 (b) — selagem do record env-snapshot no ledger de camping

> Apenas governança: record FE-2026-10-29-ENV-SNAPSHOT-REDACTION-CONTAIN ganha
> commit 4bf8aab + parent e46bf09 (selagem pós-commit; `ledger_commit_seal:
> PASS`); nenhum arquivo de capacidade mudou neste commit. Fotografia vigente
> segue 947fdb4; receipt atualizado em generated_at.

## Reavaliação 2026-10-29 — env-snapshot-sensitive-redaction (CONTAIN + redação de sensível não-declarado)

> Corte do Trilho `2026-10-29-env-snapshot-sensitive-redaction.md` (consumo da
> pendência PPIRTV-ENV-SNAPSHOT-001 do ledger `.agents/PENDENTES.md`). Deltas
> sobre a fotografia 947fdb4; recibo atualizado (`dex.capacity.snapshot.v1`).

| Capacidade | Delta observado | Evidência |
|---|---|---|
| CAP-07 review estrutural | corroboração git NUNCA incorpora path sensível (filtro `isSensitiveWorkspacePath` no merge); snapshot redige sensível NÃO-declarado (entry `redacted_sensitive`, conteúdo nunca lido nem hasheado) por proveniência de declaração (provided.changed_files de todos os gates + revision_set de criterion_proof); sensível DECLARADO segue fail-closed (`revision_path_sensitive` intacto); rotas corrente e ESTRITA de atestação compartilham o wrapper SSOT `strictReviewSnapshotFingerprint` (emenda barata 2) | `tests/env-snapshot-sensitive.test.ts` 6/6 — vítima e2e destrava (gate revisão passed + verdict sem REVIEW_SNAPSHOT_SENSITIVE_PATH); `tests/gate-resolution.test.ts` + `tests/review-snapshot-redaction.test.ts` verdes sem edição |
| CAP-11 leitura tolerante | `redactableSensitivePaths` normaliza item sujo/embrulhado pela MESMA rota do pipeline antes do casamento de sensibilidade — suíte adversarial existente pegou o colateral ao vivo (crédito: replay sujo do consumidor) | `tests/consumer-replay-jumper.test.ts` verde; suíte integral 731 \| 4 sem edição de teste |
| CAP-16 fiscal camping | visita CONTAIN PASS (`FE-2026-10-29-ENV-SNAPSHOT-REDACTION-CONTAIN`, `glue_only`, destination `src/review-snapshot.ts`); debt `FE-DEBT-005` aberta e pagável (`any_verified_shrink`) | `npm run check:flow-engine` PASS |

**Evidência do corte:** `npm run check` verde (audit + camping CONTAIN +
capacity + build + suíte 731 passed | 4 skipped, 57 arquivos); RED preservado
em `.agents/AUDITORIAS/EVIDENCIAS/2026-10-29-env-snapshot-red.log`. **Limitações:**
lacunas 12.1 (risk_level mechanical) e 12.3 (população exposta) do laudo seguem
incertas (corte próprio); FE-DEBT-005 aberta.

## Reavaliação 2026-10-28 — selagem do record mining-egress-shrink no ledger de camping

> Apenas governança: record FE-2026-10-28-MINING-EGRESS-SHRINK ganha commit
> 6e2b4b9 + parent a678a1a (selagem pós-commit; `ledger_commit_seal: PASS`);
> nenhum arquivo de capacidade mudou neste commit. Fotografia vigente segue
> 947fdb4; receipt atualizado em generated_at.

## Reavaliação 2026-10-28 — mining-egress-shrink (SHRINK paga FE-DEBT-004)

> GO do dono 2026-10-28 (Trilho `mining-egress-shrink`, veredito do
> $oraculo-refatoracao): a política de unblock de memória
> (`memoryMiningRequiredSequence`) e o par de egress de visibilidade
> (`nuggets_collected`/`deposit_guidance`, helper `miningVisibilityEgress`)
> migram da fachada para o SSOT `src/memory/mining-policy.ts` (Mover Função —
> SHRINK `FE-2026-10-28-MINING-EGRESS-SHRINK` PASS com
> `pays_debt_id=FE-DEBT-004`; a debt deixa de estar aberta e cortes irmãos
> como o sub-eixo meetings destravam). Prova: BASELINE 725|4 no HEAD
> `a678a1a`; suites de rede 222/222 sem edição de teste; camping PASS mode
> SHRINK reasons []. Nenhuma capacidade nova/removida (fotografia `947fdb4`
> vigente; receipt atualizado em `generated_at`).

## Reavaliação 2026-10-28 — selagem do record mining-deposit-visibility no ledger de camping

> Apenas governança: record FE-2026-10-27-MINING-DEPOSIT-VISIBILITY-CONTAIN
> ganha commit 734322a + parent 7fec5bb (selagem pós-commit; validador
> `ledger_commit_seal: PASS`); nenhum arquivo de capacidade mudou neste
> commit. Fotografia vigente segue 947fdb4; receipt atualizado em
> generated_at.

## Reavaliação 2026-10-27 — mining-deposit-visibility (CONTAIN + vocabulário delphi)

> GO do dono 2026-10-27 (Trilho `2026-10-27-mining-deposit-visibility`): fim do
> 0-anestesiante do `mm_memory_mining`. Delta de capacidade: o summary/retorno do
> mining expõe `nuggets_collected` e, com a coleta vazia, `deposit_guidance`
> ensinando a depositar (política no SSOT `src/memory/mining-policy.ts`,
> consumida pelos dois caminhos de writer — visita CONTAIN
> `FE-2026-10-27-MINING-DEPOSIT-VISIBILITY-CONTAIN`, debt `FE-DEBT-004` aberta);
> as DUAS rotas de unblock (`memoryRequiredErrorAction` em `src/server.ts`,
> agora exportada, e `memoryMiningRequiredSequence` no flow-engine) devolvem
> passo 1 `evidence_attach` com `gold_mining` modelo antes de minerar, via
> builder SSOT `miningDepositStep`; `THEME_RULES` delphi reconhece `dcc32|dpr|dproj` (ouro de
> build pontuava 4 e caía em `ledger_only` silencioso); description do
> `mm_memory_mining` declara que o classificador lê somente texto depositado em
> `gold_mining`/`parking_lot`. Prova: suite nova RED-first
> `tests/mining-deposit-visibility.test.ts` (9 casos; RED 9/9 preservado em
> `.agents/AUDITORIAS/EVIDENCIAS/2026-10-27-mining-deposit-red.log`) + suite
> integral 725|4 (56 arquivos) + camping CONTAIN PASS + tools/list 32 vivo com
> description nova. Nenhuma capacidade nova/removida (fotografia `947fdb4`
> vigente; receipt atualizado em `generated_at`/`suite`).

## Reavaliação 2026-10-26 — selagem do record P1 no ledger de camping

> Apenas governança: record FE-2026-10-26-VERDICT-FISCAL-POLICY-SHRINK ganha commit 9797016 + parent 883561b (selagem pós-commit); nenhum arquivo de capacidade mudou. Fotografia vigente segue 947fdb4; receipt atualizado em generated_at.

## Reavaliação 2026-10-26 — verdict-fiscal-policy-tree (SHRINK CCP P1)

> Árvore CCP P1 (GO do dono): o eixo fiscal do verdict (`evaluateFiscalPolicy`
> + núcleo + triggers de meeting + `codeReviewRequired`/`hasReviewEvidence` +
> `recurringRisk`/`hasEnoughAttempts`/`regressLimitReached`, 13 símbolos) sai da
> fachada para `src/verdict-fiscal-policy.ts` com `FiscalPolicyDeps` explícitas;
> fachada mantém wrappers finos. Camping worktree SHRINK PASS (8088→7886
> não-vazias). Prova: suite integral 716|4 sem edição de teste + probe A–F v2
> 6/6 no dist rebuildado. Nenhuma capacidade nova/removida (fotografia
> `947fdb4` vigente; receipt atualizado em `generated_at`). Reparo de mojibake
> incluído (CP1252→UTF-8 reversível via round-trip latin-1 por segmentos).

## Reavaliação 2026-10-26 — fechamento hardening-3 + rito P0 (docs-only, zero src)

> Commit de fechamento de governanca: pendencia P0 `PPIRTV-GATE-INTEGRITY-REVALIDATION-2026-10-18` consumida com prova (probe A-F v2 black-box MCP 6/6 no HEAD 113713a; camping cumulativo PASS x2 nas bases 5e7d5df/067d975; suites 17/17; `pendencias.py --valida` VALIDO); flow `flow_20261018140649700_2948_0001` COMPLETE com veredito `pronto_com_ressalvas`; CHANGELOG/laudo Addendum 22/REVIEWS INDEX/Trilho/ACTIVE/HANDOFF reconciliados. Nenhuma capacidade de produto mudou (0 capability files; gate PASS 34 capabilities); fotografia `947fdb4` segue vigente; receipt atualizado apenas em `generated_at`.

## Reavaliação 2026-10-23 — snapshot fantasma: sensível de runtime de terceiro é redigido, nunca bloqueia

> GO do dono 2026-10-23, cura da pendência PPIRTV-VEREDITO-TERMINAL-GATES-
> SNAPSHOT-FANTASMA (flows 0568/0602 do workspace jev travados em
> `REVIEW_SNAPSHOT_SENSITIVE_PATH: .codex/config.toml`). Diagnóstico com
> evidência: o guarda (sensível por nome, desde f9a63f1) estava certo, mas a
> fronteira errada — `GIT_CORROBORATION_EXCLUDED_PREFIXES` (l.101) cobria
> .git/.ppirtv/.agents e NÃO os dot-dirs de runtime de outros hosts; e o
> merge não-filtrado foi PERSISTIDO no changed_files do flow (416 paths no
> 0568, o universo untracked inteiro), de modo que remover o arquivo do
> disco não curava e reiniciar o servidor tampouco. Delta do corte
> (review-snapshot.ts + error-envelope.ts + testes; flow-engine.ts
> intocado): (1) prefixos += `.codex/`, `.zcode/` (ruído automático de
> runtime de qualquer host nunca entra pela corroboração); (2)
> `fingerprintReviewedImplementation` REDIGE path sensível sob prefixo de
> runtime como entrada `{state: "redacted_runtime"}` (conteúdo NUNCA lido
> nem hasheado) em vez de lançar — cura flows já envenenados sem restart e
> sem cirurgia; sensível FORA de runtime dir (`.env`, `.npmrc`, `config.toml`
> de produto na raiz, `vendor/*/.git/config`) continua fail-closed; (3)
> envelope REVIEW_SNAPSHOT_PATH_INVALID ensina a causa real e a rota (path
> de terceiro corroborado; tirar do workspace/changed_files). Provas: RED
> 2/3 falhas antes do fix; suite 716|4 (pós-rodada); probe da vítima real — fingerprint
> do flow 0568 com os 416 paths persistidos (incluindo .codex/config.toml)
> computa SEM throw no build novo; teste de independência prova que o
> conteúdo redigido nunca altera o hash. Contrato atualizado: `.git/config`
> na raiz passa a ser redigido (ruído de runtime), teste gate-resolution
> ajustado com comentário. Base `ba6bb85`. RODADA ADVERSARIAL (1, fixes
> aplicados antes do push): redação vale para TODO path sob prefixo de
> runtime após resolução lexical (não só sensível-por-nome) — cura também o
> modo strict do attach de review (REVIEW_SNAPSHOT_FILE_REQUIRED por path
> runtime ausente morre; vítima 0568 resolve em strict), impede
> leitura/hash de runtime não-sensível (.zcode/), fecha o traversal
> .codex/../.env (fail-closed de produto preservado) e despirra aspas
> literais de path persistido sujo (família input-unwrap). Suite 716|4;
> description de goal_verdict atualizada. Selagem: Trilho CONCLUÍDO,
commit e533f6a PUSHED; vítima 0568 provada em modo strict; ação consumidor
= fleet update do jev + reanexar review.

## Reavaliação 2026-10-21 — fiscal auto-ressalva: required_cooperation ensina a receita e review_required lidera o composto

> GO do dono 2026-10-21 ("menor corte possível com o maior ganho, sem
> reinventar a roda") para a trava recorrente de 10 meses do blocker
> `required_cooperation`. Delta deste corte (texto/schema/contrato/teste —
> zero mudança de lógica do gate; `src/flow-engine.ts` intocado):
> (1) `src/error-envelope.ts` — a sequência ensinada (`meetingSequence`)
> agora carrega `satisfies_blockers: ["required_cooperation"]` +
> `participants_present` no passo da `goal_meeting_close` e `evidence_ids`
> no verdict, o reason da branch `register_required_cooperation` ensina a
> receita literal (close com satisfies_blockers + participantes + verdict
> com meeting_id/evidence_ids; preencher apenas cooperators não satisfaz) e
> nasce a branch `attach_structural_review_before_meetings` como PRIMEIRA:
> no bloqueio composto, `review_required` lidera (goal_status full →
> evidence_add kind code_review espelhando `reviewRequiredSequence` do
> engine, com scope_classification/scope_reference e arrays de substituição
> não vazios + fingerprint vigente → goal_meeting_open → close com
> participants_present/satisfies_blockers → verdict com
> evidence_ids/meeting_id); no review puro, verdict SEM meeting_id;
> (2) `src/server.ts` — description viva de `goal_meeting_close` ensina a
> receita, `satisfies_blockers` ganha `.describe()`
> (`INPUT_FIELD_DESCRIPTIONS`) e o branch `provide_meeting_id_for_verdict`
> do `classifyToolError` respeita a liderança do review_required; (3)
> contrato `GOAL_SPT_CANONICAL_CONTRACT.md` (global+local,
> `audit:canonical` verde) ganha o bullet da forma de satisfação +
> liderança do composto + pointer para GOAL_EXECUTION_BRIDGE; (4)
> `tests/error-envelope.test.ts` com asserts literais (RED provado: 3
> novos falharam antes do fix) + rodada de correção da revisão adversarial
> em 2 voltas (F1 open ausente, F2 participants_present, F3 payload sem scope_*, F4
> evidence_ids, F5 precedência sobre attempt-branches, F6 guarda no server,
> F7 fixture alinhado ao schema vivo, F8 meeting_id no review puro, F4-residual da rodada 2: rationale
> com o literal "cooperacao material" rearma o blocker no verdict
> (positiveMeetingTrigger flow-engine l.5179) — rationales neutralizadas +
> teste de regressão travando os literais).
> Provas: suite 711 passed | 4 skipped (54 arquivos);
> `audit-error-envelope` 33 famílias / 0 sem rota / 8 sequências válidas
> contra schema vivo; probe MCP stdio `tools/list` 7/7 PASS. Base `424b1ca`.

## Reavaliação 2026-10-18 — frentes 2 e 3: unwrap profundo + leitura que responde + SHRINK FE-DEBT-001

> GO do dono após auditoria por print (pedido × entendimento × entrega).
> Causa-raiz do loop eterno do consumidor decifrada no código: o flow velho
> persistiu `gates[implementacao].provided.changed_files` com elementos
> `{"value": X}` e o `goal_status` compact/full rejoga esse provided no
> `checkGate`, onde `strictPathArray` lançava DENTRO da tool de leitura.
> Entregue: (1) `src/input-unwrap.ts` novo — desembrulho profundo (arrays e
> objetos aninhados, teto de profundidade) no ponto único da fronteira para
> TODAS as tools + `sanitizePersistedProvided` (replay de dado persistido
> sujo é saneado; drop nunca adiciona satisfação — fail-closed honesto);
> (2) as tools de diagnóstico com handler tolerante (`goal_status`,
> `flow_status`) nunca rejeitam por forma na fronteira; as demais mantêm o
> envelope ensinante com rota (identificação com referência, não loop); (3) `normalizeReviewPathForPlatform` tolera não-string e o
> helper `unique` do monolito descarta não-strings legados (fim do
> `value.trim is not a function`/`[object object]` críptico); (4) visita
> SHRINK ao monolito paga FE-DEBT-001: classificadores de `spt_path`
> migram para `src/spt-path-diagnostics.ts`. Critério de aceite = replay do
> transcript real do consumidor: `tests/consumer-replay-jumper.test.ts` 4/4
> (RED provado antes do fix) + `tests/input-unwrap.test.ts` 9/9;
> `npm run check:flow-engine` PASS modo SHRINK. Prova estendida aos três modos de `detail` (lean default, compact e full) no mesmo flow sujo. Selado no commit `9a96e92`
> (blobs conferidos: base `c01421a` → head `cb629ce`).

## Reavaliação 2026-10-18 — fronteira de input nunca bloqueante (unwrap + ressalvas)

> Diretiva do dono: problema vai ocorrer com 100% de certeza; quando ocorrer,
> é identificado e NUNCA bloqueante — ressalva com referência do local.
> Implementado no desenho mínimo (ponytail + chato + jev-gate-principios):
> (1) `unwrapClientValueWrappers` (12 linhas) no override de
> `validateToolInput` — o artefato de cliente `{"value": X}` é desembrulhado
> em UM ponto para TODAS as tools e campos de topo (laudo consumidor jumper:
> 14 retries); (2) `src/review-input.ts` (92 linhas, extraído do monolito,
> −83 em `src/server.ts`): unwrap de domínio nas 6 chaves de review +
> validador que agora gera `review_input_ressalvas` no receipt em vez de
> `PPIRTV_INPUT_INVALID` bloqueante; o gate de veredito segue fail-closed no
> substancial. Provas: `tests/review-input.test.ts` 3/3,
> `tests/evidence-add-review-wire.test.ts` 5/5 (RED provado contra dist
> antigo), `tests/mcp-tool-describe.test.ts` com frases literais do novo
> contrato; suíte 691 passed | 4 skipped.

## Reavaliação 2026-10-18 — contratos de corroboração documentados no help vivo

> `goal_start` e `goal_verdict` descriptions agora ensinam `git_head_base`
> congelado, `git diff base..HEAD`, fail-closed em base órfã e a rota de
> resolução de `review_required` (evidence_add com as 6 flat keys). Fonte
> única: `tools/list` — `--help/--schema/--usage/--describe/--list` do
> entrypoint e do harness herdam a mesma description (OCP: um ponto de
> escrita, todos os canais). Prova documental:
> `tests/mcp-tool-describe.test.ts` 4/4 (novo assert de frases);
> probes ao vivo nos 5 modos; suíte 686 passed | 4 skipped.

## Reavaliação 2026-10-18 — corroboration por commit (NOVO-1/NOVO-2) + SHRINK FE-DEBT-003

> `goal_start` congela `git_head_base`; `goal_verdict` corrobora COMMITS via
> `git diff base..HEAD` (fail-closed em base orfa exige review) e runtime
> `.git/`/`.ppirtv/`/`.agents/` sai do ruído de corroboration.
> `flowWithCurrentImplementationFingerprint` deixa o monolito (SHRINK paga
> `FE-DEBT-003`; camping PASS SHRINK). RED-first:
> `tests/git-corroboration-commits.test.ts` 4/4 (burla commit-then-verdict
> NOVO-1 reprovada; doc-only legítimo NOVO-2 aceito; base orfa fail-closed);
> probes MCP H3 3/3 (laudo adendo 3); suíte 685 passed | 4 skipped.
> Limitação declarada: flow iniciado SEM git não tem baseline — corroboração
> por commit só existe quando o repo preexiste ao primeiro binding.

## Reavaliação 2026-10-18 — hardening-3 + gate de commit

> Recibo canônico machine-readable: [CAPACITY.receipt.json](CAPACITY.receipt.json)
> (`dex.capacity.snapshot.v1`). A matriz abaixo é a vista humana; o gate lê o
> recibo e exige ambos staged antes do commit.

> Reavaliação do worktree sobre a fotografia `947fdb4`. Não substitui a
> fotografia histórica; registra o delta observado e as limitações antes do
> próximo commit.

| Capacidade | Delta observado | Evidência |
|---|---|---|
| CAP-02 gates tipados | `changed_files`/`deleted_files` agora rejeitam escalar/objeto antes do merge; `[]` bloqueia | probe A/A2, teste R2, suíte 679 |
| CAP-08 invalidação same-path | gate de revisão stale exige `review_current` e review estruturada atual; claims-only não reabre | probe B, teste R3 |
| CAP-11 mechanical documental | veredito corrobora `changed_files` contra o diff Git real E commits via `git diff base..HEAD` (base congelada no primeiro `goal_start`; base orfa fail-closed); sem `.git` no start a limitação é declarada | tests/git-corroboration-commits.test.ts 4/4; probes H3 3/3 |
| CAP-16 fiscal camping | visita CONTAIN PASS; `FE-DEBT-003` aberto para extrair a cola restante | `npm run check:flow-engine` PASS |
| CAP-17 selagem pós-commit | `598ae5d` per-commit continua FAIL por selagem em `76e9c94`; exceção documentada | replay per-commit/cumulativo |
| CAP-07 scaffold de review | server boundary remove `[object Object]`/nao-string de `reviewed_targets`/`scope_reference` e cai para placeholder | `tests/server-review-scaffold.test.ts` 2/2 |
| CAP-33 gate de capacidades | `CAPACITY.receipt.json` é a fonte canônica; hook bloqueia commit sem receipt + vista humana staged | `tests/capacity-gate.test.ts` 1/1 + `tests/capacity-receipt.test.ts` 1/1 |
| CAP-34 help/schema/usage por tool | `--describe/--schema/--usage` funcionam no `dist/index.js` e no harness; sem tool falham com help, sem hang | `tests/tool-cli-entrypoint.test.ts` 4/4 + `tests/mcp-tool-describe.test.ts` 3/3 |

**Evidência do corte:** `npm run check` 681 passed | 4 skipped; build verde;
`check:flow-engine` PASS CONTAIN; `tests/gate-integrity-hardening-3.test.ts`
4/4; `tests/capacity-gate.test.ts` 1/1; `tests/mcp-tool-describe.test.ts`
3/3; `tests/tool-cli-entrypoint.test.ts` 4/4; `tests/server-review-scaffold.test.ts`
2/2; `tests/capacity-receipt.test.ts` 1/1;
`npm run check:capacity` PASS;
probes A/A2/B/C/D/E/F/G. A matriz completa herda o espelho 947fdb4; o delta
revalidou CAP-02/08/11/16/17/33/34. **Limitações:** R5 permanece decisão documentada
(evidence genérico aceita `criterion_proof`; review stale é contido por R3);
R7 per-commit é exceção documentada; sem `.git` não há corroboração de diff.
`FE-DEBT-003` aberto. A pendência P0
`PPIRTV-GATE-INTEGRITY-REVALIDATION-2026-10-18` continua **aberta**.

## Matriz de capacidades

| ID | Capacidade | Estado | Oráculo que decidiu |
|---|---|---|---|
| CAP-01 | goal_start com SPT v3 (binding, idempotência, revalidação, guard de segredo nos risks do contrato) | **comprovada** | Cerimônia viva + probe runtime rejeitou segredo em `spt.risks` |
| CAP-02 | Gates de fase tipados fail-closed (R2/R10) | **comprovada** | Bateria 13/13 — `[]`/`"false"`/`0`/`{}` rejeitados |
| CAP-03 | Diagnóstico `field/received/expected` no preflight (R8) | **comprovada** | Teste R8 + probe dist devolveu o diagnóstico real |
| CAP-04 | Retorno sem salto para frente (R1; mesma fase = regresso fiscal legal) | **comprovada** | Bateria R1 + 3 testes legados vivos verdes |
| CAP-05 | Veredito canônico com cobertura de critérios | **comprovada** | Jornada viva: 1ª tentativa reprovada (C-2/C-4/C-6); 2ª com 20 ids passou |
| CAP-06 | Rota declarativa `declarative_proof` 1→N | **comprovada** | 20 criterion_proofs criados; quickstart §Declarative route |
| CAP-07 | Review estrutural com fingerprint + cobertura integral de changed_files | **comprovada** | Review parcial 5/11 rejeitada ao vivo; integral passou |
| CAP-08 | Invalidação de gates por fingerprint same-path (R3) | **comprovada** | Bateria R3 (bloqueio) + não-regressão (reuse legítimo) |
| CAP-09 | Fluxo manual legado sem goal_binding | **comprovada** | Teste legacy verde (nível suíte) |
| CAP-10 | Segredo rejeitado antes de persistir | **comprovada** | Bateria R4 ×3 portas + flow JSON limpo conferido |
| CAP-11 | Fast-track mechanical só para diff documental (R6, allowlist invertida) | **comprovada** | Veredito mechanical com `scripts/deploy`/`Makefile` reprovado |
| CAP-12 | Mineração append-only + idempotência no ledger | **comprovada** | 3 eventos `memory_mined` no corte (pré+pós-veredito idêntico anexou) |
| CAP-13 | Resolução de candidatos de memória | **comprovada** | Recibo MGL (descarte com rationale) + suíte |
| CAP-14 | Integração dex-memoria V2 (receipts COMMITTED) | **comprovada** | 2 receipts reais; L1↔L2 confirmado |
| CAP-15 | Seletor de memória (bins + probe) | **parcial** | e2e 12 verdes + bins; sem jornada viva no corte |
| CAP-16 | Fiscal camping (SHRINK/CONTAIN/EXCEPTION + ledger + markers) | **comprovada** | Replays PASS; EXCEPTION de integridade aceita |
| CAP-17 | Selagem pós-commit de records (R7) | **comprovada** | Probe adversarial: selagem mentirosa REPROVA; record selado no commit |
| CAP-18 | Replay cumulativo em cadeia (`5e7d5df..HEAD`) | **comprovada** | PASS com cadeia de 4 records |
| CAP-19 | Servidor direto stdio (`dist/index.js`) | **comprovada** | `tools/list` real: 32 tools com schemas |
| CAP-20 | Launcher global com contrato workspace+cwd | **comprovada** | Sem sinal → erro tipado; com sinal → `ok:true` (2 oráculos) |
| CAP-21 | runtime_probe | **comprovada** | Presente em toda chamada de harness |
| CAP-22 | ppirtv_trace / arqueologia evolutiva | **parcial** | Suíte verde; sem consumo vivo no corte |
| CAP-23 | spt_validate standalone | **comprovada** | Suíte verde; dogfood standalone via MCP stdio no `dist/index.js` real (corte kit 2026-10-30: `valid=true` de primeira, `.agents/receipts/2026-10-30-kit-spt-validate-1a-execucao.log`) |
| CAP-24 | Reuniões / required_cooperation | **parcial** | Suíte verde; sem reunião viva no corte |
| CAP-25 | hygiene_scan / lixeira com manifesto | **parcial** | Suíte verde; sem scan vivo no corte |
| CAP-26 | mm_pipeline_run (orquestração em lote) | **parcial** | Suíte verde; missão do corte foi single-flow |
| CAP-27 | ppirtv_checkout | **parcial** | Suíte verde; fechamento do corte usou goal_status |
| CAP-28 | checklist_render (fluxo visual) | **parcial** | Tool viva no tools/list; sem render no corte |
| CAP-29 | Documentação publicada achável | **parcial** | Estrutural (INDEX + rotas AGENTS); link-checker não executado |
| CAP-30 | PLAYBOOK projeção externa + hook anti-drift | **comprovada** | Hook FRESCO nos commits do corte |
| CAP-31 | Versioning/snapshot de produto | **não comprovada** | Estritamente documental; sem decisão de versão no corte |
| CAP-32 | Dex Agent Telegram (áudio/proativo) | **comprovada** | Receipts reais messageId 879/880 (print não exercitado) |
| CAP-33 | Gate de reavaliação de capacidades antes de commit | **comprovada** | `npm run check:capacity` + hook pre-commit desta visita |
| CAP-34 | Help/schema/usage read-only por tool MCP (entrypoint + harness) | **comprovada** | `dist/index.js --describe/--schema/--usage` + `tests/tool-cli-entrypoint.test.ts` 4/4 |
| CAP-35 | Recorrencia fiscal por fatos tipados | **comprovada** | 24 casos engine e schema MCP real; outros eixos fora do corte |
| CAP-36 | Atribuicao fiscal auditavel em checkout compartilhado | **comprovada** | Seis cenarios MCP stdio em git-corroboration-commits.test.ts; origem semantica atestada pelo revisor |
| CAP-37 | Auditoria semanal deterministica do GitHub (artifact + issue unica) | **parcial** | Workflow + scripts; bash -n/YAML locais; dispatch real pendente do merge |

## Mapa relacional estático

```mermaid
flowchart LR
  subgraph Consumidores
    A[Agente MCP]
    D[Dono da casa]
    F[Fiscal camping / memoria]
  end
  subgraph CicloGOAL[Capacidades de ciclo GOAL]
    C01[goal_start SPT v3]
    C02[Gates tipados fail-closed]
    C05[Veredito canonico]
    C06[Rota declarativa 1→N]
    C07[Review com fingerprint]
  end
  subgraph Integridade
    C04[Retorno sem salto]
    C08[Invalidacao por fingerprint]
    C10[Segredo rejeitado]
    C11[Mechanical so documental]
  end
  subgraph MemoriaECamping
    C12[Mineracao append-only]
    C14[dex-memoria V2]
    C16[Fiscal camping]
    C17[Selagem pos-commit]
  end
  subgraph Entrada
    C19[Servidor direto 32 tools]
    C20[Launcher workspace+cwd]
    C30[PLAYBOOK hook]
  end
  A --> C01 --> C02 --> C07 --> C05
  C06 -. satisfaz gate .-> C02
  C04 & C08 & C11 -. protegem .-> C05
  C10 -. protege .-> C01
  C12 --> C14
  C16 --> C17
  A --> C19
  D --> C20
  D --> C30
  F --> C16
```

## Laudo

- **17 comprovadas com oráculo vivo**, **9 parciais** (implementadas + suíte
  666 verde, sem consumidor real acionando no corte), **1 não comprovada**
  (versioning — documental).
- **Endurecidas/novas no corte**: CAP-03, CAP-07, CAP-08, CAP-11, CAP-17 —
  todas com RED causal preservado antes do fix.
- **Nota estrutural honesta**: `flow-engine.ts` fechou o corte +12 linhas
  não-vazias (EXCEPTION de integridade no ledger, expira no próximo diff);
  dívidas do ledger zeradas; 4 testes skipped (condicionais de ambiente) não
  investigados.

## Limites da medição

- Fotografia estática em `947fdb4`; não acompanha mudanças posteriores.
- Oráculo "vivo" = exercício real na sessão do corte; capacidades parciais
  têm só oráculo de suíte (declarado por linha).
- `não comprovada` não é ausência de capacidade.

## Reavaliação 2026-11-13 — corte de rede review-snapshot (D-48; série D-42..D-48 fechada)

> Delta do worktree sobre o HEAD `0931caf`. Corte BEHAVIORAL: `src/` intocado
> (zero mudança de comportamento do motor); só `tests/` + auditoria + Trilho.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Suíte | 938→**947** (943 passed + 4 skipped; 73 arquivos) — arquivo novo `tests/review-snapshot-rede-d48.test.ts` (9 its: freeze R14 idempotência, declared 3 fontes, credenciais regex, restored_from formato+recência, pendentes-vazios sem gate, pending lean/full+ramos null, redacted por RESOLVED symlink, gitHeadAt identidade, wrapper win32) | `npx vitest run` 943+4; baseline 9/9 no limpo |
| Cobertura nominal review-snapshot | régua 8/17→**15/17 code** (2 sem ref = 2 types (c)); TOTAL 61→**68/167**, 101→**95** sem ref — maior salto da série | `python -B tools/test-symbol-coverage.py` (rodada 8 em REDE.md) |
| Mutações de amostra | 24 runs congelados (3 lotes + 7 vigílias 7/7 PEGA); 7 mutantes repo-sobreviventes 934/934 pagos com its | `.agents/AUDITORIAS/2026-11-13-rede-review-snapshot/MUTACOES/` |
| Capacidades tocadas | CAP-11 (corroboração git: diverged fail-close PROVADO por mutação M2 — it NOVO-1 l.287); CAP-08 (snapshot/review: restored_from e pendentes-vazios da Issue #11 agora vigiados); CAP-02 (gates: freeze base idempotente R14 vigiado) | MUTACOES/M2.json, M8-vigia, M5-vigia |
| Motor | `src/flow-engine.ts` e `src/review-snapshot.ts` INTACTOS (`git diff` vazio pós-lotes; restauração byte-exata conferida) | `git diff --stat src/` vazio |

**Limites:** 4 skipped condicionais de ambiente (herdados); restam 95 sem ref
nominal nos outros módulos (relatório, não gate — ver REDE.md rodada 8).

## Reavaliação 2026-11-13 — issue #19: goal_status expõe binding drift do SPT

> Delta do worktree sobre o HEAD `d4f86f5`. TOCA `src/` (flow-engine +
> provenance-trace) — corte de PRODUTO com Trilho + RED-first + camping.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Contrato público goal_status | lean expõe `spt_binding_integrity {status, reason_code}` SOMENTE quando drifted (economia frota); full expõe objeto completo (fields_compared registered×current) | tests/goal-status-binding-drift.test.ts 2/2 (RED→GREEN) |
| Motor | +15 linhas não-vazias no goalStatus (fonte única do #10 estendida) + wrapper 8 linhas no provenance-trace; classifyFlow INTACTO | git diff d4f86f5..HEAD; camping EXCEPTION public_compatibility |
| Suíte | 947→949 (2 its novos) | npx vitest run (re-rodada no fechamento) |
| Custo | +1 read do SPT por goal_status com binding (early-return sem IO quando ausente) | Trilho risks |

**Limites:** cenas `unverifiable` (spt_path_missing etc.) expõem status no
full — honesto; lean permanece só drifted (byte-zero para a frota).

**Selagem do camping:** o record FE-2026-11-13-ISSUE0019 (causal completo)
nasceu no commit selador `99b4356` (junto do target, sem campo `commit` — sha
não existe antes); o commit seguinte apenas preenche `commit=99b4356` +
`parent_commit=d4f86f5` no ledger (selagem pós-commit legítima,
`evaluateCommitSealDiff`). Zero delta de capacidade — mesma fotografia do
bloco issue19.

**Emenda D-47 herdada (mesma levada):** union `method` ganha `"measurement"`
(1 token em `src/domain.ts` — o runtime tem o case vivo l.454; o tipo negava o
contrato executável) + teste importa `CriterionProofInput` da fonte (domain).
Prova: tsc tests exit 0 (3 erros→0) + suíte re-rodada **945+4 (949), 74
arquivos** (`npx vitest run`, 130s).

## Reavaliação 2026-11-14 — corte de rede fiscal-blockers (D-49; rodada 9)

> Delta do worktree sobre o HEAD `b39c009`. TOCA `tests/` (7 its novos) e
> `tools/` (emenda de âncora no harness) — corte BEHAVIORAL de rede com
> Trilho + mutações congeladas + vigílias. `src/` INTOCADO.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Rede de testes | +7 its de caracterização (`tests/fiscal-blockers-rede-d49.test.ts`); 7 lacunas (b) pagas com vigília 7/7 PEGA | MUTACOES/M*-vigia.json |
| Harness | `tools/mutacao-amostra.py` âncora aceita generics (barata de classe; lastIndexWhere/withDirectAction eram inalcançáveis) | backup .agents/TMP/mutacao-amostra.py.bak-261114 |
| Suíte | 949→956 (952+4 skipped), 75 arquivos — medida na sessão (144s) | npx vitest run |
| Régua | fiscal-blockers 14→21/39 code; TOTAL 68→75/167, 95→88 sem ref | tools/test-symbol-coverage.py |
| Auditoria | TABELA 39 + MUTACOES (23 válidas + 8 repo-wide + 7 vigílias) + REDE rodada 9 | .agents/AUDITORIAS/2026-11-14-rede-fiscal-blockers/ |

**Limites:** 18 sem-ref restantes do módulo são os (a)-por-mutação já
decididos (13) + (c) types com consumers vivos — sem lacuna pendente.

## Reavaliação 2026-11-21 — barata-mestra: idempotência por anchor no writeMemoryCandidate

> Delta do worktree sobre o HEAD `df1c374`. TOCA `src/memory/` (guard no
> `appendUniqueBlock`), `tests/` (+2 its, +1 vigia atualizada) e
> `docs/contracts/` (sincronia global→local). `src/flow-engine.ts` INTOCADO.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Writer | Guard por block-id `^anchor` fim-de-linha no `appendUniqueBlock`; retorno e call site intactos | src/memory/memory-writer.ts |
| Loop de duplicata | Re-mineração com candidate id distinto NÃO re-escreve (L1 e L2 = 1 block-id); RED `2≠1` provado antes | tests/memory-writer.test.ts |
| Vigília | Mutação (guard removido) → RED renasce `1 failed`; restaurado → 3/3 | sessão 2026-11-21 |
| Legacy | Dedupe por conteúdo exato preservado p/ bloco sem anchor (caracterização) | tests/memory-writer.test.ts |
| Contratos | Sincronia global→local (renome owner `sprinter`→`paula-planeja-spt`); audit:canonical vermelho→verde; vigia spt-contract-v3 atualizada | scripts/audit-canonical-sync.mjs |
| Suíte | 1047|4 (1051) → 1049|4 (1053), 93 arq, exit 0 | npx vitest run |

**Limites:** retorno do writer segue reportando touched (desenho A, menor
raio — fiscal destrava pelo `passed` do post-write); atualização de conteúdo
do mesmo anchor pertence à consciencia-memorias (ReviewStatus pending).

## Reavaliação 2026-11-21 — regen PLAYBOOK pós-corte barata-mestra

> Delta do worktree sobre o HEAD `e7066e1` (regen de projeção + fechamento).
> Sem mudança de código/teste. Flow 5874_0001 COMPLETE, CI 44956080459.

| Superfície | Delta observado | Evidência |
|---|---|---|
| PLAYBOOK | regen --write (9 regras, 0 runbook) após fontes .agents mudarem | tools/playbook/generate-playbook.py |
| Fontes | napkin (emenda causa real + 4 tropeços) · PLAN-TASKS/ACTIVE (Trilho concluído) · ACTIVE/HANDOFF/GATILHOS-VIVOS | .agents/ |
| Suíte | inalterada 1049|4 (1053) | npx vitest run (sessão) |

## Reavaliação 2026-11-21 — redirect de evidence legada do ledger de boundary

> Delta do worktree sobre o HEAD `377f94a`. TOCA `scripts/` (gate com
> resolução de redirect), `tests/` (+4 its) e `docs/architecture/`
> (12 artefatos promovidos + manifest). `src/flow-engine.ts` INTOCADO.

| Superfície | Delta observado | Evidência |
|---|---|---|
| Ledger | 6 records selados (44-50) com evidence `.agents/` — imutáveis por selo | docs/architecture/flow-engine-evolution.json |
| Prova no clone | 12 artefatos promovidos byte-a-byte (sha conferido) para `docs/architecture/ledger-evidence/` | git status |
| Gate | `evidence_redirects` resolvido SÓ no record-check: destino versionado + existsSync + sha256; inválidos reprovam | scripts/validate-flow-engine-boundary.mjs |
| Vigília | RED 4/4 (redirect ignorado) → GREEN 9/9; mutação do branch → 4 failed | tests/issue-0027-replay-chain.test.ts |
| Suíte | 1049\|4 (1053) → 1053\|4 (1057), 93 arq, exit 0 | npx vitest run |

**Limites:** porta do redirect não vale para declaration (anexos novos
continuam fechados); bootstrap real é janela rara — a vigília é o teste.

## Reavaliação 2026-11-22 — regen PLAYBOOK pós-corte redirect

> Delta sobre `8f2cfa7` (regen de projeção + fechamento). Sem mudança de
> código/teste. Flow 5916_0001 COMPLETE; CI 44969338943 success (re-run).

| Superfície | Delta observado | Evidência |
|---|---|---|
| PLAYBOOK | regen --write após fontes .agents mudarem | tools/playbook/generate-playbook.py |
| Fontes | napkin (5 tropeços do redirect) · PLAN-TASKS/ACTIVE · ACTIVE | .agents/ |
| Suíte | inalterada 1053\|4 (1057) | npx vitest run (sessão) |

## Reavaliação 2026-11-22 — Frente A: MERGE_HEAD pela API do Git (#28+#40)

> Delta sobre `20538f9`. TOCA `tools/playbook/hooks/` (2 hooks) e `tests/`
> (+2 its, helper gitBash). `src/` INTOCADO (camping NOT_APPLICABLE).

| Superfície | Delta observado | Evidência |
|---|---|---|
| Hooks | MERGE_HEAD/MERGE_MSG por `git rev-parse --git-path` (GIT_DIR setado E unset) | tools/playbook/hooks/pre-commit + pre-merge-commit |
| Integração real | commit de resolução com hooks instalados: vermelho BLOQUEIA / verde CRIA | tests/issue-0021-corte-c.test.ts |
| Fixture | spawns pelo bash do Git (exec-path; nunca System32) | helper gitBash() |
| Vigília | RED (commit atravessava) → GREEN 10/10; mutação (padrão GIT_DIR) → 1 failed | sessão |
| Suíte | 1053\|4 (1057) → 1055\|4 (1059), exit 0 | npx vitest run |

## Reavaliação 2026-11-22 — regen PLAYBOOK pós-Frente A (#28+#40)

> Delta sobre `8f88088` (regen de projeção + fechamento). Sem mudança de
> código/teste. Flow 5955_0001 COMPLETE; issues #28/#40 CLOSED.

| Superfície | Delta observado | Evidência |
|---|---|---|
| PLAYBOOK | regen --write após fontes .agents mudarem | tools/playbook/generate-playbook.py |
| Fontes | napkin (3 tropeços Frente A) · PLAN-TASKS/ACTIVE · ACTIVE (fila auditoria) | .agents/ |


## Reavaliação 2027-01-02 — Cura spt-kit ISSUE-LOCAL-2027 (guarda frontmatter sem --- + S00 literal + regressão)

> Delta sobre `d04b8e0`. Curas na causa da issue aberta com RED provado
> (fixture sem fechamento reproduzia TypeError em porteira-repertorio.mjs:317
> e S00 enganoso no preflight). Assinada por 2 revisores de famílias distintas
> (DeepSeek r4-pos-fix F3; Kimi r3-pos-fecho APROVO reproduzindo mutantes
> M1/M2/M4 em sandbox). `src/` INTOCADO.

| Superfície | Delta observado | Evidência |
|---|---|---|
| porteira-repertorio.mjs | guarda `if (!m \|\| !yamlDoc)` → rejeição tipada S13 legível (frontmatter sem par de --- na coluna 0), SEM TypeError | spt-kit/porteira-repertorio.mjs (sha d3aebd8b) |
| preflight.mjs | S00 conta `/^---?$/` e, com só 1 linha, mensagem literal: falta o --- de fechamento | spt-kit/preflight.mjs (sha 2b3a7d4f) |
| Regressão | 3 testes ISSUE-LOCAL-2027 (sem fechamento → S13+fechamento sem TypeError; S00 literal; SPT válido S00=0; YAML flow style segue passando — controle positivo) | tests/spt-kit-porteira-repertorio.test.ts (sha da0b2a1c); vitest 14/14 e 49/49 nas 6 suítes |
| Contrato público | INTACTO — entradas/saídas válidas idênticas (flow e block continuam aceitos); apenas a rejeição do inválido virou tipada com cura | controle positivo provado por revisor e Guardiã |
| Vigília | RED (TypeError + S00 enganoso) → GREEN (tipado + literal); mutantes M1/M2/M4 mortos em sandbox do revisor | revisor-20-kimi-r3-pos-fecho.md (sha 68428652) |

Lente Fowler: smell = crash tardio em vez de rejeição tipada no ponto de entrada;
teste de caracterização FEITO antes da cura (fixtures RED/GREEN da issue);
refatoração pequena isolada (guarda + diagnóstico); rollback = diff +50/−0.
