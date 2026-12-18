import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import path from "node:path";
import { PROMPT_NAMES, RESOURCE_URIS, TOOL_NAMES, gatesTemplate, mcpReference, meetingsTemplate, promptText, resourceText } from "./catalogs.js";
import {
  COMPACT_PHASES,
  GOAL_FLOW_ROLES,
  GOAL_VERDICT_POLICIES,
  MEETING_KINDS,
  MEETING_TYPES,
  MEMORY_CANDIDATE_PROMOTE_SCOPES,
  MEMORY_CANDIDATE_RESOLUTION_ACTIONS,
  MEMORY_WRITE_POLICIES,
  PHASES,
  VERDICTS
} from "./domain.js";
import {
  boundedRecallErrorReferences,
  FlowEngine,
  RecallConsumptionReferenceError,
  WorkProgressContractError
} from "./flow-engine.js";
import { GoalIdempotencyDuplicateBindingsError } from "./goal-ledger-recovery.js";
import { miningDepositStep } from "./memory/mining-policy.js";
import { isGovernedTag } from "./memory/index.js";
import { scrubSecretLikeText } from "./security/secret-redaction.js";
import { PpirtvStore } from "./store.js";
import { resolveMemoryWriterConfigFromEnv } from "./config.js";
import { PPIRTV_TRACE_SELECTOR_KEYS, tracePpirtvArtifact } from "./provenance-trace.js";
import { SptPathContractError } from "./spt-path-diagnostics.js";
import { addDeclarativeEvidence, buildProofSkeletons, declarativeDefaults } from "./spt-declarative-proof.js";
import {
  INPUT_FIELD_DESCRIPTIONS,
  advanceGatesPending,
  fiscalBlockedAction,
  goalStartRequiredAction,
  inputShapeEnvelope,
  normalizeFiscalBlockedMessage,
  recoverTraceabilityRequiredAction,
  unblockFor
} from "./error-envelope.js";
import { registerPpirtvTool } from "./mcp/tool-effects.js";
import { inspectRuntimeLayoutReadOnly } from "./mcp/runtime-layout.js";
import { unwrapClientValueWrappersDeep } from "./input-unwrap.js";
import { reviewObservedResultIssues, unwrapReviewValueWrappers } from "./review-input.js";
import { withRejectForwardings } from "./reject-forwarding.js";
import { BLOCKED_HELP_HINT } from "./lang-utils.js";
import { helpHintFromMessage } from "./error-envelope.js";

const ANY_PHASES = [...PHASES, ...COMPACT_PHASES] as const;

export function createPpirtvServer(options: { storeRoot?: string; env?: NodeJS.ProcessEnv } = {}): McpServer {
  const runtimeEnv = options.env ?? process.env;
  const store = new PpirtvStore(options.storeRoot);
  const memoryWriter = resolveMemoryWriterConfigFromEnv(runtimeEnv);
  const engine = new FlowEngine(store, undefined, {
    memory_writer: memoryWriter
  });
  const server = new McpServer(
    {
      name: "dex-ppirtv",
      version: "0.1.0"
    },
    {
      capabilities: {
        tools: { listChanged: false },
        resources: { listChanged: true },
        prompts: { listChanged: false }
      }
    }
  );

  registerTools(server, engine, store, memoryWriter, runtimeEnv);
  registerResources(server, engine);
  registerPrompts(server);
  installTeachingInputValidation(server);
  return server;
}

/**
 * Fio do envelope de input na fronteira (fase 2A). O SDK valida o zod ANTES
 * do handler e devolve -32602 com dump cru; este override substitui a mensagem
 * crua pelo envelope ensinante (field/received_type/expected_type/example +
 * next_required_action) SEM degradar o inputSchema do tools/list. Feature
 * detect: se o metodo ou o zod sumirem em upgrade do SDK, cai no comportamento
 * original (e o teste de fronteira pinta RED avisando a casa).
 */
type SafeParseOutcome = {
  success: boolean;
  data?: unknown;
  error?: { issues: Array<{ path: PropertyKey[]; code: string; expected?: unknown; received?: unknown; message?: string }> };
};

type InputValidator = (tool: unknown, args: unknown, toolName: string) => Promise<unknown>;

// O SDK valida o input com zod ANTES do handler (mcp.js validateToolInput) e
// devolve a message crua do zod como text — sem campo, sem exemplo, sem rota.
// Este override substitui essa mensagem pelo envelope que ensina. Feature
// detect: se o metodo sumir em upgrade do SDK, cai no comportamento original
// (e o teste de fronteira pinta RED avisando a casa).
// Unwrap do artefato de cliente {"value": X} (laudo 2026-10-18, consumidor
// na maquina jumper): geradores de tool-call de clientes reais embalam
// valores em objetos de chave unica "value" (medido 2026-10-17 e
// 2026-10-18), inclusive elementos de array e objetos aninhados. Um ponto so,
// no override de validacao — vale para TODAS as tools e TODOS os niveis, antes
// do zod. O modulo src/input-unwrap.ts e o dono do dominio (metodo arvore).
// Diretiva do dono (2026-10-18): ferramenta de LEITURA/DIAGNOSTICO nunca
// bloqueia por forma. Escopo do guard: APENAS as tools de diagnostico cujo
// handler tolera shape arbitrario (goal_status degrada detail, flow_status
// responde pelo envelope de dominio) — as duas rotas que o consumidor real
// usa para destravar. Nas demais, falha de zod continua devolvendo o
// envelope ENSINANTE (campo/recebido/esperado/exemplo/rota): identificacao
// com referencia e rota de correcao, nao loop criptico (prova:
// tests/server-boundary.test.ts — passar lixo cru para handler fragil
// gera TypeError, que e pior que o envelope).
const READ_ONLY_TOOLS = new Set(["goal_status", "flow_status"]);

function installTeachingInputValidation(server: McpServer): void {
  const receiver = server as unknown as { validateToolInput?: InputValidator };
  const original = receiver.validateToolInput?.bind(server);
  if (typeof original !== "function") {
    return;
  }
  receiver.validateToolInput = async (tool, args, toolName) => {
    try {
      const unwrapped = unwrapClientValueWrappersDeep(args as Record<string, unknown>);
      const schema = (tool as { inputSchema?: unknown }).inputSchema;
      let parsed: SafeParseOutcome | null = null;
      if (schema && typeof (schema as { safeParse?: unknown }).safeParse === "function") {
        parsed = (schema as { safeParse: (value: unknown) => SafeParseOutcome }).safeParse(unwrapped);
      } else if (schema && typeof schema === "object") {
        parsed = z.object(schema as Record<string, z.ZodType>).safeParse(unwrapped) as SafeParseOutcome;
      }
      if (!parsed) {
        return await original(tool, unwrapped, toolName);
      }
      if (parsed.success) {
        return parsed.data ?? unwrapped;
      }
      if (READ_ONLY_TOOLS.has(String(toolName))) {
        return unwrapped;
      }
      const issues = (parsed.error?.issues ?? []).map((issue) => ({
        path: issue.path,
        expected: issue.expected === undefined ? issue.code : String(issue.expected),
        received: issue.received === undefined ? "undefined" : String(issue.received),
        message: issue.message
      }));
      const envelopes = inputShapeEnvelope(issues);
      const payload = {
        code: "PPIRTV_INPUT_INVALID",
        tool: toolName,
        message: `Invalid arguments for tool ${toolName}: ${issues.map((issue) => `${String(issue.path.join("."))}: ${issue.message}`).join("; ")}`,
        input_issues: envelopes,
        next_required_action: {
          type: "fix_input_fields",
          tool: toolName,
          reason: "corrija os campos listados (field/received_type/expected_type/example) e reenvie a chamada"
        }
      };
      throw new McpError(ErrorCode.InvalidParams, `PPIRTV_INPUT_INVALID: ${JSON.stringify(payload)}`);
    } catch (error) {
      if (error instanceof McpError) {
        throw error;
      }
      // zod de shape invalido ou surprise: fallback ao comportamento original
      return await original(tool, args, toolName);
    }
  };
}

// Fronteira de input de review (normalizacao do artefato de cliente +
// validacao estrita ensinante) mora em src/review-input.ts desde 2026-10-18
// (metodo arvore; extraida do monolito com a suite wire como rede).

