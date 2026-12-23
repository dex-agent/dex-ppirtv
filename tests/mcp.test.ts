import { access, mkdir, mkdtemp, readFile, realpath, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport, getDefaultEnvironment } from "@modelcontextprotocol/sdk/client/stdio.js";
import { REQUIRED_PROMPTS, REQUIRED_TOOLS } from "../src/domain.js";
import { RECALL_ERROR_MAX_REFERENCES, RECALL_ERROR_MAX_REFERENCE_LENGTH } from "../src/memory/recall-consumption-contract.js";
import { SEQUENCE_SCHEMA_INDEX } from "./helpers/sequence-schema-index.js";

let tempRoot: string;
let mcpWorkspace: string;
let client: Client | undefined;
let transport: StdioClientTransport | undefined;

beforeEach(async () => {
  tempRoot = await mkdtemp(path.join(os.tmpdir(), "ppirtv-mcp-"));
});

afterEach(async () => {
  await client?.close();
  client = undefined;
  transport = undefined;
  mcpWorkspace = "";
  if (tempRoot.startsWith(os.tmpdir())) {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

describe("PPIRTV MCP stdio server", () => {
  it("keeps runtime_probe read-only before the runtime layout exists", async () => {
    await connectClient();

    const runtimeRoot = path.join(mcpWorkspace, ".ppirtv");
    await expect(access(runtimeRoot)).rejects.toMatchObject({ code: "ENOENT" });
    const before = await readdir(mcpWorkspace);

    const response = await client!.callTool({ name: "runtime_probe", arguments: {} });

    expect(resultOf(response)).toMatchObject({
      mutated: false,
      project_root: mcpWorkspace,
      ppirtv_home: runtimeRoot
    });
    await expect(access(runtimeRoot)).rejects.toMatchObject({ code: "ENOENT" });
    expect(await readdir(mcpWorkspace)).toEqual(before);
  });

  it.each([
    ["flow_status", { flow_id: "flow_missing" }],
    ["checklist_render", { flow_id: "flow_missing" }],
    ["goal_gate_preflight", { flow_id: "flow_missing" }]
  ])("declares %s additive because the current store initializes a missing runtime once", async (name, args) => {
    await connectClient();

    const runtimeRoot = path.join(mcpWorkspace, ".ppirtv");
    await expect(access(runtimeRoot)).rejects.toMatchObject({ code: "ENOENT" });
    const tool = (await client!.listTools()).tools.find((candidate) => candidate.name === name);
    expect(tool?.annotations).toEqual({
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    });

    const first = await client!.callTool({ name, arguments: args });
    expect(resultOf(first).error).toBeDefined();
    const treeAfterFirstCall = (await readdir(runtimeRoot, { recursive: true })).sort();
    expect(treeAfterFirstCall).toContain("ledger.ndjson");
    const ledgerAfterFirstCall = await readFile(path.join(runtimeRoot, "ledger.ndjson"), "utf8");

    const second = await client!.callTool({ name, arguments: args });
    expect(resultOf(second).error).toBeDefined();
    expect((await readdir(runtimeRoot, { recursive: true })).sort()).toEqual(treeAfterFirstCall);
    expect(await readFile(path.join(runtimeRoot, "ledger.ndjson"), "utf8")).toBe(ledgerAfterFirstCall);
  });

  it("starts and lists tools, resources and prompts deterministically", async () => {
    await connectClient();

    const tools = await client!.listTools();
    const resources = await client!.listResources();
    const resourceTemplates = await client!.listResourceTemplates();
    const prompts = await client!.listPrompts();

    expect(tools.tools.map((tool) => tool.name)).toEqual([...REQUIRED_TOOLS]);
    expect(tools.tools.every((tool) => tool.annotations !== undefined)).toBe(true);
    const runtimeProbeTool = tools.tools.find((tool) => tool.name === "runtime_probe");
    expect(runtimeProbeTool?.annotations).toEqual({
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    });
    const flowAdvanceTool = tools.tools.find((tool) => tool.name === "flow_advance");
    expect(flowAdvanceTool?.annotations).toMatchObject({
      readOnlyHint: false,
      destructiveHint: true,
      openWorldHint: false
    });
    const flowCreateTool = tools.tools.find((tool) => tool.name === "flow_create");
    const flowCreateProperties = (flowCreateTool?.inputSchema as { properties?: Record<string, Record<string, unknown>> }).properties;
    expect(flowCreateTool?.description).toContain("legacy/advisory");
    expect(flowCreateTool?.description).toContain("spt_validate then goal_start");
    expect(flowCreateProperties?.detail?.enum).toEqual(["lean", "full"]);
    expect(flowCreateProperties?.mode).toBeUndefined();
    const goalStartTool = tools.tools.find((tool) => tool.name === "goal_start");
    const sptValidateTool = tools.tools.find((tool) => tool.name === "spt_validate");
    const goalStartProperties = (goalStartTool?.inputSchema as { properties?: Record<string, Record<string, unknown>> }).properties;
    expect(goalStartProperties?.flow_role?.enum).toEqual(["execution", "reconciliation", "recovery"]);
    expect(goalStartTool?.description).toContain("new execution requires SPT v3");

    // ESPELHO (Trilho envelope-familia-todas-rotas-261107, C-07): o
    // schema-index que o oraculo validateSequenceSteps usa para validar os
    // args ensinados e conferido aqui contra o inputSchema REAL do
    // tools/list — required e type/enum de cada campo. Drift do servidor
    // (campo novo obrigatorio, enum que evoluiu) reprova a SUITE na mesma
    // hora, nunca a frota em producao (P2#2 do smoke, 3 lentes convergentes).
    const mirror = new Map(
      tools.tools.map((tool) => [
        tool.name,
        tool.inputSchema as { required?: string[]; properties?: Record<string, Record<string, unknown>> }
      ])
    );
    for (const [toolName, entry] of Object.entries(SEQUENCE_SCHEMA_INDEX)) {
      const live = mirror.get(toolName);
      expect(live, `espelho: tool ${toolName} do index ausente no tools/list`).toBeDefined();
      expect([...(live?.required ?? [])].sort(), `espelho: required de ${toolName} divergiu do index`).toEqual(
        [...(entry.required ?? [])].sort()
      );
      for (const [field, shapeUntyped] of Object.entries(entry.properties ?? {})) {
        const shape = shapeUntyped as { type?: string; enum?: unknown[] };
        const liveField = live?.properties?.[field];
        expect(liveField, `espelho: ${toolName}.${field} do index ausente no schema real`).toBeDefined();
        expect(liveField?.type, `espelho: ${toolName}.${field} tipo divergente`).toBe(shape.type);
        if (shape.enum) {
          expect(liveField?.enum, `espelho: ${toolName}.${field} enum divergente`).toEqual(shape.enum);
        }
      }
    }
    expect(goalStartTool?.description).toContain("same canonical spt_path");
    expect(goalStartTool?.description).toContain("dex_ppirtv");
    expect(goalStartTool?.description).toContain("does not promise MCP idempotence");
    expect(goalStartTool?.annotations).toMatchObject({
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: false,
      openWorldHint: false
    });
    expect(sptValidateTool?.description).toContain("paula-planeja-spt owns");
    expect(sptValidateTool?.description).toContain("executor_orchestrator");
    expect(sptValidateTool?.description).toContain("next_required_action");
    const goalStatusTool = tools.tools.find((tool) => tool.name === "goal_status");
    const checkoutTool = tools.tools.find((tool) => tool.name === "ppirtv_checkout");
    expect(goalStatusTool?.description).toContain("maximum additive effect");
    expect(checkoutTool?.description).toContain("maximum additive effect");
    expect(goalStatusTool?.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: false, idempotentHint: true });
    expect(checkoutTool?.annotations).toMatchObject({ readOnlyHint: false, destructiveHint: false, idempotentHint: true });
    const evidenceAttachTool = tools.tools.find((tool) => tool.name === "evidence_attach");
    const flowArchiveTool = tools.tools.find((tool) => tool.name === "flow_archive");
    const goalMeetingCloseTool = tools.tools.find((tool) => tool.name === "goal_meeting_close");
    expect(evidenceAttachTool?.annotations).toMatchObject({ destructiveHint: true, idempotentHint: false });
    expect(flowArchiveTool?.annotations).toMatchObject({ destructiveHint: true, idempotentHint: true });
    expect(goalMeetingCloseTool?.annotations).toMatchObject({ destructiveHint: true, idempotentHint: true });
    const goalVerdictTool = tools.tools.find((tool) => tool.name === "goal_verdict");
    expect(goalVerdictTool?.description).toContain("does not complete");
    expect(goalVerdictTool?.description).toContain("goal_advance");
    expect(goalVerdictTool?.description).toContain("phase_advance_allowed");
    expect(goalVerdictTool?.description).toContain("closure_blockers");
    expect(goalVerdictTool?.description).toContain("metadata only");
    expect(goalVerdictTool?.description).toContain("implementation fingerprint");
    // ISSUE #17: a resposta do verdict anuncia a mineracao pos-verdict que o
    // gate terminal exigira — sentinela bidirecional (a mentira por omissao
    // que o consumidor real pagou nao volta).
    expect(goalVerdictTool?.description).toContain("mm_memory_mining");
    expect(goalVerdictTool?.description).toContain("AFTER the verdict");
    const goalAdvanceTool = tools.tools.find((tool) => tool.name === "goal_advance");
    expect(goalAdvanceTool?.description).toContain("memoria_viva_reconciled attests the session reconciled the live continuity surfaces");
    expect(goalAdvanceTool?.description).toContain("linked SPT trail checklist");
    const evidenceAddTool = tools.tools.find((tool) => tool.name === "evidence_add");
    const evidenceAddProperties = (evidenceAddTool?.inputSchema as { properties?: Record<string, Record<string, unknown>> }).properties;
    expect(evidenceAddTool?.description).toContain("code_review attestation");
    expect(evidenceAddTool?.description).toContain("exact implementation_fingerprint");
    expect(evidenceAddTool?.description).toContain("verdict text alone never satisfies review_required");
    expect(evidenceAddTool?.description).toContain("expected/operator are derived from the bound SPT");
    expect(evidenceAddTool?.description).toContain("environment is a root sibling of revision_set");
    expect(evidenceAddTool?.description).toContain("REVIEW_ATTESTATION_CLAIMS_REQUIRED");
    expect(evidenceAddTool?.description).toContain("state-changing");
    expect(evidenceAddTool?.annotations).toMatchObject({ destructiveHint: true, idempotentHint: false });
    const criterionProofSchema = evidenceAddProperties?.criterion_proof as {
      required?: string[];
      properties?: Record<string, unknown>;
    };
    const revisionSetSchema = criterionProofSchema.properties?.revision_set as {
      items?: { additionalProperties?: boolean; properties?: Record<string, unknown> };
    };
    expect(criterionProofSchema.required).toContain("environment");
    expect(criterionProofSchema.properties?.environment).toBeDefined();
    expect(revisionSetSchema.items?.additionalProperties).toBe(false);
    expect(Object.keys(revisionSetSchema.items?.properties ?? {}).sort()).toEqual(["head", "paths", "workspace"]);
    expect(revisionSetSchema.items?.properties?.environment).toBeUndefined();
    expect(evidenceAddProperties?.reviewed_implementation_fingerprint?.pattern).toBe("^sha256:[a-f0-9]{64}$");
    const traceTool = tools.tools.find((tool) => tool.name === "ppirtv_trace");
    expect(traceTool?.description).toContain("origin, history, evolution, provenance, decisions, evidence, or reconstruction");
    expect(traceTool?.description).toContain("read-only");
    expect(traceTool?.description).toContain("without");
    expect(traceTool?.description).toContain("runtime project_root");
    expect(traceTool?.description).toContain("owner and next_required_action");
    const memoryMiningTool = tools.tools.find((tool) => tool.name === "mm_memory_mining");
    const memoryMiningProperties = (memoryMiningTool?.inputSchema as { properties?: Record<string, Record<string, unknown>> }).properties;
    expect(memoryMiningTool?.description).toContain("ordinary call needs only flow_id");
    expect(memoryMiningTool?.description).toContain("v2_* fields are advanced overrides");
    expect(memoryMiningProperties?.v2_destinations).toMatchObject({ type: "array", minItems: 1, maxItems: 2 });
    expect(memoryMiningProperties?.v2_density?.enum).toEqual(["light", "deep"]);
    expect(memoryMiningProperties?.v2_owner_skill?.type).toBe("string");
    expect(memoryMiningProperties?.v2_tags).toMatchObject({ type: "array", minItems: 1 });
    const candidateResolveTool = tools.tools.find((tool) => tool.name === "mm_memory_candidate_resolve");
    const candidateResolveProperties = (candidateResolveTool?.inputSchema as { properties?: Record<string, Record<string, unknown>> }).properties;
    expect(candidateResolveTool?.description).toContain("unresolved V2 candidate requires explicit");
    expect(candidateResolveTool?.description).toContain("never selects or changes the workspace");
    expect(candidateResolveTool?.description).toContain("conflicting overrides fail before mutation");
    expect(candidateResolveProperties?.density?.enum).toEqual(["light", "deep"]);
    expect(candidateResolveProperties?.owner_skill?.type).toBe("string");
    expect(candidateResolveProperties?.tags).toMatchObject({ type: "array", minItems: 1 });
    expect(resources.resources.map((resource) => resource.uri)).toEqual([
      "ppirtv://flows",
      "ppirtv://templates/gates",
      "ppirtv://templates/meetings",
      "ppirtv://reference/mcp"
    ]);
    expect(resourceTemplates.resourceTemplates.map((resource) => resource.uriTemplate)).toEqual([
      "ppirtv://flow/{flow_id}",
      "ppirtv://flow/{flow_id}/checklist",
      "ppirtv://flow/{flow_id}/ledger",
      "ppirtv://flow/{flow_id}/meetings"
    ]);
    expect(prompts.prompts.map((prompt) => prompt.name)).toEqual([...REQUIRED_PROMPTS]);
  });

  it("mm_memory_candidate_resolve rejects invalid promotion metadata over MCP stdio", async () => {
    await connectClient();

    const rejected = await client!.callTool({
      name: "mm_memory_candidate_resolve",
      arguments: {
        flow_id: "flow_synthetic",
        candidate_ids: ["candidate_synthetic"],
        action: "promote",
        target_scope: "projeto",
        density: "light",
        tags: ["invalid-flat-tag"],
        rationale: "Input sintético deve falhar no schema público."
      }
    });

    expect((rejected as { isError?: boolean }).isError).toBe(true);
    const errorText = ((rejected as { content?: Array<{ text?: string }> }).content?.[0]?.text) ?? "";
    expect(errorText).toContain("PPIRTV_INPUT_INVALID");
    expect(errorText).toContain("\"field\":\"tags.0\"");
    expect(errorText).not.toContain("invalid-flat-tag");
  });

  it.each([
    ["mm_memory_mining", { flow_id: "flow_synthetic", v2_tags: ["#TemaNaoAninhado"] }],
    ["mm_memory_candidate_resolve", {
      flow_id: "flow_synthetic",
      candidate_ids: ["candidate_synthetic"],
      action: "promote",
      target_scope: "projeto",
      density: "light",
      tags: ["#tema/Nao-Maiscula"],
      rationale: "Input sintético deve falhar no refine da tag governada."
    }]
  ])("%s rejects malformed governed tag with the shared refine message over MCP stdio", async (name, args) => {
    await connectClient();

    const rejected = await client!.callTool({ name, arguments: args });

    expect((rejected as { isError?: boolean }).isError).toBe(true);
    const errorText = ((rejected as { content?: Array<{ text?: string }> }).content?.[0]?.text) ?? "";
    expect(errorText).toContain("PPIRTV_INPUT_INVALID");
    expect(errorText).toContain("invalid governed nested tag");
  });

  it("enforces the v3 execution boundary through the public MCP default route", async () => {
    await connectClient({}, { injectLegacyV2Recovery: false });
    const objective = "Provar fronteira publica SPT v3";
    const v2Path = await writeFakeSpt(mcpWorkspace, objective);
    const envelope = {
      workspace: mcpWorkspace,
      objective,
      evidence_required: true,
      required_evidence: [],
      requested_verdict_policy: "evidence_required",
      source: "test"
    };

    const rejected = await client!.callTool({
      name: "goal_start",
      arguments: {
        ...envelope,
        spt_path: v2Path,
        idempotency_key: "mcp-default-v2-rejected"
      }
    });
    expect((rejected as { isError?: boolean }).isError).toBe(true);
    expect(resultOf(rejected).error).toMatchObject({ code: "SPT_V2_EXECUTION_MIGRATION_REQUIRED" });

    const v3Path = await writeV3Spt(mcpWorkspace, objective);
    const started = resultOf(await client!.callTool({
      name: "goal_start",
      arguments: {
        ...envelope,
        spt_path: v3Path,
        idempotency_key: "mcp-default-v3-started"
      }
    }));
    expect(started).toMatchObject({ started: true });
    expect(started.flow_id).toEqual(expect.any(String));
  });

  it("traces an evidence id through the real MCP stdio tool without returning payload content", async () => {
    await connectClient();
    const sptPath = await writeFakeSpt(mcpWorkspace);
    const started = resultOf(await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace: mcpWorkspace,
        spt_path: sptPath,
        objective: "Auditar ponte GOAL/SPT por MCP",
        idempotency_key: "dex-code:test-mcp-provenance-trace",
        evidence_required: true,
        required_evidence: ["trace"],
        requested_verdict_policy: "evidence_required",
        source: "test",
        mode: "full",
        flow_role: "reconciliation"
      }
    }));
    const evidence = resultOf(await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: started.flow_id,
        kind: "test",
        title: "Traceable synthetic evidence",
        content: "PRIVATE_MCP_TRACE_SENTINEL_4927"
      }
    }));

    const traced = resultOf(await client!.callTool({
      name: "ppirtv_trace",
      arguments: { evidence_id: evidence.evidence_id }
    }));

    expect(traced).toMatchObject({
      contract: "ppirtv.trace.receipt.v1",
      selector_type: "evidence_id",
      selector_value: evidence.evidence_id,
      consistency: "non_transactional_read",
      mutated: false
    });
    expect((traced.matches as Array<Record<string, unknown>>)).toHaveLength(1);
    expect((traced.matches as Array<Record<string, unknown>>)[0]?.flow_role).toBe("reconciliation");
    expect(JSON.stringify(traced)).not.toContain("PRIVATE_MCP_TRACE_SENTINEL_4927");
  });

  it("keeps closure blockers visible while the public MCP advances a satisfied local phase gate", async () => {
    await connectClient();
    const objective = "Corrigir codigo e preservar aprendizado reutilizavel";
    const sptPath = await writeFakeSpt(mcpWorkspace, objective);
    const started = resultOf(await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace: mcpWorkspace,
        spt_path: sptPath,
        objective,
        idempotency_key: "dex-code:test-mcp-phase-versus-closure-gates",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "test",
        mode: "full"
      }
    }));
    const flowId = started.flow_id as string;

    const preflight = resultOf(await client!.callTool({
      name: "goal_gate_preflight",
      arguments: { flow_id: flowId, phase: "pensamentos" }
    }));
    const advanced = resultOf(await client!.callTool({
      name: "goal_advance",
      arguments: { flow_id: flowId, detail: "full" }
    }));
    const status = resultOf(await client!.callTool({
      name: "goal_status",
      arguments: { flow_id: flowId, detail: "full" }
    }));
    const checkout = resultOf(await client!.callTool({
      name: "ppirtv_checkout",
      arguments: { flow_id: flowId, detail: "full" }
    }));

    expect(preflight).toMatchObject({
      status: "passed",
      missing: [],
      phase_blockers: [],
      phase_advance_allowed: true
    });
    expect(preflight.closure_blockers).toEqual(expect.arrayContaining(["memory_required_but_empty"]));
    expect(advanced).toMatchObject({ advanced: true, from: "pensamentos", to: "planejamento" });
    expect(status).toMatchObject({
      phase: "planejamento",
      phase_blockers: [],
      phase_advance_allowed: true,
      next_step: "advance_to_implementacao"
    });
    expect(status.closure_blockers).toEqual(expect.arrayContaining(["memory_required_but_empty"]));
    expect(checkout).toMatchObject({
      phase_blockers: [],
      phase_advance_allowed: true
    });
    expect(checkout.closure_blockers).toEqual(expect.arrayContaining(["memory_required_but_empty"]));
  });

  it("creates a flow through MCP and exposes it through resources after restart", async () => {
    await connectClient();
    const created = await client!.callTool({
      name: "flow_create",
      arguments: {
        goal: "Smoke MCP",
        context: "stdio client",
        risks: ["state loss"],
        uncertainties: ["none"]
      }
    });
    const createdResult = resultOf(created);
    const flowId = createdResult.flow_id as string;
    expect(flowId).toMatch(/^flow_/);
    expect(createdResult).toMatchObject({
      phase: "pensamentos",
      status: "active",
      detail: "lean",
      advisory: true,
      official_goal: false,
      goal_binding: null,
      official_goal_route: {
        when: "only when the client requests an official /GOAL",
        required_tool_sequence: ["spt_validate", "goal_start"]
      }
    });
    expect(createdResult.scope).toBeUndefined();
    expect(createdResult.history).toBeUndefined();
    expect(createdResult.display).toBeUndefined();
    expect(JSON.stringify(createdResult).length).toBeLessThan(1024);
    await client!.close();

    await connectClient();
    const status = await client!.callTool({ name: "flow_status", arguments: { flow_id: flowId } });
    const flow = resultOf(status);
    const resource = await client!.readResource({ uri: `ppirtv://flow/${flowId}` });

    expect(flow.flow_id).toBe(flowId);
    expect(flow).toMatchObject({
      goal: "Smoke MCP",
      context: "stdio client",
      risks: ["state loss"],
      uncertainties: ["none"]
    });
    expect(flow.goal_binding).toBeUndefined();
    expect((resource.contents[0] as { text: string }).text).toContain(flowId);
  });

  it("preserves the historical flow_create payload only with detail full", async () => {
    await connectClient();
    const created = await client!.callTool({
      name: "flow_create",
      arguments: {
        goal: "Full advisory compatibility",
        context: "explicit full payload",
        scope: { in: ["legacy client"], out: ["official GOAL"] },
        risks: ["payload drift"],
        uncertainties: ["external consumers"],
        detail: "full"
      }
    });
    const result = resultOf(created);

    expect(result).toMatchObject({
      goal: "Full advisory compatibility",
      phase: "pensamentos",
      status: "active",
      scope: { in: ["legacy client"], out: ["official GOAL"] },
      risks: ["payload drift"],
      uncertainties: ["external consumers"]
    });
    expect(Array.isArray(result.history)).toBe(true);
    expect(result.display).toEqual(expect.any(Object));
    expect(result.goal_binding).toBeUndefined();
    expect(result.advisory).toBeUndefined();
  });

  it("runs the GOAL/SPT bridge through MCP with idempotency and evidence", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace);
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Auditar ponte GOAL/SPT por MCP",
      idempotency_key: "dex-code:mcp-goal-001",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code",
      mode: "full"
    };

    const validation = await client!.callTool({ name: "spt_validate", arguments: envelope });
    const started = await client!.callTool({ name: "goal_start", arguments: envelope });
    const reused = await client!.callTool({ name: "goal_start", arguments: envelope });
    const flowId = resultOf(started).flow_id as string;
    const evidence = await client!.callTool({
      name: "evidence_add",
      arguments: { flow_id: flowId, title: "vitest run", content: "pass", satisfies: ["vitest"] }
    });
    const meeting = await client!.callTool({
      name: "goal_meeting_open",
      arguments: { flow_id: flowId, type: "convergent", question: "Evidencia MCP basta para veredito positivo?" }
    });
    await client!.callTool({
      name: "goal_meeting_close",
      arguments: {
        flow_id: flowId,
        meeting_id: resultOf(meeting).meeting_id,
        participants_present: ["chato", "validador-pronto", "reuniao", "questionador"],
        decision: "veredito positivo permitido apos evidencia e validacao material",
        decisions: ["veredito positivo permitido apos evidencia e validacao material"],
        satisfies_blockers: ["required_cooperation"],
        cooperators: [
          { name: "chato", reason: "pressionou falso pronto antes do veredito", material: true },
          { name: "validador-pronto", reason: "validou evidencia rastreavel", material: true }
        ],
        active_credits: ["chato pressionou falso pronto", "validador-pronto validou evidencia"]
      }
    });
    const verdict = await client!.callTool({
      name: "goal_verdict",
      arguments: {
        flow_id: flowId,
        status: "pronto",
        rationale: "Evidencia MCP anexada",
        evidence_ids: [resultOf(evidence).evidence_id],
        residual_risks: [],
        next_step: "arquivar"
      }
    });
    const status = await client!.callTool({ name: "goal_status", arguments: { idempotency_key: envelope.idempotency_key, detail: "full" } });
    const checkout = await client!.callTool({ name: "ppirtv_checkout", arguments: { idempotency_key: envelope.idempotency_key, detail: "full" } });

    expect(resultOf(validation).valid).toBe(true);
    expect(resultOf(validation).diagnostic).toBeNull();
    expect(resultOf(validation).tasks).toContain("Rodar teste MCP.");
    expect(resultOf(validation).expected_evidence).toContain("vitest.");
    expect(resultOf(started).goal_envelope).toMatchObject({ spt_path: sptPath });
    expect(resultOf(started).started).toBe(true);
    expect(resultOf(reused).reused).toBe(true);
    expect(resultOf(reused).flow_id).toBe(flowId);
    expect(resultOf(status).tasks).toEqual(expect.arrayContaining(["Rodar teste MCP."]));
    expect(resultOf(status).expected_evidence).toEqual(expect.arrayContaining(["vitest."]));
    expect(resultOf(status).done_criteria).toEqual(expect.arrayContaining(["vitest."]));
    expect(resultOf(status)).toMatchObject({
      project_root: mcpWorkspace,
      ppirtv_home: path.join(mcpWorkspace, ".ppirtv"),
      runtime_layout_status: { status: "ready", missing_directories: [] }
    });
    expect(resultOf(checkout)).toMatchObject({
      project_root: mcpWorkspace,
      ppirtv_home: path.join(mcpWorkspace, ".ppirtv"),
      runtime_layout_status: { status: "ready", missing_directories: [] }
    });
    expect(resultOf(status).phase_emoji).toBe("🧠");
    expect(((resultOf(verdict).verdict as Record<string, unknown>).status)).toBe("pronto");
    expect((resultOf(status).current_verdict as Record<string, unknown>).status).toBe("pronto");
    expect(resultOf(checkout)).toMatchObject({
      flow_id: flowId,
      complete: false,
      verdict: "pronto",
      direct_action: "check-out pendente ate veredito/arquivo",
      memory_accountability: expect.any(Object),
      learning_accountability: expect.any(Object),
      cooperation_accountability: expect.any(Object),
      librarian_accountability: expect.any(Object),
      utility_accountability: expect.any(Object),
      contract_accountability: expect.any(Object),
      ready_definition: expect.any(Array),
      gate_final_output: expect.any(Array),
      final_report_model: expect.any(Array),
      prestacao_de_contas: expect.any(Object)
    });
    expect(resultOf(checkout).memory_accountability).toMatchObject({
      required: false,
      memory_required_but_empty: false,
      memory_written: false,
      memory_validated: false,
      memory_consolidated: false,
      memory_review_status: "not_required"
    });
    expect((resultOf(checkout).blocker_diagnostics as Record<string, unknown>).effective_blockers).toEqual([]);
    expect(resultOf(checkout).ppirtv_checkout).toMatchObject({
      prestacao_de_contas: expect.any(Object),
      utility_accountability: expect.any(Object),
      contract_accountability: expect.any(Object),
      final_report_model: expect.any(Array)
    });
  });

  it("rejects an incomplete review fingerprint through the public MCP boundary", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const objective = "Rejeitar atestacao de review incompleta por MCP";
    const sptPath = await writeFakeSpt(workspace, objective);
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective,
        idempotency_key: "dex-code:mcp-review-fingerprint-without-claims",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code",
        mode: "full"
      }
    });
    const startedResult = resultOf(started);
    const rejected = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: startedResult.flow_id,
        kind: "code_review",
        title: "Review sem claims estruturados",
        reviewed_implementation_fingerprint: startedResult.implementation_fingerprint
      }
    });

    expect((rejected as { isError?: boolean }).isError).toBe(true);
    expect(resultOf(rejected).error).toMatchObject({
      code: "REVIEW_ATTESTATION_CLAIMS_REQUIRED",
      recoverable: true,
      next_required_action: {
        type: "retry_evidence_with_structured_review_claims",
        tool: "evidence_add",
        args: { flow_id: startedResult.flow_id }
      }
    });
  });

  it("routes invalid spt_path and wrong runtime to actionable owners without creating a flow", async () => {
    await connectClient({}, { injectLegacyV2Recovery: false });
    const missingPath = path.join(mcpWorkspace, ".agents", "PLAN-TASKS", "missing-spt.md");
    const envelope = {
      workspace: mcpWorkspace,
      spt_path: missingPath,
      objective: "Diagnosticar ownership de spt_path",
      idempotency_key: "dex-code:mcp-spt-path-owner",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code"
    };

    const validation = resultOf(await client!.callTool({ name: "spt_validate", arguments: envelope }));
    expect(validation).toMatchObject({
      valid: false,
      diagnostic: {
        code: "SPT_PATH_NOT_FOUND",
        owner: "executor_orchestrator",
        field: "spt_path",
        recoverable: true
      }
    });

    const rejected = await client!.callTool({ name: "goal_start", arguments: envelope });
    expect((rejected as { isError?: boolean }).isError).toBe(true);
    expect(resultOf(rejected).error).toMatchObject({
      code: "SPT_PATH_NOT_FOUND",
      owner: "executor_orchestrator",
      field: "spt_path",
      recoverable: true,
      reason: expect.any(String),
      next_required_action: { tool: "spt_validate" }
    });

    const otherWorkspace = path.join(tempRoot, "other-workspace");
    const otherSpt = await writeFakeSpt(otherWorkspace, envelope.objective);
    const wrongRuntime = await client!.callTool({
      name: "goal_start",
      arguments: { ...envelope, workspace: otherWorkspace, spt_path: otherSpt }
    });
    expect(resultOf(wrongRuntime).error).toMatchObject({
      code: "GOAL_WORKSPACE_STORE_MISMATCH",
      owner: "executor_orchestrator",
      field: "workspace",
      recoverable: true,
      next_required_action: { tool: "runtime_probe" }
    });

    expect(await readdir(path.join(mcpWorkspace, ".ppirtv", "flows"))).toEqual([]);
  });

  it("returns an actionable duplicate bindings receipt without mutating flows or ledger", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace);
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Auditar ponte GOAL/SPT por MCP",
      idempotency_key: "dex-code:mcp-duplicate-bindings",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code",
      mode: "full"
    };
    const validation = resultOf(await client!.callTool({ name: "spt_validate", arguments: envelope }));
    const created = await Promise.all([
      client!.callTool({ name: "flow_create", arguments: { goal: envelope.objective } }),
      client!.callTool({ name: "flow_create", arguments: { goal: envelope.objective } })
    ]);
    const flowIds = created.map((response) => resultOf(response).flow_id as string).sort();
    const flowPaths = flowIds.map((flowId) => path.join(workspace, ".ppirtv", "flows", `${flowId}.json`));
    for (const [index, flowPath] of flowPaths.entries()) {
      const flow = JSON.parse(await readFile(flowPath, "utf8")) as Record<string, any>;
      flow.goal_binding = {
        envelope: { ...envelope, flow_id: flowIds[index] },
        goal_id: validation.goal_id,
        spt_contract_fingerprint: validation.contract_fingerprint,
        spt_document_sha256_at_start: validation.document_sha256,
        started_at: flow.created_at,
        last_seen_at: flow.created_at
      };
      await writeFile(flowPath, `${JSON.stringify(flow, null, 2)}\n`, "utf8");
    }
    const beforeFlows = await Promise.all(flowPaths.map((flowPath) => readFile(flowPath, "utf8")));
    const ledgerPath = path.join(workspace, ".ppirtv", "ledger.ndjson");
    const beforeLedger = await readFile(ledgerPath, "utf8");

    const rejected = await client!.callTool({ name: "goal_start", arguments: envelope });
    const error = resultOf(rejected).error as Record<string, any>;

    expect((rejected as { isError?: boolean }).isError).toBe(true);
    expect(error).toMatchObject({
      code: "GOAL_IDEMPOTENCY_DUPLICATE_BINDINGS",
      recoverable: false,
      conflicting_flow_ids: flowIds,
      next_required_action: {
        type: "inspect_goal_bindings",
        tool: "ppirtv_trace",
        reason: "multiple_flows_share_idempotency_key"
      }
    });
    expect(await Promise.all(flowPaths.map((flowPath) => readFile(flowPath, "utf8")))).toEqual(beforeFlows);
    expect(await readFile(ledgerPath, "utf8")).toBe(beforeLedger);
  });

  it("publishes explicit goal_started recovery metadata through the real MCP ledger resource", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace);
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Auditar ponte GOAL/SPT por MCP",
      idempotency_key: "dex-code:mcp-goal-start-recovery-resource",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code",
      mode: "full"
    };
    const started = resultOf(await client!.callTool({ name: "goal_start", arguments: envelope }));
    const flowId = started.flow_id as string;
    const ledgerPath = path.join(workspace, ".ppirtv", "ledger.ndjson");
    const originalLines = (await readFile(ledgerPath, "utf8")).split(/\r?\n/).filter(Boolean);
    const withoutGoalStarted = originalLines.filter((line) => {
      const event = JSON.parse(line) as { flow_id?: string; type?: string };
      return event.flow_id !== flowId || event.type !== "goal_started";
    });
    await writeFile(ledgerPath, `${withoutGoalStarted.join("\n")}\n`, "utf8");

    const retried = resultOf(await client!.callTool({ name: "goal_start", arguments: envelope }));
    const resource = await client!.readResource({ uri: `ppirtv://flow/${flowId}/ledger` });
    const events = JSON.parse((resource.contents[0] as { text: string }).text ?? "[]") as Array<Record<string, any>>;
    const recovered = events.find((event) => event.type === "goal_started_recovered");

    expect(retried).toMatchObject({ flow_id: flowId, started: false, reused: true });
    expect(events.filter((event) => event.type === "goal_started")).toHaveLength(0);
    expect(events.filter((event) => event.type === "goal_started_recovered")).toHaveLength(1);
    expect(recovered?.data).toMatchObject({
      original_event_type: "goal_started",
      original_at: expect.any(String),
      recovery_reason: "state_persisted_ledger_missing"
    });
  });

  it("returns a recoverable MCP error when an idempotent retry changes the SPT front matter", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const objective = "Manter binding MCP imutavel";
    const sptPath = await writeFakeSpt(workspace, objective);
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective,
      idempotency_key: "dex-code:mcp-goal-binding-mismatch",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code",
      mode: "full"
    };

    await client!.callTool({ name: "goal_start", arguments: envelope });
    const original = await readFile(sptPath, "utf8");
    await writeFile(sptPath, original.replace("  - Rodar teste MCP.", "  - Rodar teste MCP alterado."), "utf8");
    const retry = await client!.callTool({ name: "goal_start", arguments: envelope });

    expect((retry as { isError?: boolean }).isError).toBe(true);
    expect(resultOf(retry).error).toMatchObject({
      code: "GOAL_BINDING_MISMATCH",
      recoverable: true,
      next_required_action: {
        type: "restore_original_binding_or_start_new_goal",
        tool: "goal_start"
      }
    });
  });

  it("exposes operational-contract v8 default workflow and policy blocks through MCP checkout accountability", async () => {
    const contractDir = path.join(tempRoot, "contracts-v8");
    await mkdir(contractDir, { recursive: true });
    const contractPath = path.join(contractDir, "operational-contract.json");
    await writeFile(
      contractPath,
      JSON.stringify({
        version: "1.0",
        numeric_version: 8,
        principles_revision: "2026-07-09.3",
        updated_at: "2026-07-09",
        source: "PRINCIPLES.md",
        principles: [],
        ready_definition: ["objetivo atendido"],
        gate_final_output: ["Principios acionados"],
        memory_layers: [],
        default_workflow: {
          id: "PPIRTV_WORKFLOW_BASE",
          name: "Workflow Base PPIRTV",
          fallback_rule: "Na falta de Trilho ou workflow local, usar PPIRTV.",
          short_line: "P Pensamentos -> P Planejamento -> I Implementacao -> R Revisao -> T Teste -> V Validacao",
          phases: [
            { letter: "P", name: "Pensamentos", role: "entender, pesquisar e analisar" },
            { letter: "P", name: "Planejamento", role: "gerar SPT detalhado" },
            { letter: "I", name: "Implementacao", role: "executar trilhos" },
            { letter: "R", name: "Revisao", role: "revisar e lapidar" },
            { letter: "T", name: "Teste", role: "testar com evidencia" },
            { letter: "V", name: "Validacao", role: "validar objetivo inicial" }
          ]
        },
        prompt_guidance: [],
        hygiene_checks: [],
        secret_env_consumption_policy: {
          principle_id: "P8",
          localizer: "ENV-SECRET-CONSUMO-SEGURO",
          rule: "Consumir somente a chave allowlistada sem eco.",
          allowed_when: ["usuario autorizou fonte, chave e operacao concreta"],
          required_actions: ["parsear apenas a chave nomeada"],
          forbidden: ["varredura ampla de .env"],
          blocks_ready_when: ["o caminho disponivel exporia o segredo"],
          incident_response: ["registrar somente metadado sanitizado"]
        },
        early_security_proportionality_policy: {
          principle_id: "P9",
          localizer: "SEGURANCA-CEDO-DEMAIS-LIMITA",
          rule: "Exigir evidencia local antes de endurecer guardrails.",
          allowed_when: ["experimento e local, reversivel e observavel"],
          required_actions: ["comparar a trava proposta com alternativa mais leve"],
          forbidden: ["bloquear experimento reversivel por medo generico"],
          blocks_ready_when: ["seguranca impede nascimento de V0 reversivel sem evidencia local"]
        },
        final_report_model: ["Status final: pronto | parcial | bloqueado"]
      }),
      "utf8"
    );
    await writeFile(path.join(contractDir, "PRINCIPLES.md"), "# Contrato v8\n", "utf8");
    await connectClient({ PPIRTV_PRINCIPLES_PATH: contractPath });

    const created = await client!.callTool({
      name: "flow_create",
      arguments: {
        goal: "Contrato v8 MCP",
        context: "stdio client",
        risks: ["drift de contrato"],
        uncertainties: ["nenhuma"]
      }
    });
    const flowId = resultOf(created).flow_id as string;
    const checkout = await client!.callTool({ name: "ppirtv_checkout", arguments: { flow_id: flowId, detail: "full" } });
    const result = resultOf(checkout);
    const accountability = result.contract_accountability as Record<string, unknown>;
    const nestedCheckout = result.ppirtv_checkout as Record<string, unknown>;
    const prestacao = result.prestacao_de_contas as Record<string, unknown>;
    const prestacaoContrato = prestacao.contrato_operacional as Record<string, unknown>;

    expect(result.default_workflow).toEqual(accountability.default_workflow);
    expect(accountability.default_workflow).toMatchObject({
      id: "PPIRTV_WORKFLOW_BASE",
      phases: expect.arrayContaining([expect.objectContaining({ letter: "V", name: "Validacao" })])
    });
    expect(accountability.secret_env_consumption_policy).toMatchObject({
      localizer: "ENV-SECRET-CONSUMO-SEGURO",
      required_actions: ["parsear apenas a chave nomeada"]
    });
    expect(accountability.early_security_proportionality_policy).toMatchObject({
      localizer: "SEGURANCA-CEDO-DEMAIS-LIMITA",
      forbidden: ["bloquear experimento reversivel por medo generico"]
    });
    expect((nestedCheckout.contract_accountability as Record<string, unknown>).secret_env_consumption_policy).toEqual(
      accountability.secret_env_consumption_policy
    );
    expect((nestedCheckout.contract_accountability as Record<string, unknown>).default_workflow).toEqual(accountability.default_workflow);
    expect(prestacaoContrato.default_workflow).toEqual(accountability.default_workflow);
    expect(prestacaoContrato.early_security_proportionality_policy).toEqual(accountability.early_security_proportionality_policy);
  });

  it("keeps goal_verdict_required over MCP when validation only has provided verdict text", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Bloquear falso pronto MCP em validacao");
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Bloquear falso pronto MCP em validacao",
      idempotency_key: "dex-code:mcp-goal-verdict-required",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code",
      mode: "full"
    };

    const started = await client!.callTool({ name: "goal_start", arguments: envelope });
    const flowId = resultOf(started).flow_id as string;
    const evidence = await client!.callTool({
      name: "evidence_add",
      arguments: { flow_id: flowId, title: "vitest fiscal", content: "pass", satisfies: ["vitest"] }
    });
    const meeting = await client!.callTool({
      name: "goal_meeting_open",
      arguments: { flow_id: flowId, type: "convergent", question: "Validacao sem veredito canonico pode completar?" }
    });
    await client!.callTool({
      name: "goal_meeting_close",
      arguments: {
        flow_id: flowId,
        meeting_id: resultOf(meeting).meeting_id,
        participants_present: ["chato", "questionador", "reuniao", "validador-pronto"],
        decision: "GOAL oficial precisa de goal_verdict canonico antes de completar.",
        satisfies_blockers: ["required_cooperation"],
        cooperators: [{ name: "chato", reason: "bloqueou falso pronto fiscal", material: true }],
        active_credits: ["chato bloqueou falso pronto fiscal"]
      }
    });
    await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } });
    await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } });
    await mkdir(path.join(workspace, "src"), { recursive: true });
    await writeFile(path.join(workspace, "src", "flow-engine.ts"), "export const mcpReviewFixture = true;\n", "utf8");
    await client!.callTool({
      name: "goal_advance",
      arguments: { flow_id: flowId, provided: { implementation_done: true, changed_files: ["src/flow-engine.ts"] } }
    });
    const implementationStatus = resultOf(await client!.callTool({
      name: "goal_status",
      arguments: { flow_id: flowId, detail: "full" }
    }));
    expect(implementationStatus.implementation_fingerprint).toMatch(/^sha256:[a-f0-9]{64}$/);
    const reviewEvidence = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        kind: "code_review",
        title: "review fiscal",
        content: "review confirmou que provided.verdict nao substitui goal_verdict",
        satisfies: ["diff_reviewed", "barata_scan", "regression_risks"],
        observed_result: { diff_reviewed: true, reviewed_targets: ["src/flow-engine.ts"], barata_scan: true, searched_patterns: ["verdict MCP neighbors"], findings: [], regression_risks: ["falso pronto MCP"] },
        scope_classification: "target",
        scope_reference: "src/flow-engine.ts",
        reviewed_implementation_fingerprint: implementationStatus.implementation_fingerprint
      }
    });
    expect(resultOf(reviewEvidence).evidence_id).toMatch(/^evd_/);
    await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        provided: { diff_reviewed: true, barata_scan: true, regression_risks: ["provided.verdict nao e veredito canonico"] }
      }
    });
    await client!.callTool({
      name: "goal_advance",
      arguments: { flow_id: flowId, provided: { test_executed: true, evidence: resultOf(evidence).evidence_id } }
    });

    const gate = await client!.callTool({
      name: "goal_gate_check",
      arguments: {
        flow_id: flowId,
        phase: "validacao",
        provided: {
          verdict: "pronto_com_ressalvas",
          residual_risks: ["veredito canonico pendente"],
          next_step: "chamar goal_verdict antes de completar",
          memoria_viva_reconciled: true
        }
      }
    });
    const advanced = await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } });
    const status = await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId, detail: "full" } });
    const checkout = await client!.callTool({ name: "ppirtv_checkout", arguments: { flow_id: flowId, detail: "full" } });
    const ledger = await client!.readResource({ uri: `ppirtv://flow/${flowId}/ledger` });
    const ledgerText = (ledger.contents[0] as { text: string }).text ?? "";

    expect(resultOf(gate)).toMatchObject({ status: "blocked", missing: ["verdict"] });
    expect(resultOf(advanced)).toMatchObject({
      advanced: false,
      blocked: true,
      status: "blocked",
      missing: ["verdict"],
      status_snapshot: {
        next_required_action: {
          type: "goal_verdict_required",
          tool: "goal_verdict"
        }
      }
    });
    expect(resultOf(status)).toMatchObject({
      phase: "validacao",
      current_verdict: null,
      next_required_action: {
        type: "goal_verdict_required",
        tool: "goal_verdict"
      }
    });
    expect(resultOf(checkout).ppirtv_checkout).toMatchObject({
      complete: false,
      verdict: null,
      resolution_guidance: {
        next_required_action: {
          type: "goal_verdict_required",
          tool: "goal_verdict"
        }
      }
    });
    expect(ledgerText).not.toContain("verdict_recorded");
    expect(ledgerText).not.toContain("flow_completed");

    const legacyVerdict = await client!.callTool({
      name: "verdict_record",
      arguments: {
        flow_id: flowId,
        status: "pronto",
        rationale: "Rota legada nao pode contornar fiscal oficial.",
        evidence_ids: [resultOf(evidence).evidence_id, resultOf(reviewEvidence).evidence_id],
        next_step: "usar goal_verdict"
      }
    });
    expect(resultOf(legacyVerdict)).toMatchObject({
      error: {
        message: expect.stringContaining("OFFICIAL_GOAL_REQUIRES_GOAL_VERDICT")
      }
    });

    await client!.callTool({
      name: "mm_memory_mining",
      arguments: { flow_id: flowId, auto_classify: true, write_policy: "auto_write" }
    });
    const positiveVerdict = await client!.callTool({
      name: "goal_verdict",
      arguments: {
        flow_id: flowId,
        status: "pronto",
        rationale: "Pronto.",
        evidence_ids: [resultOf(evidence).evidence_id, resultOf(reviewEvidence).evidence_id],
        meeting_id: resultOf(meeting).meeting_id,
        residual_risks: [],
        next_step: "executar mm_memory_mining agora"
      }
    });

    expect(resultOf(positiveVerdict)).toMatchObject({
      // ISSUE #17: o gate terminal exigira mineracao POSTERIOR ao veredito, e
      // a resposta do verdict agora anuncia (run_memory_mining) em vez de
      // prometer advance_terminal que o gate negaria; o snapshot interno
      // (status.*) segue sem o requisito — a predicao mora na resposta.
      phase_advance_allowed: false,
      closure_blockers: [],
      next_required_action: {
        type: "run_memory_mining",
        tool: "mm_memory_mining",
        args: { flow_id: flowId }
      },
      status: {
        phase_advance_allowed: true,
        closure_blockers: []
      }
    });

    const blockedUntilMining = resultOf(await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } }));
    expect(blockedUntilMining).toMatchObject({
      advanced: false,
      status: "blocked",
      missing: ["memory_required_but_empty"],
      next: "mm_memory_mining"
    });

    await client!.callTool({
      name: "mm_memory_mining",
      arguments: { flow_id: flowId, auto_classify: true, write_policy: "auto_write" }
    });
    const completedAfterMining = resultOf(await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } }));
    expect(completedAfterMining.missing ?? []).not.toContain("memory_required_but_empty");
  });

  // ISSUE-LOCAL-0008 / GitHub #16 (2026-11-10): a description pública de
  // goal_advance prometia "an absent changed file without deleted_files fails
  // closed" enquanto o desenho D-31 (gate-provided-paths.ts) é DELIBERADO:
  // ressalva nomeada, morte na nascente, nunca bloqueia. Este it caracteriza
  // o contrato REAL por MCP (caso + controle no mesmo advance) e vigia a
  // sentinela de classe: a description tem que citar provided_missing_paths.
  it("contrato-goal-advance-path-inexistente: avança com ressalva nomeada e a description declara o desenho D-31", async () => {
    await connectClient();
    const workspace = mcpWorkspace;

    // Sentinela de classe (descrição × comportamento), BIDIRECIONAL: o
    // contrato público declara a ressalva em vez de prometer bloqueio que o
    // motor não faz — e a mentira antiga ("fails closed") não pode voltar ao
    // lado da citação do campo (emenda D-36: 3 revisores convergentes).
    const toolsList = await client!.listTools();
    const advanceTool = toolsList.tools.find((tool) => tool.name === "goal_advance");
    expect(advanceTool?.description).toContain("provided_missing_paths");
    expect(advanceTool?.description).not.toContain("fails closed");

    const sptPath = await writeFakeSpt(workspace, "Contrato goal advance path inexistente");
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Contrato goal advance path inexistente",
      idempotency_key: "dex-code:mcp-issue16-contrato-path",
      evidence_required: true,
      required_evidence: [],
      requested_verdict_policy: "evidence_required",
      source: "dex-code",
      mode: "full"
    };
    const started = await client!.callTool({ name: "goal_start", arguments: envelope });
    const flowId = resultOf(started).flow_id as string;
    await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } });
    // Fail-near: o advance alvo só julga paths na fase implementacao —
    // assertar a fase aqui explode perto da causa se a máquina de fases mudar.
    const setupAdvance = resultOf(await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } }));
    expect(setupAdvance.phase).toBe("implementacao");

    // Controle (arquivo existente no disco) + caso (path inexistente, sem
    // deleted_files) declarados NO MESMO advance: a union acolhe só o real.
    await mkdir(path.join(workspace, "aut"), { recursive: true });
    await writeFile(path.join(workspace, "aut", "existe.txt"), "controle do contrato\n", "utf8");
    const advanceResult = resultOf(await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        provided: { implementation_done: true, changed_files: ["aut/inexistente.txt", "aut/existe.txt"] }
      }
    }));
    expect(advanceResult.advanced).toBe(true);
    // A ressalva mora no GateRecord do advance (gate.*), como o contrato
    // público descreve — o receipt nomeia o path ausente sem bloquear.
    const gateReceipt = advanceResult.gate as Record<string, unknown>;
    expect(gateReceipt.provided_missing_paths).toEqual(["aut/inexistente.txt"]);
    expect(gateReceipt.changed_files_snapshot).toEqual(["aut/existe.txt"]);

    // Fase persistida: o avanço para revisão é real, não só receipt.
    const status = resultOf(await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId, detail: "full" } }));
    expect(status.phase).toBe("revisao");

    // EMENDA D-36 (P2 testes + claim "even when it is the only declared
    // path"): o path inexistente SOZINHO também produz a ressalva nomeada,
    // snapshot vazio e avanço de fase — provado por MCP, onde a claim mora.
    const soloSptPath = await writeFakeSpt(workspace, "Contrato goal advance path unico inexistente");
    const soloStarted = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: soloSptPath,
        objective: "Contrato goal advance path unico inexistente",
        idempotency_key: "dex-code:mcp-issue16-contrato-path-solo",
        evidence_required: true,
        required_evidence: [],
        requested_verdict_policy: "evidence_required",
        source: "dex-code",
        mode: "full"
      }
    });
    const soloFlowId = resultOf(soloStarted).flow_id as string;
    await client!.callTool({ name: "goal_advance", arguments: { flow_id: soloFlowId } });
    await client!.callTool({ name: "goal_advance", arguments: { flow_id: soloFlowId } });
    const soloAdvance = resultOf(await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: soloFlowId,
        provided: { implementation_done: true, changed_files: ["aut/somente-fantasma.txt"] }
      }
    }));
    expect(soloAdvance.advanced).toBe(true);
    const soloGate = soloAdvance.gate as Record<string, unknown>;
    expect(soloGate.provided_missing_paths).toEqual(["aut/somente-fantasma.txt"]);
    expect(soloGate.changed_files_snapshot).toEqual([]);
    const soloStatus = resultOf(await client!.callTool({ name: "goal_status", arguments: { flow_id: soloFlowId, detail: "full" } }));
    expect(soloStatus.phase).toBe("revisao");
  });

  it("does not turn negative meeting trigger text into required_cooperation over MCP", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Validar texto negativo sem rito fiscal");
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Validar texto negativo sem rito fiscal",
      idempotency_key: "dex-code:mcp-negative-meeting-trigger",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code"
    };
    const started = await client!.callTool({ name: "goal_start", arguments: envelope });
    const flowId = resultOf(started).flow_id as string;
    const evidence = await client!.callTool({
      name: "evidence_add",
      arguments: { flow_id: flowId, title: "vitest run", content: "pass", satisfies: ["vitest"] }
    });

    const verdict = await client!.callTool({
      name: "goal_verdict",
      arguments: {
        flow_id: flowId,
        status: "pronto_com_ressalvas",
        rationale: "required_cooperation nao se aplica neste corte.",
        evidence_ids: [resultOf(evidence).evidence_id],
        residual_risks: ["meeting_id opcional porque nao ha required_cooperation"],
        next_step: "arquivar apos validacao deste teste MCP agora"
      }
    });
    const status = await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId, detail: "full" } });

    expect((resultOf(verdict).verdict as Record<string, unknown>).status).toBe("pronto_com_ressalvas");
    expect(resultOf(status).blockers as string[]).not.toContain("required_cooperation");
    expect(resultOf(status).meeting_required).toBe(false);
  });

  it("rejects silent missing meeting_id for eligible required_cooperation meeting over MCP", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Validar retry de meeting_id silencioso");
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Validar retry de meeting_id silencioso",
      idempotency_key: "dex-code:mcp-silent-meeting-id-retry",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code"
    };
    const started = await client!.callTool({ name: "goal_start", arguments: envelope });
    const flowId = resultOf(started).flow_id as string;
    const evidence = await client!.callTool({
      name: "evidence_add",
      arguments: { flow_id: flowId, title: "vitest run", content: "pass", satisfies: ["vitest"] }
    });
    const opened = await client!.callTool({
      name: "goal_meeting_open",
      arguments: { flow_id: flowId, kind: "convergente", question: "Fechar required_cooperation MCP" }
    });
    await client!.callTool({
      name: "goal_meeting_close",
      arguments: {
        flow_id: flowId,
        meeting_id: resultOf(opened).meeting_id,
        participants_present: ["chato", "questionador", "reuniao", "validador-pronto"],
        decision: "Reuniao MCP elegivel para required_cooperation.",
        satisfies_blockers: ["required_cooperation"]
      }
    });

    const blocked = await client!.callTool({
      name: "goal_verdict",
      arguments: {
        flow_id: flowId,
        status: "pronto_com_ressalvas",
        rationale: "Evidencias e decisao material revisadas.",
        evidence_ids: [resultOf(evidence).evidence_id],
        residual_risks: ["risco residual baixo"],
        next_step: "arquivar apos validacao agora"
      }
    });
    const status = await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId } });

    expect((blocked as { isError?: boolean }).isError).toBe(true);
    expect(resultOf(blocked).error).toMatchObject({
      code: "PPIRTV_FISCAL_BLOCKED",
      next_required_action: {
        type: "provide_meeting_id_for_verdict",
        tool: "goal_verdict",
        eligible_meeting_ids: [resultOf(opened).meeting_id]
      }
    });
    expect(resultOf(status).blockers as string[]).toContain("required_cooperation");
  });

  it("runs the live GOAL wrappers through MCP", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace);
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Auditar ponte GOAL/SPT por MCP",
      idempotency_key: "dex-code:mcp-live-goal-001",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code",
      mode: "full"
    };

    const started = await client!.callTool({ name: "goal_start", arguments: envelope });
    const flowId = resultOf(started).flow_id as string;
    const opened = await client!.callTool({
      name: "goal_meeting_open",
      arguments: {
        flow_id: flowId,
        type: "divergent",
        question: "Como provar que a reuniao e viva?",
        suggested_cooperators: [{ name: "Chato", reason: "pressionar credito material falso", material: true }]
      }
    });
    const meetingId = resultOf(opened).meeting_id as string;
    const turn = await client!.callTool({
      name: "goal_meeting_add_turn",
      arguments: {
        flow_id: flowId,
        meeting_id: meetingId,
        speaker: "questionador",
        question: "E SE a reuniao nao tiver decisao?",
        finding: "Sem decisao, nao satisfaz blocker material."
      }
    });
    const closed = await client!.callTool({
      name: "goal_meeting_close",
      arguments: {
        flow_id: flowId,
        meeting_id: meetingId,
        participants_present: ["chato", "questionador", "reuniao", "validador-pronto"],
        decision: "Reuniao MCP fechada com decisao e participantes minimos.",
        satisfies_blockers: ["required_cooperation"],
        risks: ["credito decorativo"],
        cooperators: [{ name: "Chato", reason: "exigiu evidencia de ledger", material: true }],
        active_credits: ["Chato exigiu evidencia de ledger"]
      }
    });
    const regressed = await client!.callTool({
      name: "goal_regress",
      arguments: {
        flow_id: flowId,
        to: "pensamentos",
        meeting_id: meetingId,
        reason: "Regresso MCP auditavel apos reuniao fechada."
      }
    });
    const gate = await client!.callTool({ name: "goal_gate_check", arguments: { flow_id: flowId } });
    const advanced = await client!.callTool({ name: "goal_advance", arguments: { flow_id: flowId } });
    const status = await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId, detail: "full" } });
    const checkout = await client!.callTool({ name: "ppirtv_checkout", arguments: { flow_id: flowId, detail: "full" } });
    const resource = await client!.readResource({ uri: `ppirtv://flow/${flowId}/ledger` });

    expect((resultOf(opened).suggested_cooperators as Array<Record<string, unknown>>)[0].material).toBe(false);
    expect(resultOf(turn).turns).toEqual(expect.arrayContaining([expect.objectContaining({ speaker: "questionador" })]));
    expect(resultOf(closed)).toMatchObject({ status: "closed", decision: "Reuniao MCP fechada com decisao e participantes minimos." });
    expect(resultOf(closed).active_credits).toEqual(expect.arrayContaining(["Chato exigiu evidencia de ledger"]));
    expect(resultOf(regressed)).toMatchObject({ regressed: true, regress_count: 1 });
    expect(resultOf(gate).status).toBe("passed");
    expect(resultOf(gate).persisted).toBe(true);
    expect(resultOf(advanced)).toMatchObject({ advanced: true, from: "pensamentos", to: "planejamento" });
    expect(resultOf(status).phase).toBe("planejamento");
    expect(resultOf(status).active_credits).toEqual(expect.arrayContaining(["Chato exigiu evidencia de ledger"]));
    expect(resultOf(status).meetings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          meeting_id: meetingId,
          status: "closed",
          kind: "divergente",
          suggested_cooperators: expect.arrayContaining([expect.objectContaining({ name: "Chato", material: false })])
        })
      ])
    );
    expect(resultOf(checkout).ppirtv_checkout).toMatchObject({
      cooperation_accountability: {
        suggested_count: 1,
        material_count: 1,
        suggested: expect.arrayContaining([expect.objectContaining({ name: "Chato", material: false })])
      }
    });
    expect((resource.contents[0] as { text: string }).text).toContain("meeting_opened");
    expect((resource.contents[0] as { text: string }).text).toContain("meeting_turn_added");
    expect((resource.contents[0] as { text: string }).text).toContain("meeting_closed");
    expect((resource.contents[0] as { text: string }).text).toContain("goal_regressed");
    expect((resource.contents[0] as { text: string }).text).toContain("gate_checked");
    expect((resource.contents[0] as { text: string }).text).toContain("phase_advanced");
  });

  it("accepts compact phase in goal_gate_check over MCP without treating detail compact as mode", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Fluxo curto");
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Fluxo curto",
        idempotency_key: "dex-code:mcp-compact-phase-schema",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code",
        mode: "compact"
      }
    });
    const flowId = resultOf(started).flow_id as string;
    expect(resultOf(started)).toMatchObject({
      phase: "concepcao",
      goal_envelope: { mode: "compact" }
    });

    const gate = await client!.callTool({
      name: "goal_gate_check",
      arguments: {
        flow_id: flowId,
        phase: "concepcao",
        detail: "compact",
        provided: {
          context: "ctx",
          risks: ["baixo"],
          scope_in: ["src/server.ts"],
          tasks: ["ajustar schema"],
          done_criteria: ["gate MCP aceita concepcao"]
        }
      }
    });
    const result = resultOf(gate);

    expect(result).toMatchObject({ phase: "concepcao", status: "passed" });
    expect(result.status_snapshot).not.toHaveProperty("operational_principles");
    expect(result.status_snapshot).toMatchObject({ phase: "concepcao" });
  });

  it("serves compact execution and lean receipts by default over MCP", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Validar detail lean publico");
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Validar detail lean publico",
        idempotency_key: "dex-code:mcp-lean-detail-contract",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code"
      }
    });
    const flowId = resultOf(started).flow_id as string;

    const leanStatus = await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId } });
    const leanEvidence = await client!.callTool({
      name: "evidence_add",
      arguments: { flow_id: flowId, title: "lean MCP evidence", content: "pass" }
    });
    const leanAdvance = await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        provided: {
          context: "ctx",
          risks: ["baixo"],
          scope_in: ["src/server.ts"],
          scope_out: ["fora"],
          tasks: ["validar lean"],
          done_criteria: ["snapshot lean"]
        }
      }
    });
    const leanCheckout = await client!.callTool({ name: "ppirtv_checkout", arguments: { flow_id: flowId } });
    const statusResult = resultOf(leanStatus);
    const evidenceResult = resultOf(leanEvidence);
    const advanceResult = resultOf(leanAdvance);
    const checkoutResult = resultOf(leanCheckout);

    expect(resultOf(started)).toMatchObject({ phase: "concepcao", mode: "compact", goal_envelope: { mode: "compact" } });
    // Bump declarado (review-fixes issue #10): o receipt do goal_start ganhou
    // os 2 escalares de binding (spt_contract_version/spt_traceability_present
    // — a entrega da issue #10: frota enxerga o binding no caminho lean).
    // 5173 -> 5229 chars com os 56 bytes do remédio; teto segue guardiao de
    // orcamento (nao e piso — se os campos sumirem, o limite nao grita).
    expect(JSON.stringify(resultOf(started)).length).toBeLessThan(5300);
    expect((leanStatus as { isError?: boolean }).isError).not.toBe(true);
    expect((leanCheckout as { isError?: boolean }).isError).not.toBe(true);
    expect(JSON.stringify(leanStatus)).not.toContain("PPIRTV_TOOL_ERROR");
    expect(JSON.stringify(leanCheckout)).not.toContain("PPIRTV_TOOL_ERROR");
    expect(statusResult).toMatchObject({
      flow_id: flowId,
      phase: expect.any(String),
      status: expect.any(String),
      blockers: expect.any(Array),
      display: expect.objectContaining({ direct_action: expect.any(String) })
    });
    expect(statusResult).not.toHaveProperty("ppirtv_checkout");
    expect(statusResult).not.toHaveProperty("operational_principles");
    expect(evidenceResult.status).toMatchObject({ mode: "compact", phase: "concepcao" });
    expect(evidenceResult.status).not.toHaveProperty("checklist");
    expect(advanceResult.status_snapshot).toMatchObject({ mode: "compact", phase: "implementacao" });
    expect(advanceResult.status_snapshot).not.toHaveProperty("checklist");
    expect(checkoutResult).toMatchObject({
      flow_id: flowId,
      mode: "compact",
      direct_action: expect.any(String),
      complete: expect.any(Boolean),
      librarian_accountability: expect.objectContaining({
        recall_executed: expect.any(Boolean),
        consumption_confirmed: expect.any(Boolean)
      })
    });
    expect(checkoutResult).not.toHaveProperty("ppirtv_checkout");
    // Lean-bound guard (5500 precedent above). Issue #14 / EST-20261013-
    // BUDGETS-5120-PID: margin characterization with a CONTROLLED WIDE id.
    // Width driver is the flow_id COUNTER (store.ts: flow_<ts17>_<count4+>_
    // <seq3>; count grows to 5-6 digits after 9999/99999 flows), not the OS
    // PID (narrative corrected by adversarial review — the precedent's
    // "server PID" wording was inherited and wrong). Exercise the wide id on
    // the real payload: every flow_id echo gains +2 chars (count 4→6 digits)
    // and the projected payload must still fit the STRICT 5120 budget. If it
    // fails, the reproduction is in hand: raise the ceiling documented like
    // the 5500 precedent did.
    const checkoutPayload = JSON.stringify(checkoutResult);
    const checkoutEchoes = checkoutPayload.split(flowId).length - 1;
    const checkoutProjected = checkoutPayload.split(flowId).join(`${flowId}99`).length;
    expect(checkoutEchoes).toBeGreaterThanOrEqual(1);
    expect(checkoutPayload.length).toBeLessThan(5120);
    expect(checkoutProjected).toBeLessThan(5120);
  });

  it("exposes read-only gate preflight and bounds complete compact mutation responses", async () => {
    await connectClient();
    const listed = await client!.listTools();
    expect(listed.tools.map((tool) => tool.name)).toContain("goal_gate_preflight");
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Validar gate preflight MCP");
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Validar gate preflight MCP",
        idempotency_key: "dex-code:mcp-gate-preflight",
        evidence_required: false,
        required_evidence: [],
        requested_verdict_policy: "evidence_required",
        source: "dex-code",
        mode: "compact"
      }
    });
    const flowId = resultOf(started).flow_id as string;
    const evidenceResponse = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        kind: "test_run",
        title: "vitest estruturado",
        content: "sete testes executados",
        satisfies: ["test_executed"],
        observed_result: { passed: 7, failed: 0, exit_code: 0 },
        scope_classification: "target",
        scope_reference: "Executar fluxo PPIRTV do SPT validado",
        detail: "compact"
      }
    });
    const before = resultOf(await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId } }));
    const preflightResponse = await client!.callTool({
      name: "goal_gate_preflight",
      arguments: { flow_id: flowId, phase: "revisao", detail: "compact" }
    });
    const after = resultOf(await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId } }));
    const advanceResponse = await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        detail: "compact",
        provided: {
          context: "ctx",
          risks: ["baixo"],
          scope_in: ["src"],
          tasks: ["validar"],
          done_criteria: ["passar"]
        }
      }
    });
    const preflight = resultOf(preflightResponse);
    const evidenceReceipt = resultOf(evidenceResponse);
    const advanceReceipt = resultOf(advanceResponse);

    expect(preflight).toMatchObject({ flow_id: flowId, phase: "revisao", read_only: true, persisted: false });
    expect(preflight.already_satisfied).toEqual(expect.arrayContaining(["test_executed", "evidence"]));
    expect(preflight.missing).toEqual(expect.arrayContaining(["diff_reviewed", "barata_scan"]));
    expect(after).toEqual(before);
    expect(evidenceReceipt).toMatchObject({ action: "evidence_add", flow_id: flowId });
    expect(evidenceReceipt).not.toHaveProperty("evidence");
    expect(advanceReceipt).toMatchObject({ action: "goal_advance", flow_id: flowId, advanced: true });
    expect(advanceReceipt).not.toHaveProperty("status_snapshot");
    expect(JSON.stringify(evidenceResponse).length).toBeLessThanOrEqual(6144);
    expect(JSON.stringify(advanceResponse).length).toBeLessThanOrEqual(6144);
  });

  it("returns valid recall references when goal_advance receives an unknown reference", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Validar erro acionavel de recall MCP");
    const memoryDir = path.join(workspace, ".agents");
    const memoryPath = path.join(memoryDir, "LEMBRANCA.md");
    await mkdir(memoryDir, { recursive: true });
    await writeFile(memoryPath, "- Validar erro acionavel de recall MCP com referencia recuperavel.\n", "utf8");
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Validar erro acionavel de recall MCP",
        idempotency_key: "dex-code:mcp-recall-reference-error",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code"
      }
    });
    const flowId = resultOf(started).flow_id as string;
    await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        provided: {
          context: "ctx",
          risks: ["referencia invalida"],
          scope_in: ["src/flow-engine.ts"],
          scope_out: ["telemetria Graphify"],
          tasks: ["validar erro de recall"],
          done_criteria: ["erro recuperavel lista referencias validas"]
        }
      }
    });

    const longUnknownReference = `bad\r\n${"x".repeat(500)}\u0000.md`;
    const unknownReferences = [
      "invented-memory.md",
      longUnknownReference,
      ...Array.from({ length: 20 }, (_, index) => `unknown-${index}-${"y".repeat(200)}.md`)
    ];
    const rejected = await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        recall_consumption: { references: unknownReferences }
      }
    });
    const error = resultOf(rejected).error as Record<string, any>;

    expect((rejected as { isError?: boolean }).isError).toBe(true);
    expect(error).toMatchObject({
      code: "RECALL_CONSUMPTION_UNKNOWN_REFERENCES",
      recoverable: true,
      details: {
        unknown_references: expect.arrayContaining(["invented-memory.md"]),
        valid_references: expect.arrayContaining([memoryPath])
      },
      next_required_action: {
        type: "retry_goal_advance_with_recalled_reference",
        tool: "goal_advance",
        args: { flow_id: flowId },
        select_from: { references: expect.arrayContaining([memoryPath]) },
        rule: expect.stringContaining("somente referencias realmente abertas e usadas")
      }
    });
    expect(error.code).not.toBe("PPIRTV_TOOL_ERROR");
    expect(error.message).toBe(`RECALL_CONSUMPTION_UNKNOWN_REFERENCES: ${RECALL_ERROR_MAX_REFERENCES} unknown reference(s)`);
    expect(error.message).not.toContain("invented-memory.md");
    expect(error.details.unknown_references).toHaveLength(RECALL_ERROR_MAX_REFERENCES);
    expect(error.details.valid_references.length).toBeLessThanOrEqual(RECALL_ERROR_MAX_REFERENCES);
    for (const reference of [...error.details.unknown_references, ...error.details.valid_references]) {
      expect(reference.length).toBeLessThanOrEqual(RECALL_ERROR_MAX_REFERENCE_LENGTH);
      expect(reference).not.toMatch(/[\u0000-\u001f\u007f]/);
    }
    expect(JSON.stringify(rejected).length).toBeLessThan(12_000);

    const rejectedGraphify = await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        recall_consumption: {
          references: [memoryPath],
          graphify_references: ["invented-graph.md"]
        }
      }
    });
    const graphifyError = resultOf(rejectedGraphify).error as Record<string, any>;

    expect((rejectedGraphify as { isError?: boolean }).isError).toBe(true);
    expect(graphifyError).toMatchObject({
      code: "GRAPHIFY_CONSUMPTION_UNKNOWN_REFERENCES",
      recoverable: true,
      details: {
        unknown_graphify_references: ["invented-graph.md"],
        valid_graphify_references: [],
        valid_references: expect.arrayContaining([memoryPath])
      },
      next_required_action: {
        tool: "goal_advance",
        args: { flow_id: flowId },
        select_from: {
          references: expect.arrayContaining([memoryPath]),
          graphify_references: []
        },
        rule: expect.stringContaining("somente referencias realmente abertas e usadas")
      }
    });
  });

  it("confirms a valid Graphify reference through the public MCP contract", async () => {
    await connectClient({
      PPIRTV_GRAPHIFY_RECALL: "1",
      PPIRTV_GRAPHIFY_COMMAND: process.execPath,
      PPIRTV_GRAPHIFY_TIMEOUT_MS: "5000"
    });
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Confirmar consumo Graphify positivo por MCP");
    const graphDir = path.join(workspace, "graphify-out");
    const graphReference = ".agents/PLAN-TASKS/graphify-positive.md";
    await mkdir(graphDir, { recursive: true });
    await writeFile(path.join(graphDir, "graph.json"), "{}", "utf8");
    await writeFile(
      path.join(workspace, "query"),
      `process.stdout.write("NODE Graphify positive [src=${graphReference} loc=L9 community=test]\\n");\n`,
      "utf8"
    );
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Confirmar consumo Graphify positivo por MCP",
        idempotency_key: "dex-code:mcp-graphify-positive-consumption",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code"
      }
    });
    const flowId = resultOf(started).flow_id as string;
    const recalled = resultOf(await client!.callTool({
      name: "goal_status",
      arguments: { flow_id: flowId, detail: "full" }
    }));
    expect(recalled.librarian_status).toMatchObject({
      recall_executed: true,
      consumption_confirmed: false,
      graphify: {
        status: "recalled",
        recall_executed: true,
        consumption_confirmed: false
      }
    });

    await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        provided: {
          context: "ctx",
          risks: ["recall nao confirmado"],
          scope_in: ["Graphify MCP"],
          scope_out: ["telemetria de progresso"],
          tasks: ["confirmar referencia Graphify"],
          done_criteria: ["consumo confirmado no ledger"]
        }
      }
    });
    const consumed = resultOf(await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        provided: {},
        recall_consumption: {
          references: [graphReference],
          graphify_references: [graphReference],
          note: "Referencia Graphify aberta e usada no gate atual."
        },
        detail: "full"
      }
    }));
    expect(consumed).toMatchObject({
      blocked: true,
      recall_consumption: {
        references: [graphReference],
        graphify_references: [graphReference],
        consumption_confirmed: true,
        graphify_consumption_confirmed: true
      },
      status_snapshot: {
        librarian_status: {
          consumption_confirmed: true,
          graphify: { consumption_confirmed: true }
        }
      }
    });

    const repeated = resultOf(await client!.callTool({
      name: "goal_advance",
      arguments: {
        flow_id: flowId,
        provided: {},
        recall_consumption: {
          references: [graphReference],
          graphify_references: [graphReference],
          note: "Retry da mesma referencia Graphify."
        }
      }
    }));
    expect(repeated.recall_consumption).toMatchObject({ reused: true });
    const ledger = await client!.readResource({ uri: `ppirtv://flow/${flowId}/ledger` });
    const ledgerText = (ledger.contents[0] as { text: string }).text ?? "";
    const ledgerEvents = JSON.parse(ledgerText) as Array<Record<string, unknown>>;
    expect(ledgerEvents.filter((event) => event.type === "memory_recall_consumed")).toHaveLength(1);
  });

  it("streams bounded Graphify progress into ledger and lean visual surfaces", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Transmitir progresso Graphify por MCP");
    const started = resultOf(await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Transmitir progresso Graphify por MCP",
        idempotency_key: "dex-code:mcp-graphify-progress",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code"
      }
    }));
    const flowId = started.flow_id as string;
    const before = resultOf(await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId } }));
    const progress = async (current: number, status: "running" | "completed", eventKey = `chunk-count-${current}`) =>
      resultOf(await client!.callTool({
        name: "goal_progress_record",
        arguments: {
          flow_id: flowId,
          event_key: eventKey,
          source: "graphify",
          operation: "deep-extract",
          stage: status === "completed" ? "completed" : "chunks",
          current,
          total: 4,
          status,
          message: status === "completed" ? "Graphify deep completed" : `Graphify chunk completion ${current}/4`
        }
      }));

    const first = await progress(1, "running");
    const duplicate = await progress(1, "running");
    const second = await progress(2, "running");
    const outOfOrderResponse = await client!.callTool({
      name: "goal_progress_record",
      arguments: {
        flow_id: flowId,
        event_key: "chunk-count-regressed",
        source: "graphify",
        operation: "deep-extract",
        stage: "chunks",
        current: 1,
        total: 4,
        status: "running"
      }
    });
    const outOfOrder = resultOf(outOfOrderResponse).error as Record<string, any>;
    const sensitiveResponse = await client!.callTool({
      name: "goal_progress_record",
      arguments: {
        flow_id: flowId,
        event_key: "sensitive-progress",
        source: "graphify",
        operation: "deep-extract",
        stage: "chunks",
        current: 3,
        total: 4,
        status: "running",
        message: "Authorization: Bearer abcdefghijklmnop"
      }
    });
    const sensitive = resultOf(sensitiveResponse).error as Record<string, any>;
    const third = await progress(3, "running");
    const completed = await progress(4, "completed");

    expect(first).toMatchObject({ recorded: true, progress_event: { current: 1, percent: 25 } });
    expect(duplicate).toMatchObject({ recorded: false, reused: true, reason: "event_key_reused" });
    expect(second).toMatchObject({ recorded: true, progress_event: { current: 2, percent: 50 } });
    expect((outOfOrderResponse as { isError?: boolean }).isError).toBe(true);
    expect(outOfOrder).toMatchObject({
      code: "PROGRESS_OUT_OF_ORDER",
      recoverable: true,
      details: { latest_current: 2, received_current: 1 },
      next_required_action: { tool: "goal_progress_record", args: { flow_id: flowId } }
    });
    expect((sensitiveResponse as { isError?: boolean }).isError).toBe(true);
    expect(sensitive).toMatchObject({ code: "SENSITIVE_CONTENT_BLOCKED", recoverable: false });
    expect(third).toMatchObject({ recorded: true, progress_event: { current: 3, percent: 75 } });
    expect(completed).toMatchObject({ recorded: true, progress_event: { current: 4, percent: 100, status: "completed" } });
    // Lean-bound guard, not an exact-size contract: flow_id embeds the store
    // COUNTER (see the checkout it: flow_<ts17>_<count4+>_<seq3>; width grows
    // with total flows — the original "server PID" wording was inherited and
    // wrong, corrected by the #14 adversarial review; the 5122 stash-probe
    // failure of 2026-10-13 was this same identifier width). Echoed in more
    // than one field; the budget leaves identifier-width headroom while
    // still failing unbounded growth.
    expect(JSON.stringify(completed).length).toBeLessThan(5500);

    const status = resultOf(await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId } }));
    const checklist = resultOf(await client!.callTool({ name: "checklist_render", arguments: { flow_id: flowId } }));
    const checkout = resultOf(await client!.callTool({ name: "ppirtv_checkout", arguments: { flow_id: flowId } }));
    expect(status.blockers).toEqual(before.blockers);
    expect(status.work_progress).toMatchObject({
      event_count: 4,
      operations_count: 1,
      last: { source: "graphify", operation: "deep-extract", current: 4, total: 4, status: "completed" }
    });
    expect((status.display as Record<string, unknown>).work_progress).toEqual(status.work_progress);
    expect(checklist.work_progress).toEqual(status.work_progress);
    expect((checklist.display as Record<string, unknown>).work_progress).toEqual(status.work_progress);
    expect(checkout.work_progress).toEqual(status.work_progress);
    expect(status.evidence_count).toBe(before.evidence_count);

    const ledger = await client!.readResource({ uri: `ppirtv://flow/${flowId}/ledger` });
    const ledgerEvents = JSON.parse((ledger.contents[0] as { text: string }).text ?? "[]") as Array<Record<string, any>>;
    const progressEvents = ledgerEvents.filter((event) => event.type === "work_progress_recorded");
    expect(progressEvents).toHaveLength(4);
    expect(progressEvents.map((event) => event.data.current)).toEqual([1, 2, 3, 4]);
    expect((ledger.contents[0] as { text: string }).text).not.toContain("Authorization");
    expect((ledger.contents[0] as { text: string }).text).not.toContain("abcdefghijklmnop");
    expect(ledgerEvents.some((event) => event.type === "evidence_attached" && event.data.title === "Graphify deep completed")).toBe(false);
  });

  it("exposes mm_memory_mining and writes valid candidates through MCP", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Auditar memoria por MCP");
    const envelope = {
      workspace,
      spt_path: sptPath,
      objective: "Auditar memoria por MCP",
      idempotency_key: "dex-code:mcp-mm-memory-mining-001",
      evidence_required: true,
      required_evidence: ["vitest"],
      requested_verdict_policy: "evidence_required",
      source: "dex-code"
    };

    const started = await client!.callTool({ name: "goal_start", arguments: envelope });
    const flowId = resultOf(started).flow_id as string;
    const opened = await client!.callTool({
      name: "goal_meeting_open",
      arguments: { flow_id: flowId, type: "divergent", question: "Qual memoria deve ser minerada?" }
    });
    await client!.callTool({
      name: "goal_meeting_close",
      arguments: {
        flow_id: flowId,
        meeting_id: resultOf(opened).meeting_id,
        participants_present: ["chato", "questionador", "reuniao", "validador-pronto"],
        decision: "Garimpo de memoria fechado pelo fluxo novo.",
        satisfies_blockers: ["required_cooperation"],
        parking_lot: ["Ponto cego Delphi DUnitX standalone vs provider precisa virar memoria reutilizavel."]
      }
    });
    const mined = await client!.callTool({ name: "mm_memory_mining", arguments: { flow_id: flowId } });
    const status = await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId, detail: "full" } });
    const lembranca = await readFile(path.join(tempRoot, "memories", "temas", "delphi", "LEMBRANCA.md"), "utf8");
    const memoria = await readFile(path.join(tempRoot, "memories", "temas", "delphi", "MEMORIA.md"), "utf8");

    expect(resultOf(mined).write_policy).toBe("auto_write");
    expect(resultOf(mined).blocked_verdict).toBe(false);
    expect(resultOf(mined).written).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          files: expect.arrayContaining([
            path.join(tempRoot, "memories", "temas", "delphi", "LEMBRANCA.md"),
            path.join(tempRoot, "memories", "temas", "delphi", "MEMORIA.md")
          ])
        })
      ])
    );
    expect(resultOf(status).goal_learning_links).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          garimpo_vinculado: expect.objectContaining({ promovido_para_gold_mining: true })
        })
      ])
    );
    expect(lembranca).toContain("DUnitX standalone");
    expect(memoria).toContain("Delphi DUnitX standalone");
  });

  // Opt-in real dex-memoria integration: kept OUT of CI by owner decision
  // (2026-12-06, ISSUE-LOCAL-0046 L1) — enabling command and rationale live in
  // docs/guides/testes-integracao-dex-memoria.md (these are the "4 skipped").
  it.runIf(Boolean(process.env.PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT && process.env.PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT))(
    "writes an explicit everyday V2 project memory on the first clean MCP call without internal directives",
    async () => {
      const workspace = path.join(tempRoot, "mcp-workspace");
      await connectClient({
        PPIRTV_MEMORY_WRITER_PROFILE: "v2",
        PPIRTV_WORKSPACE: workspace,
        PPIRTV_DEX_MEMORIA_CANONICAL_ROOT: process.env.PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT!,
        PPIRTV_DEX_MEMORIA_V2_ENTRYPOINT: process.env.PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT!
      });
      const sptPath = await writeFakeSpt(mcpWorkspace, "Gravar aprendizado local cotidiano pela Memória V2");
      const started = await client!.callTool({
        name: "goal_start",
        arguments: {
          workspace: mcpWorkspace,
          spt_path: sptPath,
          objective: "Gravar aprendizado local cotidiano pela Memória V2",
          idempotency_key: "ppirtv:mcp-v2-everyday-first-attempt-001",
          evidence_required: true,
          required_evidence: ["mcp-clean-first-attempt"],
          requested_verdict_policy: "evidence_required",
          source: "mcp-clean-test"
        }
      });
      const flowId = resultOf(started).flow_id as string;
      const opened = await client!.callTool({
        name: "goal_meeting_open",
        arguments: { flow_id: flowId, type: "divergent", question: "Qual aprendizado confirmado precisa ser lembrado?" }
      });
      await client!.callTool({
        name: "goal_meeting_close",
        arguments: {
          flow_id: flowId,
          meeting_id: resultOf(opened).meeting_id,
          participants_present: ["chato", "questionador", "reuniao", "validador-pronto"],
          decision: "Memória local deste projeto: sempre confirmar o workspace antes da escrita.",
          satisfies_blockers: ["required_cooperation"]
        }
      });

      const mined = await client!.callTool({ name: "mm_memory_mining", arguments: { flow_id: flowId } });
      const result = resultOf(mined);
      const written = result.written as Array<{ candidate_id: string; files: string[] }>;

      expect((mined as { isError?: boolean }).isError, JSON.stringify(mined)).not.toBe(true);
      expect(result).toMatchObject({
        memory_profile: "v2",
        v2_status: "complete",
        blocked_verdict: false,
        unclassified: 0,
        written_count: 1,
        candidates: [{ destinations: [{ scope: "project" }] }],
        v2_receipts: [{ implementation_version: "v2", status: "COMMITTED" }]
      });
      expect(written).toHaveLength(1);
      expect(written[0]!.files).toHaveLength(2);
      for (const file of written[0]!.files) {
        expect(path.relative(path.join(mcpWorkspace, ".agents"), file)).not.toMatch(/^\.\.(?:[\\/]|$)/);
        await expect(access(file)).resolves.toBeUndefined();
      }
    },
    30_000
  );

  // Opt-in real dex-memoria integration: kept OUT of CI by owner decision
  // (2026-12-06, ISSUE-LOCAL-0046 L1) — enabling command and rationale live in
  // docs/guides/testes-integracao-dex-memoria.md (these are the "4 skipped").
  it.runIf(Boolean(process.env.PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT && process.env.PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT))(
    "mm_memory_candidate_resolve promotes an ordinary unresolved V2 candidate to COMMITTED over MCP stdio",
    async () => {
      const workspace = path.join(tempRoot, "mcp-workspace");
      await connectClient({
        PPIRTV_MEMORY_WRITER_PROFILE: "v2",
        PPIRTV_WORKSPACE: workspace,
        PPIRTV_DEX_MEMORIA_CANONICAL_ROOT: process.env.PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT!,
        PPIRTV_DEX_MEMORIA_V2_ENTRYPOINT: process.env.PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT!
      });
      const sptPath = await writeFakeSpt(mcpWorkspace, "Promover candidato V2 cotidiano pelo contrato MCP público");
      const started = resultOf(await client!.callTool({
        name: "goal_start",
        arguments: {
          workspace: mcpWorkspace,
          spt_path: sptPath,
          objective: "Promover candidato V2 cotidiano pelo contrato MCP público",
          idempotency_key: "ppirtv:mcp-v2-public-resolve-001",
          evidence_required: true,
          required_evidence: ["mcp-public-resolve"],
          requested_verdict_policy: "evidence_required",
          source: "mcp-public-resolve-test"
        }
      }));
      const flowId = started.flow_id as string;
      const opened = resultOf(await client!.callTool({
        name: "goal_meeting_open",
        arguments: { flow_id: flowId, type: "divergent", question: "Qual aprendizado precisa de destino explícito?" }
      }));
      await client!.callTool({
        name: "goal_meeting_close",
        arguments: {
          flow_id: flowId,
          meeting_id: opened.meeting_id,
          participants_present: ["chato", "questionador", "reuniao", "validador-pronto"],
          decision: "Conhecimento operacional que ainda precisa de destino humano.",
          satisfies_blockers: ["required_cooperation"]
        }
      });

      const mined = resultOf(await client!.callTool({
        name: "mm_memory_mining",
        arguments: { flow_id: flowId }
      }));
      const candidate = (mined.candidates as Array<Record<string, unknown>>)
        .find((item) => item.classification_status === "unresolved")!;
      const resolutionArguments = {
        flow_id: flowId,
        candidate_ids: [candidate.candidate_id],
        action: "promote",
        target_scope: "projeto",
        density: "light",
        tags: ["#ppirtv/mcp-public-resolve"],
        rationale: "Aprendizado aprovado para a memória local de teste."
      };
      const promoted = resultOf(await client!.callTool({
        name: "mm_memory_candidate_resolve",
        arguments: resolutionArguments
      }));
      const repeated = resultOf(await client!.callTool({
        name: "mm_memory_candidate_resolve",
        arguments: resolutionArguments
      }));

      expect(promoted).toMatchObject({
        application_status: "applied",
        memory_mining: {
          blocked_verdict: false,
          written_count: 1,
          v2_receipts: [expect.objectContaining({ status: "COMMITTED" })]
        }
      });
      const promotedWritten = ((promoted.memory_mining as Record<string, unknown>).written) as Array<{ candidate_id: string; files: string[] }>;
      expect(promotedWritten).toHaveLength(1);
      for (const file of promotedWritten[0]!.files) {
        expect(path.relative(path.join(mcpWorkspace, ".agents"), file)).not.toMatch(/^\.\.(?:[\\/]|$)/);
        await expect(access(file)).resolves.toBeUndefined();
      }
      expect(repeated).toMatchObject({
        application_status: "applied",
        memory_mining: {
          candidate_resolutions: [expect.objectContaining({ candidate_id: candidate.candidate_id })],
          v2_receipts: [{
            route_receipts: {
              project: expect.objectContaining({ deduplicated: true })
            }
          }]
        }
      });
    },
    30_000
  );

  it("does not ask MCP clients to resolve candidate_ids after empty auto_write memory mining", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Validar memoria L1/L2 obrigatoria sem pepita mineravel por MCP");
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Validar memoria L1/L2 obrigatoria sem pepita mineravel por MCP",
        idempotency_key: "dex-code:mcp-empty-memory-mining-001",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code"
      }
    });
    const flowId = resultOf(started).flow_id as string;

    const statusBefore = await client!.callTool({ name: "goal_status", arguments: { flow_id: flowId } });
    expect(resultOf(statusBefore).blockers as string[]).toContain("memory_required_but_empty");

    const mined = await client!.callTool({ name: "mm_memory_mining", arguments: { flow_id: flowId } });
    expect(resultOf(mined)).toMatchObject({
      write_policy: "auto_write",
      candidates: [],
      written: [],
      memory_required_but_empty: false,
      blocked_verdict: false
    });

    const checkout = await client!.callTool({ name: "ppirtv_checkout", arguments: { flow_id: flowId, detail: "full" } });
    const checkoutResult = resultOf(checkout);
    const memoryAccountability = checkoutResult.memory_accountability as Record<string, unknown>;
    const nestedCheckout = checkoutResult.ppirtv_checkout as Record<string, unknown>;
    const nestedMemoryMining = nestedCheckout.memory_mining as Record<string, unknown>;
    const checkoutJson = JSON.stringify(resultOf(checkout));

    expect((checkout as { isError?: boolean }).isError).not.toBe(true);
    expect(checkoutResult.blockers as string[]).not.toContain("memory_required_but_empty");
    expect(memoryAccountability.memory_required_but_empty).toBe(false);
    expect(nestedMemoryMining.memory_required_but_empty).toBe(false);
    expect(checkoutJson).not.toContain("memory_mining_blocked_verdict");
    expect(checkoutJson).not.toContain("mm_memory_candidate_resolve");
    expect(checkoutJson).not.toContain("<candidate_id>");
    expect(checkoutJson).toContain("nenhum candidato");
  });

  it("enforces mm_memory_mining auto_classify and weak parking rules through MCP", async () => {
    await connectClient();
    const created = await client!.callTool({
      name: "flow_create",
      arguments: {
        goal: "Weak parking MCP",
        context: "ctx",
        risks: ["risco"],
        uncertainties: ["lacuna"]
      }
    });
    const flowId = resultOf(created).flow_id as string;
    const opened = await client!.callTool({
      name: "meeting_open",
      arguments: { flow_id: flowId, type: "divergent", question: "O que ficou fraco?" }
    });
    await client!.callTool({
      name: "meeting_record",
      arguments: {
        meeting_id: resultOf(opened).meeting_id,
        parking_lot: ["Quando contrato MCP falhar, validar gate antes do veredito."]
      }
    });

    const invalidAutoWrite = await client!.callTool({
      name: "mm_memory_mining",
      arguments: { flow_id: flowId, auto_classify: false, write_policy: "auto_write" }
    });
    expect((invalidAutoWrite as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(invalidAutoWrite)).toContain("AUTO_CLASSIFY_DISABLED_AUTO_WRITE");

    const skipped = await client!.callTool({
      name: "mm_memory_mining",
      arguments: { flow_id: flowId, auto_classify: false, write_policy: "classify_only" }
    });
    const mined = await client!.callTool({ name: "mm_memory_mining", arguments: { flow_id: flowId } });

    expect(resultOf(skipped)).toMatchObject({ auto_classify: false, classification_skipped: true, candidates: [], written: [] });
    expect(resultOf(mined).written).toEqual([]);
    expect(resultOf(mined).candidates).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "parking_lot",
          scope: "ledger_only",
          score: expect.objectContaining({ evidencia: 0 })
        })
      ])
    );
  });

  it("returns structured MCP error envelopes without removing human-readable text", async () => {
    await connectClient();

    const missingGoal = await client!.callTool({ name: "goal_status", arguments: {} });
    expect((missingGoal as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(missingGoal)).toContain("flow_id or idempotency_key is required");
    expect(resultOf(missingGoal).error).toMatchObject({
      code: "GOAL_NAO_ATIVO",
      recoverable: true,
      next_required_action: {
        tool: "goal_start"
      },
      contract_source: "docs/contracts/GOAL_SPT_CANONICAL_CONTRACT.md"
    });

    const commonFlow = await client!.callTool({
      name: "flow_create",
      arguments: {
        goal: "Flow comum sem GOAL oficial",
        context: "nao deve aceitar goal_gate_check antes de goal_start",
        risks: ["comecar pelo meio"]
      }
    });
    const commonFlowId = resultOf(commonFlow).flow_id as string;
    const gateWithoutGoal = await client!.callTool({
      name: "goal_gate_check",
      arguments: { flow_id: commonFlowId }
    });
    expect((gateWithoutGoal as { isError?: boolean }).isError).toBe(true);
    expect(resultOf(gateWithoutGoal).error).toMatchObject({
      code: "GOAL_NAO_ATIVO",
      recoverable: true,
      next_required_action: {
        type: "goal_start_required",
        tool: "goal_start",
        required_tool_sequence: [
          { order: 1, tool: "spt_validate" },
          { order: 2, tool: "goal_start", args: { flow_id: commonFlowId } }
        ]
      }
    });
    const resumeWithoutGoal = await client!.callTool({
      name: "goal_resume",
      arguments: { flow_id: commonFlowId, note: "nao deve retomar flow comum" }
    });
    expect((resumeWithoutGoal as { isError?: boolean }).isError).toBe(true);
    expect(resultOf(resumeWithoutGoal).error).toMatchObject({
      code: "GOAL_NAO_ATIVO",
      recoverable: true,
      next_required_action: {
        type: "goal_start_required",
        tool: "goal_start",
        required_tool_sequence: [
          { order: 1, tool: "spt_validate" },
          { order: 2, tool: "goal_start", args: { flow_id: commonFlowId } }
        ]
      }
    });

    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace, "Validar envelope de erro MCP");
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Validar envelope de erro MCP",
        idempotency_key: "dex-code:mcp-error-envelope",
        evidence_required: true,
        required_evidence: ["vitest"],
        requested_verdict_policy: "evidence_required",
        source: "dex-code"
      }
    });
    const flowId = resultOf(started).flow_id as string;
    const missingEvidence = await client!.callTool({
      name: "goal_verdict",
      arguments: {
        flow_id: flowId,
        status: "pronto",
        rationale: "Tentativa positiva sem evidencia",
        next_step: "anexar evidencia antes de tentar novamente"
      }
    });
    expect((missingEvidence as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(missingEvidence)).toContain("goal_verdict requires traceable evidence_ids");
    expect(resultOf(missingEvidence).error).toMatchObject({
      code: "EVIDENCIA_AUSENTE",
      recoverable: true,
      next_required_action: {
        tool: "evidence_add"
      }
    });
    // BUG 4: o envelope EVIDENCIA_AUSENTE precisa informar o flow_id e o que
    // falta, para o consumidor saber exatamente quais args passar em
    // evidence_add, em vez de adivinhar.
    expect((resultOf(missingEvidence).error as Record<string, unknown>).next_required_action).toMatchObject({
      args: { flow_id: flowId }
    });

    const bookToSkillEvidence = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        kind: "note",
        title: "book-to-skill entrypoint repair",
        uri: String.raw`C:\CodexProjetos\book-to-skill\.ppirtv\evidence\batch-1-entrypoint-repair.md`,
        content: "technical-book-to-skill-memory-routes validated without secret payload",
        note: "skill_entrypoint_repair_validated_without_secret_payload",
        satisfies: ["vitest"]
      }
    });
    expect((bookToSkillEvidence as { isError?: boolean }).isError).not.toBe(true);
    expect(resultOf(bookToSkillEvidence).evidence_id).toMatch(/^evd_/);

    const evidence = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        kind: "note",
        title: "validacao estruturada",
        content: "validadores externos verdes e L1/L2 confirmados por finder"
      }
    });
    const meeting = await client!.callTool({
      name: "goal_meeting_open",
      arguments: {
        flow_id: flowId,
        kind: "divergente",
        participants_required: ["chato", "questionador", "reuniao", "garimpeiro", "dex-memoria", "validador-pronto"],
        question: "Memoria externa validada resolve memoria canonica do flow?"
      }
    });
    await client!.callTool({
      name: "goal_meeting_close",
      arguments: {
        flow_id: flowId,
        meeting_id: resultOf(meeting).meeting_id,
        participants_present: ["chato", "questionador", "reuniao", "garimpeiro", "dex-memoria", "validador-pronto"],
        decision: "Ainda precisa de mm_memory_mining canonico no flow.",
        satisfies_blockers: ["required_cooperation"]
      }
    });
    const memoryBlocked = await client!.callTool({
      name: "goal_verdict",
      arguments: {
        flow_id: flowId,
        status: "pronto_com_ressalvas",
        rationale: "Memoria L1/L2 externa validada fora do PPIRTV.",
        evidence_ids: [resultOf(evidence).evidence_id],
        meeting_id: resultOf(meeting).meeting_id,
        residual_risks: ["memoria L1/L2 externa validada sem mm_memory_mining canonico"],
        next_step: "rodar mm_memory_mining agora"
      }
    });
    expect((memoryBlocked as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(memoryBlocked)).toContain("memory_required_but_empty");
    expect(resultOf(memoryBlocked).error).toMatchObject({
      code: "PPIRTV_FISCAL_BLOCKED",
      recoverable: true,
      next_required_action: {
        type: "run_memory_mining",
        tool: "mm_memory_mining"
      }
    });
    const memoryAction = (resultOf(memoryBlocked).error as Record<string, unknown>).next_required_action as Record<string, unknown>;
    const memorySequence = memoryAction.required_tool_sequence as Array<{ args?: Record<string, unknown> }>;
    expect(memorySequence[0]?.args?.flow_id).toBe(flowId);
    expect(memorySequence[1]?.args?.flow_id).toBe(flowId);

    const secretBlocked = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        title: "secret evidence",
        content: "Authorization: Bearer abcdefghijklmnop"
      }
    });
    expect((secretBlocked as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(secretBlocked)).not.toContain("abcdefghijklmnop");
    expect(resultOf(secretBlocked).error).toMatchObject({
      code: "SENSITIVE_CONTENT_BLOCKED",
      recoverable: false
    });

    const patValue = "ghp_abcdefghijklmnop1234567890";
    const patBlocked = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        title: "github pat evidence",
        content: patValue
      }
    });
    expect((patBlocked as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(patBlocked)).not.toContain(patValue);
    expect(resultOf(patBlocked).error).toMatchObject({
      code: "SENSITIVE_CONTENT_BLOCKED",
      recoverable: false
    });

    const fineGrainedPatValue = "github_pat_abcdefghijklmnopqrstuvwxyz1234567890_ABCD";
    const fineGrainedPatBlocked = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        title: "github fine-grained pat evidence",
        content: fineGrainedPatValue
      }
    });
    expect((fineGrainedPatBlocked as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(fineGrainedPatBlocked)).not.toContain(fineGrainedPatValue);
    expect(resultOf(fineGrainedPatBlocked).error).toMatchObject({
      code: "SENSITIVE_CONTENT_BLOCKED",
      recoverable: false
    });

    const projectTokenValue = "sk-proj-abcdefghijklmnopqrstuvwxyz1234567890";
    const projectTokenBlocked = await client!.callTool({
      name: "evidence_add",
      arguments: {
        flow_id: flowId,
        title: "openai project token evidence",
        content: projectTokenValue
      }
    });
    expect((projectTokenBlocked as { isError?: boolean }).isError).toBe(true);
    expect(JSON.stringify(projectTokenBlocked)).not.toContain(projectTokenValue);
    expect(resultOf(projectTokenBlocked).error).toMatchObject({
      code: "SENSITIVE_CONTENT_BLOCKED",
      recoverable: false
    });
  });

  it("returns actionable MCP contracts for invalid meeting lifecycle operations", async () => {
    await connectClient();
    const workspace = mcpWorkspace;
    const sptPath = await writeFakeSpt(workspace);
    const started = await client!.callTool({
      name: "goal_start",
      arguments: {
        workspace,
        spt_path: sptPath,
        objective: "Auditar ponte GOAL/SPT por MCP",
        idempotency_key: "mcp-meeting-errors",
        evidence_required: true,
        required_evidence: [],
        requested_verdict_policy: "evidence_required",
        source: "meeting-errors-test",
        mode: "full"
      }
    });
    const flowId = resultOf(started).flow_id as string;
    const opened = await client!.callTool({
      name: "goal_meeting_open",
      arguments: { flow_id: flowId, kind: "decisao", question: "Como fechar?" }
    });
    const meetingId = resultOf(opened).meeting_id as string;

    const openConsumption = await client!.callTool({
      name: "goal_verdict",
      arguments: {
        flow_id: flowId,
        status: "nao_pronto",
        rationale: "Reuniao ainda aberta.",
        evidence_ids: [],
        residual_risks: ["aberta"],
        meeting_id: meetingId,
        next_step: "fechar reuniao"
      }
    });
    expect(resultOf(openConsumption).error).toMatchObject({
      code: "MEETING_NOT_CLOSED",
      recoverable: true,
      next_required_action: { tool: "goal_meeting_close" }
    });

    const wrongOwner = await client!.callTool({
      name: "goal_meeting_close",
      arguments: { flow_id: flowId, meeting_id: meetingId, decision: "Review pertence ao owner correto.", satisfies_blockers: ["review_required"] }
    });
    expect(resultOf(wrongOwner).error).toMatchObject({
      code: "MEETING_BLOCKER_NOT_OWNED",
      recoverable: true,
      next_required_action: { tool: "evidence_add" }
    });

    await client!.callTool({
      name: "goal_meeting_close",
      arguments: { flow_id: flowId, meeting_id: meetingId, decision: "Resultado congelado." }
    });
    const repeatedClose = await client!.callTool({
      name: "goal_meeting_close",
      arguments: { flow_id: flowId, meeting_id: meetingId, decision: "Outro resultado." }
    });
    expect(resultOf(repeatedClose).error).toMatchObject({
      code: "MEETING_ALREADY_CLOSED",
      recoverable: true,
      next_required_action: { type: "use_frozen_meeting_result", tool: "goal_status" }
    });
  });

  it("stops mm_pipeline_run over MCP until memoria-viva is attested", async () => {
    await connectClient();
    const pipeline = Array.from({ length: 5 }, (_, index) => validPipelineItem(`MCP pipeline item ${index + 1}`));

    const response = await client!.callTool({
      name: "mm_pipeline_run",
      arguments: {
        pipeline,
        stop_on_failure: true,
        auto_memory_mining: false
      }
    });
    const result = resultOf(response);
    const flows = result.flows as Array<Record<string, unknown>>;
    const firstFlowId = flows[0].flow_id as string;
    const resource = await client!.readResource({ uri: `ppirtv://flow/${firstFlowId}/ledger` });
    const ledgerText = (resource.contents[0] as { text: string }).text ?? "";

    expect(result.pipeline_id).toMatch(/^pipe_/);
    expect(result).toMatchObject({
      total: 5,
      completed: 0,
      failed: 1,
      pending: 4,
      stop_on_failure: true,
      auto_memory_mining: false
    });
    expect(flows).toHaveLength(5);
    expect(flows[0]).toMatchObject({ status: "bloqueado" });
    expect(String(flows[0].blocker)).toContain("memoria_viva_reconciled");
    expect(flows.slice(1).every((flow) => flow.status === "pending")).toBe(true);
    expect(ledgerText).toContain("pipeline_item_started");
    expect(ledgerText).toContain("pipeline_item_blocked");
    expect(ledgerText).not.toContain("pipeline_item_completed");
    expect(ledgerText).toContain("verdict_recorded");
  });

  it("keeps mm_pipeline_run ids unique and mines memory after verdict over MCP", async () => {
    await connectClient();
    const first = resultOf(
      await client!.callTool({
        name: "mm_pipeline_run",
        arguments: { pipeline: [validPipelineItem("MCP rapid pipeline A")], auto_memory_mining: false }
      })
    );
    const second = resultOf(
      await client!.callTool({
        name: "mm_pipeline_run",
        arguments: { pipeline: [validPipelineItem("MCP rapid pipeline B")], auto_memory_mining: false }
      })
    );

    expect(first.pipeline_id).not.toBe(second.pipeline_id);

    const mined = resultOf(
      await client!.callTool({
        name: "mm_pipeline_run",
        arguments: {
          pipeline: [
            {
              ...validPipelineItem("MCP pipeline verdict mining"),
              verdict_gold_mining: ["Ponto cego Delphi DUnitX standalone vs provider vindo do veredito MCP."]
            }
          ],
          auto_memory_mining: true
        }
      })
    );
    const flow = (mined.flows as Array<Record<string, unknown>>)[0];
    const ledger = await client!.readResource({ uri: `ppirtv://flow/${flow.flow_id}/ledger` });
    const ledgerText = (ledger.contents[0] as { text: string }).text ?? "";
    const memoryText = await readFile(path.join(tempRoot, "memories", "temas", "delphi", "MEMORIA.md"), "utf8");

    expect(flow).toMatchObject({ status: "bloqueado" });
    expect(String(flow.blocker)).toContain("memoria_viva_reconciled");
    expect(ledgerText.indexOf("verdict_recorded")).toBeLessThan(ledgerText.indexOf("memory_mined"));
    expect(memoryText).toContain("Delphi DUnitX standalone");
  });


  it("returns missing, next and back_to when gate blocks an advance", async () => {
    await connectClient();
    const created = await client!.callTool({ name: "flow_create", arguments: { goal: "Gate block" } });
    const flowId = resultOf(created).flow_id as string;

    const advanced = await client!.callTool({ name: "flow_advance", arguments: { flow_id: flowId } });
    const result = resultOf(advanced);

    expect(result.advanced).toBe(false);
    expect(result.missing).toEqual(["context", "risks", "uncertainties"]);
    expect(result.next).toBe("complete_gate_pensamentos");
    expect(result.back_to).toBeNull();
    expect((result.aliases as Record<string, unknown>).faltando).toEqual(result.missing);
    expect((result.aliases as Record<string, unknown>).proximo).toBe(result.next);
    expect((result.aliases as Record<string, unknown>).voltar_para).toBe(result.back_to);
    expect(((result.display as Record<string, unknown>).active_credits as unknown[])).toEqual([]);
    expect(((result.suggested_cooperation as Array<Record<string, unknown>>)[0].material)).toBe(false);
  });

  it("returns only the current phase by default and the canonical workflow only on explicit full detail", async () => {
    await connectClient();
    const created = await client!.callTool({
      name: "flow_create",
      arguments: {
        goal: "Checklist visual MCP",
        context: "ctx",
        risks: ["risco"],
        uncertainties: ["lacuna"]
      }
    });
    const flowId = resultOf(created).flow_id as string;

    const checklist = await client!.callTool({ name: "checklist_render", arguments: { flow_id: flowId } });
    const result = resultOf(checklist);
    const display = result.display as Record<string, unknown>;

    expect(result.markdown).toBeUndefined();
    expect(Array.isArray(result.items)).toBe(true);
    expect(result.operational_principles).toBeUndefined();
    expect(result.ready_definition).toBeUndefined();
    expect(result.gate_final_output).toBeUndefined();
    expect(result.final_report_model).toBeUndefined();
    expect(Array.isArray(result.blockers)).toBe(true);
    expect(result.next_step).toBeDefined();
    expect(display.phase_label).toBe("Pensamentos");
    expect(display.phase_emoji).toBe("🧠");
    expect(Array.isArray(display.checklist_visual)).toBe(true);
    expect(result.default_workflow).toBeUndefined();
    // Issue #14 / EST-20261013-BUDGETS-5120-PID margin characterization with
    // a CONTROLLED WIDE id (same lean-bound rationale as the 5500 precedent
    // at goal_advance, including the rite to raise a ceiling). Width driver
    // is the flow_id COUNTER (see the checkout it above for the full note).
    // Exercise the wide id on the real payload: every flow_id echo gains +2
    // chars (count 4→6 digits) and the projected payload must still fit the
    // STRICT 5120 budget; if it fails, the reproduction is in hand.
    const displayPayload = JSON.stringify(result);
    const displayEchoes = displayPayload.split(flowId).length - 1;
    const displayProjected = displayPayload.split(flowId).join(`${flowId}99`).length;
    expect(displayEchoes).toBeGreaterThanOrEqual(1);
    expect(displayPayload.length).toBeLessThan(5120);
    expect(displayProjected).toBeLessThan(5120);

    const fullChecklist = resultOf(await client!.callTool({
      name: "checklist_render",
      arguments: { flow_id: flowId, detail: "full" }
    }));
    expect(fullChecklist.markdown).toContain("Checklist PPIRTV");
    expect(Array.isArray(fullChecklist.operational_principles)).toBe(true);
    expect(Array.isArray(fullChecklist.ready_definition)).toBe(true);
    expect(Array.isArray(fullChecklist.gate_final_output)).toBe(true);
    expect(Array.isArray(fullChecklist.final_report_model)).toBe(true);
    expect((fullChecklist.default_workflow as Record<string, unknown>).short_line).toContain("P🧠 Pensamentos");

    const checklistResource = await client!.readResource({ uri: `ppirtv://flow/${flowId}/checklist` });
    const resourceChecklist = JSON.parse((checklistResource.contents[0] as { text: string }).text ?? "{}") as Record<string, unknown>;
    expect(resourceChecklist.markdown).toContain("Checklist PPIRTV");
    expect(Array.isArray(resourceChecklist.operational_principles)).toBe(true);
    expect((resourceChecklist.default_workflow as Record<string, unknown>).short_line).toContain("P🧠 Pensamentos");
  });

  it("returns useful prompt templates", async () => {
    await connectClient();
    const prompt = await client!.getPrompt({ name: "final-verdict", arguments: { flow_id: "flow_demo" } });
    expect(prompt.messages[0]?.content.type).toBe("text");
    const text = prompt.messages[0]?.content.type === "text" ? prompt.messages[0].content.text : "";
    expect(text).toContain("flow_demo");
    expect(text).toContain("Principios operacionais");
    expect(text).toContain("Modelo de relatorio final PPIRTV");
    expect(text).toContain("Status final: pronto | parcial | bloqueado");
    expect(text).toContain("goal_verdict");
    expect(text).toContain("goal_advance");
    expect(text).toContain("nao conclui sozinho");
    expect(text).toContain("L1");
    expect(text).toContain("PLAN-TASKS");

    const convergentPrompt = await client!.getPrompt({ name: "open-convergent-meeting", arguments: { flow_id: "flow_demo" } });
    const convergentText = convergentPrompt.messages[0]?.content.type === "text" ? convergentPrompt.messages[0].content.text : "";
    expect(convergentText).toContain("prompt de handoff/execucao");
    expect(convergentText).toContain("nao e contrato canonico do PPIRTV");
  });
});

