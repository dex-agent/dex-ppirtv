import { describe, expect, it } from "vitest";
import { classifyToolError } from "../src/server.js";
import {
  rejectForwardings,
  withRejectForwardings,
  validaEncaminhamentosDoMapa,
} from "../src/reject-forwarding.js";

// ISSUE-LOCAL-0067 (GO do dono 261213): rejects de gate/fiscal carregavam
// code + proximo comando mas NAO encaminhavam para as fontes de solucao
// gravadas (oraculo, mentor-documental, napkin/memoria de caso-irmao) — o
// executor entra em loop de retries mecanicos. Cura: mapa versionado
// code->encaminhamentos em src/reject-forwarding.ts, colado na saida do
// classificador unico do MCP (classifyToolError, src/server.ts) via wrapper
// puro. Fundamento documental: mentor-documental-fronteira (SDB, l.429) —
// "The reject signal is the typed response back to the proposer"; reject
// pobre faz o proposer alucinar sucesso (openai-agents-js #1104).

const CODES_DO_INCIDENTE = [
  "SPT_V3_EVIDENCE_STALE",
  "REVIEW_SNAPSHOT_FINGERPRINT_MISMATCH",
  "SPT_V3_CRITERION_COVERAGE_REQUIRED",
  "PPIRTV_FISCAL_BLOCKED",
  "REVIEW_SCOPE_DECLARED_PATH",
  "REVIEW_SCOPE_UNATTRIBUTED_PATH",
  // Emenda pos-aceite-final do registry (261213): codes reais do incidente
  // da fase timeline de la, curados ao vivo com as fontes de vcs.
  "EVIDENCIA_AUSENTE",
  "SPG_ATRASADO",
] as const;

describe("ISSUE-LOCAL-0067 — mapa de encaminhamentos por code", () => {
  it("C-01: cada code do incidente devolve >= 2 encaminhamentos (1 gravado + 1 especialista)", () => {
    for (const code of CODES_DO_INCIDENTE) {
      const enc = rejectForwardings(code);
      expect(enc.length, `code ${code}`).toBeGreaterThanOrEqual(2);
      expect(enc.some((e) => ["memoria", "napkin", "plaquinha", "spg"].includes(e.tipo)), `code ${code} tem fonte gravada`).toBe(true);
      expect(enc.some((e) => ["oraculo", "mentor"].includes(e.tipo)), `code ${code} tem especialista`).toBe(true);
    }
  });

  it("C-06: forma do mapa inteiro — toda entrada tem >= 2 encaminhamentos, tipo no enum e referencia nao vazia", () => {
    const violacoes = validaEncaminhamentosDoMapa();
    expect(violacoes).toEqual([]);
  });

  it("code irmao SEM entrada especifica herda a familia COM o mix prometido (gravado + especialista) em TODAS as familias", () => {
    const irmãos: [string, string][] = [
      ["REVIEW_SCOPE_DUPLICATE_PATH", "REVIEW_SCOPE_"],
      ["SPT_V3_TRACEABILITY_MISSING", "SPT_V3_"],
      ["REVIEW_SNAPSHOT_OUTSIDE_WORKSPACE", "REVIEW_SNAPSHOT_"],
      ["MEETING_LOCK_TIMEOUT", "MEETING_"],
    ];
    for (const [irmão, familia] of irmãos) {
      const enc = rejectForwardings(irmão);
      expect(enc.length, `familia ${familia}`).toBeGreaterThanOrEqual(2);
      expect(enc.some((e) => ["memoria", "napkin", "plaquinha", "spg"].includes(e.tipo)), `${familia} tem fonte gravada`).toBe(true);
      expect(enc.some((e) => ["oraculo", "mentor"].includes(e.tipo)), `${familia} tem especialista`).toBe(true);
    }
  });

  it("code fora do mapa devolve [] (nenhuma entrada inventada)", () => {
    expect(rejectForwardings("SENSITIVE_CONTENT_BLOCKED")).toEqual([]);
    expect(rejectForwardings("FLOW_NOT_FOUND")).toEqual([]);
  });
});

describe("ISSUE-LOCAL-0067 — gancho no classificador unico do MCP", () => {
  const MENSAJE_FISCAL_REAL =
    "PPIRTV_FISCAL_BLOCKED: review_required; required_cooperation=";

  it("C-03: reject emitido pelo classificador real carrega code + next_required_action + fontes_de_solucao (>= 2)", () => {
    const payload = classifyToolError(new Error(MENSAJE_FISCAL_REAL), { flow_id: "flow_teste_0067" });
    expect(payload.code).toBe("PPIRTV_FISCAL_BLOCKED");
    expect(payload.next_required_action).toBeTruthy();
    const fontes = (payload as { fontes_de_solucao?: unknown[] }).fontes_de_solucao;
    expect(Array.isArray(fontes)).toBe(true);
    expect(fontes!.length).toBeGreaterThanOrEqual(2);
  });

  it("C-04: payload de code sem entrada fica byte-igual (mesma REFERENCIA de objeto, campo ausente — nunca null nem [])", () => {
    const payload = classifyToolError(new Error("SENSITIVE-like token vazou no texto"), undefined);
    const depois = withRejectForwardings(payload);
    expect(Object.keys(depois)).not.toContain("fontes_de_solucao");
    expect(depois).toBe(payload);
  });

  it("wrapper puro: payload com entrada ganha o campo sem alterar code/next_required_action", () => {
    const payload = { code: "SPT_V3_EVIDENCE_STALE", recoverable: true, next_required_action: { type: "re-attest" } };
    const depois = withRejectForwardings(payload as Record<string, unknown>);
    expect(depois.code).toBe("SPT_V3_EVIDENCE_STALE");
    expect(depois.next_required_action).toBe((payload as { next_required_action: unknown }).next_required_action);
    const fontes = depois.fontes_de_solucao as unknown[];
    expect(fontes.length).toBeGreaterThanOrEqual(2);
  });
});
