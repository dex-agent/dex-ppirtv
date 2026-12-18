// Envelope de erro acionavel na fronteira MCP.
// Contrato: docs/contracts/MCP_TOOL_ERROR_ENVELOPE_CONTRACT.md
// Localizador: PPIRTV-ERRO-QUE-ENSINA-ENVELOPE
//
// Modulo puro, sem dependencia do engine: toda funcao recebe strings/arrays
// e devolve o envelope que ensina o destravamento (codigo desambiguado,
// numeros do estado, sequencia literal com args do schema vivo, sem campos
// vazios). Unica dependencia: lang-utils (folha, sem runtime deps) para a
// constante EVIDENCE_REQUIREMENT_EXPECTED (ISSUE-LOCAL-0065).
import { EVIDENCE_REQUIREMENT_EXPECTED, VERDICT_REQUIREMENT_EXPECTED, REVIEW_COHERENCE_EXPECTED, FLOW_SOURCE_EXPECTED_PREFIX, BLOCKED_HELP_HINT } from "./lang-utils.js";

export type EnvelopeStep = {
  order: number;
  tool: string;
  args?: Record<string, unknown>;
  only_if?: string;
};

export type NextRequiredAction = {
  type: string;
  tool: string;
  reason?: string;
  args?: Record<string, unknown>;
  required_tool_sequence?: EnvelopeStep[];
  [extra: string]: unknown;
};

export type InputShapeIssue = {
  field: string;
  received_type: string;
  expected_type: string;
  example?: unknown;
};

const COOPERATOR_EXAMPLE = [
  { name: "response-evidence-fiscal", reason: "valida os achados e a integridade das provas", material: false }
];

/**
 * Segmento de numeros do estado para a mensagem fiscal bloqueada
 * (SPEC item 2 do contrato). O formato mora aqui; o engine so projeta.
 */
export function fiscalStateSegment(
  attemptCount: number,
  regressCount: number,
  maxRegressions: number,
  meetings: number
): string {
  return `attempt_count=${attemptCount}, regress_count=${regressCount}, max=${maxRegressions}, meetings=${meetings}`;
}

function meetingSequence(flowId: string): EnvelopeStep[] {
  return [
    {
      order: 1,
      tool: "goal_meeting_open",
      args: {
        flow_id: flowId,
        question: "registrar cooperacao material que destrava o veredito",
        type: "decision",
        suggested_cooperators: COOPERATOR_EXAMPLE
      }
    },
    {
      order: 2,
      tool: "goal_meeting_close",
      args: {
        flow_id: flowId,
        meeting_id: "<meeting_id retornado por goal_meeting_open>",
        participants_present: ["<copie participants_required devolvido por goal_meeting_open, com todos presentes>"],
        decision: "cooperacao registrada; liberar veredito",
        satisfies_blockers: ["required_cooperation"]
      }
    },
    {
      order: 3,
      tool: "goal_verdict",
      args: {
        flow_id: flowId,
        status: "pronto",
        rationale: "decisao de reuniao registrada e consumida por este veredito",
        evidence_ids: ["<evidence_ids obrigatorias do flow>"],
        meeting_id: "<meeting_id retornado por goal_meeting_open>",
        next_step: "avancar o fluxo apos o veredito"
      }
    }
  ];
}

function parseNumberAfter(message: string, key: string): number | null {
  const match = new RegExp(`${key}=(\\d+)`).exec(message);
  return match ? Number.parseInt(match[1], 10) : null;
}

/**
 * next_required_action do PPIRTV_FISCAL_BLOCKED.
 * Ramifica pelo codigo desambiguado do blocker (split do attempt_regress_count)
 * e termina com a rota fallback goal_status detail=full apenas quando nada
 * mais ensina. Substitui a rota circular `resolve_fiscal_blockers -> goal_status`.
 */
// ISSUE-LOCAL-0068 (emenda pos-revisor-13): helper puro — o spread de
// help_hint quando a MENSAGEM carrega regress_count > 0 (reusado pelo server
// nos ramos que montam next_required_action proprio).
export function helpHintFromMessage(message: string): Record<string, unknown> {
  const regressCount = parseNumberAfter(message, "regress_count");
  return typeof regressCount === "number" && regressCount > 0
    ? { help_hint: BLOCKED_HELP_HINT.map((h) => ({ tipo: h.tipo, referencia: h.referencia })) }
    : {};
}