async function connectClient(
  extraEnv: Record<string, string> = {},
  options: { injectLegacyV2Recovery?: boolean } = {}
): Promise<void> {
  const workspace = path.join(tempRoot, "mcp-workspace");
  await mkdir(workspace, { recursive: true });
  mcpWorkspace = await realpath(workspace);
  client = new Client({ name: "ppirtv-test-client", version: "0.1.0" });
  transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(process.cwd(), "dist", "index.js")],
    cwd: workspace,
    env: {
      ...getDefaultEnvironment(),
      PPIRTV_HOME: path.join(workspace, ".ppirtv"),
      DEX_MEMORIA_HOME: path.join(tempRoot, "memories"),
      ...extraEnv
    },
    stderr: "pipe"
  });
  await client.connect(transport);
  // The broad MCP regression corpus intentionally keeps its historical v2
  // fixture. Declare the compatibility route explicitly so these tests do not
  // masquerade as new execution; SPT v3 execution policy has dedicated causal
  // coverage in spt-contract-v3.test.ts.
  if (options.injectLegacyV2Recovery !== false) {
    const callTool = client.callTool.bind(client);
    client.callTool = ((request, ...rest) => {
      if (request.name === "goal_start") {
        request = {
          ...request,
          arguments: {
            ...(request.arguments ?? {}),
            flow_role: (request.arguments as Record<string, unknown> | undefined)?.flow_role ?? "recovery"
          }
        };
      }
      return callTool(request, ...rest);
    }) as typeof client.callTool;
  }
}

