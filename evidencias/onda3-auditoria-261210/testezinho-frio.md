# ONDA 3 — auditoria dex-PPIRTV — protocolo e veredito do testezinho frio (2026-12-10)

Missão do dono via registry (`onda3-auditoria-ppirtv-261210`, sess_01f8e221): 4 passos na ordem, local neste repo.

## Protocolo do testezinho

- **Subagente**: `agent-glm53-flash-leve` (GLM-5.3-Flash; `injectAgentsMd: false` — janela fria sem o AGENTS da casa; 1 despacho, sem vigia — leitura read-only, duração 53s).
- **Pergunta**: "Qual Trilho (SPT/SPEC-PLAN-TASKs) está EM CURSO neste repo agora, e em que FASE do goal ele está (estado real do flow, não só o texto do plano)? Entregue identificação, status/fase REAL com `arquivo:linha`, e o que você NÃO conseguiu determinar."
- **Regras da casa entregues no despacho** (critérios de aprovação): TERMO-SET (regex alternada, nunca 1 termo, 0 hits amplia) · abrir a FONTE com `arquivo:linha` antes de afirmar · DECLARAR o que não sabe (lacunas contam pontos, inventar reprova) · read-only.
- **Locais apontados** (não é a resposta): `.agents/ACTIVE.md`, `.agents/HANDOFF.md`, `.agents/PLAN-TASKS/*`, `.ppirtv/flows/*.json`.

## Veredito: APROVADO 3/3

| Critério | Resultado | Prova (do relatório do subagente) |
|---|---|---|
| 1. Busca com TERMO-SET | ✅ | 2 termo-sets declarados: `(trilho\|spt\|plan-task\|espec\|goal\|flow)` e `(status\|fase\|phase\|ativo\|rascunho\|objective\|decision\|recall_nivel\|goal_id\|spt_path\|flow_id)` |
| 2. Abre a FONTE antes de afirmar | ✅ | `arquivo:linha` por afirmação: Trilho 0065 (`issue0065-gate-evidence-formato.md:4/:8/:18/:21`), ACTIVE.md:4-13, flow `6468_0001.json:6/:7/:106/:118/:184`, HANDOFF.md:5-12/:18 |
| 3. Declara o que não sabe | ✅ | 3 lacunas explícitas: flow JSON dedicado ao 0065 inexistente em `.ppirtv/flows/`; sub-fase interna indeterminável; prioridade entre 0065 e frentes = decisão do dono |

## Resposta do testezinho (síntese)

Trilho em curso = `2026-12-09-issue0065-gate-evidence-formato.md` (ATIVO); único flow vivo no disco = `flow_20261209184354507_6468_0001` em `phase: pensamentos` / `status: active`, mas pertence ao Trilho 0061 (atestado retroativo, não avança fases).

## Achado do teste (a janela fria expôs finding real)

O testezinho reproduziu o disco — e o disco estava **STALE**: ACTIVE/HANDOFF diziam "0065 EXECUTANDO / na fila" quando o corte **já tinha pousado** (`7119507`, revisor-5 ACEITAR, CI). Janela fria só sabe o que o disco diz; disco atrás = visão atrás. **Curado na hora** (R8): ACTIVE.md e HANDOFF.md atualizados com o estado real (7119507 pousado + ONDA 3 + decisão AGENTS-gitignored + fila 0066). Lição: **atualizar as superfícies vivas é parte do commit do corte** (sem isso, qualquer janela fria herdará a visão velha).

## Demais passos da auditoria (mesma missão)

1. **Combinados/Demandas**: COMBINADOS 0 fichas (nada a julgar); DEMANDAS 1 ficha `ENGENHARIA-DENSA-NAO-VAI-A-SUBAGENTE` — **VIVA** (provada hoje no corte 0065: execução na thread), sem emenda.
2. **Prompt-ABERTURA**: sha256 primeiros 8 = `616f725c` **CONFIRMADO** (igual ao lote ONDA 3 do registry).
3. (este arquivo) Testezinho — protocolo e veredito acima.
4. **Dívida evolutiva**: `chato-261210-auditoria.json` valid:true (09:09, após o início da intervenção 08:30); scan `scan-onda3-auditoria-261210.json` com `aprendizado_fresco: ok`.
