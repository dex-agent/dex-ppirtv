import { describe, expect, it } from "vitest";
import { runtimeRecordId } from "../src/memory/memory-store.js";

/**
 * ISSUE-LOCAL-0046 (L3, A-06): teste direto de `runtimeRecordId` — a mutação
 * L3-19 (template do id) SOBREVIVEU à vigília (nenhum teste da suíte pegava);
 * este teste fecha a lacuna. RED provado pela re-vigília (ver RED-GREEN-L3.md).
 */
describe("runtimeRecordId (teste direto ISSUE-LOCAL-0046)", () => {
  it("compõe prefixo + seed + flowId sanitizado (assinatura (prefix, flowId, seed))", () => {
    expect(runtimeRecordId("mm", "2026-12-20T10:00:00Z", "flow_1")).toBe(
      "mm_flow_1_2026-12-20T10_00_00Z"
    );
  });

  it("sanitiza caracteres fora de [A-Za-z0-9_-] no flowId para _", () => {
    expect(runtimeRecordId("mm", "flow 1:com/espacos", "seed")).toBe("mm_seed_flow_1_com_espacos");
  });

  it("trunca a seed em 80 e o flowId em 48 caracteres", () => {
    const flowId = "f".repeat(60);
    const seed = "s".repeat(120);
    const id = runtimeRecordId("mm", flowId, seed);
    expect(id).toBe(`mm_${"s".repeat(80)}_${"f".repeat(48)}`);
  });

  it("prefixo viaja inteiro no início do id (âncora da mutação L3-19)", () => {
    expect(runtimeRecordId("xyz", "s", "f").startsWith("xyz_")).toBe(true);
  });
});