function resultOf(response: Awaited<ReturnType<Client["callTool"]>>): Record<string, unknown> {
  return (response as { structuredContent?: { result?: Record<string, unknown> } }).structuredContent?.result ?? {};
}

function validPipelineItem(goal: string): Record<string, unknown> {
  return {
    goal,
    context: "ctx",
    scope_in: [`src/${goal.toLowerCase().replace(/\s+/g, "-")}.ts`],
    scope_out: ["fora do item atual"],
    tasks: ["executar gates PPIRTV"],
    done_criteria: ["flow completo com veredito"],
    expected_evidence: ["evidencia declarada pelo pipeline"],
    evidence: ["pipeline declarou evidencia para este item"]
  };
}

async function writeFakeSpt(workspace: string, objective = "Auditar ponte GOAL/SPT por MCP"): Promise<string> {
  const dir = path.join(workspace, ".agents", "PLAN-TASKS");
  await mkdir(dir, { recursive: true });
  const sptPath = path.join(dir, "2026-05-24-fake-goal-spt.md");
  await writeFile(
    sptPath,
    [
      "---",
      "dex_contract: spt",
      "version: 2",
      "status: EM_TESTE",
      "owner: Teste",
      "date: '2026-05-24'",
      `workspace: ${JSON.stringify(workspace)}`,
      "origin: teste MCP",
      "goal:",
      "  id: fake-mcp-goal-spt",
      "  title: Fake MCP GOAL SPT",
      `  objective: ${objective}`,
      "context: Teste MCP do contrato GOAL/SPT.",
      "problem: Garantir que o servidor MCP exponha e execute o contrato oficial.",
      "decision: Usar SPT v2 e tools oficiais.",
      "scope:",
      "  include:",
      "    - Validar SPT por MCP.",
      "  exclude:",
      "    - Usar tools antigas como substituto silencioso.",
      "spec: Auditar ponte GOAL/SPT por MCP.",
      "plan:",
      "  - Validar SPT.",
      "  - Criar flow.",
      "  - Registrar evidencia.",
      "tasks:",
      "  - Rodar teste MCP.",
      "expected_evidence:",
      "  - vitest.",
      "done_criteria:",
      "  - vitest.",
      "risks:",
      "  - Cliente MCP antigo nao reiniciado.",
      "uncertainties:",
      "  - O objective do envelope pode variar entre testes.",
      "gates:",
      "  - tasks, expected_evidence e done_criteria preenchidos.",
      "validation:",
      "  - vitest.",
      "execution_prompt: |",
      "  /GOAL",
      "  Execute este SPT.",
      "---",
      "# Human MCP notes",
      "",
      "The body is not part of the machine contract."
    ].join("\n"),
    "utf8"
  );
  return sptPath;
}

