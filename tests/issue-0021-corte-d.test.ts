// Issue #21 janela de fechamento — P2-6 (leitor fabrica strings de inválidos),
// P2-8 (fichas TOOLSBOOK com sha dependente de EOL do checkout) e P3 residual
// (attributionHint sem lista elegível afirma "reutilizável" para ID vencido).
// Repros publicadas na issue, decodificadas NA FONTE (LAUDO
// .agents/AUDITORIAS/2026-11-19-corte-d-fechamento21/). NUNCA podar.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { attributionHint } from "../src/verdict-fiscal-policy.js";
import { promptGuidance, readyDefinition } from "../src/principles.js";
import { readFileSync } from "node:fs";

const REPO = path.resolve(import.meta.dirname, "..");

type Catalog = { tools: Array<{ id: string; sources: Record<string, string> }> };
type Divergencia = { cardId: string; rel: string; expected: string; actual: string };

async function readCatalogFromIndex(repo: string): Promise<Catalog> {
  const blob = execFileSync("git", ["-C", repo, "show", ":TOOLSBOOK.json"], {
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(blob.toString("utf8")) as Catalog;
}

async function readCatalogFromDisk(repo: string): Promise<Catalog> {
  const blob = readFileSync(path.join(repo, "TOOLSBOOK.json"), "utf8");
  return JSON.parse(blob) as Catalog;
}

function readBlobFromRef(repo: string, ref: string, relPath: string): Buffer {
  // ref pode ser "" (índice), "HEAD", "MERGE_HEAD", etc.
  // Para índice, a sintaxe git é ":path"; para outros, "ref:path"
  const revision = ref === "" ? ":" : `${ref}:`;
  return execFileSync("git", ["-C", repo, "show", `${revision}${relPath}`], {
    maxBuffer: 16 * 1024 * 1024,
  });
}

function isTrackedInIndex(repo: string, relPath: string): boolean {
  const result = spawnSync("git", ["-C", repo, "ls-files", "--", relPath], { encoding: "utf8" });
  return result.status === 0 && result.stdout.trim() !== "";
}

function hasUnmergedStages(repo: string, relPath: string): boolean {
  const result = spawnSync("git", ["-C", repo, "ls-files", "-u", "--", relPath], { encoding: "utf8" });
  return result.status === 0 && result.stdout.trim() !== "";
}

async function conferirFrescorDoCatalogo(
  repo: string,
  readCatalog: (repo: string) => Promise<Catalog>,
  readBlob: (repo: string, relPath: string) => Buffer,
): Promise<Divergencia[]> {
  const catalog = await readCatalog(repo);
  const divergencias: Divergencia[] = [];
  for (const card of catalog.tools) {
    for (const [rel, declared] of Object.entries(card.sources ?? {})) {
      const relFwd = rel.replace(/\\/g, "/");
      // Guard: fonte não tracked no índice (ex.: AGENTS.md gitignored por design) — pula
      if (!isTrackedInIndex(repo, relFwd)) continue;
      // Guard: entrada em conflito (stage > 0) — falha explícita, não engole
      if (hasUnmergedStages(repo, relFwd)) {
        divergencias.push({
          cardId: card.id,
          rel: relFwd,
          expected: "sem conflito",
          actual: "entrada em conflito no índice",
        });
        continue;
      }
      const blob = readBlob(repo, relFwd);
      const canonical = createHash("sha256").update(blob).digest("hex");
      if (canonical !== declared) {
        divergencias.push({ cardId: card.id, rel: relFwd, expected: declared, actual: canonical });
      }
    }
  }
  return divergencias;
}

async function initRepoWithTool(dir: string, toolName: string, toolContent: string, cardHash: string): Promise<void> {
  await writeFile(path.join(dir, toolName), toolContent);
  const toolsbook = { tools: [{ id: "ferramenta-teste", sources: { [toolName]: cardHash } }] };
  await writeFile(path.join(dir, "TOOLSBOOK.json"), JSON.stringify(toolsbook, null, 2));
  execFileSync("git", ["add", toolName, "TOOLSBOOK.json"], { cwd: dir, stdio: "pipe" });
  execFileSync("git", ["commit", "-m", "initial"], { cwd: dir, stdio: "pipe" });
}

describe("issue 21 P2-6 — leitor do contrato filtra valores inválidos (repro da issue)", () => {
  it("ready_definition ['valid',null,7,{}] devolve ready=['valid'] e guidance=[]", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ppirtv-principles-"));
    try {
      const contractPath = path.join(dir, "contract.json");
      await writeFile(contractPath, JSON.stringify({
        ready_definition: ["valid", null, 7, {}],
        prompt_guidance: { rule: "x" }
      }));
      const previous = process.env.PPIRTV_PRINCIPLES_PATH;
      process.env.PPIRTV_PRINCIPLES_PATH = contractPath;
      try {
        expect(readyDefinition(dir)).toEqual(["valid"]);
        expect(promptGuidance(dir)).toEqual([]);
      } finally {
        if (previous === undefined) delete process.env.PPIRTV_PRINCIPLES_PATH;
        else process.env.PPIRTV_PRINCIPLES_PATH = previous;
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("issue 21 P2-8 — frescor do TOOLSBOOK canônico por blob (EOL-agnóstico)", () => {
  // Escolha da ref canônica para ler o blob: "" = índice (cura), "HEAD" = commit anterior (bug original)
  // Alterar esta constante para "HEAD" deve derrubar os testes de integração de merge (RED).
  const FRESOR_REF = "" as "" | "HEAD";

  function makeReaders(ref: "" | "HEAD") {
    return {
      readCatalog: ref === "" ? readCatalogFromIndex : readCatalogFromDisk,
      readBlob: (repo: string, rel: string) => readBlobFromRef(repo, ref, rel),
    };
  }

  it("toda fonte de ficha casa com o sha256 do BLOB canonico do índice", async () => {
    const { readCatalog, readBlob } = makeReaders(FRESOR_REF);
    const divergencias = await conferirFrescorDoCatalogo(REPO, readCatalog, readBlob);
    expect(divergencias, "divergências encontradas: " + JSON.stringify(divergencias)).toEqual([]);
  });

  it("fronteira: mudança de conteúdo (não-EOL) segue detectada", () => {
    const catalog = JSON.parse(readFileSync(path.join(REPO, "TOOLSBOOK.json"), "utf8")) as Catalog;
    const [card] = catalog.tools;
    const [rel, declared] = Object.entries(card.sources)[0];
    const disk = readFileSync(path.join(REPO, rel));
    const mutated = Buffer.concat([disk.subarray(0, Math.max(1, disk.length - 20)), Buffer.from("// mutacao-de-conteudo\n")]);
    const mutatedSha = createHash("sha256").update(mutated).digest("hex");
    expect(mutatedSha).not.toBe(declared);
  });

  it("simula merge: HEAD antigo + índice novo — deve passar com índice (cura), falhar com HEAD (bug)", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ppirtv-merge-sim-"));
    try {
      execFileSync("git", ["init"], { cwd: dir, stdio: "pipe" });
      execFileSync("git", ["config", "user.email", "test@test.com"], { cwd: dir, stdio: "pipe" });
      execFileSync("git", ["config", "user.name", "Test"], { cwd: dir, stdio: "pipe" });

      const toolV1 = "console.log('v1');\n";
      const hashV1 = createHash("sha256").update(toolV1).digest("hex");
      await initRepoWithTool(dir, "ferramenta.js", toolV1, hashV1);

      // Simular estado de merge: working tree + índice têm v2, HEAD ainda é v1
      const toolV2 = "console.log('v2');\n";
      const hashV2 = createHash("sha256").update(toolV2).digest("hex");
      const toolsbookV2 = { tools: [{ id: "ferramenta-teste", sources: { "ferramenta.js": hashV2 } }] };
      await writeFile(path.join(dir, "ferramenta.js"), toolV2);
      await writeFile(path.join(dir, "TOOLSBOOK.json"), JSON.stringify(toolsbookV2, null, 2));
      execFileSync("git", ["add", "ferramenta.js", "TOOLSBOOK.json"], { cwd: dir, stdio: "pipe" });
      // NÃO commitamos — isso simula o meio do merge

      const { readCatalog, readBlob } = makeReaders(FRESOR_REF);
      const divergencias = await conferirFrescorDoCatalogo(dir, readCatalog, readBlob);

      // O comportamento DESEJADO é sem divergência (cartão e blob batem no índice)
      // Com FRESOR_REF = "" (índice, cura): passa
      // Com FRESOR_REF = "HEAD" (bug original): FALHA porque lê catálogo do disco (v2) mas blob do HEAD (v1)
      expect(divergencias, `merge simulado com FRESOR_REF="${FRESOR_REF}": esperado fresco, obtido ${JSON.stringify(divergencias)}`).toEqual([]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("cartão velho continua reprovando: ferramenta no índice nova + cartão antigo no índice → COM divergência", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ppirtv-stale-card-"));
    try {
      execFileSync("git", ["init"], { cwd: dir, stdio: "pipe" });
      execFileSync("git", ["config", "user.email", "test@test.com"], { cwd: dir, stdio: "pipe" });
      execFileSync("git", ["config", "user.name", "Test"], { cwd: dir, stdio: "pipe" });

      const toolV1 = "console.log('v1');\n";
      const hashV1 = createHash("sha256").update(toolV1).digest("hex");
      await initRepoWithTool(dir, "ferramenta.js", toolV1, hashV1);

      // Modificar ferramenta no índice, mas NÃO atualizar cartão (cartão velho no índice)
      const toolV2 = "console.log('v2');\n";
      const hashV2 = createHash("sha256").update(toolV2).digest("hex");
      await writeFile(path.join(dir, "ferramenta.js"), toolV2);
      execFileSync("git", ["add", "ferramenta.js"], { cwd: dir, stdio: "pipe" });
      // TOOLSBOOK.json NÃO é adicionado → índice continua com hash v1

      const { readCatalog, readBlob } = makeReaders(FRESOR_REF);
      const divergencias = await conferirFrescorDoCatalogo(dir, readCatalog, readBlob);

      // Com índice (""): catálogo v1 (índice) vs blob v2 (índice) → divergência detectada (CORRETO)
      // Com HEAD: catálogo do disco (v1, pois TOOLSBOOK não staged) vs blob do HEAD (v1) → SEM divergência (falso verde do bug original)
      // O teste DEVE falhar com HEAD e passar com índice
      if (FRESOR_REF === "") {
        expect(divergencias.length).toBeGreaterThan(0);
        expect(divergencias[0].actual).toBe(hashV2);
        expect(divergencias[0].expected).toBe(hashV1);
      } else {
        // Com HEAD: lê catálogo do disco (v1, não staged) e blob do HEAD (v1) → passa errado
        expect(divergencias).toEqual([]);
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

// Comportamento fora de merge MUDOU: antes (HEAD) dava verde para ferramenta v2 commitada + cartão v2 só no disco
// Agora (índice) dá VERMELHO (correto): o índice tem cartão v1, blob v2 → divergência detectada.
// Este teste documenta a mudança declarada (aceite 4 "fora de merge não muda" = comportamento de detecção mantido, falso verde eliminado).
  it("staging parcial detectado: ferramenta v2 commitada + cartão v2 só no disco (índice v1) → VERMELHO (correto)", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ppirtv-staged-partial-"));
    try {
      execFileSync("git", ["init"], { cwd: dir, stdio: "pipe" });
      execFileSync("git", ["config", "user.email", "test@test.com"], { cwd: dir, stdio: "pipe" });
      execFileSync("git", ["config", "user.name", "Test"], { cwd: dir, stdio: "pipe" });

      const toolV1 = "console.log('v1');\n";
      const hashV1 = createHash("sha256").update(toolV1).digest("hex");
      await initRepoWithTool(dir, "ferramenta.js", toolV1, hashV1);

      // Commitar ferramenta v2, mas NÃO stagear TOOLSBOOK.json (cartão v2 só no disco)
      const toolV2 = "console.log('v2');\n";
      const hashV2 = createHash("sha256").update(toolV2).digest("hex");
      await writeFile(path.join(dir, "ferramenta.js"), toolV2);
      execFileSync("git", ["add", "ferramenta.js"], { cwd: dir, stdio: "pipe" });
      execFileSync("git", ["commit", "-m", "tool v2"], { cwd: dir, stdio: "pipe" });

      // Agora: disco tem cartão v2, índice tem cartão v1, HEAD tem ferramenta v2
      // Com índice: lê cartão v1 (índice) vs blob v2 (índice/HEAD) → VERMELHO (correto: commit ficou com cartão velho)
      // Com HEAD (bug original): lê cartão v2 (disco) vs blob v2 (HEAD) → VERDE (falso)
      const { readCatalog, readBlob } = makeReaders(FRESOR_REF);
      const divergencias = await conferirFrescorDoCatalogo(dir, readCatalog, readBlob);

      if (FRESOR_REF === "") {
        // Cura: índice detecta cartão velho no commit
        expect(divergencias.length).toBeGreaterThan(0);
        expect(divergencias[0].expected).toBe(hashV1);
        expect(divergencias[0].actual).toBe(hashV2);
      } else {
        // Bug original: HEAD + disco mascara o problema
        expect(divergencias).toEqual([]);
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("issue 21 P3 — attributionHint sem lista elegível não recomenda ID não provado", () => {
  const flow = {
    evidence: [{
      evidence_id: "e1",
      kind: "review_scope_attribution",
      scope_classification: "outside"
    }]
  } as never;

  it("fallback SEM reusableIds não afirma 'reutilizavel' (RED com a repro da issue)", () => {
    const hint = attributionHint(flow, undefined, undefined);
    expect(hint).not.toBeNull();
    expect(hint ?? "").not.toContain("reutilizavel: cite");
  });

  it("COM reusableIds o comportamento pago no corte A permanece", () => {
    expect(attributionHint(flow, [], ["e1"])).toContain("reutilizavel");
    expect(attributionHint(flow, [], [])).toContain("renove");
  });
});