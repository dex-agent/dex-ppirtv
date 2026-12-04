# MOLDE SPT v3 — preencher, nunca interpretar

Regras: `RULES.md` (R1-R09). Ordem e gate: `GUIA.md`. Copie o BLOCO YAML abaixo
(da primeira linha `---` ate a ultima linha `---`) para
`<workspace>\.agents\PLAN-TASKS\YYYY-MM-DD-<slug>.md` — este header de prosa
NAO faz parte do trilho (copiar o arquivo integral gera S00). Preencha cada
marcador com UMA linha e rode o preflight antes de qualquer goal_start.

Nascimento (ISSUE-LOCAL-0212): trabalho de 3+ PASSOS nasce Trilho — a sessao
declara o sinal com `node spt-kit/preflight.mjs --trabalho <n> --workspace <ws>`,
que cobra por escrito o Trilho registryado via `node spt-kit/porteira-repertorio.mjs
--nascimento --passos <n> --workspace <ws>` (reject tipado `trilho_ausente` com
comando de cura). Leitura e 1-2 passos seguem isentos (`--somente-leitura`,
`--passos <3`).

---
dex_contract: spt
version: 3
status: 'RASCUNHO'
owner: 'TODO-PREENCHER owner (skill dona da criacao)'
date: 'TODO-PREENCHER YYYY-MM-DD'
workspace: 'TODO-PREENCHER caminho absoluto do workspace'
abertura:
  contexto: 'TODO-PREENCHER o que ja sabemos disso ($dex-find-contexto-integrado: achados + fontes vivas)'
  ferramentas: 'TODO-PREENCHER quais ferramentas/scripts/skills/receitas temos disso ($dex-find-tools + TOOLSBOOK)'
  mentor: 'TODO-PREENCHER mentor-documental-<assunto> a interrogar na dificuldade tecnica (hipotese declarada)'
origin: 'TODO-PREENCHER decisao ou GO que originou este trilho em 1 frase'
goal:
  id: 'TODO-PREENCHER slug-lowercase-com-data'
  title: 'TODO-PREENCHER titulo curto'
  objective: 'TODO-PREENCHER objetivo unico verificavel em 1 frase'
context: 'TODO-PREENCHER contexto operacional minimo'
problem: 'TODO-PREENCHER problema observavel em 1 frase'
decision: 'TODO-PREENCHER decisao tomada em 1 frase'
scope:
  include:
    - 'TODO-PREENCHER item dentro do escopo'
  exclude:
    - 'TODO-PREENCHER item fora do escopo'
requirements:
  - id: REQ-01
    statement: 'TODO-PREENCHER requisito observavel'
    criteria:
      - id: C-01
        statement: 'TODO-PREENCHER UMA condicao verificavel'
plan:
  - 'TODO-PREENCHER passo 1'
tasks:
  - id: A-01
    action: 'TODO-PREENCHER acao executavel'
    covers: [REQ-01]
    done_when: [C-01]
    depends_on: []
    evidence_requirements:
      - id: ER-01
        proves: [C-01]
        method: command
        procedure: 'TODO-PREENCHER comando literal com resultado esperado (prova de tipos: npm run check:types ou npm run check INTEIRO — nunca tsc -p parcial, R9)'
        expectation:
          kind: command_exit
          expected_exit_code: 0
closure_gates:
  - 'TODO-PREENCHER gate de fechamento (memoria, indices, commit)'
risks:
  - 'TODO-PREENCHER risco com mitigacao'
uncertainties:
  - 'TODO-PREENCHER incerteza material real; campo OBRIGATORIO com minimo 1 item no schema dex.spt.v3 — NUNCA remova a chave (sem incerteza bloqueante, declare a ressalva residual monitorada, ex.: commit de repo externo fora do flow)'
gates:
  - 'spt_validate retorna valid=true e contract_version=3 antes de goal_start.'
validation:
  - 'TODO-PREENCHER comando de validacao literal'
execution_prompt: |
  /GOAL
  TODO-PREENCHER instrução de execução do trilho com workspace.
---
