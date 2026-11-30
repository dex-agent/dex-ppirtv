# MCP Quickstart for Agents

Use this guide when an agent needs to operate `dex-PPIRTV` without prior
repository context. It is intentionally short enough for smaller models.

`LOCALIZER: PPIRTV-MCP-AGENT-QUICKSTART`

## Leitor alvo

MCP-capable agents, including smaller models, that know how to call tools but
do not know the local PPIRTV conventions.

## Objetivo

Let the reader discover the live schema, start one valid SPT v3 flow, attach
coherent evidence, recover from common errors and close without hidden context.

## Fonte viva

- MCP `tools/list`, `runtime_probe` and `goal_status` from the connected process.
- [`GOAL_SPT_CANONICAL_CONTRACT.md`](../contracts/GOAL_SPT_CANONICAL_CONTRACT.md).
- `src/server.ts`, `src/flow-engine.ts` and related tests in the same revision.

## Escopo

Included: new SPT v3 execution, minimum tool order, criterion evidence, review,
FAQ and recovery. Excluded: installation, every optional tool field, internal
ledger layout and consumer-specific deployment.

## Confirmado, inferido e lacunas

- Confirmed: the sequence and error names are backed by the live schema,
  canonical contract and current tests.
- Inferred: a smaller model benefits from the short route; this is tested as a
  bounded reader task, not as a universal model guarantee.
- Gap: there is no static generated reference for every tool; use `tools/list`.

## Authority order

1. Call MCP `tools/list` and use the live `inputSchema` plus tool description
   as the equivalent of `--help` for each tool.
2. Use the [canonical GOAL/SPT contract](../contracts/GOAL_SPT_CANONICAL_CONTRACT.md)
   for workflow invariants, evidence semantics and complete examples.
3. Use this quickstart for the minimum safe sequence and common recovery.

If a copied example disagrees with `tools/list`, stop and use the live schema.
A persistent MCP client can retain an old schema after a build; restart or
reconnect it, call `tools/list` again and record the new process/session when
the difference matters.

## New execution requires SPT v3

The following preconditions and contract checks apply before creating a new
official execution flow.

## Pré-condições

- An MCP connection to the intended `dex-PPIRTV` workspace.
- An absolute workspace and SPT path.
- A version 3 SPT with a literal objective and explicit execution authority.
- No secrets or private payloads in the planned evidence.

For a new official execution, the Trilho must use YAML front matter with:

```yaml
dex_contract: spt
version: 3
status: AUTORIZADO
abertura:
  contexto: '<what the house already knows about this work: findings and live sources>'
  ferramentas: '<tools, scripts, skills and recipes that already exist for this work>'
  mentor: '<mentor-documental-<subject> to interrogate if a technical step stalls>'
```

`abertura` carries the three base questions of every work item. The full
shape comes from `spt-kit/MOLDE.md`; `spt-kit/preflight.mjs` reports `S12`
when the block is missing or incomplete.

SPT v2 remains readable for history, exact retry and explicit
`recovery`/`reconciliation`; it does not authorize a new execution. Heading-
only SPT v1 is not executable.

Before `goal_start`, call `spt_validate` and require all of these:

```text
valid=true
contract_version=3
execution_eligible=true
missing=[]
contract_errors=[]
```

The `objective` passed to `goal_start` must match `goal.objective` literally.

### Who fixes `spt_path`

- `paula-planeja-spt` creates or corrects the SPT v3 file under
  `.agents/PLAN-TASKS`.
- The executor/orchestrator supplies `spt_path` to `spt_validate`, then sends
  the same canonical path returned by the validator to `goal_start`.
- The validator blocks and routes; it never edits the SPT. On failure, follow
  `diagnostic.owner` and `diagnostic.next_required_action`, then repeat the
  call. Do not continue from `valid=false`.
- `goal_start` persists `goal_binding.envelope.spt_path` in the first official
  state. If a persisted binding lacks it, the defect belongs to `dex_ppirtv`;
  preserve the flow and do not manufacture provenance.
- For an empty historical lookup, use `runtime_probe` first and inspect
  `ppirtv_trace.warnings` plus `diagnostics`. Zero matches alone does not prove
  that no history existed.

## Passos

Minimum GOAL sequence:

1. `runtime_probe` — confirm the active `project_root`, runtime and memory
   writer before creating state.
2. `spt_validate` — validate an absolute path or one relative to the confirmed
   runtime `project_root`. Pass the literal objective you intend to use in
   `goal_start`. The validator and its `validate-spt.mjs` CLI compare the
   objective after lowercasing it, collapsing whitespace and trimming the
   ends. A successful comparison does not establish literal equality.
