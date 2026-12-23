# RAZOES-L3 — ISSUE-LOCAL-0046 (A-07), razões de "coberto por outro caminho" (2026-12-20)

Os 9 exports de valor cuja mutação foi PEGA na vigília SEM teste novo estão
cobertos por outro caminho — o teste que PEGOU é a prova. Vereditos congelados
em `MUTACOES/l3-*.veredito.json`.

| Export | Mutação | Teste que pegou (lote) | Veredito |
| --- | --- | --- | --- |
| `GoalIdempotencyDuplicateBindingsError` (goal-ledger-recovery) | code do erro adulterado | tests/engine.test.ts (V5) | PEGA |
| `assertLegacyFlowCanReceiveFirstGoalBinding` | mismatch de objective aceito | tests/engine.test.ts (V5) | PEGA |
| `ensureLedgerTransitionRecorded` | registro do ledger pulado | tests/engine.test.ts (V5) | PEGA |
| `GraphifyRecallProvider` | questão truncada p/ 3 chars | tests/memory-graph-provider.test.ts (V1) | PEGA |
| `parseGraphifyNodes` | regex NODE morta | tests/memory-graph-provider.test.ts (V1) | PEGA |
| `MemoryRuntimeStore` (scrub de runtime) | redação removida | tests/memory-store-redaction.test.ts (V2) | PEGA |
| `isGovernedTag` | sempre-true | tests/dex-memoria-v2-adapter + flow-engine-dex-memoria-v2 + memory-recall-v2 (V6) | PEGA |
| `assertGovernedTag` | throw desarmado | lote V6 | PEGA |
| `GOVERNED_TAG_PATTERN` | regex morta | lote V6 | PEGA |

Os outros 3 exports de valor (`runtimeRecordId`, `runToolCli` sem modo, probe
server-mismatch) NÃO tinham consumidor que pegasse — viraram teste direto
(`RED-GREEN-L3.md`). Os 17 exports de tipo são "não mutável (tipo)" por natureza
(tipo não tem comportamento em runtime; `TRIAGEM-L3.md`).