export function fiscalBlockedAction(message: string, flowId = "<flow_id>"): NextRequiredAction {
  const baseArgs = { flow_id: flowId };
  // ISSUE-LOCAL-0068: quando a MENSAGEM carrega regress_count > 0, o executor
  // ja derrubou 2+ vezes no mesmo ponto — o next_required_action ganha
  // help_hint com as fontes de solucao (oraculo do eixo + memoria da casa).
  // Sem regresso: campo ausente (payload byte-igual ao de antes da 0068).
  const regressCount = parseNumberAfter(message, "regress_count");
  const helpHint = typeof regressCount === "number" && regressCount > 0
    ? { help_hint: BLOCKED_HELP_HINT.map((h) => ({ tipo: h.tipo, referencia: h.referencia })) }
    : {};
  // Rota terminal do teto de regressos (decisao do dono 2026-11-02, opcao b):
  // positivo e impossivel com locked_by_limit — encerrar com ressalva,
  // arquivar preservando blockers e abrir flow novo. Reusada nos compostos.
  const terminalReservationTail = (startOrder: number): EnvelopeStep[] => [
    {
      order: startOrder + 1,
      tool: "goal_verdict",
      args: {
        flow_id: flowId,
        status: "nao_pronto",
        rationale: "<ressalva: limite de regressos fiscal atingido; aprendizado do flow>",
        evidence_ids: ["<evidence_id>"],
        residual_risks: ["teto de regressoes terminal por desenho"],
        next_step: "abrir flow novo carregando o aprendizado quando <quando>"
      }
    },
    {
      order: startOrder + 2,
      tool: "flow_archive",
      args: { flow_id: flowId, reason: "limite de regressos fiscal (teto terminal por desenho); flow novo carrega o aprendizado" }
    },
    {
      order: startOrder + 3,
      tool: "goal_start",
      // P1 do smoke 261107 (4a copia da classe): evidence_required e source sao
      // required no schema vivo — true literal exige evidencias anexadas no flow
      // novo antes do goal_start (mesma semantica dos builders SSOT).
      args: {
        workspace: "<workspace>",
        spt_path: "<trilho do novo corte>",
        objective: "<objetivo do novo corte>",
        idempotency_key: "<chave>",
        evidence_required: true,
        source: "<fonte do GO/trilho que originou o novo corte>"
      }
    }
  ];
  if (/review_required/i.test(message)) {
    // review_required lidera qualquer bloqueio composto (inclusive sobre
    // attempts_insufficient/attempt_regress_limit): reuniao e veredito nao
    // passam ate a review estrutural ficar coerente com o fingerprint
    // vigente. O payload ensinado espelha reviewRequiredSequence do engine
    // (scope_classification/scope_reference e arrays nao vazios sao
    // obrigatorios no gate) e a receita viva do next_required_action de
    // goal_status detail=full.
    const meetingAlsoRequired =
      /required_cooperation/i.test(message) && !/required_cooperation=(?:;|$|\s)/i.test(message);
    const steps: EnvelopeStep[] = [
      {
        order: 1,
        tool: "goal_status",
        args: { ...baseArgs, detail: "full" }
      },
      {
        order: 2,
        tool: "evidence_add",
        args: {
          flow_id: flowId,
          kind: "code_review",
          title: "revisao estrutural coerente com o fingerprint vigente",
          scope_classification: "target",
          scope_reference: "<escopo revisado: arquivos alterados do flow>",
          satisfies: ["diff_reviewed", "barata_scan", "regression_risks"],
          observed_result: {
            diff_reviewed: true,
            barata_scan: true,
            reviewed_targets: ["<todos os changed_files reais do flow>"],
            searched_patterns: ["<padroes efetivamente buscados na revisao>"],
            findings: ["<achados materiais ou 'nenhum achado material'>"],
            regression_risks: ["<riscos residuais ou 'nenhum risco residual'>"]
          },
          reviewed_implementation_fingerprint:
            "<sha256 do implementation_fingerprint vigente exibido por goal_status detail=full>"
        }
      }
    ];
    if (meetingAlsoRequired) {
      steps.push(
        {
          order: 3,
          tool: "goal_meeting_open",
          args: {
            flow_id: flowId,
            question: "registrar cooperacao material que destrava o veredito",
            type: "decision",
            suggested_cooperators: COOPERATOR_EXAMPLE
          }
        },
        {
          order: 4,
          tool: "goal_meeting_close",
          args: {
            flow_id: flowId,
            meeting_id: "<meeting_id retornado por goal_meeting_open>",
            participants_present: ["<copie participants_required devolvido por goal_meeting_open, com todos presentes>"],
            decision: "cooperacao registrada; liberar veredito",
            satisfies_blockers: ["required_cooperation"]
          }
        },
        {
          order: 5,
          tool: "goal_verdict",
          args: {
            flow_id: flowId,
            status: "pronto",
            rationale: "revisao estrutural coerente e decisao de reuniao registrada",
            evidence_ids: ["<evidence_id retornado por evidence_add acima>", "<demais evidence_ids obrigatorias do flow>"],
            meeting_id: "<meeting_id retornado por goal_meeting_open>",
            next_step: "avancar o fluxo apos o veredito"
          }
        }
      );
    } else {
      steps.push({
        order: 3,
        tool: "goal_verdict",
        args: {
          flow_id: flowId,
          status: "pronto",
          rationale: "revisao estrutural coerente com o fingerprint vigente",
          evidence_ids: ["<evidence_id retornado por evidence_add acima>", "<demais evidence_ids obrigatorias do flow>"],
          next_step: "avancar o fluxo apos o veredito"
        }
      });
    }
    if (/attempt_regress_limit_reached/i.test(message)) {
      // Composto review+teto: o positivo e impossivel com locked_by_limit —
      // apos a review, a saida e a rota terminal, nunca repetir o veredito.
      while (steps.at(-1)?.tool === "goal_verdict") steps.pop();
      steps.push(...terminalReservationTail(steps.length));
      return {
    ...helpHint,
        type: "attach_structural_review_before_meetings",
        tool: "evidence_add",
        reason:
          "review_required lidera o bloqueio composto e o teto de regressos torna o veredito positivo impossivel (locked_by_limit): anexe a review estrutural e encerre pela rota terminal com ressalva (nao_pronto + flow_archive + flow novo)",
        args: { ...baseArgs, kind: "code_review", title: "revisao estrutural coerente com o fingerprint vigente" },
        required_tool_sequence: steps
      };
    }
    return {
    ...helpHint,
      type: "attach_structural_review_before_meetings",
      tool: "evidence_add",
      reason:
        "review_required lidera o bloqueio composto: reuniao e novo goal_verdict nao destravam ate a review estrutural ficar coerente com o implementation_fingerprint vigente (roteiro integral na description de goal_verdict e no next_required_action de goal_status detail=full); somente depois trate required_cooperation com satisfies_blockers",
      args: { ...baseArgs, kind: "code_review", title: "revisao estrutural coerente com o fingerprint vigente" },
      required_tool_sequence: steps
    };
  }
  if (/attempts_insufficient_before_positive_verdict/i.test(message)) {
    const attemptCount = parseNumberAfter(message, "attempt_count");
    const meetings = parseNumberAfter(message, "meetings");
    return {
    ...helpHint,
      type: "run_cooperation_cycle_before_positive_verdict",
      tool: "goal_meeting_open",
      reason: `risco recorrente exige mais uma rodada antes do veredito positivo (attempt_count=${attemptCount ?? "?"}, meetings=${meetings ?? "?"}); legacy alias: attempt_regress_count`,
      args: { ...baseArgs, suggested_cooperators: COOPERATOR_EXAMPLE },
      required_tool_sequence: [
        ...meetingSequence(flowId),
        { order: 4, tool: "goal_regress", only_if: "preferir registrar regressao deliberada em vez de meeting" },
        { order: 5, tool: "goal_verdict", only_if: "tentativas ja somarem 2+ com o proximo veredito registrado" }
      ]
    };
  }
  if (/attempt_regress_limit_reached/i.test(message)) {
    const regressCount = parseNumberAfter(message, "regress_count");
    const max = parseNumberAfter(message, "max");
    // Terminal por desenho (decisao do dono 2026-11-02, opcao b): nunca
    // prescrever repetir goal_verdict — a saida provada e encerrar com
    // ressalva, arquivar preservando blockers e abrir flow novo.
    return {
    ...helpHint,
      type: "stop_regressing_and_fix_work",
      tool: "flow_archive",
      reason: `limite de regressoes atingido (regress_count=${regressCount ?? "?"}, max=${max ?? "?"}); legacy alias: attempt_regress_count — este flow e terminal por desenho: registre veredito nao-positivo com a ressalva, arquive com reason (blockers preservados) e abra um flow novo com o aprendizado`,
      args: baseArgs
    };
  }
  if (/required_cooperation/i.test(message) && !/required_cooperation=(?:;|$|\s)/i.test(message)) {
    return {
    ...helpHint,
      type: "register_required_cooperation",
      tool: "goal_meeting_open",
      reason:
        'o fiscal exige cooperacao material nomeada: feche goal_meeting_close com satisfies_blockers=["required_cooperation"] (participantes completos e decisao) e referencie meeting_id no goal_verdict; preencher apenas cooperators/participants nao satisfaz',
      args: { ...baseArgs, suggested_cooperators: COOPERATOR_EXAMPLE },
      required_tool_sequence: meetingSequence(flowId)
    };
  }
  return {
    ...helpHint,
    type: "inspect_fiscal_blockers_full",
    tool: "goal_status",
    reason: "blocker fiscal sem rota especifica — inspecione o diagnostico completo",
    args: { ...baseArgs, detail: "full" }
  };
}