export async function runStdioServer(): Promise<void> {
  const server = createPpirtvServer();
  await server.connect(new StdioServerTransport());
}

function registerTools(
  server: McpServer,
  engine: FlowEngine,
  store: PpirtvStore,
  memoryWriter: ReturnType<typeof resolveMemoryWriterConfigFromEnv>,
  runtimeEnv: NodeJS.ProcessEnv
): void {
  const cooperatorSchema = z.object({
    name: z.string().min(1),
    reason: z.string().min(1),
    material: z.boolean().default(false)
  });
  const goalEnvelopeSchema = {
    workspace: z.string().min(1),
    spt_path: z.string().min(1),
    objective: z.string().min(1),
    flow_id: z.string().optional(),
    idempotency_key: z.string().min(1),
    evidence_required: z.boolean(),
    required_evidence: z.array(z.string()).default([]),
    requested_verdict_policy: z.enum(GOAL_VERDICT_POLICIES).default("evidence_required"),
    source: z.string().min(1),
    risk_level: z.enum(["high", "medium", "low", "mechanical"]).optional(),
    mode: z.enum(["full", "compact", "lean"]).optional(),
    flow_role: z.enum(GOAL_FLOW_ROLES).optional()
  };
  const criterionProofSchema = z
    .object({
      task_id: z.string().min(1),
      requirement_id: z.string().min(1),
      criterion_id: z.string().min(1),
      evidence_requirement_id: z.string().min(1),
      observed_value: z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.record(z.unknown()),
        z.array(z.unknown()),
        z.null()
      ]),
      revision_set: z
        .array(
          z
            .object({
              workspace: z.string().min(1),
              head: z.string().min(1).optional(),
              paths: z
                .array(
                  z
                    .object({
                      path: z.string().min(1),
                      sha256: z.string().regex(/^[a-f0-9]{64}$/)
                    })
                    .strict()
                )
                .min(1)
                .max(4096)
            })
            .strict()
        )
        .min(1)
        .max(32),
      environment: z.string().min(1),
      producer: z.string().min(1),
      timestamp: z.string().datetime({ offset: true }),
      limits: z.array(z.string().min(1)).min(1)
    })
    .strict();

  const declarativeProofSchema = z
    .object({
      task_id: z.string().min(1),
      evidence_requirement_id: z.string().min(1),
      observed_value: z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.record(z.unknown()),
        z.array(z.unknown()),
        z.null()
      ]),
      paths: z.array(z.string().min(1)).min(1).max(64),
      command: z.string().min(1).optional(),
      environment: z.string().min(1).optional(),
      producer: z.string().min(1).optional(),
      limits: z.array(z.string().min(1)).min(1).optional()
    })
    .strict();

  registerPpirtvTool(
    server,
    "runtime_probe",
    {
      description: "Return a read-only runtime identity receipt for launcher, workspace and memory-writer activation checks.",
      inputSchema: {}
    },
    async () => toolResponse(async () => {
      const layout = inspectRuntimeLayoutReadOnly(store.runtimePaths);
      return {
        mutated: false,
        project_root: layout.project_root,
        ppirtv_home: layout.ppirtv_home,
        memory_writer_runtime: memoryWriter.profile === "v2"
          ? {
              profile: "v2",
              workspace_root: memoryWriter.workspace_root,
              memory_home: memoryWriter.memory_home,
              canonical_root: memoryWriter.canonical_root,
              entrypoint: memoryWriter.entrypoint
            }
          : {
              profile: memoryWriter.profile,
              workspace_root: layout.project_root,
              memory_home: runtimeEnv.DEX_MEMORIA_HOME ? path.resolve(runtimeEnv.DEX_MEMORIA_HOME) : null,
              canonical_root: null,
              entrypoint: null
            },
        configured_memory_bundle: {
          profile: runtimeEnv.PPIRTV_MEMORY_WRITER_PROFILE?.trim() || "unconfigured",
          canonical_root: runtimeEnv.PPIRTV_DEX_MEMORIA_CANONICAL_ROOT ? path.resolve(runtimeEnv.PPIRTV_DEX_MEMORIA_CANONICAL_ROOT) : null,
          entrypoint: runtimeEnv.PPIRTV_DEX_MEMORIA_V2_ENTRYPOINT ? path.resolve(runtimeEnv.PPIRTV_DEX_MEMORIA_V2_ENTRYPOINT) : null,
          memory_home: runtimeEnv.DEX_MEMORIA_HOME ? path.resolve(runtimeEnv.DEX_MEMORIA_HOME) : null
        },
        process_generation: runtimeEnv.PPIRTV_PROCESS_GENERATION ?? `pid:${process.pid}`,
        session_generation: runtimeEnv.PPIRTV_SESSION_GENERATION ?? `session:${process.pid}`,
        process_id: process.pid
      };
    })
  );
  registerPpirtvTool(
    server,
    "ppirtv_trace",
    {
      description:
        "Locate origin, history, evolution, provenance, decisions, evidence, or reconstruction clues from exactly one exact PPIRTV selector; this is read-only and works without creating an index or returning artifact payloads. Relative spt_path is resolved from runtime project_root. Empty SPT traces diagnose missing path, valid SPT without binding, wrong runtime, misplaced SPT, unreadable flow, or incomplete legacy binding with owner and next_required_action; history is never rewritten.",
      inputSchema: Object.fromEntries(
        PPIRTV_TRACE_SELECTOR_KEYS.map((key) => [key, z.string().min(1).optional()])
      )
    },
    async (args) => toolResponse(() => tracePpirtvArtifact(store, args))
  );
  const pipelineItemSchema = z.object({
    goal: z.string().min(1),
    context: z.string().optional(),
    scope_in: z.array(z.string()).default([]),
    scope_out: z.array(z.string()).default([]),
    tasks: z.array(z.string()).default([]),
    done_criteria: z.array(z.string()).default([]),
    expected_evidence: z.array(z.string()).default([]),
    risks: z.array(z.string()).optional(),
    uncertainties: z.array(z.string()).optional(),
    changed_files: z.array(z.string()).optional(),
    evidence: z.array(z.string()).optional(),
    residual_risks: z.array(z.string()).optional(),
    verdict_parking_lot: z.array(z.string()).optional(),
    verdict_gold_mining: z.array(z.string()).optional()
  });

  registerPpirtvTool(
    server,
    "flow_create",
    {
      description:
        "Create a legacy/advisory PPIRTV flow without an official GOAL binding. Default response is a lean receipt; use detail:'full' for the historical payload. For official /GOAL execution, use spt_validate then goal_start.",
      inputSchema: {
        goal: z.string().min(1),
        owner: z.string().optional(),
        context: z.string().optional(),
        scope: z.object({ in: z.array(z.string()).default([]), out: z.array(z.string()).default([]) }).optional(),
        risks: z.array(z.string()).optional(),
        uncertainties: z.array(z.string()).optional(),
        detail: z.enum(["lean", "full"]).optional()
      }
    },
    async ({ detail, ...args }) =>
      toolResponse(async () => {
        const flow = await engine.createFlow(args);
        return detail === "full" ? flow : leanFlowCreateReceipt(flow);
      })
  );

  registerPpirtvTool(
    server,
    "flow_status",
    {
      description: "Return the current state of a flow by flow_id. In an incomplete runtime layout, the underlying store may add missing runtime directories and an empty ledger before reading; tools/list declares that maximum additive effect.",
      inputSchema: { flow_id: z.string().min(1) }
    },
    async ({ flow_id }) => toolResponse(() => engine.status(flow_id))
  );

  registerPpirtvTool(
    server,
    "flow_advance",
    {
      description: "Advance a flow only when the current phase gate passes.",
      inputSchema: {
        flow_id: z.string().min(1),
        provided: z.record(z.unknown()).optional(),
        evidence_ids: z.array(z.string()).optional(),
        actor: z.string().optional()
      }
    },
    async (args) => toolResponse(() => engine.advance(args))
  );

  registerPpirtvTool(
    server,
    "flow_return",
    {
      description: "Return a flow to a previous phase with reason and optional evidence.",
      inputSchema: {
        flow_id: z.string().min(1),
        to: z.enum(PHASES),
        reason: z.string().min(1),
        evidence_ids: z.array(z.string()).optional(),
        actor: z.string().optional()
      }
    },
    async (args) => toolResponse(() => engine.returnTo(args))
  );

  registerPpirtvTool(
    server,
    "gate_check",
    {
      description: "Check the PPIRTV gate for the current or requested phase.",
      inputSchema: {
        flow_id: z.string().min(1),
        phase: z.enum(ANY_PHASES).optional(),
        provided: z.record(z.unknown()).optional(),
        persist: z.boolean().optional()
      }
    },
    async (args) => toolResponse(() => engine.checkGate(args))
  );

  registerPpirtvTool(
    server,
    "meeting_open",
    {
      description: "Open a divergent, convergent or transversal meeting artifact linked to a flow.",
      inputSchema: {
        flow_id: z.string().min(1),
        type: z.enum(MEETING_TYPES).optional(),
        kind: z.enum(MEETING_KINDS).optional(),
        question: z.string().min(1),
        participants_required: z.array(z.string()).optional(),
        created_by: z.string().optional(),
        evidence_ids: z.array(z.string()).optional()
      }
    },
    async (args) => toolResponse(() => engine.openMeeting(args))
  );

  registerPpirtvTool(
    server,
    "meeting_record",
    {
      description: "Record structured meeting outputs.",
      inputSchema: {
        meeting_id: z.string().min(1).describe(INPUT_FIELD_DESCRIPTIONS.meeting_id),
        questions: z.array(z.string()).optional(),
        hypotheses: z.array(z.string()).optional(),
        alternatives: z.array(z.string()).optional(),
        decisions: z.array(z.string()).optional(),
        risks: z.array(z.string()).optional(),
        next_steps: z.array(z.string()).optional(),
        affected_areas: z.array(z.string()).optional(),
        impacts: z.array(z.string()).optional(),
        owners: z.array(z.string()).optional(),
        gates_extra: z.array(z.string()).optional(),
        rollback_plan: z.string().optional(),
        parking_lot: z.array(z.string()).optional(),
        gold_mining: z.array(z.string()).optional(),
        cooperators: z.array(cooperatorSchema).optional().describe(INPUT_FIELD_DESCRIPTIONS.cooperators),
        active_credits: z.array(z.string()).optional().describe(INPUT_FIELD_DESCRIPTIONS.active_credits)
      }
    },
    async (args) => toolResponse(() => engine.recordMeeting(args))
  );

  registerPpirtvTool(
    server,
    "evidence_attach",
    {
      description: "Attach evidence to a flow without writing secrets to the ledger. The operation can also replace the implementation fingerprint used by review-coherence gates, so tools/list classifies it as state-changing.",
      inputSchema: {
        flow_id: z.string().min(1),
        kind: z.string().default("note"),
        title: z.string().min(1),
        uri: z.string().optional(),
        content: z.string().optional(),
        note: z.string().optional(),
        parking_lot: z.array(z.string()).optional(),
        gold_mining: z.array(z.string()).optional(),
        cooperators: z.array(cooperatorSchema).optional().describe(INPUT_FIELD_DESCRIPTIONS.cooperators),
        active_credits: z.array(z.string()).optional().describe(INPUT_FIELD_DESCRIPTIONS.active_credits)
      }
    },
    async (args) => toolResponse(() => engine.attachEvidence(args))
  );

  registerPpirtvTool(
    server,
    "checklist_render",
    {
      description: "Render only the current phase by default. The visual-only receipt returns that phase's items, blockers and next step; use detail:'full' only for principles, the canonical workflow and complete governance arrays. In an incomplete runtime layout, the underlying store may add missing runtime directories and an empty ledger before reading.",
      inputSchema: {
        flow_id: z.string().min(1),
        detail: z.enum(["visual-only", "lean", "compact", "full"]).optional()
      }
    },
    async ({ flow_id, detail }) => toolResponse(() => engine.renderChecklist(flow_id, detail ?? "visual-only"))
  );

  registerPpirtvTool(
    server,
    "verdict_record",
    {
      description: "Record a legacy/advisory flow verdict. Official GOAL/SPT flows reject this route and require goal_verdict so fiscal evidence and review attribution cannot be bypassed.",
      inputSchema: {
        flow_id: z.string().min(1),
        status: z.enum(VERDICTS),
        rationale: z.string().min(1),
        evidence_ids: z.array(z.string()).optional(),
        residual_risks: z.array(z.string()).optional(),
        parking_lot: z.array(z.string()).optional(),
        gold_mining: z.array(z.string()).optional(),
        cooperators: z.array(cooperatorSchema).optional().describe(INPUT_FIELD_DESCRIPTIONS.cooperators),
        active_credits: z.array(z.string()).optional().describe(INPUT_FIELD_DESCRIPTIONS.active_credits),
        meeting_ids: z.array(z.string().min(1)).optional(),
        next_step: z.string().min(1)
      }
    },
    async (args) => toolResponse(() => engine.recordVerdict(args), { flow_id: typeof args.flow_id === "string" ? args.flow_id : undefined })
  );

  registerPpirtvTool(
    server,
    "hygiene_scan",
    {
      description: "Scan for clean-house findings and apply the barata nunca esta sozinha rule.",
      inputSchema: { flow_id: z.string().optional() }
    },
    async ({ flow_id }) => toolResponse(() => engine.hygieneScan(flow_id))
  );

  registerPpirtvTool(
    server,
    "flow_archive",
    {
      description: "Archive a flow after verdict or with an explicit reason.",
      inputSchema: { flow_id: z.string().min(1), reason: z.string().optional() }
    },
    async (args) => toolResponse(() => engine.archiveFlow(args))
  );

  registerPpirtvTool(
    server,
    "spt_validate",
    {
      description: "Validate an explicit SPT v2 or v3 contract without echoing sensitive contents. paula-planeja-spt owns the canonical SPT file; the executor_orchestrator supplies spt_path and repeats the corrected call. The validator blocks and returns diagnostic {code, owner, field, reason, next_required_action, recoverable}; it never edits the SPT. V2 stays readable for history/recovery; new execution requires v3.",
      inputSchema: {
        workspace: z.string().min(1),
        spt_path: z.string().min(1),
        objective: z.string().optional()
      }
    },
    async (args) => toolResponse(async () => {
      const result = await engine.validateSpt(args);
      return result.valid && result.traceability
        ? { ...result, proof_skeletons: buildProofSkeletons(result.traceability) }
        : result;
    })
  );

  registerPpirtvTool(
    server,
    "goal_start",
    {
      description: "Start or reuse an official GOAL/SPT flow. The executor_orchestrator must resend the same canonical spt_path returned by spt_validate; goal_start revalidates it and atomically persists goal_binding.envelope.spt_path before an official flow can proceed. Invalid input returns owner and next_required_action; internal persistence defects belong to dex_ppirtv. Omitted flow_role means execution; new execution requires SPT v3, while exact v2 retry and explicit recovery/reconciliation remain supported. A reuse can update last_seen_at and append goal_reused, so the tool does not promise MCP idempotence. Default mode is canonical 'compact'; 'lean' is its input alias and 'full' must be requested explicitly. On the first binding the server freezes git_head_base (current HEAD when the workspace is already a Git repository, idempotent on reuse); that frozen base is what goal_verdict uses to corroborate commits made during the flow. A flow started in a workspace without Git has no commit baseline — commit corroboration only exists when the repository predates goal_start.",
      inputSchema: goalEnvelopeSchema
    },
    async (args) => toolResponse(() => engine.startGoal(args))
  );

  registerPpirtvTool(
    server,
    "goal_status",
    {
      description: "Return GOAL execution status. Default detail 'lean' is a read-only actionable core under 5KB; compact/full can append before-phase recall receipts, so tools/list declares the maximum additive effect. Use detail:'full' only for the complete diagnostic.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        detail: z.enum(["lean", "compact", "full"]).optional()
      }
    },
    async (args) => toolResponse(async () => sanitizeReviewScaffold(await engine.goalStatus({ ...args, detail: args.detail ?? "lean" })), args)
  );

  registerPpirtvTool(
    server,
    "ppirtv_checkout",
    {
      description: "Return PPIRTV closing accountability. Default detail 'lean' is read-only; compact/full can append before-phase recall receipts through goal_status, so tools/list declares the maximum additive effect. Use detail:'full' only for complete accountability arrays.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        detail: z.enum(["lean", "compact", "full"]).optional()
      }
    },
    async (args) => toolResponse(() => engine.goalCheckout({ ...args, detail: args.detail ?? "lean" }), args)
  );

  registerPpirtvTool(
    server,
    "goal_resume",
    {
      description: "Resume an existing GOAL/SPT flow by flow_id or idempotency_key without creating a duplicate.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        note: z.string().optional()
      }
    },
    async (args) => toolResponse(() => engine.resumeGoal(args), args)
  );

  registerPpirtvTool(
    server,
    "goal_gate_check",
    {
      description: "Run and persist an official GOAL phase gate by flow_id or idempotency_key. Status receipt defaults to lean; use detail:'full' only for diagnostics.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        phase: z.enum(ANY_PHASES).optional(),
        provided: z.record(z.unknown()).optional(),
        persist: z.boolean().optional(),
        detail: z.enum(["lean", "compact", "full"]).optional()
      }
    },
    async (args) => toolResponse(() => engine.goalGateCheck(args), args)
  );

  registerPpirtvTool(
    server,
    "goal_gate_preflight",
    {
      description: "Preview the exact GOAL gate requirements without persisting domain state, gate events, counters or recall. In an incomplete runtime layout, the underlying store may add missing directories and an empty ledger once, so tools/list declares the maximum additive effect.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        phase: z.enum(ANY_PHASES).optional(),
        provided: z.record(z.unknown()).optional(),
        detail: z.enum(["lean", "compact"]).optional()
      }
    },
    async (args) => toolResponse(() => engine.goalGatePreflight(args), args)
  );

  registerPpirtvTool(
    server,
    "goal_advance",
    {
      description: "Advance an official GOAL flow only after a real persisted gate passes. During implementation, declare intentional removals in both provided.changed_files and provided.deleted_files; when the implementation gate advances, a declared changed file that is absent on disk (or not a regular file) and not declared in deleted_files never fails the gate and never enters the tracked changed_files union: the goal_advance receipt names it under gate.provided_missing_paths so typos stay visible but harmless, even when it is the only declared path (changed_files paths are only inspected during the implementation gate). provided values are type-checked per requirement: implementation_done, diff_reviewed, barata_scan, test_executed and memoria_viva_reconciled require boolean true (strings like \"false\"/\"no\", numbers, objects and arrays are rejected; memoria_viva_reconciled attests the session reconciled the live continuity surfaces — including the linked SPT trail checklist and status — BEFORE the terminal transition, because the engine rejects flow mutations after completion; the attestation is the session's own — the engine never reads the trail file); next_step requires non-empty text that is not a negative marker (such as false/no/null/0/off); residual_risks accepts a string list (empty list is valid); regression_risks requires at least one non-empty entry. Status receipt defaults to lean; recall_consumption can explicitly confirm cited recall references.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        provided: z.record(z.unknown()).optional(),
        evidence_ids: z.array(z.string()).optional(),
        recall_consumption: z.object({
          references: z.array(z.string().min(1)).min(1),
          graphify_references: z.array(z.string().min(1)).default([]),
          note: z.string().min(1).optional()
        }).optional(),
        detail: z.enum(["lean", "compact", "full"]).optional()
      }
    },
    async (args) =>
      toolResponse(async () => {
        const result = (await engine.goalAdvance(args)) as Record<string, unknown> | null;
        if (result && result.blocked === true) {
          const missing = Array.isArray(result.missing)
            ? (result.missing as unknown[])
            : Array.isArray(result.before_missing)
              ? (result.before_missing as unknown[])
              : [];
          Object.assign(result, advanceGatesPending(
            missing.filter((item): item is string => typeof item === "string"),
            typeof result.phase === "string" ? result.phase : null
          ));
        }
        return result;
      }, args)
  );

  registerPpirtvTool(
    server,
    "goal_progress_record",
    {
      description: "Record sanitized, idempotent work progress for an official GOAL without turning progress into evidence or a fiscal blocker.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        event_key: z.string().min(1).max(120),
        source: z.string().min(1).max(80),
        operation: z.string().min(1).max(120),
        stage: z.string().min(1).max(120),
        current: z.number().int().nonnegative(),
        total: z.number().int().positive(),
        status: z.enum(["queued", "running", "completed", "failed"]),
        message: z.string().max(240).optional()
      }
    },
    async (args) => toolResponse(() => engine.recordGoalProgress(args), args)
  );

  registerPpirtvTool(
    server,
    "goal_meeting_open",
    {
      description: "Open a live GOAL meeting linked to a flow without granting material credit yet.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        type: z.enum(MEETING_TYPES).optional(),
        kind: z.enum(MEETING_KINDS).optional(),
        question: z.string().min(1),
        participants_required: z.array(z.string()).optional(),
        created_by: z.string().optional(),
        evidence_ids: z.array(z.string()).optional(),
        suggested_cooperators: z.array(cooperatorSchema).optional().describe(INPUT_FIELD_DESCRIPTIONS.suggested_cooperators)
      }
    },
    async (args) => toolResponse(() => engine.goalMeetingOpen(args))
  );

  registerPpirtvTool(
    server,
    "goal_meeting_add_turn",
    {
      description: "Add an auditable turn to a live GOAL meeting before it is closed.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        meeting_id: z.string().min(1),
        speaker: z.string().optional(),
        question: z.string().optional(),
        finding: z.string().optional(),
        note: z.string().optional(),
        evidence_ids: z.array(z.string()).optional()
      }
    },
    async (args) => toolResponse(() => engine.goalMeetingAddTurn(args), { flow_id: args.flow_id, tool: "goal_meeting_add_turn" })
  );

  registerPpirtvTool(
    server,
    "goal_meeting_close",
    {
      description: "Close and freeze a GOAL meeting result. Only meeting-owned blockers are accepted; downstream impact requires an exact later meeting_id reference. To satisfy a required_cooperation fiscal blocker, close this meeting with satisfies_blockers: [\"required_cooperation\"] plus full participants_present and a decision, then reference the returned meeting_id in the next goal_verdict; filling cooperators alone does NOT satisfy the blocker (semantics: GOAL_EXECUTION_BRIDGE contract, goal_meeting_close section). Repeating the same frozen decision is an idempotent retry.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        meeting_id: z.string().min(1),
        participants_present: z.array(z.string()).optional(),
        findings: z.array(z.string()).optional(),
        questions: z.array(z.string()).optional(),
        hypotheses: z.array(z.string()).optional(),
        alternatives: z.array(z.string()).optional(),
        decisions: z.array(z.string()).optional(),
        decision: z.string().min(1).describe(INPUT_FIELD_DESCRIPTIONS.decision),
        next_required_action: z.record(z.unknown()).nullable().optional(),
        satisfies_blockers: z.array(z.string()).optional().describe(INPUT_FIELD_DESCRIPTIONS.satisfies_blockers),
        evidence_ids: z.array(z.string()).optional(),
        risks: z.array(z.string()).optional(),
        next_steps: z.array(z.string()).optional(),
        affected_areas: z.array(z.string()).optional(),
        impacts: z.array(z.string()).optional(),
        owners: z.array(z.string()).optional(),
        gates_extra: z.array(z.string()).optional(),
        rollback_plan: z.string().optional(),
        parking_lot: z.array(z.string()).optional(),
        gold_mining: z.array(z.string()).optional(),
        cooperators: z.array(cooperatorSchema).optional().describe(INPUT_FIELD_DESCRIPTIONS.cooperators),
        active_credits: z.array(z.string()).optional().describe(INPUT_FIELD_DESCRIPTIONS.active_credits)
      }
    },
    async (args) => toolResponse(() => engine.goalMeetingClose(args), { flow_id: args.flow_id, tool: "goal_meeting_close" })
  );

  registerPpirtvTool(
    server,
    "mm_memory_mining",
    {
      description: MM_MEMORY_MINING_TOOL_DESCRIPTION,
      inputSchema: {
        flow_id: z.string().min(1),
        auto_classify: z.boolean().default(true).describe(INPUT_FIELD_DESCRIPTIONS.auto_classify),
        write_policy: z.enum(MEMORY_WRITE_POLICIES).default("auto_write").describe(INPUT_FIELD_DESCRIPTIONS.write_policy),
        v2_destinations: z.array(z.union([
          z.object({ scope: z.literal("project") }),
          z.object({ scope: z.literal("global") }),
          z.object({ scope: z.literal("theme"), theme: z.string().trim().min(1) })
        ])).min(1).max(2).optional(),
        v2_density: z.enum(["light", "deep"]).optional(),
        v2_owner_skill: z.string().trim().min(1).optional(),
        v2_tags: z.array(z.string().trim().min(1).refine((tag) => isGovernedTag(tag), "invalid governed nested tag")).min(1).optional()
      }
    },
    async (args) => toolResponse(() => engine.mineMemory(args))
  );

  registerPpirtvTool(
    server,
    "mm_memory_candidate_resolve",
    {
      description: "Resolve strong GOAL memory candidates with a traceable destination before retrying goal_verdict. target_scope selects only the memory destination inside the runtime-bound workspace; it never selects or changes the workspace. Promoting an unresolved V2 candidate requires explicit target_scope, density and tags; deep also requires owner_skill. A classified V2 candidate reuses its complete destination and metadata, and conflicting overrides fail before mutation.",
      inputSchema: {
        flow_id: z.string().min(1),
        candidate_ids: z.array(z.string().min(1)).min(1),
        action: z.enum(MEMORY_CANDIDATE_RESOLUTION_ACTIONS),
        rationale: z.string().min(1),
        when: z.string().optional(),
        target_scope: z.enum(MEMORY_CANDIDATE_PROMOTE_SCOPES).optional(),
        theme: z.string().optional(),
        density: z.enum(["light", "deep"]).optional(),
        owner_skill: z.string().trim().min(1).optional(),
        tags: z.array(z.string().trim().min(1).refine((tag) => isGovernedTag(tag), "invalid governed nested tag")).min(1).optional()
      }
    },
    async (args) => toolResponse(() => engine.resolveMemoryCandidates(args))
  );

  registerPpirtvTool(
    server,
    "mm_pipeline_run",
    {
      description: "Create and run multiple PPIRTV flows sequentially with gates, verdicts and optional memory mining.",
      inputSchema: {
        pipeline: z.array(pipelineItemSchema).min(1),
        stop_on_failure: z.boolean().default(true),
        auto_memory_mining: z.boolean().default(true)
      }
    },
    async (args) => toolResponse(() => engine.runPipeline(args))
  );

  registerPpirtvTool(
    server,
    "evidence_add",
    {
      description: "Add traceable evidence without recording secret-like payloads. The operation can replace the implementation fingerprint used by review-coherence gates, so tools/list classifies its maximum effect as state-changing. For SPT v3, criterion_proof binds the observed value to one task, requirement, criterion and evidence requirement; expected/operator are derived from the bound SPT and cannot be supplied by the caller. Preferred lighter route: declarative_proof sends only task_id, evidence_requirement_id, the crude observed_value the expectation kind requires and relative paths; the server derives requirement/criterion, hashes the revision_set, stamps the ISO timestamp, applies overridable environment/producer/limits defaults and expands one declaration into one passed-or-failed criterion_proof per criterion in evidence_requirement.proves (see proof_skeletons in spt_validate for ready payloads). declarative_proof and criterion_proof are mutually exclusive. In criterion_proof, environment is a root sibling of revision_set; each strict revision_set item accepts only workspace, optional head, and paths. A structured code_review attestation must cite the exact implementation_fingerprint observed by the reviewer; when reviewed_implementation_fingerprint is supplied, kind must be code_review or review and satisfies must contain diff_reviewed, barata_scan, or regression_risks, otherwise the request fails with REVIEW_ATTESTATION_CLAIMS_REQUIRED. When satisfies claims diff_reviewed, barata_scan or regression_risks, observed_result must carry the six review keys FLAT at the top level (diff_reviewed: true, barata_scan: true, reviewed_targets: string[] covering all changed files, searched_patterns: string[], findings: string[], regression_risks: string[]); single-key {\"value\": X} wrappers are unwrapped automatically at the input boundary for every tool, and any remaining shape issue NEVER rejects the call — the receipt returns review_input_ressalvas (field, received, expected and a per-field reference to fix the caller serialization). The verdict gate still requires the substantive review keys, so unrecoverable input surfaces as review_required with the field-level diagnostic instead of an input loop. The server rejects stale snapshots and verdict text alone never satisfies review_required. Status receipt defaults to lean; use detail:'full' only for a complete diagnostic.",
      inputSchema: {
        flow_id: z.string().min(1),
        kind: z.string().default("goal_evidence").describe("For review_scope_attribution, use scope_classification outside and observed_result {reviewer, excluded_paths:[{path,reason,source}]}. The server binds file identities and git_head_base. This records a reviewer attribution, not inferred ownership; declared flow paths cannot be excluded."),
        title: z.string().min(1),
        uri: z.string().optional(),
        content: z.string().optional(),
        note: z.string().optional(),
        satisfies: z.array(z.string()).optional(),
        observed_result: z.record(z.unknown()).optional(),
        criterion_proof: criterionProofSchema.optional(),
        declarative_proof: declarativeProofSchema.optional(),
        scope_classification: z.enum(["target", "declared_dependency", "outside"]).optional(),
        scope_reference: z.string().optional(),
        reviewed_implementation_fingerprint: z.string().regex(/^sha256:[a-f0-9]{64}$/).optional(),
        detail: z.enum(["lean", "compact", "full"]).optional()
      },
    },
    async (args) => toolResponse(async () => {
      // Diretiva do dono (2026-10-18): erro de forma de input de review
      // NUNCA e bloqueante — o artefato {"value": X} e desembrulhado e as
      // issues restantes viram ressalvas do receipt com a referencia do
      // campo para o chamador arrumar a serializacao.
      const observedResult = (args as { observed_result?: Record<string, unknown> }).observed_result;
      const unwrappedKeys = unwrapReviewValueWrappers(observedResult);
      const reviewIssues = reviewObservedResultIssues(args as unknown as Record<string, unknown>);
      const declarative = args.declarative_proof;
      if (declarative) {
        if (args.criterion_proof) {
          throw new Error("SPT_V3_DECLARATIVE_INVALID: mutual_exclusion: send either criterion_proof or declarative_proof, not both");
        }
        return addDeclarativeEvidence(engine, engine, { ...args, declarative_proof: declarative }, declarativeDefaults());
      }
      const evidenceReceipt = await engine.addGoalEvidence(args);
      if (evidenceReceipt && typeof evidenceReceipt === "object" && (reviewIssues.length > 0 || unwrappedKeys.length > 0)) {
        return {
          ...evidenceReceipt,
          ...(unwrappedKeys.length > 0 ? { review_input_unwrapped: unwrappedKeys } : {}),
          ...(reviewIssues.length > 0 ? { review_input_ressalvas: reviewIssues } : {})
        };
      }
      return evidenceReceipt;
    }, args)
  );

  registerPpirtvTool(
    server,
    "goal_verdict",
    {
      description: "Record a GOAL/SPT verdict. Positive conclusions require traceable evidence_ids. review_artifact_path and review_findings are metadata only; review_required needs structured code_review evidence bound to the current implementation fingerprint. Before deciding, the server corroborates changed_files against the real workspace Git: uncommitted changes (git status) AND commits made during the flow (git diff git_head_base..HEAD, where git_head_base was frozen at the first goal_start) are merged into the fiscal set; executor runtime paths (.git/, .ppirtv/, .agents/, .codex/, .zcode/) never count as product changes and sensitive-named files under them are redacted from the snapshot (state redacted_runtime, content never read) instead of blocking the verdict. Commits that diverge from an unresolvable base (rebase/reset orphaned git_head_base) fail closed: the verdict is rejected with review_required even for doc-only mechanical work. Resolution route for any review_required block: call goal_status detail:'full' for the current implementation_fingerprint, attach structured code_review evidence via evidence_add (kind code_review, satisfies diff_reviewed/barata_scan/regression_risks, observed_result with the six flat review keys, reviewed_implementation_fingerprint from that goal_status), then call goal_verdict again. A positive verdict does not complete an official GOAL: inspect phase_advance_allowed and closure_blockers, then call goal_advance for the guarded terminal transition. When the positive-verdict flow has memory mining, the terminal gate requires one more mining run AFTER the verdict, so the verdict response already points next_required_action to mm_memory_mining (run it, then supply residual_risks/next_step/memoria_viva_reconciled in the terminal goal_advance) instead of announcing only the advance; resolve any closure_blockers listed in the same response before the terminal advance, and trust the top-level next_required_action over the embedded status snapshot — the snapshot reflects the local gate and does not include the post-verdict mining requirement.",
      inputSchema: {
        flow_id: z.string().min(1),
        status: z.enum(VERDICTS),
        rationale: z.string().min(1),
        evidence_ids: z.array(z.string()).optional(),
        residual_risks: z.array(z.string()).optional(),
        review_artifact_path: z.string().optional(),
        review_findings: z.array(z.string()).optional(),
        verdict_parking_lot: z.array(z.string()).optional(),
        verdict_gold_mining: z.array(z.string()).optional(),
        scope_attribution_evidence_ids: z.array(z.string().min(1)).optional().describe("Flow-owned review_scope_attribution evidence IDs recorded via evidence_add. Revalidates file identities and base before excluding corroborated external paths. New paths still require review. Selected IDs remain in the verdict evidence_ids audit trail."),
        attempt_count: z.number().int().nonnegative().optional(),
        regress_count: z.number().int().nonnegative().optional(),
        recurring_risk: z.boolean().optional().describe("Declare current recurring risk explicitly; prose never declares it. Omission preserves a pending declaration; false persists only when the verdict records (a rejected verdict writes no signal); only a recorded POSITIVE verdict (pronto/pronto_com_ressalvas) ends the report. Persisted regressions remain effective and the regress ceiling is terminal (close_flow_with_reservation)."),
        meeting_id: z.string().optional(),
        meeting_ids: z.array(z.string()).optional(),
        next_step: z.string().min(1),
      }
    },
    async (args) => toolResponse(() => engine.goalVerdict(args), args)
  );

  registerPpirtvTool(
    server,
    "goal_regress",
    {
      description: "Persist an official GOAL fiscal regress tied to a meeting or blocker.",
      inputSchema: {
        flow_id: z.string().optional(),
        idempotency_key: z.string().optional(),
        to: z.enum(PHASES).optional(),
        reason: z.string().min(1),
        meeting_id: z.string().optional(),
        evidence_ids: z.array(z.string()).optional(),
        actor: z.string().optional()
      }
    },
    async (args) => toolResponse(() => engine.goalRegress(args))
  );

  assertRegistered("tool", TOOL_NAMES);
}

