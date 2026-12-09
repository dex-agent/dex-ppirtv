import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { parseSptDocument } from "../src/spt-contract.js";

// RED de ISSUE-LOCAL-0061: recall_nivel tipado e cobravel.
// Caso motor: N0 deve ser rejeitado com o codigo proprio RECALL_NIVEL_INVALIDO;
// ausente deve validar com default N1; N1..N5 sao aceitos.
// Caso porteira: Trilho ATIVO sem recall_nivel deve receber reject tipado da porteira.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const porteira = path.join(repoRoot, "spt-kit", "porteira-repertorio.mjs");

// Indice do TOOLSBOOK usado pela porteira (desafio de linha).
const idxLinhas = [
  "# TOOLSBOOK",
  "## spt-kit porteira de repertorio (ferramenta casa)",
  "## dex-gerar-issues-git validador de tracker",
  "## dex-testemunha verificador de recibos",
  "## fim"
];

function runPorteira(argv: string[], env: Record<string, string> = {}) {
  const r = spawnSync(process.execPath, [porteira, ...argv], {
    encoding: "utf8",
    env: { ...process.env, ...env }
  });
  return { code: r.status, out: String(r.stdout || ""), err: String(r.stderr || "") };
}

function reciboDoc(trilhoPath: string, sha: string, testemunhas: any[] = []): any {
  return {
    schema: "dex.repertorio.spt.v1",
    trilho: path.basename(trilhoPath),
    trilho_sha256: sha,
    bloco: "teste-recall-nivel",
    quem_pagou: "vitest",
    registrado_em: "2026-12-09",
    perguntas: {
      o_que_sabemos: { resposta: "recall_nivel nao e cobrado pelo kit ainda", evidencias: [{ fonte: "memoria", achado: "nenhum" }] },
      consulta_toolsbook: { intencao: "linha do desafio", escada: { degrau_de_parada: "ferramenta_casa" }, consulta: "python -B dex-toolsbook/scripts/reuso.py \"teste\"" },
      oraculo_mentor: { consultado: null, justificativa: "tema sem oraculo catalogado" },
      tropecos_previstos: { tropeços: ["stub em teste"], consulta: "rg -n teste napkin" }
    },
    cumprido: { testemunhas }
  };
}

function desafioLinha(ws: string, sha: string): string {
  const idx = path.join(ws, "TOOLSBOOK.index.md");
  const naoVazias = readFileSync(idx, "utf8").split(/\r?\n/).filter((l) => l.trim().length > 0);
  const elegiveis = naoVazias.filter((l) => l.trim().length >= 20);
  const n = Number(BigInt("0x" + sha.slice(0, 16)) % BigInt(elegiveis.length));
  return elegiveis[n].trim();
}

let ws: string;
let trilhoAtivo: string;
let shaAtivo: string;
let linhaDesafio: string;
let stubPath: string;

