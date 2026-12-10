---
name: "dex-PPIRTV playbook"
description: "Regras de decisao e procedimentos deste projeto - projecao gerada das fontes citadas. Nao editar a mao."
type: playbook
generated_by: "tools/playbook/generate-playbook.py"
authority: derived_projection
sources_revision: "sha256:fd22f87c4219b8599158d55d2133182279580e24a9d3d7fcae2dc855249ce33a"
sent_revision: "sha256:4168c941ed6490071348f65b62ea8abab2c9d42238f2726d6e3042c5986d82e0"
do_not_edit: true
---
# Playbook - dex-PPIRTV

## Como usar este playbook

Projecao GERADA das regras de decisao deste repo; a decisao completa mora na fonte citada.
Extratos terminam em '...' quando truncados. Táticas promovidas incluem a ação integral na seção de procedimentos.
Regenerar apos editar fonte: `python -B tools/playbook/generate-playbook.py --repo . --write`.
Verificar frescor: `python -B tools/playbook/generate-playbook.py --repo . --check` (exit 0 limpo, exit 2 drift).
Ativar trava de commit: `git config core.hooksPath tools/playbook/hooks`.
Destinatario do projeto: `--check-sent` valida as fontes enviadas neste clone.

## Regras de decisao (plaquinhas)

### Painel de Ferramentas

- Localizador: `PAINEL-DE-FERRAMENTAS`
- Gatilho: na retomada e antes de implementar, consulte as ferramentas e rotas de conhecimento já disponíveis para o projeto.
- Rotas (nomes, na ordem):
  - Abra o índice de documentação (`docs/INDEX.md`, na raiz do...
  - No ambiente de trabalho, consulte o painel local em `AGENTS...
- Fonte: `docs/PLAYBOOK-RULES.md#L3-L8`
- Selo: `pb-72414c9b`

### Documentação publicada e localizável

- Localizador: `PPIRTV-DOCUMENTACAO-PUBLICADA-ACHAVEL`
- Gatilho: ao publicar guia, FAQ, runbook ou contrato explicativo, confira se o destinatário consegue encontrá-lo.
- Rotas (nomes, na ordem):
  - Vincule o documento no README, no índice de documentação e...
  - Valide a busca pelo título ou localizador e confira os link...
  - Confirme que o Git leva o documento: `git ls-files --error-...
- Fonte: `docs/PLAYBOOK-RULES.md#L9-L14`
- Selo: `pb-bb6ed9b2`

## Runbook <-> Playbook (procedimentos)

- (napkin ausente nesta copia)

## Plano de execucao vigente

-> `.agents/PLAN-TASKS/ACTIVE.md (local)` - nao viaja no clone.

## Fontes e revisao

| caminho | sha256 | Enviado? |
| --- | --- | --- |
| `docs/PLAYBOOK-RULES.md` | `0230fe2800fb45c04483fc36a3eb8c081fba33d05e0d788a3bdb5bb308feb7ad` | sim |
| `AGENTS.md` | `8a067540851265bac59178dfb0480be17abbb0811088ce1b507a3e4296ad6ead` | nao |
| `.agents/napkin.md` | `c1eecc30f5b34e4890a3c329ce12e0386bb6ffe414f6410919213afdc50a82ec` | nao |
| `.agents/PLAN-TASKS/ACTIVE.md` | `ff281e353d5968027fdeedfc602c52b3939687cbc8b0e4684dbfe13b298d40ab` | nao |

sha256 = conteudo com fim de linha normalizado (CRLF -> LF); so bate com `sha256sum` do arquivo se ele estiver em LF.

## Superficie enviada vs local

- O clone entrega: raiz commitada (fontes enviadas, PLAYBOOK.md, PLAYBOOK.index.json, tools/).
- Nao viajam: `.agents/` inteiro (napkin, trilhos, auditorias) - itens marcados (local).
- Para táticas promovidas, consulte o campo Como neste Playbook. Para extratos locais, consulte a fonte pelo localizador.

## Secoes nao decodificadas

- DEMANDAS — a palavra do dono não se perde (ponteiro da skill `dex-demandas`) -> `AGENTS.md#L4` (sem token de localizador)
- COMBINADOS — a palavra do dono não se perde (ponteiro da skill `dex-combinados`) -> `AGENTS.md#L33` (sem token de localizador)
- Painel de Ferramentas -> `AGENTS.md#L82` (sem token de localizador)
- Regras locais -> `AGENTS.md#L125` (sem token de localizador)
- Organizacao De Artefatos E Scripts -> `AGENTS.md#L318` (sem token de localizador)
- Validacao minima -> `AGENTS.md#L367` (sem token de localizador)
- Ordens diretas do Comandante Owner o $chato 🗣️ -> `AGENTS.md#L390` (sem token de localizador)
- Dex Agent Local -> `AGENTS.md#L453` (sem token de localizador)
- Graphify local -> `AGENTS.md#L498` (sem token de localizador)
- Bootstrap (toda janela nova, nesta ordem) -> `AGENTS.md#L531` (sem token de localizador)
- Indexação (doutrina da casa) -> `AGENTS.md#L553` (sem token de localizador)
- Envio a terceiros -> `AGENTS.md#L560` (sem token de localizador)
- Leitura obrigatoria (bootstrap) -> `AGENTS.md#L580` (sem token de localizador)
- LEIS-JANELA-FRIA-261210 (espelhadas do AGENTS global — valem nesta bancada) -> `AGENTS.md#L590` (sem token de localizador)