function registerResources(server: McpServer, engine: FlowEngine): void {
  server.registerResource(
    "flows",
    "ppirtv://flows",
    { title: "PPIRTV flows", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, await resourceText(engine, "ppirtv://flows"))
  );
  server.registerResource(
    "templates-gates",
    "ppirtv://templates/gates",
    { title: "PPIRTV gate templates", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, gatesTemplate())
  );
  server.registerResource(
    "templates-meetings",
    "ppirtv://templates/meetings",
    { title: "PPIRTV meeting templates", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, meetingsTemplate())
  );
  server.registerResource(
    "reference-mcp",
    "ppirtv://reference/mcp",
    { title: "MCP reference", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, mcpReference())
  );

  const listFlowResources = async () => {
    const flows = await engine.store.listFlows();
    return {
      resources: flows.flatMap((flow) => [
        resourceMeta(`ppirtv://flow/${flow.flow_id}`, `flow ${flow.flow_id}`),
        resourceMeta(`ppirtv://flow/${flow.flow_id}/checklist`, `checklist ${flow.flow_id}`),
        resourceMeta(`ppirtv://flow/${flow.flow_id}/ledger`, `ledger ${flow.flow_id}`),
        resourceMeta(`ppirtv://flow/${flow.flow_id}/meetings`, `meetings ${flow.flow_id}`)
      ])
    };
  };

  server.registerResource(
    "flow",
    new ResourceTemplate("ppirtv://flow/{flow_id}", { list: listFlowResources }),
    { title: "PPIRTV flow", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, await resourceText(engine, uri.href))
  );
  server.registerResource(
    "flow-checklist",
    new ResourceTemplate("ppirtv://flow/{flow_id}/checklist", { list: listFlowResources }),
    { title: "PPIRTV flow checklist", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, await resourceText(engine, uri.href))
  );
  server.registerResource(
    "flow-ledger",
    new ResourceTemplate("ppirtv://flow/{flow_id}/ledger", { list: listFlowResources }),
    { title: "PPIRTV flow ledger", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, await resourceText(engine, uri.href))
  );
  server.registerResource(
    "flow-meetings",
    new ResourceTemplate("ppirtv://flow/{flow_id}/meetings", { list: listFlowResources }),
    { title: "PPIRTV flow meetings", mimeType: "application/json" },
    async (uri) => resourceResult(uri.href, await resourceText(engine, uri.href))
  );

  assertRegistered("resource", RESOURCE_URIS);
}

