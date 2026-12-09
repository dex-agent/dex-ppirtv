import { describe, expect, it } from "vitest";
import { advanceGatesPending } from "../src/error-envelope.js";
import {
  providedRequirementDiagnostic,
  resolveGateRequirements
} from "../src/gate-resolution.js";

// ISSUE-LOCAL-0065 (registry, flow_20261209173848322_4169_0072): o blocker do
// requisito source=evidence mandava o operador preencher provided.evidence —
// caminho que POR CONSTRUCAO nunca satisfaz (genericEvidenceSatisfied,
// gate-resolution l.343: satisfacao = evidence anexada com satisfies ∩
// expected_evidence, OU receipt de teste, OU criterion_proof aprovado).
// Cura: o expected do blocker documenta a forma real (o erro-que-ensina),
// sem tocar a semantica de satisfacao (camping rules do motor).
//
// A key `evidence` mora no gate da fase `teste` (phase-profile l.122) e no
// perfil alternativo (l.188) — nao na fase `revisao`; o titulo da ficha
// original cita gate_revisao e foi corrigido no dialogo da ficha.

const REQUISITO_EVIDENCE = { key: "evidence", source: "evidence" as const, kind: "non_empty_string" as const };

function flowFake(evidenceSatisfies: string[]) {
  return {
    flow_id: "flow_teste_0065",
    expected_evidence: ["X"],
    changed_files: ["src/um.ts"],
    evidence: [
      {
        evidence_id: "evd_0065_teste",
        flow_id: "flow_teste_0065",
        kind: "code_review",
        satisfies: evidenceSatisfies,
        scope_reference: "src/um.ts",
        observed_result: { flat: true }
      }
    ]
  } as any;
}

describe("ISSUE-LOCAL-0065 — formato do requisito evidence (gate source=evidence)", () => {
  it("C-06 (caracterizacao, sematica intocada): evidence com satisfies ∩ expected_evidence satisfaz o requisito", () => {
    const res = resolveGateRequirements({
      flow: flowFake(["X"]),
      requirements: [REQUISITO_EVIDENCE],
      provided: {},
      canonicalVerdictRequired: false
    } as any);
    expect(res).toHaveLength(1);
    expect(res[0].satisfied).toBe(true);
    expect(res[0].satisfied_by).toBe("evidence");
  });

  it("C-02..C-05 (RED): bloqueio com evidence fora do expected_evidence ensina a forma real — evidence_add, satisfies ∩ expected_evidence, receipt/criterion_proof e a negativa de provided.evidence", () => {
    const res = resolveGateRequirements({
      flow: flowFake(["diff_reviewed", "barata_scan", "regression_risks"]),
      requirements: [REQUISITO_EVIDENCE],
      provided: {},
      canonicalVerdictRequired: false
    } as any);
    expect(res[0].satisfied).toBe(false);

    const pending = advanceGatesPending(["evidence"], "teste");
    expect(pending.gates_pending).toHaveLength(1);
    expect(pending.gates_pending[0].field).toBe("evidence");
    const expected = pending.gates_pending[0].expected;
    expect(expected).toContain("evidence_add");
    expect(expected).toContain("expected_evidence");
    expect(expected.toLowerCase()).toContain("receipt");
    expect(expected.toLowerCase()).toContain("criterion_proof");
    expect(expected).toContain("provided.evidence");
    expect(expected).toContain("nao e o mecanismo");
  });

  it("C-07 (RED): a frase antiga 'forneca evidence no provided desta fase' nao aparece mais no expected da key evidence", () => {
    const pending = advanceGatesPending(["evidence"], "teste");
    expect(pending.gates_pending[0].expected).not.toContain("forneca evidence no provided desta fase");
  });

  it("C-05 (RED, sitio 2): o diagnostic do campo evidence tambem ensina o mecanismo, nao apenas o shape do provided", () => {
    const diag = providedRequirementDiagnostic("evidence", "string qualquer tentativa da bancada");
    expect(diag).not.toBeNull();
    expect(diag!.expected).toContain("evidence_add");
    expect(diag!.expected).toContain("nao e o mecanismo");
  });
});
