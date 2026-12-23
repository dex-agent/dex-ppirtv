# RED-GREEN-L3 — ISSUE-LOCAL-0046 (A-06), testes diretos dos 3 sobreviventes (2026-12-20)

Na primeira vigília, 3 mutações SOBREVIVERAM (nenhum teste da suíte pegava) —
lacunas reais. Cura: teste direto por lacuna; prova RED→GREEN pela re-vigília
com o teste novo dentro do lote (`l3-vigilia-r3-red.txt`; vereditos finais em
`MUTACOES/l3-{v2,v3,v4}.veredito.json`).

| Export (lacuna) | Mutação que sobreviveu | Teste direto criado | GREEN | RED (re-vigília) |
| --- | --- | --- | --- | --- |
| `runtimeRecordId` (memory-store) | template do id adulterado | `tests/memory-store-runtime-record-id-0046.test.ts` (4 its: composição, sanitização, truncamento 80/48, âncora de prefixo) | 4/4 | **PEGA** |
| `runToolCli` (tool-cli) | modo ausente retornava 0 | `tests/tool-cli-sem-modo-0046.test.ts` (2 its: argv vazio = exit 1; --help = exit 0) | 2/2 | **PEGA** |
| `runMemoryWriterSelectorActivationProbeCli` (probe) | validação de servidor desarmada | `tests/probe-cli-server-mismatch-0046.test.ts` (2 its: rejeita `PPIRTV_SELECTOR_CUTOVER_SERVER_MISMATCH` com --server divergente; fixture íntegra = PENDING_RESTART) | 2/2 | **PEGA** |

## Tropeços pagos na confecção (transparência)

1. Assinatura de `runtimeRecordId` é `(prefix, flowId, seed)` — assumi a ordem
   trocada; os 3 its errados falharam contra o comportamento REAL medido
   (`mm_flow_1_2026-12-20T10_00_00Z`) e foram reescritos para o medido.
2. As funções de cutover vivem em `src/memory/memory-writer-selector-cutover.js`
   (não no `-cli.js` nem na raiz) — 2 imports errados até abrir o teste vizinho.
3. Os 2 INVALIDO da r1 (regex com `\/` no fonte) foram curados extraindo o alvo
   do PRÓPRIO arquivo por script — digitar regex em JSON de espec perde nível de
   escape.

## Placar final da L3

12/12 exports de valor com mutação **PEGA** (9 por consumidor + 3 por teste
direto); 17 tipo não mutáveis; 29/29 linhas na `TRIAGEM-L3.md`.
