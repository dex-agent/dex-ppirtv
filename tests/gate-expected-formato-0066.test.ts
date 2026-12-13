import { describe, expect, it } from "vitest";
import { advanceGatesPending } from "../src/error-envelope.js";
import { providedIgnoredKeys } from "../src/gate-resolution.js";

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

  it("C-08: keys ja cobertas ficam byte-iguais (nao editamos assercao existente)", () => {
    const { gates_pending } = advanceGatesPending(["implementation_done", "evidence"], "implementacao");
    expect(gates_pending[0].expected).toContain("boolean true no provided");
    expect(gates_pending[1].expected).toContain("evidence_add");
  });
});

describe("ISSUE-LOCAL-0066 — providedIgnoredKeys nomeia chaves nao-provided insistidas", () => {
  it("C-05/C-09: provided.evidence e provided.verdict devolvem provided_ignored (hoje: silencio)", () => {
    const ignored = providedIgnoredKeys(
      { evidence: "tentativa", verdict: "tentativa", implementation_done: true },
      ["evidence", "verdict", "implementation_done"]
    );
    expect(ignored).toContain("evidence");
    expect(ignored).toContain("verdict");
    expect(ignored).not.toContain("implementation_done");
  });

  it("chaves legitimas (paths + review input) continuam aceitas (D-34)", () => {
    const ignored = providedIgnoredKeys(
      { changed_files: ["a"], deleted_files: [], review_findings: "x", review_artifact_path: "y" },
      []
    );
    expect(ignored).toEqual([]);
  });
});