function registerPrompts(server: McpServer): void {
  for (const name of PROMPT_NAMES) {
    server.registerPrompt(
      name,
      {
        title: name,
        description: `PPIRTV prompt: ${name}`,
        argsSchema: {
          flow_id: z.string().optional(),
          goal: z.string().optional(),
          context: z.string().optional()
        }
      },
      async (args) => ({
        description: `PPIRTV prompt: ${name}`,
        messages: [{ role: "user", content: { type: "text", text: promptText(name, args) } }]
      })
    );
  }
  assertRegistered("prompt", PROMPT_NAMES);
}

type ToolErrorContext = {
  flow_id?: unknown;
  tool?: string;
};

const REVIEW_SCAFFOLD_PLACEHOLDER = "<required:exact scope.in or changed_files reference>";

function safeReviewScaffoldString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.includes("[object Object]")) return undefined;
  return trimmed;
}

export function sanitizeReviewScaffold<T extends Record<string, unknown>>(status: T): T {
  const next = status.next_required_action as Record<string, unknown> | undefined;
  if (!next || next.type !== "attach_review" || !Array.isArray(next.required_tool_sequence)) return status;
  for (const step of next.required_tool_sequence) {
    if (!step || typeof step !== "object") continue;
    const args = (step as Record<string, unknown>).args as Record<string, unknown> | undefined;
    if (!args || typeof args !== "object") continue;
    const observed = args.observed_result as Record<string, unknown> | undefined;
    if (!observed || typeof observed !== "object") continue;
    const targets = Array.isArray(observed.reviewed_targets)
      ? observed.reviewed_targets.map(safeReviewScaffoldString).filter((value): value is string => Boolean(value))
      : [];
    const scope = safeReviewScaffoldString(args.scope_reference);
    const fallback = targets[0] ?? scope ?? REVIEW_SCAFFOLD_PLACEHOLDER;
    observed.reviewed_targets = targets.length > 0 ? targets : [fallback];
    args.scope_reference = scope ?? fallback;
  }
  return status;
}

