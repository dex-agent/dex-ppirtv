---
name: "dex-PPIRTV playbook"
description: "Regras de decisao e procedimentos deste projeto - projecao gerada das fontes citadas. Nao editar a mao."
type: playbook
generated_by: "tools/playbook/generate-playbook.py"
authority: derived_projection
sources_revision: "sha256:2fbf9e439e17c2803d11025fc192c57b13c90585f7455fa2ff75d072d1465920"
sent_revision: "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
- Gatilho: ### 4. Memorias quentes (L1 vivos — completo em `.agents/GATILHOS-VIVOS.md`)
- Extrato: (consultar ANTES de qualquer pesquisa web — molde de ecossistema
- Fonte: `AGENTS.md#L82-L124`
- Selo: `pb-0eab6c17`

### Regras locais

- Localizador: `PPIRTV-REGUA-PROJETO-LOCAL`
- Gatilho: mapa quente em `.agents/GATILHOS-VIVOS.md`).
- Extrato: - `PPIRTV-REGUA-PROJETO-LOCAL` (2026-11-23, candidata): a régua de
- Fonte: `AGENTS.md#L125-L317`
- Selo: `pb-12a1b43b`

### Validacao minima

- Localizador: `PPIRTV-CAPACITY-COMMIT-GATE`
- Gatilho: ndeclarado
- Extrato: ```powershell
- Fonte: `AGENTS.md#L367-L389`
- Selo: `pb-50e598c5`

### Ordens diretas do Comandante Owner o $chato 🗣️

- Localizador: `PPIRTV-CHATO-LIVE-PREFLIGHT`
- Gatilho: 2. $chato 🗣️ quero que o $dex-memoria v2 fique no estacionamento da $estacionamento ao lado da $garimpeiro e tudo que for achado MEMORÁVEL...
- Extrato: ### Mandatory live preflight — `PPIRTV-CHATO-LIVE-PREFLIGHT`
- Rotas (nomes, na ordem):
  - Mantenha $garimpeiro e $estacionamento ativos durante todo...
  - $chato 🗣️ quero que o $dex-memoria v2 fique no estacionamen...
  - Ative o fluxo visual PPIRTV com checklist visual dinâmico u...
  - Sempre finalize o trabalho analisando "com lentes dos espec...
- Fonte: `AGENTS.md#L390-L452`
- Selo: `pb-010c70bc`

### Dex Agent Local

- Localizador: `PPIRTV-GIT-CONSOLIDACAO-SELETIVA-MAIN`
- Gatilho: - Antes de qualquer consolidacao Git deste repositorio, recupere o gatilho
- Extrato: - Projeto: `dex-PPIRTV`
- Fonte: `AGENTS.md#L453-L497`
- Selo: `pb-484e3605`

### Bootstrap (toda janela nova, nesta ordem)

- Localizador: `TRACKER-LOCAL`
- Gatilho: operar) → `.agents\GATILHOS-VIVOS.md` (hub de gatilhos quentes de reuso).
- Extrato: 1. Leia o AGENTS global: `$env:USERPROFILE\.agents\AGENTS.md` (PowerShell) /
- Rotas (nomes, na ordem):
  - Leia o AGENTS global: `$env:USERPROFILE\.agents\AGENTS.md`...
  - Leia este `AGENTS.md` inteiro.
  - Leia o estado vivo, nesta ordem: `.agents\ACTIVE.md` → `.ag...
  - Gatilhos L1: `.agents\lembranca.md` — abra L2/L3 somente po...
- Fonte: `AGENTS.md#L531-L552`
- Selo: `pb-b25310e4`

### Leitura obrigatoria (bootstrap)

- Localizador: `PENDENTES-LEDGER`
- Gatilho: 5. `.agents/PENDENTES.md` — ledger de pendências append-only (schema `dex.pendencias.v2`; gatilho `PENDENTES-LEDGER`)
- Extrato: 1. `AGENTS.md`
- Rotas (nomes, na ordem):
  - `AGENTS.md`
  - `.agents/ACTIVE.md`
  - `.agents/HANDOFF.md`
  - `.agents/PLAN-TASKS/ACTIVE.md`
- Fonte: `AGENTS.md#L580-L587`
- Selo: `pb-28d80e9f`

## Runbook <-> Playbook (procedimentos)

- (napkin ausente nesta copia)

## Plano de execucao vigente

-> `.agents/PLAN-TASKS/ACTIVE.md (local)` - nao viaja no clone.

## Fontes e revisao

| caminho | sha256 | Enviado? |
| --- | --- | --- |
| `AGENTS.md` | `1a3a87a5d355e958011d2dc7d6d5f67cd25ac09b12c463c05d07fd79d7c61b86` | nao |
| `.agents/napkin.md` | `190dea1f9cfadd6f5652ca50cc0e2b78cf277631c108e7009ab51d65d5a31b17` | nao |
| `.agents/PLAN-TASKS/ACTIVE.md` | `1fde84808dbdb638f8a72293d4d275a7abb43d05a81b815a69a740b86ddb4c64` | nao |

sha256 = conteudo com fim de linha normalizado (CRLF -> LF); so bate com `sha256sum` do arquivo se ele estiver em LF.

## Superficie enviada vs local

- O clone entrega: raiz commitada (fontes enviadas, PLAYBOOK.md, PLAYBOOK.index.json, tools/).
- Nao viajam: `.agents/` inteiro (napkin, trilhos, auditorias) - itens marcados (local).
- Para táticas promovidas, consulte o campo Como neste Playbook. Para extratos locais, consulte a fonte pelo localizador.

## Secoes nao decodificadas

- DEMANDAS — a palavra do dono não se perde (ponteiro da skill `dex-demandas`) -> `AGENTS.md#L4` (sem token de localizador)
- COMBINADOS — a palavra do dono não se perde (ponteiro da skill `dex-combinados`) -> `AGENTS.md#L33` (sem token de localizador)
- Organizacao De Artefatos E Scripts -> `AGENTS.md#L318` (sem token de localizador)
- Graphify local -> `AGENTS.md#L498` (sem token de localizador)
- Indexação (doutrina da casa) -> `AGENTS.md#L553` (sem token de localizador)
- Envio a terceiros -> `AGENTS.md#L560` (sem token de localizador)
