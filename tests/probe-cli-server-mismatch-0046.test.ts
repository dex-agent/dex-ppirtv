import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  prepareMemoryWriterSelectorCutover,
  resumeMemoryWriterSelectorCutover,
} from "../src/memory/memory-writer-selector-cutover.js";
import { runMemoryWriterSelectorActivationProbeCli } from "../src/memory-writer-selector-activation-probe-cli.js";
import { createTempRootRegistry } from "./temp-root-registry.js";

/**
 * ISSUE-LOCAL-0046 (L3, A-06): teste direto da validação de servidor do probe
 * de ativação — a mutação L3-04 (server mismatch desarmado) SOBREVIVEU à
 * vigília; este teste fecha a lacuna. RED provado pela re-vigília.
 */
const tempRoots = createTempRootRegistry();

afterEach(async () => {
  await tempRoots.cleanup();
});

function toml(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

async function fixturePreparada() {
  const controlRoot = await tempRoots.create("ppirtv-probe-mismatch-0046-");
  const configPath = path.join(controlRoot, ".codex", "config.toml");
  const journalPath = path.join(controlRoot, ".agents", "CUTOVER", "memory-writer-selector.json");
  const canonicalRoot = path.join(controlRoot, "dex-memoria");
  const entrypoint = path.join(canonicalRoot, "bin", "dex-memoria.js");
  const memoryHome = path.join(controlRoot, "memory-home");
  const stagedCanonicalRoot = path.join(controlRoot, "staged-dex-memoria");
  const stagedEntrypoint = path.join(stagedCanonicalRoot, "bin", "dex-memoria.js");
  await mkdir(path.dirname(configPath), { recursive: true });
  await writeFile(path.join(controlRoot, "AGENTS.md"), "# synthetic consumer\n", "utf8");
  await writeFile(configPath, [
    "[mcp_servers.dex_ppirtv]",
    'command = "node"',
    `args = ["${toml(path.join(process.cwd(), "dist", "launcher.js"))}", "--workspace", "${toml(controlRoot)}"]`,
    `cwd = "${toml(process.cwd())}"`,
    "",
    "[mcp_servers.dex_ppirtv.env]",
    `DEX_MEMORIA_HOME = "${toml(memoryHome)}"`,
    `PPIRTV_DEX_MEMORIA_CANONICAL_ROOT = "${toml(stagedCanonicalRoot)}"`,
    `PPIRTV_DEX_MEMORIA_V2_ENTRYPOINT = "${toml(stagedEntrypoint)}"`,
    ""
  ].join("\n"), "utf8");
  await mkdir(path.dirname(entrypoint), { recursive: true });
  await writeFile(entrypoint, "process.exit(0);\n", "utf8");
  const paths = {
    controlRoot, configPath, journalPath,
    selector_before: "unconfigured" as const, selector_after: "v2" as const,
    canonical_root: canonicalRoot, entrypoint
  };
  await prepareMemoryWriterSelectorCutover(paths);
  return { controlRoot, configPath, journalPath, paths };
}

describe("probe de ativação: validação de servidor (teste direto ISSUE-LOCAL-0046)", () => {
  it("rejeita com PPIRTV_SELECTOR_CUTOVER_SERVER_MISMATCH quando --server difere do config", async () => {
    const { controlRoot, configPath, journalPath } = await fixturePreparada();
    await expect(
      runMemoryWriterSelectorActivationProbeCli([
        "--control-root", controlRoot, "--config", configPath, "--journal", journalPath,
        "--receipt", path.join(controlRoot, "receipt.json"),
        "--server", "servidor-errado", "--reason", "activate", "--action", "restart"
      ])
    ).rejects.toThrow("PPIRTV_SELECTOR_CUTOVER_SERVER_MISMATCH");
  });

  it("status preparado segue PENDING_RESTART (fixture íntegra)", async () => {
    const { paths } = await fixturePreparada();
    expect((await resumeMemoryWriterSelectorCutover(paths)).status).toBe("PENDING_RESTART");
  });
});
