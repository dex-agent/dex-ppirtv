import { describe, expect, it } from "vitest";
import { advanceGatesPending } from "../src/error-envelope.js";
import { providedIgnoredKeys } from "../src/gate-resolution.js";
import { FULL_PROFILE, COMPACT_PROFILE } from "../src/phase-profile.js";

// Varredura ESTRUTURAL (emenda pos-revisor-5 P2-2): TODA key de requisito de
// TODAS as fases (full e compact) + as flags de missing do engine tem entrada
// no mapa — nenhuma cai no fallback generico. Pega qualquer key futura
// automaticamente.
const FLAGS_DO_ENGINE = ["review_evidence_coherent", "review_current"];

function todasAsKeysDeGate(): { perfil: string; key: string }[] {
  const keys: { perfil: string; key: string }[] = [];
  for (const [nome, perfil] of [["full", FULL_PROFILE], ["compact", COMPACT_PROFILE]] as const) {
    for (const [fase, reqs] of Object.entries(perfil.gateRequirements)) {
      for (const req of reqs as { key: string }[]) {
        keys.push({ perfil: `${nome}:${fase}`, key: req.key });
      }
    }
  }
  for (const flag of FLAGS_DO_ENGINE) keys.push({ perfil: "(engine)", key: flag });
  return keys;
}

describe("ISSUE-LOCAL-0066 — varredura estrutural do mapa (nenhum fallback generico)", () => {
  it("P2-2: nenhuma key de requisito de nenhuma fase nem flag do engine cai no fallback generico", () => {
    const noFallback = todasAsKeysDeGate().filter(({ key }) => {
      const { gates_pending } = advanceGatesPending([key], null);
      return gates_pending[0].expected.includes("no provided desta fase e repita goal_advance");
    });
    expect(noFallback).toEqual([]);
  });
});

// ISSUE-LOCAL-0066 (revisor-5 no corte 0065): o mapa GATE_FIELD_EXPECTED
// cobria so keys provided (+ evidence da 0065); toda key fora dele caia no
// fallback generico "forneca X no provided desta fase" que ENSINA MECANISMO
// IMPOSSIVEL: sob GOAL oficial o provided e IGNORADO de proposito para o
// requisito verdict (so o goal_verdict canonico satisfaz), e
// review_evidence_coherent/review_current nem sao campos de provided.
// providedIgnoredKeys, por sua vez, aceitava provided.evidence/verdict em
// silencio (as keys estavam nos requirementKeys da fase). Cura: constantes
// com o mecanismo real em src/lang-utils.ts (fonte unica, padrao da 0065),
// +3 entradas + regra por source no mapa, e providedIgnoredKeys descontando
// as keys nao-provided do accepted.

describe("ISSUE-LOCAL-0066 — expected por mecanismo real (sem fallback generico)", () => {
  it("C-03: verdict recebe o mecanismo real (goal_verdict canonico), nunca o fallback generico", () => {
    const { gates_pending } = advanceGatesPending(["verdict"], "validacao");
    const expected = gates_pending[0].expected;
    expect(expected).toContain("goal_verdict canonico");
    expect(expected.toLowerCase()).toContain("nunca satisfaz");
    expect(expected).not.toContain("forneca verdict no provided desta fase");
  });

  it("C-04: review_evidence_coherent e review_current recebem o mecanismo da review corrente", () => {
    for (const field of ["review_evidence_coherent", "review_current"]) {
      const { gates_pending } = advanceGatesPending([field], "revisao");
      const expected = gates_pending[0].expected;
      expect(expected).toContain("nao sao campos de provided");
      expect(expected).toContain("membro exato");
      expect(expected).not.toContain(`forneca ${field} no provided desta fase`);
    }
  });

  it("C-07: as 9 keys de source flow recebem expected proprio (source flow), nunca o fallback generico", () => {
    const keys = ["goal", "context", "risks", "uncertainties", "scope_in", "scope_out", "tasks", "expected_evidence", "done_criteria"];
    for (const field of keys) {
      const { gates_pending } = advanceGatesPending([field], "implementacao");
      const expected = gates_pending[0].expected;
      expect(expected).toContain("source flow"), field;
      expect(expected).toContain("spt_validate");
      expect(expected).not.toContain(`forneca ${field} no provided desta fase`);
    }
  });

  it("P2-2: as 3 keys do gate de revisao (diff_reviewed/barata_scan/regression_risks) tem expected com a rota da review estruturada", () => {
    for (const field of ["diff_reviewed", "barata_scan", "regression_risks"]) {
      const { gates_pending } = advanceGatesPending([field], "revisao");
      const expected = gates_pending[0].expected;
      expect(expected).toContain("review estruturada");
      expect(expected).not.toContain(`forneca ${field} no provided desta fase`);
    }
  });

  it("byte-igual: keys ja cobertas ficam inalteradas (nao editamos assercao existente)", () => {
    const { gates_pending } = advanceGatesPending(["implementation_done", "evidence"], "implementacao");
    expect(gates_pending[0].expected).toContain("boolean true no provided");
    expect(gates_pending[1].expected).toContain("evidence_add");
  });
});

describe("ISSUE-LOCAL-0066 — providedIgnoredKeys nomeia chaves nao-provided insistidas", () => {
  it("C-05: providedIgnoredKeys devolve EXATAMENTE evidence e verdict (nem mais nem menos)", () => {
    const ignored = providedIgnoredKeys(
      { evidence: "tentativa", verdict: "tentativa", implementation_done: true },
      ["evidence", "verdict", "implementation_done"]
    );
    expect(ignored).toEqual(["evidence", "verdict"]);
  });

  it("C-09: o receipt do gate_check nomeia provided_ignored com as chaves nao-provided (varre o caminho do gate via funcao pura + forma do receipt)", () => {
    // O receipt do gate_check (flow-engine) monta provided_ignored por esta
    // funcao; o caso com provided.verdict/provided.evidence na fase validacao
    // tem que nomear as duas (combinado nº 5: a recusa/receipt ensina).
    const provided = { evidence: "x", verdict: "y", test_executed: true };
    const ignored = providedIgnoredKeys(provided, ["evidence", "verdict", "test_executed"]);
    expect(ignored).toEqual(["evidence", "verdict"]);
    // e as chaves legitimas da validacao ficam de fora:
    expect(providedIgnoredKeys({ residual_risks: [], next_step: "x" }, ["residual_risks", "next_step"])).toEqual([]);
  });

  it("chaves legitimas (paths + review input) continuam aceitas (D-34)", () => {
    const ignored = providedIgnoredKeys(
      { changed_files: ["a"], deleted_files: [], review_findings: "x", review_artifact_path: "y" },
      []
    );
    expect(ignored).toEqual([]);
  });
});