/**
 * gates_pending para goal_advance blocked: mapeia cada campo faltante do gate
 * para a forma esperada (C-8). Tabela fora do monolito; o tradutor no server
 * consome o `missing` que o engine ja carrega.
 */
const GATE_FIELD_EXPECTED: Record<string, string> = {
  implementation_done: "boolean true no provided quando a implementacao terminou de verdade",
  changed_files: "array de paths relativos tocados (declare remocoes tambem em deleted_files)",
  deleted_files: "array de paths relativos removidos, todos presentes em changed_files",
  review_findings: "resumo rastreavel da revisao (string nao vazia) no provided",
  test_executed: "boolean true no provided apos suite real executada com exit 0",
  residual_risks: "array de riscos residuais no provided do veredito",
  next_step: "string com o proximo passo e quando",
  memoria_viva_reconciled: "boolean true somente apos a cadeia memoria-viva real",
  // ISSUE-LOCAL-0065: requisito source=evidence NUNCA e satisfeito por
  // provided.evidence (a satisfacao real e genericEvidenceSatisfied —
  // gate-resolution); o expected ensina o mecanismo em vez do fallback
  // generico que gerava loop_evidence sem saida no flow do registry.
  evidence: EVIDENCE_REQUIREMENT_EXPECTED,
  // ISSUE-LOCAL-0066: requisito source=verdict — sob GOAL oficial o provided
  // e ignorado de proposito; so o goal_verdict canonico satisfaz.
  verdict: VERDICT_REQUIREMENT_EXPECTED,
  // ISSUE-LOCAL-0066: flags de missing que NEM sao campos de provided
  // (flow-engine entra em missing direto) — satisfazem com a review
  // estruturada corrente.
  diff_reviewed: "boolean true no provided COM a review estruturada corrente anexada (fornecer o boolean sem a review gera review_evidence_coherent; a review leva fp publicado por goal_status detail=full e reviewed_targets por membro exato)",
  review_evidence_coherent: REVIEW_COHERENCE_EXPECTED,
  review_current: REVIEW_COHERENCE_EXPECTED,
  // ISSUE-LOCAL-0066: requisitos de source flow (phase-profile l.99-109 e
  // l.173-178) — derivados do SPT v3, o provided nao os satisfaz.
  goal: `${FLOW_SOURCE_EXPECTED_PREFIX} (campo do YAML: goal.id/title)`,
  context: `${FLOW_SOURCE_EXPECTED_PREFIX} (campo do YAML: context)`,
  risks: `${FLOW_SOURCE_EXPECTED_PREFIX} (campo do YAML: risks)`,
  uncertainties: `${FLOW_SOURCE_EXPECTED_PREFIX} (campo do YAML: uncertainties)`,
  scope_in: `${FLOW_SOURCE_EXPECTED_PREFIX} (campos do YAML: scope.include/scope.exclude)`,
  scope_out: `${FLOW_SOURCE_EXPECTED_PREFIX} (campos do YAML: scope.include/scope.exclude)`,
  tasks: `${FLOW_SOURCE_EXPECTED_PREFIX} (campo do YAML: tasks)`,
  expected_evidence: `${FLOW_SOURCE_EXPECTED_PREFIX} (povoado no goal_start a partir da validacao do trilho)`,
  done_criteria: `${FLOW_SOURCE_EXPECTED_PREFIX} (povoado no goal_start a partir da validacao do trilho)`,
  // ISSUE-LOCAL-0066 (emenda pos-revisor-5 P2-2): requisitos source=provided
  // do gate de revisao (phase-profile l.116-118) que faltavam no mapa —
  // fornecer o boolean sem review estruturada corrente gera o blocker
  // review_evidence_coherent; a rota completa e a review estruturada (como na
  // cerimonia: fp do goal_status + membro exato).
  barata_scan: "boolean true no provided COM o barata-scan real da revisao registrado (searched_patterns + findings na review estruturada)",
  regression_risks: "array de riscos de regressao avaliados na revisao, citados na review estruturada corrente"
};

