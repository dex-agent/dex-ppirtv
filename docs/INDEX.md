# Documentation Index

- [Regras publicadas no PLAYBOOK](PLAYBOOK-RULES.md) — fonte versionada do painel e da descoberta documental.

Public documentation for `dex-PPIRTV`. Runtime schemas exposed by MCP
`tools/list` are authoritative for tool invocation; documents explain the
workflow, invariants and failure recovery without replacing those schemas.

## Leitor alvo

Agents, MCP consumers and maintainers looking for the shortest authoritative
route into the public documentation.

## Objetivo

Make every public guide and contract discoverable without relying on chat
history, a private workspace or remembered paths.

## Fonte viva

- MCP `tools/list` for live tool schemas.
- `src/server.ts` and tests for current behavior.
- `docs/contracts/GOAL_SPT_CANONICAL_CONTRACT.md` for GOAL/SPT invariants.

## Escopo

This index covers versioned public documentation under `docs/`. Maintainer
state under `.agents/` is outside the public documentation boundary.

## Confirmado, inferido e lacunas

- Confirmed: every document listed below exists in this repository revision.
- Inferred: none; descriptions are routing summaries, not behavior claims.
- Gap: generated per-tool reference remains planned; use `tools/list` now.

## Start here

- [Laudo do falso positivo fiscal](contracts/FISCAL_RECURRENCE_BUG_REPORT_2026-11-02.md)
  — reprodução, causa, correções, testes e lacunas do corte de 2026-11-02.
- [Régua de desenvolvimento do projeto](regua-projeto.md) — como as regras
  globais da casa valem neste repositório, com comando, custo medido, ordem e
  exceção (candidata; revisão medida `af6ddd7`); forma conferida pelo fiscal da
  skill `dex-regras-desenvolvimento-casa`.

- [MCP quickstart for agents](guides/MCP_AGENT_QUICKSTART.md) — minimal GOAL
  flow, `tools/list` as help, evidence examples, FAQ and troubleshooting.
- [Testes de integração com o dex-memoria real](guides/testes-integracao-dex-memoria.md)
  — comando opt-in que habilita os "4 skipped" e o motivo de ficarem fora do CI
  (decisão do dono, ISSUE-LOCAL-0046 L1).
- [Cross-repository problem report contract](contracts/CROSS_REPO_PROBLEM_REPORT_CONTRACT.md)
  — reproducible and sanitized handoff format for consumer repositories.
- [FlowEngine evolutionary architecture](architecture/FLOW_ENGINE_EVOLUTION.md)
  — mandatory edit gate, living extraction map, machine ledger and safe seam
  sequence for the monolithic facade.
- [FlowEngine decisions map](architecture/FLOW_ENGINE_DECISIONS_MAP.md) —
  stable decision IDs `D-xx` answering "why is the code shaped this way?",
  with a common-question shortcut table and the disassembly marathon record;
  localizer `PPIRTV-FLOW-ENGINE-DECISIONS-MAP`.
- [System snapshot and evolution map — 2026-08-03](architecture/SYSTEM_SNAPSHOT_AND_EVOLUTION_MAP_2026-08-03.md)
  — dated, evidence-bound view of the whole system, measured bottlenecks,
  version clocks and path to the next release.
- [PPIRTV vNext architecture decision — 2026-08-03](architecture/PPIRTV_VNEXT_ARCHITECTURE_DECISION_2026-08-03.md)
  — compares incremental evolution, an isolated compatible core and a
  greenfield MCP, with recovery and repository-isolation gates.
- [Product versioning contract](contracts/PRODUCT_VERSIONING_CONTRACT.md) —
  authoritative local rules for package, release, contract and document
  versions.
- [MCP tool effects contract](contracts/MCP_TOOL_EFFECTS_CONTRACT.md) —
  truthful annotations for all public tools, fail-closed catalog rules and the
  boundary between dex-PPIRTV and headless host approval.
- [MCP error envelope contract](contracts/MCP_TOOL_ERROR_ENVELOPE_CONTRACT.md) —
  every error crossing the MCP boundary teaches the unblock path (disambiguated
  code, state numbers, literal tool sequence with live-schema args, no empty
  fields, input-shape envelopes); includes the 2026-10-15 inventory of 151
  throw sites / ~80 codes and the `attempt_regress_count` split.

## Architecture

- [Architecture index](architecture/INDEX.md).
- [FlowEngine decisions map](architecture/FLOW_ENGINE_DECISIONS_MAP.md) —
  decision IDs `D-xx` with Git sources for the 2026-11 disassembly marathon.
- [System snapshot and evolution map — 2026-08-03](architecture/SYSTEM_SNAPSHOT_AND_EVOLUTION_MAP_2026-08-03.md)
  — immutable map bound to Git, runtime, CRG and benchmark evidence.
- [PPIRTV vNext architecture decision — 2026-08-03](architecture/PPIRTV_VNEXT_ARCHITECTURE_DECISION_2026-08-03.md)
  — target architecture, comparative decision and first side-by-side
  conformance experiment.
- [FlowEngine evolution ledger](architecture/flow-engine-evolution.json) —
  Git-blob-bound declarations consumed by the read-only fiscal.

## Contracts

- [Canonical GOAL/SPT contract](contracts/GOAL_SPT_CANONICAL_CONTRACT.md) —
  current SPT v3 execution contract and readable legacy rules.
- [GOAL execution bridge](contracts/GOAL_EXECUTION_BRIDGE.md) — integration
  bridge between the public workflow and runtime tools.
- [Principles synchronization contract](contracts/PRINCIPLES_SYNC_CONTRACT.md)
  — relationship between canonical principles and the repository copy.
- [Product versioning contract](contracts/PRODUCT_VERSIONING_CONTRACT.md) —
  SemVer classification, release authority and compatibility gate.
- [MCP tool effects contract](contracts/MCP_TOOL_EFFECTS_CONTRACT.md) —
  read-only, additive and state-changing effects plus actionable host-cancel
  diagnostics.
- [ADR 0007: shared principles memory](adr/0007-shared-principles-memory.md).

## Publication rule

A new public guide or operational document is not considered published until:

1. `README.md` links it directly;
2. this index lists it;
3. Git carries the document: `git ls-files --error-unmatch -- <path>` and
   `git cat-file -e HEAD:<path>` both exit 0 (index and commit) — any other
   exit code is not published; a path matched by `.gitignore` (this repository
   ignores `docs/*` by default) needs a named exception written after the rule;
4. local link validation and an `rg` discoverability check pass; and
5. maintainer workspaces also link it from local `AGENTS.md` and `INDEX.md`
   when those operational surfaces exist (`AGENTS.md` is local-only; the root
   `INDEX.md` is versioned since 2026-11-23).

`LOCALIZER: PPIRTV-PUBLIC-DOCS-INDEX`

## Validação

Validate local links, then search each published path in `README.md`,
`AGENTS.md`, this file and the root `INDEX.md`.

## Não validado

This index does not execute documented MCP calls or prove their behavior.

## Manutenção

- Owner: `documentacao-tecnica / Dora Docs`.
- Trigger: a public document is created, moved, renamed or retired.
- When: in the same governed change, before its final verdict.