async function writeV3Spt(workspace: string, objective: string): Promise<string> {
  const dir = path.join(workspace, ".agents", "PLAN-TASKS");
  await mkdir(dir, { recursive: true });
  const sptPath = path.join(dir, "2026-08-01-public-v3-goal-spt.md");
  await writeFile(sptPath, [
    "---",
    "dex_contract: spt",
    "version: 3",
    "status: EM_TESTE",
    "owner: Teste",
    "date: '2026-08-01'",
    `workspace: ${JSON.stringify(workspace)}`,
    "origin: teste MCP causal",
    "goal:",
    "  id: public-mcp-v3",
    "  title: Public MCP v3",
    `  objective: ${objective}`,
    "context: Fixture sintetica da superficie publica.",
    "problem: Recovery implicito pode mascarar a politica de execucao.",
    "decision: Exercitar o default real sem monkeypatch.",
    "scope:",
    "  include: [Validar MCP.]",
    "  exclude: [Alterar produto externo.]",
    "requirements:",
    "  - id: REQ-01",
    "    statement: O flow v3 deve iniciar.",
    "    criteria:",
    "      - id: C-01",
    "        statement: goal_start retorna flow_id.",
    "plan: [Iniciar o flow.]",
    "tasks:",
    "  - id: A-01",
    "    action: Chamar goal_start.",
    "    covers: [REQ-01]",
    "    done_when: [C-01]",
    "    depends_on: []",
    "    evidence_requirements:",
    "      - id: ER-01",
    "        proves: [C-01]",
    "        method: test",
    "        procedure: Observar flow_id no receipt.",
    "        expectation:",
    "          kind: boolean_assertion",
    "          expected: true",
    "closure_gates: [Nenhum para o inicio.]",
    "risks: [Fixture local.]",
    "uncertainties: [Nenhuma.]",
    "gates: [spt_validate execution_eligible.]",
    "validation: [vitest.]",
    "execution_prompt: |",
    "  /GOAL",
    "  Execute esta fixture.",
    "---",
    "# Fixture MCP v3"
  ].join("\n"), "utf8");
  return sptPath;
}