beforeAll(() => {
  ws = mkdtempSync(path.join(tmpdir(), "recall-nivel-"));
  writeFileSync(path.join(ws, "TOOLSBOOK.index.md"), idxLinhas.join("\n") + "\n");
  mkdirSync(path.join(ws, ".agents/receipts/repertorio-spt"), { recursive: true });
  stubPath = path.join(ws, "stub-verif.py");
  writeFileSync(stubPath, "import sys\nsys.exit(0)\n");

  // Trilho ATIVO (fora de RASCUNHO) sem recall_nivel — recebe recibo valido para isolar a prova de recall_nivel.
  const corpoAtivo = `---\ndex_contract: spt\nversion: 3\nstatus: 'PRONTO'\nowner: 'sessao-teste'\ndate: '2026-12-09'\nworkspace: '${ws}'\norigin: teste\n---\n\n# Trilho ativo sem recall_nivel\n`;
  trilhoAtivo = path.join(ws, "trilho-ativo-sem-recall.md");
  writeFileSync(trilhoAtivo, corpoAtivo);
  shaAtivo = createHash("sha256").update(readFileSync(trilhoAtivo)).digest("hex");
  linhaDesafio = desafioLinha(ws, shaAtivo);

  const recibo = reciboDoc(trilhoAtivo, shaAtivo, [
    { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "napkin.md", trecho: "qualquer trecho literal vinte caracteres", leitura: "l" },
    { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "reuso.py", saida_em: "s.txt", trecho: "linha da saida", leitura: "l" },
    { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: linhaDesafio, leitura: "linha do desafio" },
    { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg", saida_em: "s.txt", trecho: "tropeco medido com vinte chars", leitura: "l" }
  ]);
  writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/ativo.json"), JSON.stringify(recibo));
});

afterAll(() => rmSync(ws, { recursive: true, force: true }));

function documento(extra: string): string {
  return [
    "---",
    "dex_contract: spt",
    "version: 3",
    "status: 'ATIVO'",
    "owner: 'sessao-teste'",
    "date: '2026-12-09'",
    `workspace: '${ws}'`,
    "origin: teste causal",
    "goal:",
    "  id: prova-recall",
    "  title: Provar recall",
    "  objective: Provar recall_nivel",
    `abertura:`,
    "  contexto: 'ctx'",
    "  ferramentas: 'ferr'",
    "  mentor: 'mentor'",
    extra,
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

describe("recall_nivel — motor (zod estrito, v3)", () => {
  it("N0 e rejeitado pelo motor com codigo proprio RECALL_NIVEL_INVALIDO", () => {
    const res = parseSptDocument(documento("recall_nivel: 'N0'"));
    expect(res.contract).toBeNull();
    const erro = res.errors.join(" | ");
    expect(erro).toContain("RECALL_NIVEL_INVALIDO");
  });

  it("ausente valida com default N1", () => {
    const res = parseSptDocument(documento(""));
    expect(res.errors).toEqual([]);
    expect(res.contract).not.toBeNull();
    expect((res.contract as any).recall_nivel).toBe("N1");
  });

  it("N1 ate N5 sao aceitos pelo motor", () => {
    for (const nivel of ["N1", "N2", "N3", "N4", "N5"]) {
      const res = parseSptDocument(documento(`recall_nivel: '${nivel}'`));
      expect(res.errors, `nivel ${nivel} rejeitado: ${res.errors.join(" | ")}`).toEqual([]);
      expect(res.contract).not.toBeNull();
      expect((res.contract as any).recall_nivel).toBe(nivel);
    }
  });
});

describe("recall_nivel — porteira de repertorio (S13)", () => {
  it("Trilho ATIVO sem recall_nivel recebe reject tipado da porteira", () => {
    const r = runPorteira(["--conferir", trilhoAtivo, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubPath });
    // Porta atual (ANTES da cura A-03): nao conhece recall_nivel, entao nao rejeita por falta dele.
    // O teste espera rejeicao tipada por recall_nivel_ausente — RED enquanto a porteira nao cobrar.
    const junto = (r.out + r.err).toLowerCase();
    // Assercao tipada integral (revisor-20: a fraca "recall_nivel" deixava passar
    // qualquer stderr com a palavra e exit 1)
    expect(junto).toContain("recall_nivel_ausente");
    expect(r.code).toBe(1);
  });

  it("YAML malformado recebe reject de FORMA (nao recall_nivel_ausente com rota nao acionavel) — P3-1 do revisor-20", () => {
    const quebrado = path.join(ws, "trilho-yaml-quebrado.md");
    writeFileSync(quebrado, "---\ndex_contract: spt\nversion: 3\nstatus: 'PRONTO'\nrecall_nivel: [quebrado: sem-fecho\n---\n\n# corpo\n");
    const r = runPorteira(["--conferir", quebrado, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubPath });
    const junto = r.out + r.err;
    expect(r.code).toBe(1);
    expect(junto).toContain("forma_invalida");
    expect(junto).not.toContain("recall_nivel_ausente");
  });
});

describe("recall_nivel — preflight (S10, transicao compativel D1)", () => {
  const preflight = path.join(repoRoot, "spt-kit", "preflight.mjs");

  function runPreflight(conteudo: string) {
    const p = path.join(ws, "trilho-s10.md");
    writeFileSync(p, conteudo, "utf8");
    const r = spawnSync(process.execPath, [preflight, p], { encoding: "utf8" });
    return { code: r.status, out: String(r.stdout || "") + String(r.stderr || "") };
  }

  it("RASCUNHO sem recall_nivel NAO e cobrado pelo S10 (C-09)", () => {
    const rascunho = documento("").replace("status: 'ATIVO'", "status: 'RASCUNHO'");
    const r = runPreflight(rascunho);
    expect(r.out).not.toContain("recall_nivel");
  });

  it("Trilho com recall_nivel nao acusa chave desconhecida; valor fora do enum acusa RECALL_NIVEL_INVALIDO no S10 (C-10)", () => {
    const ok = runPreflight(documento("recall_nivel: 'N2'"));
    expect(ok.out).not.toContain("chave desconhecida");

    const mau = runPreflight(documento("recall_nivel: 'N0'"));
    expect(mau.out).toContain("RECALL_NIVEL_INVALIDO");
  });
});