export function advanceGatesPending(
  missing: string[],
  phase?: string | null
): { phase: string | null; gates_pending: { field: string; expected: string }[] } {
  return {
    phase: phase ?? null,
    gates_pending: missing.map((field) => ({
      field,
      expected: GATE_FIELD_EXPECTED[field] ?? `forneca ${field} no provided desta fase e repita goal_advance`
    }))
  };
}

/**
 * Tabela de destravamento das familias de codigo que cruzam a fronteira MCP
 * sem tradutor hoje (secao B do contrato). Chave = regex do codigo na
 * mensagem; usada pelo classifyToolError antes do fallback.
 */
const UNBLOCK_RULES: { code: string; pattern: RegExp; action: NextRequiredAction }[] = [
  {
    code: "MEMORY_CANDIDATES_NOT_MINED",
    pattern: /MEMORY_CANDIDATES_NOT_MINED/i,
    action: { type: "run_memory_mining_first", tool: "mm_memory_mining", reason: "candidatos de memoria exigem mineracao canonica antes do consumo" }
  },
  {
    code: "MEMORY_CANDIDATE_IDENTITY_INVALID",
    pattern: /MEMORY_CANDIDATE_IDENTITY_(?:CONFLICT|DUPLICATE|REQUIRED)/i,
    action: { type: "fix_candidate_identity", tool: "mm_memory_mining", reason: "identidade do candidato (origem/revision) precisa ser unica e estavel; reexecute a mineracao" }
  },
  {
    code: "MEMORY_CANDIDATE_PROMOTION_INVALID",
    pattern: /MEMORY_CANDIDATE_PROMOTION_(?:DESTINATION_CONFLICT|FIELDS_NOT_ALLOWED|METADATA_REQUIRED|OWNER_NOT_ALLOWED|TAG_INVALID|THEME_NOT_ALLOWED)/i,
    action: { type: "fix_promotion_payload", tool: "mm_memory_candidate_resolve", reason: "promocao exige campos, owner, tag (#tema/assunto) e destino permitidos pelo contrato dex-memoria" }
  },
  {
    code: "GOAL_IDEMPOTENCY_DUPLICATE_BINDINGS",
    pattern: /GOAL_IDEMPOTENCY_DUPLICATE_BINDINGS/i,
    action: { type: "inspect_existing_goal", tool: "goal_status", reason: "idempotency_key ja vinculada a outro binding; inspecione o flow existente antes de reabrir" }
  },
  {
    code: "GOAL_LEGACY_FLOW_DIVERGED",
    pattern: /GOAL_LEGACY_FLOW_(?:OBJECTIVE_MISMATCH|VERDICTS_PRESENT)/i,
    action: { type: "revalidate_spt_for_legacy_flow", tool: "spt_validate", reason: "flow legado diverge do SPT; revalide e use goal_start com flow_role de recuperacao exato" }
  },
  {
    code: "FLOW_TERMINAL_IMMUTABLE",
    pattern: /GOAL_TERMINAL_FLOW_UNBOUND|FLOW_IMMUTABLE_AFTER_COMPLETION/i,
    action: { type: "start_new_goal_for_reexecution", tool: "spt_validate", reason: "flow terminal e imutavel; reexecucao exige novo goal_start (SPT v3)" }
  },
  {
    code: "GOAL_WORKSPACE_STORE_MISMATCH",
    pattern: /GOAL_WORKSPACE_STORE_MISMATCH/i,
    action: { type: "restart_runtime_in_flow_workspace", tool: "runtime_probe", reason: "o runtime esta preso a outro workspace; reinicie o servidor MCP com cwd do workspace do flow" }
  },
  {
    code: "OFFICIAL_GOAL_REQUIRES_GOAL_VERDICT",
    pattern: /OFFICIAL_GOAL_REQUIRES_GOAL_VERDICT/i,
    action: { type: "record_goal_verdict", tool: "goal_verdict", reason: "GOAL oficial so conclui com veredito canonico" }
  },
  {
    code: "PROGRESS_COUNTERS_INVALID",
    pattern: /PROGRESS_(?:COMPLETED_INCOMPLETE|CURRENT_INVALID|TOTAL_INVALID)/i,
    action: { type: "fix_progress_counters", tool: "goal_progress_record", reason: "ajuste completed<=total, current/total inteiros validos e reenvie" }
  },
  {
    code: "REVIEW_SNAPSHOT_INVALID",
    pattern: /REVIEW_SNAPSHOT_(?:FILE_REQUIRED|FINGERPRINT_REQUIRED|FINGERPRINT_MISMATCH)/i,
    action: { type: "rebuild_review_snapshot", tool: "goal_status", reason: "snapshot de revisao exige arquivo relativo e fingerprint do implementation_fingerprint atual (goal_status detail=full)" }
  },
  {
    code: "MEETING_LOCK_INVALID",
    pattern: /MEETING_LOCKED|MEETING_LOCK_(?:INVALID|IDENTITY_CHANGED|TIMEOUT)|MEETING_STALE_LOCK_IDENTITY_CHANGED/i,
    action: { type: "inspect_meeting_lock_owner", tool: "goal_status", reason: "lock de meeting ativo; goal_status detail=full expoe lock owner e expiracao — aguarde ou reabra com a idempotency_key correta" }
  },
  {
    code: "REVIEW_SNAPSHOT_PATH_INVALID",
    pattern: /REVIEW_SNAPSHOT_(?:OUTSIDE_WORKSPACE|SENSITIVE_PATH)/i,
    action: { type: "use_workspace_relative_non_sensitive_path", tool: "evidence_add", reason: "caminhos de snapshot precisam ser relativos, dentro do workspace e nao-sensiveis; path sensivel sob dot-dir de runtime de host (ex.: .codex/config.toml, .zcode/) e ruido de terceiro corroborado — tire o arquivo do workspace ou remova-o do changed_files (o fingerprint atual redige esses paths sem ler conteudo); segredo de produto proprio nunca entra no snapshot" }
  },
  {
    code: "REVIEW_SNAPSHOT_DECLARED_DELETION_STILL_EXISTS",
    pattern: /REVIEW_SNAPSHOT_DECLARED_DELETION_STILL_EXISTS/i,
    action: { type: "finish_declared_deletion", tool: "evidence_add", reason: "arquivo declarado como deletado ainda existe; conclua a remocao ou corrija deleted_files" }
  },
  {
    code: "RECALL_CONSUMPTION_WITHOUT_RECALL",
    pattern: /RECALL_CONSUMPTION_WITHOUT_RECALL/i,
    action: { type: "record_recall_consumption", tool: "goal_advance", reason: "confirme as referencias de recall em recall_consumption antes de avancar" }
  },
  {
    code: "DELETED_FILES_NOT_CHANGED",
    pattern: /DELETED_FILES_NOT_CHANGED/i,
    action: { type: "declare_deletion_in_changed_files", tool: "goal_advance", reason: "todo deleted_files precisa constar em changed_files (fail-closed contra remocao nao declarada)" }
  }
];

