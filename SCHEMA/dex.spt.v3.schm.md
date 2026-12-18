---
schema: dex.spt.v3
versao: 1
status: ativo
dono: dex-PPIRTV
fonte-viva: 'docs/contracts/GOAL_SPT_CANONICAL_CONTRACT.md (contrato) + src/spt-contract.ts (zod executavel) + templates/SPEC-PLAN-TASKS.template.md (template) + spt-kit/ (molde, regras, guia, preflight)'
registro: 'slug schema-dex-spt-v3-kit-spt-valido-por-construcao-mol-6761abd68bb2 COMMITTED em 2026-12-04 (tema schema-padrao, registry de skills); rev 8 (2026-12-09, ISSUE-LOCAL-0261 do registry na lane deste repo, GO do dono: abertura ganha campo fronteira (fronteira semantico x deterministico, pergunta condicional de CONVOCACAO — resposta nao segue; sim convoca dex-auditoria-fronteiras + mentor-documental-fronteira-estocastico-deterministica como cooperadores das fases que tocam a fronteira; texto literal do refinamento do dono); TRANSICAO COMPATIVEL D1 irma do recall_nivel: opcional no motor (requiredText.optional()), porteira S13 cobra PRESENCA nao-vazia fora de RASCUNHO com reject tipado fronteira_ausente, preflight S10 acusa valor presente vazio e ganha rota de motor antigo + repasse da rota S13; modo --nascimento segue sem a cobranca; MOLDE.md ganha o campo no abertura + secao de prosa; suíte tests/spt-contract-fronteira.test.ts; trilho do corte 2026-12-09-fronteira-guardrail-spt); rev 7 (2026-12-09, ISSUE-LOCAL-0061 deste repo; ISSUE-LOCAL-0258 no tracker do registry: spt-kit declara recall_nivel (N1..N5, default N1, codigo RECALL_NIVEL_INVALIDO) no MOLDE e a porteira cobra a declaracao fora de RASCUNHO — N0 nunca e valor valido; preflight S10: recall_nivel vira CHAVE CONHECIDA (22 obrigatorios preservados — transicao compativel D1: presenca cobrada pela porteira fora de RASCUNHO, default N1 no motor); MOLDE.md ganha a linha recall_nivel no bloco YAML; tipos recall_nivel em src/domain.ts e schema v3 em src/spt-contract.ts; porta de criacao permanece a porteira de repertorio; revisao do trilho irmao 2026-12-09-recall-nivel-trilho-spt); rev 6 (2026-12-04, ISSUE-LOCAL-0212 gate de nascimento: trabalho de 3+ passos exige Trilho registryado — porteira ganha modo --nascimento com reject tipado trilho_ausente e preflight expoe a flag --trabalho; MOLDE.md documenta o gatilho; a forma do contrato SPT v3 nao mudou — so o gate do spt-kit); rev 5 (2026-11-22, R19 abertura obrigatoria: bloco abertura{contexto,ferramentas,mentor} — 3 perguntas base da casa; TRANSICAO COMPATIVEL por alerta do dono ("nao podemos implementar algo que quebra o que ja tem": opcional no zod + WARNING em validateSpt, 103 testes preservados); preflight ganha S12 porta dura de criacao; S10 passa a 22 campos); rev 4 (2026-11-19, corte E ISSUE-LOCAL-0009: R9 prova de tipos integral — MOLDE ancora npm run check:types/check INTEIRO no procedure e preflight ganha S11 sentinela de tsc direto; caso: D-47 declarou check exit 0 com tsc src-only enquanto tests/ carregava 3 erros); rev 3 (2026-11-06, corte spt-kit-cobertura-total: header do MOLDE inequivoco — copiar o BLOCO YAML, nunca o arquivo integral, que gera S00; GUIA e contratos alinhados; preflight ganha S00 com diagnostico, tolerancia a BOM e S10 de shape dos 21 campos); rev 2 (2026-10-31, cura uncertainties — molde ensinava remover campo que o schema exige min 1 item; GO do dono, Trilho skills 2026-10-31-mover-porta-padrao); MOLDE.md sha256:47f3d73c4309929a909c030c1bf951a5f52e7bca168f409f669834bac8a82add (rev 9, 2026-12-18 ISSUE-LOCAL-0068 na lane deste repo: MOLDE ganha a linha TRAVOU no header de prosa — 2+ recusas no mesmo ponto: chame o oraculo do eixo ou mentor-documental, perguntas discriminantes fixadas antes de consultar; a forma do contrato SPT v3 nao mudou — so o header de prosa); superseded: MOLDE.md sha256:3dab3d2108e8360c56666300c38c0c0394342e5225ab4d1366991f0813fc4371'
---

# dex.spt.v3 — Trilho/SPT SPEC-PLAN-TASKs versão 3

Versão 1 (2026-12-04, rev 6 do registro): gate de nascimento ISSUE-LOCAL-0212 no spt-kit (modo --nascimento da porteira + flag --trabalho do preflight); a forma do contrato SPT v3 nao mudou, e o registro ganhou a citação 'slug schema-dex-spt-v3-kit-spt-valido-por-construcao-mol-6761abd68bb2 COMMITTED em 2026-12-04'; supersede a anterior. Rev 8 (2026-12-09): abertura ganha `fronteira` (ISSUE-LOCAL-0261) — opcional no motor, porteira cobra fora de RASCUNHO; supersede rev 7.

Para autoria na casa, consulte `check-schemas/SKILL.md` no registry. O [contrato de execução SPT](../docs/contracts/GOAL_SPT_CANONICAL_CONTRACT.md) e o [validador Zod](../src/spt-contract.ts) definem esta interface.

## Identificação

Schema do artefato executor `SPT/Trilho v3`: arquivo Markdown com front matter
YAML estrito (grafo `requirements → criteria → tasks → evidence_requirements`),
corpo humano livre depois do fechamento. Válido por `scripts/validate-spt.mjs`
(zod) e conferido por `spt-kit/preflight.mjs` (regras R1-R09 + S10-S12).

## Campos (22)

`dex_contract: spt`, `version: 3`, `status`, `owner`, `date`, `workspace`,
`abertura{contexto,ferramentas,mentor,fronteira}` (R19 — bloco opcional no
motor, transição compatível: ausência vira WARNING em `validateSpt`, nunca
reprovação; o preflight S12 cobra a presença na CRIAÇÃO de Trilho novo;
`fronteira` é o 4º campo, rev 8/ISSUE-LOCAL-0261: opcional no motor, presença
não-vazia cobrada pela porteira fora de RASCUNHO),
`origin`, `goal{id,title,objective}`, `context`, `problem`, `decision`,
`scope{include,exclude}`, `requirements[]`, `plan[]`, `tasks[]`,
`closure_gates[]`, `risks[]`, `uncertainties[]`, `gates[]`, `validation[]`,
`execution_prompt`.

Expectation tipada: `boolean_assertion | command_exit | hash_equality |
measurement | text`.

## Regras de geração (R1-R08) e anti-drift

Ver `spt-kit/RULES.md`. Codes S01..S12 emitidos pelo preflight.

## Onde nasce um SPT novo

Preencher `spt-kit/MOLDE.md` (nunca redigir de cabeça); ordem e gate único em
`spt-kit/GUIA.md`; verde de primeira é o contrato do kit.

## Mudanças neste schema

Alterou contrato/molde → atualizar o sha256 do MOLDE.md no `registro` acima NO
MESMO COMMIT e rodar `preflight.mjs --checksum spt-kit/MOLDE.md`. Supersede
exige rev nova aqui + registro no tema `schema-padrao` da casa.
