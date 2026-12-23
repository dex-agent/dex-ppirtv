# TRIAGEM-L3 — ISSUE-LOCAL-0046 (L3), inventário dos 7 módulos (2026-12-20)

Medido por `rg -n "^export "` em cada arquivo (HEAD do bloco). 29 exports =
**17 tipo** (não mutáveis — tipo não tem comportamento em runtime) + **12 valor**
(vigília por mutação, SERIALIZADA). Placar final: **12/12 PEGA** (9 por consumidor
— `RAZOES-L3.md`; 3 por teste direto — `RED-GREEN-L3.md`). Vereditos congelados
em `MUTACOES/l3-*.veredito.json`.

| # | Módulo | Export | Tipo | Vigília (lote) | Veredito |
| --- | --- | --- | --- | --- | --- |
| 1 | goal-ledger-recovery.ts | `GoalIdempotencyDuplicateBindingsError` (class) | valor | V5 (engine) | PEGA (V5) |
| 2 | goal-ledger-recovery.ts | `assertLegacyFlowCanReceiveFirstGoalBinding` | valor | V5 | PEGA (V5) |
| 3 | goal-ledger-recovery.ts | `ensureLedgerTransitionRecorded` | valor | V5 | PEGA (V5) |
| 4 | memory-writer-selector-activation-probe-cli.ts | `runMemoryWriterSelectorActivationProbeCli` | valor | V4 (probe) | PEGA (V4, pós teste direto) |
| 5 | memory/governed-tag.ts | `GOVERNED_TAG_PATTERN` | valor | V6 | PEGA (V6) |
| 6 | memory/governed-tag.ts | `isGovernedTag` | valor | V6 | PEGA (V6) |
| 7 | memory/governed-tag.ts | `assertGovernedTag` | valor | V6 | PEGA (V6) |
| 8 | memory/memory-graph-provider.ts | `MemoryGraphSource` | tipo | não mutável (tipo) | — |
| 9 | memory/memory-graph-provider.ts | `MemoryGraphQuery` | tipo | não mutável (tipo) | — |
| 10 | memory/memory-graph-provider.ts | `MemoryGraphHit` | tipo | não mutável (tipo) | — |
| 11 | memory/memory-graph-provider.ts | `MemoryGraphResult` | tipo | não mutável (tipo) | — |
| 12 | memory/memory-graph-provider.ts | `MemoryGraphProvider` | tipo | não mutável (tipo) | — |
| 13 | memory/memory-graph-provider.ts | `GraphifyCommandResult` | tipo | não mutável (tipo) | — |
| 14 | memory/memory-graph-provider.ts | `GraphifyCommandRunner` | tipo | não mutável (tipo) | — |
| 15 | memory/memory-graph-provider.ts | `GraphifyRecallProviderOptions` | tipo | não mutável (tipo) | — |
| 16 | memory/memory-graph-provider.ts | `GraphifyRecallProvider` (class) | valor | V1 | PEGA (V1) |
| 17 | memory/memory-graph-provider.ts | `parseGraphifyNodes` | valor | V1 | PEGA (V1) |
| 18 | memory/memory-store.ts | `MemoryRuntimeStore` (class) | valor | V2 | PEGA (V2) |
| 19 | memory/memory-store.ts | `runtimeRecordId` | valor | V2 | PEGA (V2, pós teste direto) |
| 20–28 | memory/memory-types.ts | 9 `export type` (Source, RecallItem, RecallSummary, RuntimeRecord, HookSummary, HookInput, RecallInput, HookRunner, Nugget) | tipo | não mutável (tipo) | — |
| 29 | tool-cli.ts | `runToolCli` | valor | V3 | PEGA (V3, pós teste direto) |

## Lotes de vigília (SERIALIZADOS — nunca dois ao mesmo tempo)

| Lote | Testes (forma final, com os diretos) | Exports |
| --- | --- | --- |
| V1 | tests/memory-graph-provider.test.ts | 16, 17 |
| V2 | tests/memory-store-redaction.test.ts + tests/memory-store-runtime-record-id-0046.test.ts | 18, 19 |
| V3 | tests/tool-cli-entrypoint.test.ts + tests/tool-cli-sem-modo-0046.test.ts | 29 |
| V4 | tests/memory-writer-selector-activation-probe.test.ts + tests/probe-cli-server-mismatch-0046.test.ts | 4 |
| V5 | tests/engine.test.ts | 1, 2, 3 |
| V6 | tests/dex-memoria-v2-adapter.test.ts + tests/flow-engine-dex-memoria-v2.test.ts + tests/memory-recall-v2.test.ts | 5, 6, 7 |

Specs versionadas em `tools/mutacoes/l3/` (v1..v6). Mutação PEGA pelo lote =
coberto por outro caminho (`RAZOES-L3.md`). Mutação SOBREVIVEU = lacuna real →
teste direto RED→GREEN (`RED-GREEN-L3.md`). Contagem 17/12 reconferida por
medição (linha a linha acima).