export function unblockFor(message: string): { code: string; action: NextRequiredAction } | null {
  for (const rule of UNBLOCK_RULES) {
    if (rule.pattern.test(message)) {
      return { code: rule.code, action: rule.action };
    }
  }
  return null;
}

/**
 * Normaliza a mensagem fiscal para a superficie MCP: remove segmentos
 * `required_cooperation=` vazios (chave sem valor parece "cooperador sem
 * nome" — a misleitura medida na captura de 2026-10-15).
 */
export function normalizeFiscalBlockedMessage(message: string): string {
  return message
    .replace(/; required_cooperation=(?=[;\s]|$)/gi, "")
    .replace(/required_cooperation=$(?!\S)/i, "")
    .replace(/;{2,}/g, ";")
    .replace(/;\s*$/g, "")
    .trim();
}

/**
 * Envelope de shape de input (SPEC item 5): field, received_type,
 * expected_type, example. Recebe issues zod-like ({path, expected,
 * received, message}) e devolve o ensinamento.
 */
const FIELD_EXAMPLES: Record<string, unknown> = {
  suggested_cooperators: COOPERATOR_EXAMPLE,
  cooperators: COOPERATOR_EXAMPLE,
  active_credits: ["fiscal validou as provas"],
  decision: "cooperacao registrada; liberar veredito",
  meeting_id: "mtg_<id retornado por goal_meeting_close>",
  idempotency_key: "erro-que-ensina-20261015-a",
  provided: { test_executed: true }
};

