// ISSUE-LOCAL-0058 — EMENDA pós-revisor-5 (P1, 2026-12-19): sem `if: always()`,
// um need falho deixa o job agregado SKIPPED — e `skipped` SATISFAZ o required
// check da proteção da main (doc GitHub: success, skipped e neutral contam)
// = falso verde na única barreira server-side. O vigia parseia a ÁRVORE do
// YAML (regex crua casa comentário — erro medido no ER-06 do Trilho 0058).
// NUNCA podar.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";

const REPO = path.resolve(import.meta.dirname, "..");

type Step = { name?: string; if?: string; run?: string };
type Job = { name?: string; needs?: string[]; if?: string; steps?: Step[] };
type Workflow = { jobs: Record<string, Job> };

function loadCi(): Workflow {
  const raw = readFileSync(path.join(REPO, ".github", "workflows", "ci.yml"), "utf8");
  return parseYaml(raw) as Workflow;
}

describe("ISSUE-LOCAL-0058 — agregado `check` não entrega falso verde quando a matrix falha", () => {
  it("job agregado check existe, depende da matrix e publica o context literal", () => {
    const ci = loadCi();
    const check = ci.jobs.check;
    expect(check).toBeTruthy();
    expect(check?.name).toBe("check");
    expect(check?.needs).toContain("check-matrix");
    // contexts da matrix preservados (renomear o id não pode quebrar o publicado)
    expect(ci.jobs["check-matrix"]?.name).toBe("check (${{ matrix.os }})");
  });

  it("agregado roda MESMO com need falho/cancelado (if always) — skipped satisfaz required check", () => {
    const ci = loadCi();
    const cond = String(ci.jobs.check?.if ?? "");
    expect(cond).toContain("always()");
  });

  it("existe step que FALHA explicitamente quando a matrix não passa (só always seria falso verde)", () => {
    const ci = loadCi();
    const steps = ci.jobs.check?.steps ?? [];
    const guarda = steps.filter((s) => {
      const cond = String(s.if ?? "");
      return (
        /needs\[\s*['"]check-matrix['"]\s*\]\.result/.test(cond) &&
        /!=\s*['"]success['"]/.test(cond) &&
        /exit\s+[^0]/.test(String(s.run ?? ""))
      );
    });
    expect(guarda.length).toBeGreaterThan(0);
  });
});