3. `goal_start` — start or reuse the official flow with one stable
   `idempotency_key`.
4. `goal_status` — read phase blockers and the exact next action.
5. `goal_advance` — advance only after the current phase gate passes.
6. `evidence_add` — attach real evidence bound to the final revision and, for
   SPT v3 criteria, include `criterion_proof`.
7. Add an independent structured review when `review_required` is present.
8. Run memory mining when the flow requires it and resolve strong unwritten
   candidates before the verdict.
9. `goal_verdict` — record a positive or negative verdict with evidence IDs.
10. Inspect `goal_status`, call the guarded terminal `goal_advance`, then use
    `ppirtv_checkout`. A positive verdict alone is not terminal completion.

Do not guess missing fields. The current `goal_status.next_required_action`
and live tool schema are the recovery interface.

## Resultado esperado

The flow reaches terminal `status=complete` only after criteria, review,
verdict and closure blockers are satisfied. The final receipt identifies the
flow, revision evidence, residual risks and next step with a verifiable `when`.

## `criterion_proof` shape

The runtime derives the expected value and operator from the bound SPT. The
caller supplies the observed value and revision identity.

```json
{
  "criterion_proof": {
    "task_id": "A-03",
    "requirement_id": "REQ-02",
    "criterion_id": "C-02",
    "evidence_requirement_id": "ER-03",
    "observed_value": true,
    "revision_set": [
      {
        "workspace": "C:\\workspace",
        "head": "0123456789abcdef0123456789abcdef01234567",
        "paths": [
          {
            "path": "src/example.ts",
            "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
          }
        ]
      }
    ],
    "environment": "Windows; Node.js 22; focused test",
    "producer": "test-runner",
    "timestamp": "2026-08-02T17:00:00.000Z",
    "limits": ["Local proof; another operating system was not exercised"]
  }
}
```

Important nesting rules:

- `environment` is a sibling of `revision_set` inside `criterion_proof`.
- A strict `revision_set` item accepts only `workspace`, optional `head`, and
  `paths`.
- A strict path item accepts only `path` and `sha256`.

## Declarative route (`declarative_proof`)

For SPT v3 you do not need to hand-write one evidence item per criterion. A
single `evidence_add` call with a top-level `declarative_proof` expands
server-side into one `criterion_proof` per target listed in the SPT's
`evidence_requirements[].proves`:

```json
{
  "declarative_proof": {
    "task_id": "A-01",
    "evidence_requirement_id": "ER-01",
    "observed_value": 0,
    "paths": ["src/example.ts"]
  }
}
```

`observed_value` is compared against the requirement's expectation (for
`command_exit` expectations it is the exit code; for `boolean_assertion` a
boolean), and every `paths` entry must exist. An approved `criterion_proof`
(`passed: true`) also satisfies the generic `evidence` gate requirement of
the review phase, so the declarative route replaces manual `satisfies`
lists for SPT-bound criteria (gate-integrity-hardening-2, R5). The verdict
must still cite every expanded evidence id.

Hardening-3 guard (2026-10-18): `changed_files`/`deleted_files` are strict
arrays of non-empty relative paths; a scalar/object is rejected before the
gate. If a review gate was already passed and the implementation fingerprint
changes on the same path, the gate returns `review_current` and requires a
fresh structured `code_review`/`review` evidence with the current
`reviewed_implementation_fingerprint`; claims and a test receipt alone no
longer re-open it. At verdict time, a Git workspace corroborates
`changed_files` with the real `git status` diff, so code changed but declared
as a doc is `review_required`. Workspaces without `.git` keep the declared
list and the no-Git limitation is explicit; mechanical fast-track should be
used only with a corroborable diff.

## Structured review evidence

When `reviewed_implementation_fingerprint` is supplied:

- `kind` must be `code_review` or `review`;
- `satisfies` must include at least one of `diff_reviewed`, `barata_scan` or
  `regression_risks`; and
- the fingerprint must identify the current implementation revision.

The review keys in `observed_result` must be **flat at the top level**:

```json
{
  "diff_reviewed": true,
  "reviewed_targets": ["src/a.ts"],
  "barata_scan": true,
  "searched_patterns": ["consumidores vizinhos"],
  "findings": [],
  "regression_risks": []
}
```

Nested review keys are rejected with `PPIRTV_INPUT_INVALID`. Otherwise
`evidence_add` fails with `REVIEW_ATTESTATION_CLAIMS_REQUIRED`. The server
does not create a successful evidence receipt and silently discard the
fingerprint.

## Falhas comuns

FAQ and troubleshooting:

### Is there an `evidence_add --help` command?