function exampleFor(expected: string, field: string): unknown {
  if (Object.prototype.hasOwnProperty.call(FIELD_EXAMPLES, field)) {
    return FIELD_EXAMPLES[field];
  }
  if (expected.includes("string")) {
    return "<string>";
  }
  if (expected.includes("boolean")) {
    return true;
  }
  if (expected.includes("number")) {
    return 0;
  }
  if (expected.includes("array")) {
    return [];
  }
  return null;
}

export function inputShapeEnvelope(
  issues: { path: (string | number | symbol)[]; expected?: string; received?: string; message?: string }[]
): InputShapeIssue[] {
  return issues.map((issue) => {
    const field = issue.path.map(String).join(".");
    const expectedType = issue.expected ?? "unknown";
    const receivedType = issue.received ?? "unknown";
    return {
      field,
      received_type: receivedType,
      expected_type: expectedType,
      example: exampleFor(expectedType, field)
    };
  });
}

/** Textos .describe() para os campos quentes (ensinam no lado do cliente via tools/list). */
export const INPUT_FIELD_DESCRIPTIONS = {
  suggested_cooperators:
    "Array de objetos {name, reason, material}. Envie um array real — NAO envie string JSON codificada.",
  cooperators:
    "Array de objetos {name, reason, material} registrados como cooperacao; material=true so quando a contribuicao mudou decisao, risco, teste, doc ou veredito.",
  active_credits: "Array de strings descrevendo creditos ativos herdados do ciclo de meeting.",
  decision: "Texto da decisao que fecha a reuniao (string nao vazia).",
  satisfies_blockers:
    'Array de blockers que a reuniao fechada satisfaz. Unico owner de meeting hoje: ["required_cooperation"] — envia-lo (com participantes completos e decisao) e referenciar meeting_id no goal_verdict e o que destrava o fiscal; preencher apenas cooperators nao satisfaz.',
  meeting_id: "ID da reuniao fechada, retornado por goal_meeting_close.",
  auto_classify: "Boolean — classificar candidatos de memoria automaticamente.",
  write_policy: "Enum 'auto_write' | 'classify_only' (default 'auto_write') — gravar memoraveis fortes direto ou apenas classificar."
} as const;

