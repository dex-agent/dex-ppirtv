import { describe, expect, it } from "vitest";
import { runToolCli } from "../src/tool-cli.js";

/**
 * ISSUE-LOCAL-0046 (L3, A-06): teste direto de `runToolCli` — a mutação
 * L3-29 (modo ausente retorna 0) SOBREVIVEU à vigília; este teste fecha a
 * lacuna. RED provado pela re-vigília (ver RED-GREEN-L3.md).
 */
describe("runToolCli sem modo (teste direto ISSUE-LOCAL-0046)", () => {
  it("argv vazio sai com exit 1 (modo ausente é erro, não sucesso)", async () => {
    await expect(runToolCli([])).resolves.toBe(1);
  });

  it("--help sai com exit 0", async () => {
    await expect(runToolCli(["--help"])).resolves.toBe(0);
  });
});