async function toolResponse(operation: () => Promise<unknown>, errorContext?: ToolErrorContext) {
  try {
    return toolResult(await operation());
  } catch (error) {
    return toolErrorResult(error, errorContext);
  }
}

function toolResult(value: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }],
    structuredContent: { result: value }
  };
}

function leanFlowCreateReceipt(flow: Awaited<ReturnType<FlowEngine["createFlow"]>>) {
  return {
    flow_id: flow.flow_id,
    phase: flow.phase,
    status: flow.status,
    detail: "lean",
    advisory: true,
    official_goal: false,
    goal_binding: null,
    official_goal_route: {
      when: "only when the client requests an official /GOAL",
      required_tool_sequence: ["spt_validate", "goal_start"],
      reason: "flow_create is legacy/advisory and does not create an official GOAL binding"
    }
  };
}

function toolErrorResult(error: unknown, errorContext?: ToolErrorContext) {
  const envelope = classifyToolError(error, errorContext);
  const value = { error: envelope };
  return {
    isError: true,
    content: [{ type: "text" as const, text: `${envelope.code}: ${envelope.message}\n${JSON.stringify(value, null, 2)}` }],
    structuredContent: { result: value }
  };
}

// ISSUE-LOCAL-0067: ponto unico de saida do reject tipado — anexa
// fontes_de_solucao quando o code tem entrada no mapa (src/reject-forwarding.ts);
// sem entrada, o payload sai byte-igual (campo ausente, nunca null ou []).
export function classifyToolError(error: unknown, errorContext?: ToolErrorContext) {
  return withRejectForwardings(classifyToolErrorPayload(error, errorContext));
}

