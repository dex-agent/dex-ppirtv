import type { Flow } from "./domain.js";

// Utilitarios puros compartilhados: motor e modulos de politica importam daqui
// (fonte unica — nasceram no monolito e sairam junto da politica de meetings).

export function unique(values: string[]): string[] {
  // SPT input-nunca-bloqueante-frentes-2: flows legados podem carregar o
  // artefato de cliente {"value": X} em changed_files; o filtro tolerante
  // descarta o nao-string em vez de lancar TypeError criptico na leitura.
  return [...new Set(values.filter((value) => typeof value === "string" && value.trim().length > 0))];
}

export function truthy(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  if (typeof value === "string") {
    return value.trim().length > 0;
  }
  return Boolean(value);
}

export function stringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }
  return value ? [String(value)] : [];
}


export function uniqueCooperators(values: Flow["cooperators"]): Flow["cooperators"] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = `${value.name}\n${value.reason}\n${value.material}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return value.name.trim().length > 0 && value.reason.trim().length > 0;
  });
}

export function requireText(value: string | undefined, field: string): void {
  if (!value || value.trim().length === 0) {
    throw new Error(`${field} is required`);
  }
}

export function nowIso(): string {
  return new Date().toISOString();
}

// Comparacao tolerante de textos de envelope (objective): case e espacos
// colapsados. Nasceu no monolito e saiu junto da politica de goal binding
// (onda da maratona 2026-11-17; consumidores: flow-engine startGoal e
// goal-binding-compat).
export function normalizeComparable(text: string): string {
  const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim();
  return normalize(text);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// ISSUE-LOCAL-0065 (registry, flow_20261209173848322_4169_0072): o expected do
// blocker do requisito source=evidence mandava preencher provided.evidence —
// caminho que por construcao nunca satisfaz (a satisfacao real e
// genericEvidenceSatisfied, src/gate-resolution.ts). O texto do mecanismo mora
// AQUI (fonte unica): gate-resolution.ts (diagnostic do campo) e
// error-envelope.ts (modulo puro, sem depender do motor) importam dela —
// decisao da sessao 2026-12-09: texto por key, sem refatorar assinaturas.
export const EVIDENCE_REQUIREMENT_EXPECTED =
  "anexe evidence via evidence_add cuja lista satisfies intercepte o expected_evidence do flow (ou receipt de teste valido, ou criterion_proof aprovado SPT v3); o campo provided.evidence nao e o mecanismo";

// ISSUE-LOCAL-0066 (revisor-5 no corte 0065): requisito source=verdict — sob
// GOAL oficial o provided e IGNORADO de proposito para este requisito
// (gate-resolution officialGoalNeedsCanonicalVerdict); so o goal_verdict
// canonico satisfaz. O fallback generico mandava preencher provided.verdict —
// mecanismo impossivel que gerava loop.
export const VERDICT_REQUIREMENT_EXPECTED =
  "o veredito nao se preenche no provided: sob GOAL oficial o provided e ignorado de proposito para este requisito — o mecanismo real e o goal_verdict canonico (status + rationale + evidence_ids citando as provas aprovadas); provided.verdict nunca satisfaz";

// ISSUE-LOCAL-0066: review_evidence_coherent/review_current NEM sao campos de
// provided (nao ha requisito com essas keys — flow-engine entra em missing
// direto); satisfazem com a review estruturada corrente anexada.
export const REVIEW_COHERENCE_EXPECTED =
  "review_evidence_coherent e review_current nao sao campos de provided: satisfazem com a review estruturada corrente anexada (kind code_review/review, satisfies diff_reviewed + barata_scan + regression_risks, reviewed_implementation_fingerprint = o publicado por goal_status detail=full, reviewed_targets cobrindo changed_files por membro exato)";

// ISSUE-LOCAL-0066 (emenda pos-revisor-5): requisito de source flow satisfaz
// com o valor do tipo contratado NO FLOW ou provided do MESMO tipo
// (gate-resolution l.245-246/:311-315); a rota de entrega e o provided no
// gate_check/goal_advance ou update_flow_facts — NAO spt_validate (que so
// valida e devolve, nao grava campos do flow).
export const FLOW_SOURCE_EXPECTED_PREFIX =
  "requisito de source flow: satisfaz com o valor do tipo contratado no flow OU com o provided do mesmo tipo entregue no gate_check/goal_advance (ou update_flow_facts); spt_validate so valida e devolve, nao grava campos do flow";

// ISSUE-LOCAL-0068: help_hint do next_required_action quando o flow travou —
// a palavra do dono 18/12: "se tu ta executando o SPT, se tu ta atrapalhado,
// chama ajuda do oraculo, chama o oraculo em code ou um outro oraculo ou um
// mentor" + "perguntas discriminantes fixadas antes de consultar" (evita
// viés de confirmação). Caso real: flow 5249_0001 do registry, ~1h de
// retries mecânicos até o oraculo-clean-code resolver na 1a consulta.
export const BLOCKED_HELP_HINT = [
  {
    tipo: "oraculo",
    referencia:
      "TRAVOU? 2+ recusas no mesmo ponto ou loop de retry: PARE e chame o oraculo do eixo — $oraculo-clean-code (codigo), $oraculo-refatoracao (refatoracao), $oraculo-legado (legado); fixe as perguntas discriminantes ANTES de consultar"
  },
  {
    tipo: "memoria",
    referencia:
      "a memoria da casa ja pode ter o destravamento: .agents/GATILHOS-VIVOS.md (coreografia da cerimonia: CPs -> gold -> mining -> goal_status antes do verdict) e .agents/napkin.md (casos-irmaos); mentor-documental-<assunto> quando a duvida for de dominio"
  }
] as const;

