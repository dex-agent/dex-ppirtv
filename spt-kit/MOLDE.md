# MOLDE SPT v3 — preencher, nunca interpretar

GATILHO ESCALA DO TRILHO (preencher ANTES de executar): QUANDO — antes de
executar qualquer Trilho desenhado. O QUE — declare no próprio Trilho a ESCALA
e a FATIA (revisores, agente de cura, lanes). ONDE LER — seção 1 e 2 do contrato
C:/Users/Administrator/.agents/CONTRACTS/REGUA-ESCALA-SPT-REVISORES-CURA.md
(fonte única — este MOLDE não carrega a tabela de thresholds).

TRAVOU (2+ recusas no mesmo ponto, gate sem rota de cura, loop de retry):
PARE e chame o oraculo do eixo (`$oraculo-clean-code` para codigo,
`$oraculo-refatoracao` para refatoracao, `$oraculo-legado` para legado) ou o
`mentor-documental-<assunto>` — perguntas discriminantes fixadas ANTES de
consultar (ISSUE-LOCAL-0068; palavra do dono 2026-12-18).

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

## recall_nivel (contrato de forma; conteudo e da nota citavel)

O bloco YAML declara `recall_nivel` com o contrato de forma da maquina:
enum `N1|N2|N3|N4|N5`, default `N1` e codigo proprio `RECALL_NIVEL_INVALIDO`
(N0 nunca e valor valido). O default `N1` e pago quando o trilho nao declara
outro; `N4` quando o assunto tem bancada dona viva; `N5` para incidente.

A tipografia dos seis niveis (N0..N5 + regras de escalada) mora somente na
nota citavel global `niveis-recall-spt-schema.md`, localizador `RECALL-NIVEIS`
(`~/.agents/notas-citaveis/notas/`) — este spt-kit so guarda o ponteiro por
nome + localizador e o enum de forma; nunca copia a tipografia para cá.

Fronteira (doc 10 lei 1): a maquina (zod + porteira + preflight) cobra a
FORMA (presenca fora de RASCUNHO + enum); o CONTEUDO (recall pago de verdade,
hit aberto, escalada +1) e da sessao/fechamento.

## fronteira (contrato de forma; o julgamento e da LLM na desenhista)

O bloco `abertura` declara `fronteira` com a pergunta de fronteira semantico x
deterministico (ISSUE-LOCAL-0261, GO do dono 2026-12-09): resposta `nao`
segue; resposta `sim` inclui a skill `dex-auditoria-fronteiras` + o mentor
`mentor-documental-fronteira-estocastico-deterministica` como COOPERADORES
OBRIGATORIOS das fases que tocam a fronteira (desenho dos criterios e
fechamento) e finca a bandeira — teste de regressao na dor.

A maquina cobra a FORMA (porteira S13 `fronteira_ausente`: presenca nao-vazia
para sair de RASCUNHO; motor aceita opcional em transicao compativel); o
CONTEUDO (julgar se o trabalho cruza a fronteira) e da desenhista na criacao
e reaberto no fechamento do bloco (bandeira fincada? sensor vivo?).

Vacina do enfeite: nao acrescente nada antes da primeira linha `---` do bloco
YAML; o header de prosa deste molde nao e copiado para o trilho (gera S00).

---
dex_contract: spt
version: 3
status: 'RASCUNHO'
owner: 'TODO-PREENCHER owner (skill dona da criacao)'
date: 'TODO-PREENCHER YYYY-MM-DD'
workspace: 'TODO-PREENCHER caminho absoluto do workspace'
recall_nivel: 'N1'
abertura:
  contexto: 'TODO-PREENCHER o que ja sabemos disso ($dex-find-contexto-integrado: achados + fontes vivas)'
  ferramentas: 'TODO-PREENCHER quais ferramentas/scripts/skills/receitas temos disso ($dex-find-tools + TOOLSBOOK)'
  mentor: 'TODO-PREENCHER mentor-documental-<assunto> a interrogar na dificuldade tecnica (hipotese declarada)'
  fronteira: 'TODO-PREENCHER este trabalho cruza a fronteira semantico x deterministico? (nao = segue; sim = este SPT inclui como COOPERADORES OBRIGATORIOS a skill dex-auditoria-fronteiras + o mentor mentor-documental-fronteira-estocastico-deterministica nas fases que tocam a fronteira — desenho dos criterios e fechamento —, definindo com eles o que e deterministico e o que e semantico, e fincando a bandeira: teste de regressao na dor)'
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
