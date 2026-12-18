# GUIA SPT-Kit — 1 página

## Instalar
1. Aponte para este kit (path central) OU copie `spt-kit/` para `<workspace>\.agents\spt-kit\`.
2. Dependência: Node com o pacote `yaml` (já presente no repo dex-PPIRTV).
3. **Capacidade exigida (R19):** este kit emite o bloco `abertura`. Atualize na ordem **motor primeiro, kit depois** — um motor anterior ao commit `4003d59` do dex-PPIRTV rejeita o bloco, e o preflight aponta a atualização quando encontra esse motor. O motor novo aceita documento antigo com aviso; é a única direção garantida sem subir a versão.
4. **Paridade com o motor (GitHub #51):** o preflight usa `dist/spt-contract.js` quando o build está ao lado do kit e reporta como `S10` o que o motor rejeita. No kit copiado para outro workspace o build não está ao lado: o preflight avisa que a paridade está desligada e valem só as regras locais. `scripts/validate-spt.mjs` continua sendo a conferência pelo motor.

## Criar um SPT (ordem)
1. Copie o BLOCO YAML do `MOLDE.md` (da primeira linha `---` ate a ultima `---`) para `<workspace>\.agents\PLAN-TASKS\YYYY-MM-DD-<slug>.md` — nunca o arquivo integral: o header de prosa do molde gera S00.
2. Preencha TODO-PREENCHER na ordem: goal → escopo → requisitos/critérios → tasks → ER.
3. Um critério = UMA condição; toda prova cita critério do próprio done_when.
4. Expectation tipada; comando literal com exit esperado.
5. Após o `spt_validate` verde, copie os `proof_skeletons` da saída para junto dos `evidence_requirements` do seu trilho: é o payload exato do `evidence_add`.

## Gate único (antes de qualquer goal_start)
```
node spt-kit/preflight.mjs <seu-spt.md>
node scripts/validate-spt.mjs --workspace <workspace> --spt-path <seu-spt.md>
```
Verde = `achados=0` + `valid=true`. Vermelho = corrija o campo apontado e rode de novo.

## Travou? (ISSUE-LOCAL-0068)

TRAVOU (2+ recusas no mesmo ponto, gate sem rota de cura, loop de retry):
PARE e chame o oraculo do eixo (`$oraculo-clean-code` codigo,
`$oraculo-refatoracao` refatoracao, `$oraculo-legado` legado) ou
`mentor-documental-<assunto>`; fixe as perguntas discriminantes ANTES de
consultar. Rotas de apoio: `.agents/GATILHOS-VIVOS.md` (coreografia da
cerimonia), `.agents/napkin.md` (casos-irmaos) e `agent-recall-total`
(arqueologia profunda). O `next_required_action` com `regress_count > 0`
carrega `help_hint` com essas fontes (a partir da 0068).

## Ajuda viva (tríade documental)
```
node spt-kit/preflight.mjs --help     # flags e uso
node spt-kit/preflight.mjs --schema   # contrato JSON (dex.spt.preflight.doc.v1)
node spt-kit/preflight.mjs --usage    # exemplos
```
As 3 flags respondem exit 0 ANTES de ler qualquer arquivo (nunca ENOENT por flag).

## Anti-drift
`node spt-kit/preflight.mjs --checksum spt-kit/MOLDE.md` — S09 = molde divergente do registro.

## Quando o SPT muda
Edite, rode o gate novamente; nunca avance com preflight vermelho.
Molde/contrato mudaram? Atualize o sha256 no `SCHEMA/dex.spt.v3.schm.md` no mesmo commit.

## Porteira de repertório (S13 — quando o Trilho sai de RASCUNHO)
O recibo de repertório (`dex.repertorio.spt.v1`) é cobrado AQUI, na instanciação — não no commit.
1. Rascunho em edição não paga (o preflight passa).
2. Ao mudar o `status` para fora de `RASCUNHO`, gere o molde e pague as 4 perguntas:
   `node spt-kit/porteira-repertorio.mjs --molde > <ws>/.agents/receipts/repertorio-spt/<bloco>.json`
3. Descubra o hash do seu Trilho e a linha do desafio do TOOLSBOOK.index.md:
   `node spt-kit/porteira-repertorio.mjs --desafio <seu-spt.md> --workspace <ws>`
4. Re-confira: `node spt-kit/porteira-repertorio.mjs --conferir <seu-spt.md> --workspace <ws>` — exit 0.
Trilho editado (hash novo) cobra de novo; reexecução do mesmo Trilho fica válida.

## recall_nivel (N1..N5)

O MOLDE declara o campo `recall_nivel` (enum `N1|N2|N3|N4|N5`, default `N1`,
codigo `RECALL_NIVEL_INVALIDO`; N0 nunca e valor valido). A tipografia dos
niveis mora na nota citavel global `niveis-recall-spt-schema.md`
(localizador `RECALL-NIVEIS`); o kit guarda so o ponteiro e o enum de forma.

Closeout: ao fechar o Trilho, cite o `recall_nivel` executado no fechamento
do bloco (qual nivel foi pago e por qual bloco).

## fronteira (semantico x deterministico)

O MOLDE declara o campo `fronteira` no bloco `abertura` (ISSUE-LOCAL-0261):
pergunta condicional — resposta `nao` segue; `sim` inclui a skill
`dex-auditoria-fronteiras` + o mentor
`mentor-documental-fronteira-estocastico-deterministica` como COOPERADORES
OBRIGATORIOS das fases que tocam a fronteira (desenho dos criterios e
fechamento) e finca a bandeira: teste de regressao na dor. A maquina cobra a
FORMA (porteira S13 `fronteira_ausente` fora de RASCUNHO); julgar SE o
trabalho cruza a fronteira e da desenhista na criacao e reaberto no
fechamento do bloco (bandeira fincada? sensor vivo?).
