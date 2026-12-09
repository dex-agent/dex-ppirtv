# RULES SPT v3 — regras de geração R1-R09 (uma verificação cada)

Cada regra é citável por ID em receipts e verificada pelo `preflight.mjs` (código Snn).

Honestidade de cobertura: S00/S04/S05/S06 **antecipam localmente** checagens que o
validador oficial também faz — seu valor é velocidade local e taxonomia uniforme de
erro, NÃO garantia extra. S03 é sentinela lexical (pega padrões conhecidos), não
prova matemática de condição única.

## R1: prova dentro do done_when
Todo `evidence_requirements[].proves` cita só critérios presentes no `done_when` da própria task.
Verificação: preflight compara `proves` contra `done_when` e acusa **S01**.

## R2: critério dentro do covers
Todo critério de `done_when` pertence a um REQ listado no `covers` da mesma task.
Verificação: preflight cruza `done_when` com o mapa critério→REQ e acusa **S02**.

## R3: um critério, uma condição
Cada `criteria[].statement` traz UMA condição verificável, sem segunda oração com verbo.
Verificação: preflight detecta segunda oração após " e " ou ";" e acusa **S03**.
Cobertura declarada: sentinela de padrões CONHECIDOS de critério inchido — não prova
que o critério tem uma condição; atomicidade completa permanece checagem de agente.
shortcut: heurística lexical; lapidar quando houver corpus maior de falsos positivos.

## R4: expectation tipada
Todo `expectation.kind` é um dos cinco tipos canônicos com campo obrigatório preenchido.
Verificação: preflight confere kind e campo (boolean→`expected`, command→`expected_exit_code`) e acusa **S04**.

## R5: fechamento separado de produto
`closure_gates` existe, não vazio, e carrega só gates de fechamento — nunca critério de produto.
Verificação: preflight exige a lista presente e não vazia e acusa **S05**.
Cobertura declarada: presença apenas — separar fechamento de produto é julgamento
de agente; nenhum check mecânico decide o conteúdo de um closure_gate.

## R6: gates do plano declarados
A lista `gates` declara os gates de execução do próprio trilho (validação antes de avançar).
Verificação: preflight exige a lista presente e não vazia e acusa **S06**.
Cobertura declarada: presença apenas — cooperadores vivos são planejamento do
agente; o check não verifica quem foi convocado nem se compareceu.

## R7: line-feeds LF
O arquivo usa apenas LF; CRLF já matou molde inteiro na história da casa.
Verificação: preflight varre bytes em busca de `\r\n` e acusa **S07**.

## R8: IDs estáveis
IDs seguem `REQ-n`, `C-n`, `A-n`, `ER-n`, sem duplicatas, em todo o grafo.
Verificação: preflight confere o padrão e a unicidade e acusa **S08**.