function classifyToolErrorPayload(error: unknown, errorContext?: ToolErrorContext) {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const message = normalizeFiscalBlockedMessage(scrubSecretLikeText(rawMessage));
  const base = {
    message,
    details: { original_error: message },
    contract_source: "docs/contracts/GOAL_SPT_CANONICAL_CONTRACT.md"
  };
  if (error instanceof SptPathContractError) {
    return {
      ...base,
      ...error.diagnostic,
      details: { ...base.details, reason: error.diagnostic.reason }
    };
  }
  if (error instanceof RecallConsumptionReferenceError) {
    const unknownReferences = safeRecallReferences(error.unknownReferences);
    const validReferences = safeRecallReferences(error.validReferences);
    const validGraphifyReferences = safeRecallReferences(error.validGraphifyReferences);
    const graphify = error.code === "GRAPHIFY_CONSUMPTION_UNKNOWN_REFERENCES";
    return {
      ...base,
      code: error.code,
      recoverable: true,
      details: {
        ...base.details,
        ...(graphify
          ? {
              unknown_graphify_references: unknownReferences,
              valid_graphify_references: validGraphifyReferences,
              valid_references: validReferences
            }
          : { unknown_references: unknownReferences, valid_references: validReferences })
      },
      next_required_action: {
        type: "retry_goal_advance_with_recalled_reference",
        tool: "goal_advance",
        args: {
          ...(typeof errorContext?.flow_id === "string" ? { flow_id: errorContext.flow_id } : {})
        },
        select_from: graphify
          ? { references: validReferences, graphify_references: validGraphifyReferences }
          : { references: validReferences },
        rule: "selecione somente referencias realmente abertas e usadas; nao confirme consumo de todos os candidatos automaticamente"
      }
    };
  }
  if (error instanceof WorkProgressContractError) {
    return {
      ...base,
      code: error.code,
      recoverable: error.code !== "PROGRESS_AFTER_TERMINAL",
      details: { ...base.details, ...error.details },
      next_required_action: error.code === "PROGRESS_AFTER_TERMINAL"
        ? null
        : {
            type: "retry_goal_progress_with_current_state",
            tool: "goal_progress_record",
            args: {
              ...(typeof errorContext?.flow_id === "string" ? { flow_id: errorContext.flow_id } : {})
            },
            rule: "preserve total and send current greater than or equal to the latest persisted progress"
          }
    };
  }
  if (error instanceof GoalIdempotencyDuplicateBindingsError) {
    return {
      ...base,
      code: error.code,
      recoverable: false,
      details: {
        ...base.details,
        conflicting_flow_ids: error.conflicting_flow_ids
      },
      conflicting_flow_ids: error.conflicting_flow_ids,
      next_required_action: error.next_required_action
    };
  }
  if (/^Invalid SPT for goal_start:/i.test(message)) {
    return {
      ...base,
      code: "SPT_INVALIDO",
      recoverable: true,
      next_required_action: { type: "corrigir_spt", tool: "spt_validate" }
    };
  }
  if (/^GOAL_BINDING_MISMATCH:/i.test(message)) {
    return {
      ...base,
      code: "GOAL_BINDING_MISMATCH",
      recoverable: true,
      next_required_action: {
        type: "restore_original_binding_or_start_new_goal",
        tool: "goal_start"
      }
    };
  }
  if (/flow_id or idempotency_key is required|No flow found for idempotency_key|not bound to an official GOAL|Call goal_start first/i.test(message)) {
    return {
      ...base,
      code: "GOAL_NAO_ATIVO",
      recoverable: true,
      next_required_action: goalStartRequiredAction(
        typeof errorContext?.flow_id === "string" && errorContext.flow_id.length > 0 ? errorContext.flow_id : "<flow_id>"
      )
    };
  }
  if (/SPT_V2_EXECUTION_MIGRATION_REQUIRED/i.test(message)) {
    return {
      ...base,
      code: "SPT_V2_EXECUTION_MIGRATION_REQUIRED",
      recoverable: true,
      next_required_action: {
        type: "migrate_spt_contract",
        tool: "spt_validate",
        required_version: 3
      }
    };
  }
  if (/SPT_V3_EVIDENCE_INVALID|SPT_V3_EVIDENCE_STALE|SPT_V3_CRITERION_COVERAGE_REQUIRED|SPT_V3_TRACEABILITY_MISSING/i.test(message)) {
    const flowId = typeof errorContext?.flow_id === "string" && errorContext.flow_id.length > 0 ? errorContext.flow_id : undefined;
    const code =
      /TRACEABILITY_MISSING/i.test(message)
        ? "SPT_V3_TRACEABILITY_MISSING"
        : /EVIDENCE_STALE/i.test(message)
          ? "SPT_V3_EVIDENCE_STALE"
        : /COVERAGE_REQUIRED/i.test(message)
          ? "SPT_V3_CRITERION_COVERAGE_REQUIRED"
          : "SPT_V3_EVIDENCE_INVALID";
    return {
      ...base,
      code,
      // Issue #10 review-fixes: a cura de flow orfao de traceability e o
      // RE-BIND via goal_start (mesma idempotency_key do binding original
      // reata o mapa canonico) — goal_resume apenas marca last_seen e nao
      // cura; apontar para ele mantinha o consumidor no loop da issue #10.
      recoverable: true,
      // P1 do workflow revisao-adversarial (6 lentes, 2026-11-07): o passo 3
      // omite evidence_required — obrigatorio no schema vivo. Builder SSOT em
      // error-envelope.ts (curado + vacinado por validateSequenceSteps).
      next_required_action:
        code === "SPT_V3_TRACEABILITY_MISSING"
          ? recoverTraceabilityRequiredAction(flowId ?? "<flow_id>")
          : {
              type: "attach_bound_criterion_evidence",
              tool: "evidence_add",
              ...(flowId ? { args: { flow_id: flowId } } : {})
            }
    };
  }
  if (/goal_verdict requires traceable evidence_ids|Unknown evidence_ids/i.test(message)) {
    // BUG 4: quando o errorContext traz flow_id, repassar nos args para o
    // consumidor saber exatamente qual flow_id alimentar em evidence_add,
    // em vez de adivinhar. Estrutura aditiva: type/tool continuam presentes.
    const flowId = typeof errorContext?.flow_id === "string" && errorContext.flow_id.length > 0 ? errorContext.flow_id : undefined;
    return {
      ...base,
      code: "EVIDENCIA_AUSENTE",
      recoverable: true,
      next_required_action: {
        type: "attach_traceable_evidence",
        tool: "evidence_add",
        ...(flowId ? { args: { flow_id: flowId, required: "evidence_ids com satisfies apontando para required_evidence do flow" } } : {})
      }
    };
  }
  if (/AUTO_CLASSIFY_DISABLED_AUTO_WRITE/i.test(message)) {
    return {
      ...base,
      code: "MEMORY_MINING_INPUT_INVALID",
      recoverable: true,
      next_required_action: { type: "adjust_memory_mining_policy", tool: "mm_memory_mining" }
    };
  }
  if (/MEMORY_MINING_BLOCKED_VERDICT/i.test(message)) {
    return {
      ...base,
      code: "MEMORY_MINING_BLOCKED_VERDICT",
      recoverable: true,
      next_required_action: { type: "resolve_memory_candidates", tool: "mm_memory_candidate_resolve" }
    };
  }
  if (/PPIRTV_FISCAL_BLOCKED/i.test(message)) {
    if (/memory_required_but_empty/i.test(message)) {
      const flowId = typeof errorContext?.flow_id === "string" && errorContext.flow_id.length > 0 ? errorContext.flow_id : "<flow_id>";
      return {
        ...base,
        code: "PPIRTV_FISCAL_BLOCKED",
        recoverable: true,
        next_required_action: memoryRequiredErrorAction(flowId)
      };
    }
    if (/missing_for_verdict=.*meeting_id/i.test(message) && !/review_required/i.test(message)) {
      return {
        ...base,
        code: "PPIRTV_FISCAL_BLOCKED",
        recoverable: true,
        next_required_action: {
          ...helpHintFromMessage(message),
          type: "provide_meeting_id_for_verdict",
          tool: "goal_verdict",
          eligible_meeting_ids: parsePipeListFromError(message, "eligible_meeting_ids"),
          required_satisfies_blockers: ["required_cooperation"]
        }
      };
    }
    return {
      ...base,
      code: "PPIRTV_FISCAL_BLOCKED",
      recoverable: true,
      next_required_action: fiscalBlockedAction(
        message,
        typeof errorContext?.flow_id === "string" && errorContext.flow_id.length > 0 ? errorContext.flow_id : undefined
      )
    };
  }
  if (/MEETING_NOT_CLOSED/i.test(message)) {
    return {
      ...base,
      code: "MEETING_NOT_CLOSED",
      recoverable: true,
      next_required_action: { type: "close_meeting_before_consumption", tool: "goal_meeting_close" }
    };
  }
  if (/MEETING_BLOCKER_NOT_OWNED/i.test(message)) {
    return {
      ...base,
      code: "MEETING_BLOCKER_NOT_OWNED",
      recoverable: true,
      next_required_action: { type: "route_blocker_to_contract_owner", tool: /evidence_add/i.test(message) ? "evidence_add" : "goal_status" }
    };
  }
  if (/MEETING_ALREADY_CLOSED/i.test(message)) {
    return {
      ...base,
      code: "MEETING_ALREADY_CLOSED",
      recoverable: true,
      next_required_action: { type: "use_frozen_meeting_result", tool: "goal_status", detail: "full" }
    };
  }
  if (/MEETING_(?:LOCKED|LOCK_TIMEOUT|LOCK_INVALID|LOCK_IDENTITY_CHANGED|STALE_LOCK_IDENTITY_CHANGED)/i.test(message)) {
    return {
      ...base,
      code: "MEETING_CONCURRENT_MUTATION",
      recoverable: !/LOCK_INVALID|IDENTITY_CHANGED/i.test(message),
      next_required_action: /LOCK_INVALID|IDENTITY_CHANGED/i.test(message)
        ? { type: "inspect_meeting_lock_integrity", tool: "goal_status", detail: "full" }
        : { type: "retry_meeting_mutation", tool: errorContext?.tool ?? "goal_status" }
    };
  }
  if (/REVIEW_ATTESTATION_CLAIMS_REQUIRED/i.test(message)) {
    return {
      ...base,
      code: "REVIEW_ATTESTATION_CLAIMS_REQUIRED",
      recoverable: true,
      next_required_action: {
        type: "retry_evidence_with_structured_review_claims",
        tool: "evidence_add",
        args: {
          ...(typeof errorContext?.flow_id === "string" ? { flow_id: errorContext.flow_id } : {})
        },
        rule: "use kind code_review or review and satisfies containing diff_reviewed, barata_scan, or regression_risks"
      }
    };
  }
  if (/secret-like|Authorization|Bearer|token|api[_-]?key|password|secret/i.test(rawMessage)) {
    return {
      ...base,
      code: "SENSITIVE_CONTENT_BLOCKED",
      recoverable: false,
      next_required_action: null
    };
  }
  const unblock = unblockFor(message);
  if (unblock) {
    return {
      ...base,
      code: unblock.code,
      recoverable: true,
      next_required_action: unblock.action
    };
  }
  // ENOENT de path de flow: o filesystem vaza "no such file" cru e o
  // consumidor fica sem saber se errou o ID ou o workspace. Match especifico
  // de flows/flow_*.json para nao capturar ENOENT de outros artifacts.
  if ((error as NodeJS.ErrnoException)?.code === "ENOENT" && /[\\/]flows[\\/]flow_[^\\/"]+\.json/i.test(message)) {
    const flowIdMatch = /[\\/]flows[\\/](flow_[^\\/"]+)\.json/i.exec(message);
    return {
      ...base,
      message: `nenhum flow com ID ${flowIdMatch?.[1] ?? "solicitado"} existe no runtime conectado`,
      code: "FLOW_NOT_FOUND",
      recoverable: true,
      details: {
        ...base.details,
        flow_id: flowIdMatch?.[1] ?? null,
        hint: "nenhum flow com esse ID existe no runtime conectado"
      },
      next_required_action: {
        type: "inspect_active_flows",
        tool: "goal_status",
        args: { detail: "full" },
        rule: "confira o flow ativo deste workspace com goal_status detail=full (ou liste com flow_status) antes de reenviar; se o ID veio de outro workspace, conecte o runtime certo; se o flow ainda nao existe, crie-o com goal_start ou flow_create"
      }
    };
  }
  return {
    ...base,
    code: "PPIRTV_TOOL_ERROR",
    recoverable: false,
    next_required_action: null
  };
}

function safeRecallReferences(references: string[]): string[] {
  return boundedRecallErrorReferences(references.map((reference) => scrubSecretLikeText(reference)));
}

function parsePipeListFromError(message: string, key: string): string[] {
  const match = new RegExp(`${key}=([^;\\n\\r]+)`, "i").exec(message);
  if (!match) {
    return [];
  }
  return match[1].split("|").map((item) => item.trim()).filter(Boolean);
}

// SPT 2026-10-27-mining-deposit-visibility (F1a): description declara a fonte
// de entrada do minerador; exportada para fixação por teste sem client MCP.
export const MM_MEMORY_MINING_TOOL_DESCRIPTION = "Classify and automatically write valid GOAL memory candidates, reporting every action. The ordinary call needs only flow_id when the human learning text states project/local, global/cross-project, both, or a recognizable theme; v2_* fields are advanced overrides. The classifier reads only text deposited in the gold_mining/parking_lot slots (evidence_attach.gold_mining, meeting/verdict gold_mining); an empty deposit returns nuggets_collected=0 with deposit_guidance teaching how to deposit.";

// SPT 2026-10-27-mining-deposit-visibility (F1b): a rota de resgate ensina o
// depósito ANTES de minerar — o passo é o builder SSOT miningDepositStep
// (mining-policy.ts), compartilhado com a rota do engine
// (memoryMiningRequiredSequence), para o unblock ter uma única verdade.
export function memoryRequiredErrorAction(flowId: string) {
  return {
    type: "run_memory_mining",
    tool: "mm_memory_mining",
    // ISSUE-LOCAL-0068 (emenda pos-revisor-13 P2): memoria em LOOP e travamento
    // real; 1a ocorrencia nao (ruido). O hint corre pelo fiscalBlockedAction
    // quando ha regresso na mensagem fiscal.
    reason: "memory_required_but_empty exige deposito de aprendizado (evidence_attach.gold_mining) antes do mm_memory_mining canonico e novo goal_verdict positivo",
    required_tool_sequence: [
      miningDepositStep(flowId),
      {
        order: 2,
        tool: "mm_memory_mining",
        args: { flow_id: flowId, auto_classify: true, write_policy: "auto_write" }
      },
      { order: 3, tool: "goal_status", args: { flow_id: flowId } },
      { order: 4, tool: "goal_verdict", only_if: "goal_status.blockers nao contem memory_required_but_empty" }
    ]
  };
}

// goalStartRequiredAction e recoverTraceabilityRequiredAction moram no SSOT
// src/error-envelope.ts (curados com evidence_required e vacinados por
// validateSequenceSteps no teste de error-envelope) — movidos no corte do P1
// do workflow revisao-adversarial.

function resourceResult(uri: string, value: unknown) {
  return {
    contents: [{ uri, mimeType: "application/json", text: JSON.stringify(value, null, 2) }]
  };
}

function resourceMeta(uri: string, name: string) {
  return { uri, name, mimeType: "application/json" };
}

function assertRegistered(kind: string, names: readonly string[]): void {
  if (names.length === 0) {
    throw new Error(`No ${kind}s registered`);
  }
}