/**
 * Oracle de sequencia (fase 2A): valida os steps ENSINADOS contra o schema
 * vivo de tools/list. Duas testemunhas — a sequencia sai da funcao que emite
 * a mensagem real; o schema sai do servidor real. O oracle nunca deriva o
 * esperado do proprio codigo gerador da mensagem.
 */
export type SequenceSchemaIndex = Record<string, { required?: string[]; properties?: Record<string, unknown> }>;

export type SequenceValidationError = {
  step: number;
  tool: string;
  problem: string;
};

function isPlaceholder(value: unknown): boolean {
  return typeof value === "string" && value.trim().startsWith("<") && value.trim().endsWith(">");
}

function typeMatches(value: unknown, property: Record<string, unknown> | undefined): boolean {
  if (!property || typeof property.type !== "string") {
    return true;
  }
  const expected = property.type;
  if (isPlaceholder(value)) {
    return true;
  }
  if (expected === "string") return typeof value === "string";
  if (expected === "number") return typeof value === "number";
  if (expected === "boolean") return typeof value === "boolean";
  if (expected === "array") return Array.isArray(value);
  if (expected === "object") return typeof value === "object" && value !== null && !Array.isArray(value);
  return true;
}

export function validateSequenceSteps(
  steps: EnvelopeStep[],
  schemasByTool: SequenceSchemaIndex
): SequenceValidationError[] {
  const errors: SequenceValidationError[] = [];
  for (const step of steps) {
    const schema = schemasByTool[step.tool];
    if (!schema) {
      errors.push({ step: step.order, tool: step.tool, problem: "tool ausente no tools/list (schema vivo)" });
      continue;
    }
    const args = step.args ?? {};
    for (const requiredField of schema.required ?? []) {
      if (!(requiredField in args)) {
        errors.push({
          step: step.order,
          tool: step.tool,
          problem: `campo obrigatorio "${requiredField}" ausente nos args ensinados`
        });
      }
    }
    for (const [field, value] of Object.entries(args)) {
      const property = (schema.properties?.[field] ?? undefined) as Record<string, unknown> | undefined;
      if (!property && schema.properties) {
        errors.push({
          step: step.order,
          tool: step.tool,
          problem: `campo "${field}" nao existe no schema vivo da tool`
        });
        continue;
      }
      if (isPlaceholder(value)) {
        continue;
      }
      if (!typeMatches(value, property)) {
        errors.push({
          step: step.order,
          tool: step.tool,
          problem: `campo "${field}" com tipo ${typeof value} mas schema exige ${String(property?.type)}`
        });
      }
      const enumValues = Array.isArray(property?.enum) ? (property.enum as unknown[]) : null;
      if (enumValues && !isPlaceholder(value) && !enumValues.includes(value)) {
        errors.push({
          step: step.order,
          tool: step.tool,
          problem: `campo "${field}" com valor ${JSON.stringify(value)} fora do enum vivo ${JSON.stringify(enumValues)}`
        });
      }
    }
  }
  return errors;
}