## R9: prova de tipos integral
ER que prova tipos cita o script do projeto que cobre a suíte de tipos INTEIRA
(`npm run check:types` ou `npm run check`) — nunca `tsc -p` parcial (src-only):
o verde parcial NÃO é verde de tipos (ISSUE-LOCAL-0009: o D-47 declarou
"check exit 0" com tsc src-only enquanto tests/ carregava 3 erros vivos).
Verificação: preflight acusa **S11** quando a `procedure` de um ER command
invoca `tsc` direto (npx tsc / tsc -p / tsc --noEmit) sem `npm run check`.
Limite depois do nome completo: espaço, fim de texto ou separador do shell
colado (`;`, `&&`, `||`, `|`, `)`) — "… check:types; npm test" é prova de
tipos válida (GitHub #50); `check:capacity` e `check:flow-engine` mantêm o S11.
Cobertura declarada: sentinela de padrões CONHECIDOS de tsc direto — script
wrapper com outro nome que pule tests/ permanece julgamento de agente.

## S09: anti-drift do molde (fora da numeração R)
O sha256 de `MOLDE.md` é registrado em `SCHEMA/dex.spt.v3.schm.md`.
Verificação: `preflight.mjs --checksum <arquivo>` compara e acusa **S09** em divergência.

## S10: shape dos 22 campos + recall_nivel e fronteira conhecidas (fora da numeração R)
Presença e shape dos 22 campos obrigatórios do `dex.spt.v3` (lista espelhada de
`SCHEMA/dex.spt.v3.schm.md`; bump junto quando o schema mudar). Campo obrigatório
ausente, `plan` fora de array de strings, `tasks` sem objetos, `uncertainties`
com menos de 1 item e chave desconhecida acusam **S10**. `recall_nivel` é chave
CONHECIDA mas NÃO obrigatória no S10 (ISSUE-LOCAL-0061/D1): o motor aplica
default `N1`, a porteira cobra a DECLARAÇÃO fora de RASCUNHO e um valor fora do
enum `N1|N2|N3|N4|N5` acusa **S10** com `RECALL_NIVEL_INVALIDO`. `abertura.fronteira`
segue o mesmo desenho (ISSUE-LOCAL-0261): opcional no motor (transição compatível),
presença não-vazia cobrada pela porteira fora de RASCUNHO (`fronteira_ausente`) e
valor presente vazio acusa **S10**.
Verificação: preflight confere a lista, os 3 shapes e as chaves; `spt_validate`
permanece a autoridade do schema estrito.
**Paridade com o motor (GitHub #51):** quando `dist/spt-contract.js` está ao
lado do kit, o preflight PERGUNTA ao motor (`parseSptDocument`) e reporta cada
rejeição como **S10** "rejeitado pelo motor: …" com a rota de correção — o
preflight e o motor deixam de ser dois validadores com políticas diferentes
(o S10 local cobre o topo, o S12 os 3 campos; o zod do motor é estrito em
todos os subobjetos). Motor que recusa a chave `abertura` recebe a rota
"atualize o motor (ordem: motor primeiro, kit depois)". Sem o build ao lado
(kit copiado para outro workspace), o preflight avisa que a paridade está
desligada e valem só as regras locais — nunca finge concordância. Invariante
vigiada: o preflight acusa se e somente se o motor rejeita
(`tests/issue-0048-0053-forma-spt-paridade.test.ts`).

## S12: bloco abertura pago (R19, fora da numeração R)
`abertura{contexto,ferramentas,mentor}` presente com os 3 campos não-vazios —
as 3 perguntas base da casa (contexto = `$dex-find-contexto-integrado`;
ferramentas = `$dex-find-tools`; mentor = `mentor-documental-<assunto>` para
interrogar na dificuldade com `$interrogador-documental`). TRANSIÇÃO
COMPATÍVEL (alerta do dono 261122: nada pode quebrar o que já tem): o bloco é
OPCIONAL no zod do motor — ausência em SPT v3 vira WARNING
(`spt_v3.abertura ausente (R19)`) em `validateSpt`, nunca reprovação; frota,
replay e Trilhos históricos seguem válidos. O preflight cobra a PORTA DURA de
criação: Trilho novo sem o bloco não passa (o hook cobra a FORMA; o LLM paga e
mostra o CONTEÚDO — doc 10 lei 1).
Verificação: preflight acusa **S12** nomeando os campos faltantes
(diagnóstico que ensina, com a rota da cura no próprio finding); promoção a
obrigatório no motor é corte próprio pós-migração da frota.

## S13: recibo de repertorio na porteira (ISSUE-LOCAL-0157 do registry, GO do dono 2026-11-28)
A cobranca de repertorio mora na PORTEIRA, nao no commit: quando o Trilho sai
de `RASCUNHO`, o check S13 confere o recibo `dex.repertorio.spt.v1` em
`<workspace>/.agents/receipts/repertorio-spt/` com `trilho_sha256` igual ao
sha256 dos BYTES do Trilho (mesmo algoritmo de `sha256SptDocument`). Reexecucao
do mesmo Trilho (mesmo hash) fica valida; Trilho novo/editado cobra de novo.
A logica vive no irmao `spt-kit/porteira-repertorio.mjs` (triade documental,
`--molde`, `--desafio`, `--conferir`); o preflight traduz a recusa em S13 com
a rota da cura. As 4 perguntas tipadas: `o_que_sabemos` (obrigatoria),
`consulta_toolsbook` (obrigatoria: escada + execucao da consulta com saida
anexada + desafio de linha do TOOLSBOOK.index.md derivado do sha256 do Trilho
— nao-colavel, offline), `oraculo_mentor` (OPCIONAL: ausencia exige
justificativa nao-vazia; a maquina cobra SE justificou, o valor e do dono),
`tropecos_previstos` (obrigatoria: consulta ao napkin/GATILHOS-VIVOS).
Testemunhas pela porta `dex.testemunha.v1`; verificador ausente no workspace
reprova (fail-closed: nao medido nao e verde).
Verificacao: `node spt-kit/porteira-repertorio.mjs --conferir <spt> --workspace <ws>`
(exit 0) e a suite `tests/spt-kit-porteira-repertorio.test.ts` (10 casos).
