import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ISSUE-LOCAL-0064 (registry, 2026-12-09): a instalação MCP da bancada registry
// rodava dist ANTERIOR ao a566700 e rejeitava `abertura.fronteira` enquanto a
// porteira do spt-kit EXIGE a chave — as duas máquinas mutualmente excludentes
// (contorno: julgamento no contexto + S13 declarado). Cura na causa: rebuild da
// instalação + ESTE teste de paridade kit×MCP na lane dona.
//
// Ouro da revisão da 0063 (revisor-16), agora com vacina: check verde NÃO prova
// paridade kit×MCP — o spt_validate REAL (entrypoint dist/index.js, protocolo
// 2024-11-05) é interrogado sobre os campos novos do kit (fronteira, irmao do
// recall_nivel). Se um corte futuro mudar o kit e esquecer o motor que o MCP
// serve, este teste pega na mesma classe.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function documento(fronteira: string): string {
  const linha = fronteira === "__AUSENTE__"
    ? ""
    : `  fronteira: '${fronteira}'`;
  return [
    "---",
    "dex_contract: spt",
    "version: 3",
    "status: 'ATIVO'",
    "owner: 'teste-paridade-0064'",
    "date: '2026-12-09'",
    `workspace: '${repoRoot.split(path.sep).join("/")}'`,
    "recall_nivel: 'N1'",
    "origin: teste causal",
    "goal:",
    "  id: paridade-kit-mcp",
    "  title: Paridade kit x MCP",
    "  objective: spt_validate aceita os campos novos do kit",
    "abertura:",
    "  contexto: 'ctx'",
    "  ferramentas: 'ferr'",
    "  mentor: 'mentor'",
    linha,
    "context: c",
    "problem: p",
    "decision: d",
    "scope:",
    "  include: [i]",
    "  exclude: [e]",
    "requirements:",
    "  - id: REQ-01",
    "    statement: R.",
    "    criteria:",
    "      - id: C-01",
    "        statement: C.",
    "plan: [Executar.]",
    "tasks:",
    "  - id: A-01",
    "    action: Executar.",
    "    covers: [REQ-01]",
    "    done_when: [C-01]",
    "    depends_on: []",
    "    evidence_requirements:",
    "      - id: ER-01",
    "        proves: [C-01]",
    "        method: test",
    "        procedure: Executar.",
    "        expectation:",
    "          kind: boolean_assertion",
    "          expected: true",
    "closure_gates: [Fechar.]",
    "risks: [R.]",
    "uncertainties: [U.]",
    "gates: [G.]",
    "validation: [V.]",
    "execution_prompt: |",
    "  /GOAL",
    "  Executar.",
    "---",
    "# corpo"
  ].join("\n");
}

function sptValidate(repo: string, sptPath: string): Promise<{ valid: boolean; bruto: string }> {
  return new Promise((resolve, reject) => {
    const filho = spawn(process.execPath, ["dist/index.js"], { cwd: repo, stdio: ["pipe", "pipe", "pipe"] });
    let buf = "";
    const armadilha = setTimeout(() => { filho.kill(); reject(new Error("spt_validate: sem resposta em 25s")); }, 25000);
    filho.stdout.on("data", (d: Buffer) => {
      buf += d.toString();
      for (const linha of buf.split("\n")) {
        if (!linha.trim()) continue;
        try {
          const msg = JSON.parse(linha);
          if (msg.id === 2) {
            clearTimeout(armadilha);
            filho.kill();
            const texto = String(msg.result?.content?.[0]?.text ?? JSON.stringify(msg.error ?? {}));
            let doc: any = {};
            try { doc = JSON.parse(texto); } catch { doc = { bruto: texto }; }
            resolve({ valid: doc.valid === true, bruto: texto });
            return;
          }
        } catch { /* linha parcial */ }
      }
    });
    filho.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "paridade-0064", version: "1.0.0" } } }) + "\n");
    filho.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "spt_validate", arguments: { workspace: repo, spt_path: sptPath } } }) + "\n");
  });
}

// Fixtures DENTRO do workspace: o spt_validate recusa spt_path fora do
// workspace (binding) — tmpdir externo reprova por causa alheia ao teste.
const ws = path.join(repoRoot, ".agents", "PLAN-TASKS", "fixtures-paridade-0064");

// timeout 60000: entrypoint do MCP frio no runner limpo do CI (mesmo piso dos
// testes de spawn python — infra, nao assercao)
describe("ISSUE-LOCAL-0064 — paridade kit x MCP (spt_validate real)", { timeout: 60000 }, () => {
  beforeAll(() => {
    mkdirSync(ws, { recursive: true });
  });

  afterAll(() => rmSync(ws, { recursive: true, force: true }));

  it("trilho ATIVO com abertura.fronteira preenchida valida no MCP (o campo que a porteira exige)", async () => {
    const p = path.join(ws, "com-fronteira.md");
    writeFileSync(p, documento("nao — corte mecanico"));
    const r = await sptValidate(repoRoot, p);
    expect(r.valid, `bruto: ${r.bruto.slice(0, 600)}`).toBe(true);
    expect(r.bruto).not.toContain("Unrecognized key");
  });

  it("trilho SEM fronteira segue valido no MCP (transicao compativel D1, irmao do recall_nivel)", async () => {
    const p = path.join(ws, "sem-fronteira.md");
    writeFileSync(p, documento("__AUSENTE__"));
    const r = await sptValidate(repoRoot, p);
    expect(r.valid, `bruto: ${r.bruto.slice(0, 600)}`).toBe(true);
  });

  it("abertura.fronteira presente e vazia reprova no MCP (mesma forma que a porteira recusa)", async () => {
    const p = path.join(ws, "fronteira-vazia.md");
    writeFileSync(p, documento(""));
    const r = await sptValidate(repoRoot, p);
    expect(r.valid, `bruto: ${r.bruto.slice(0, 300)}`).toBe(false);
    expect(r.bruto).toContain("fronteira");
  });
});