// P1 da revisao adversarial via workflow (2026-11-07, 6 lentes convergentes):
// as sequencias que ensinam goal_start omitiam evidence_required — obrigatorio
// no schema vivo (server goalEnvelopeSchema). SSOT: os builders de sequencia de
// re-bind moram AQUI, exportados, para a vacina (validateSequenceSteps +
// schema-index com goal_start) fechar a classe "args ensinados que o schema
// rejeita" — sequencia copiavel com arg errado e falso-verde programado.

/** Args canonicos de goal_start; tudo entre <> vem do goal_envelope lido no passo 1.
 *  evidence_required vai literal true (z.boolean() no schema vivo): anexe as
 *  evidencias de produto ANTES de reenviar o goal_start — placeholder string
 *  em campo boolean reprova verbatim por tipo (P2#1 do smoke 261107). */
export function goalStartTaughtArgs(flowId: string, originHint: string) {
  return {
    workspace: "<workspace>",
    spt_path: "<spt_path>",
    objective: "<objective>",
    idempotency_key: `<idempotency_key ${originHint}>`,
    evidence_required: true,
    source: "<source>",
    flow_id: flowId
  };
}

/** Sequencia de cura de flow orfao de spt_traceability (SPT_V3_TRACEABILITY_MISSING). */
export function recoverTraceabilityRequiredAction(flowId = "<flow_id>"): NextRequiredAction {
  return {
    type: "recover_bound_spt_traceability",
    tool: "goal_start",
    reason:
      "re-bind com a MESMA idempotency_key do binding original reata o mapa canonico (key nova criaria flow duplicado); leia o goal_envelope INTEIRO no passo 1 e reenvie no passo 3 todos os campos entre <> — inclusive evidence_required e source, obrigatorios no schema vivo",
    required_tool_sequence: [
      {
        order: 1,
        tool: "goal_status",
        args: { flow_id: flowId, detail: "full" },
        only_if:
          "ler goal_envelope COMPLETO do binding original (idempotency_key, workspace, spt_path, objective, evidence_required, source) — o passo 3 reenvia exatamente esses campos"
      },
      {
        order: 2,
        tool: "spt_validate",
        args: { workspace: "<workspace>", spt_path: "<spt_path>", objective: "<objective>" }
      },
      {
        order: 3,
        tool: "goal_start",
        args: goalStartTaughtArgs(flowId, "lida no passo 1 (mesma do binding original)")
      }
    ]
  };
}

/** Sequencia de abertura de GOAL oficial (GOAL_NAO_ATIVO) — movida do server, curada com evidence_required. */
export function goalStartRequiredAction(flowId = "<flow_id>"): NextRequiredAction {
  return {
    type: "goal_start_required",
    tool: "goal_start",
    reason:
      "wrappers goal_* exigem GOAL oficial iniciado por goal_start; flow_create sozinho nao cria goal_binding — inclua evidence_required e source, obrigatorios no schema vivo",
    required_tool_sequence: [
      {
        order: 1,
        tool: "spt_validate",
        args: { workspace: "<workspace>", spt_path: "<spt_path>", objective: "<objective>" }
      },
      {
        order: 2,
        tool: "goal_start",
        args: goalStartTaughtArgs(flowId, "do envelope que voce pretende bindar")
      }
    ]
  };
}