There is no per-tool CLI subcommand. Call MCP `tools/list`; its live schema and
description are authoritative. After `npm run build`, ask the actual server
entrypoint without starting the stdio server:

```bash
node dist/index.js --describe evidence_add
node dist/index.js --schema evidence_add
node dist/index.js --usage evidence_add
node dist/index.js --list
```

Without a tool name, `--describe/--schema/--usage` print help and exit 1
(they do not hang waiting on stdio). The harness remains available for a
workspace-scoped call:

```bash
node scripts/call-mcp-tool.mjs --workspace . --describe evidence_add
```

`--describe` prints name, description, input schema, annotations and an
example; `--schema` prints the raw JSON Schema; `--usage` prints required
arguments. All three only call `tools/list` and never invoke the tool.

### Why did the schema reject `environment` inside `revision_set`?

Because `environment` belongs directly to `criterion_proof`. Move it beside
`revision_set`; do not add it to an individual revision item.

### Why is `review_required` still blocked after `evidence_add`?

Inspect the evidence receipt and `goal_status`. The review must be structured,
cover the current implementation fingerprint, use a review-like `kind`, name
reviewed targets and declare material review claims. Free text or a verdict
does not satisfy the review gate.

### How do I recover a legacy nested-repository review snapshot?

After loading the current build, call `goal_status` with `detail: "full"`,
review the projected targets and submit `evidence_add` with that fingerprint.
The shared snapshot projection excludes only undeclared legacy directory
entries that still identify a nested Git repository inside the workspace.
Status does not persist the recovery. An accepted evidence mutation saves the
projected scope and `review_scope_recovery.excluded_legacy_directories`;
previous history stays intact. A stale fingerprint rejects the evidence.
Explicit declarations (including historical gate/facts, proof paths and
declared deletions), ordinary/missing directories, sensitive paths and escapes
are not silently removed. Files already incorporated into an old scope remain
review targets; this recovery does not infer their authorship.

### Why does a correct file on disk not change what my client sees?

The MCP process may be persistent. Rebuild if necessary, restart/reconnect the
consumer, then call `runtime_probe` and `tools/list` from the new process.

### Why did a positive verdict not complete the flow?

Verdict recording and terminal transition are separate. Read
`phase_advance_allowed`, `closure_blockers` and `next_required_action`, resolve
the remaining gates, then call `goal_advance` for the terminal transition.

### How should another repository report a defect?

Use the [cross-repository problem report contract](../contracts/CROSS_REPO_PROBLEM_REPORT_CONTRACT.md).
The report is evidence for the owner to confirm independently; it is never an
SPT or implementation authorization.

## Safety

### Recover a review scope expanded by a shared checkout

After a rejected verdict restores the approved snapshot, inspect
`goal_status` with `detail: "full"` and its `pending_review_additions`.
Declare legitimate additions through the existing gate and review that scope.
For unrelated Git additions, call `evidence_add` with
`kind: "review_scope_attribution"`, `scope_classification: "outside"`, and
`observed_result` containing a named `reviewer` and `excluded_paths`.
Each entry supplies `path`, `reason` and `source`, referencing the provenance
that the reviewer actually inspected. The server records the current base and
file identities. This is a reviewer's auditable attribution of ownership.

Pass the returned IDs in `goal_verdict.scope_attribution_evidence_ids` alongside
the existing criterion and code-review evidence. The verdict rechecks the
binding, protects declared paths and requires every remaining Git addition to
be attributed to the flow. Changed exclusions require renewed attribution.
New legitimate paths require declaration and a fresh review. Attribution IDs
are retained in the accepted verdict's `evidence_ids`.

Use the original flow throughout recovery. Acceptance requires a recorded
verdict in the subsequent `goal_status`; an empty `closure_blockers` array
after a rejected verdict only reflects the restored snapshot.

Never place tokens, cookies, authorization headers, passwords, `.env` values
or private payloads in evidence, reports, examples or logs. Prefer a synthetic
fixture and declare which categories were sanitized.

## Validação

- Run the repository documentation regression test.
- Validate local Markdown links.
- Compare every tool/field claim with a fresh `tools/list`.
- Perform a reader forward-test without supplying the hidden answer or paths.

## Não validado

This guide does not prove a specific commercial model version will always
follow instructions. The live process and consumer integration still require
their own runtime smoke.

## Manutenção

- Owner: `documentacao-tecnica / Dora Docs` with the MCP contract owner.
- Update trigger: a tool schema, SPT version, gate sequence, public error or
  evidence contract changes.
- When: in the same Trilho that changes the public behavior, before its final
  verdict.
