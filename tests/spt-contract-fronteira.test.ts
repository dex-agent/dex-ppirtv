import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { parseSptDocument } from "../src/spt-contract.js";
import type { SptV3Contract } from "../src/domain.js";

// RED de ISSUE-LOCAL-0261 (emenda do dono via registry, 2026-12-09):
// abertura.fronteira — pergunta condicional de fronteira semantico x
// deterministico (resposta `nao` segue; `sim` convoca dex-auditoria-fronteiras
// + mentor-documental-fronteira-estocastico-deterministica). A porteira cobra
// presenca nao-vazia fora de RASCUNHO (fronteira_ausente); o motor aceita em
// transicao compativel D1 — irmao exato do recall_nivel (ISSUE-LOCAL-0061).
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const porteira = path.join(repoRoot, "spt-kit", "porteira-repertorio.mjs");
const preflight = path.join(repoRoot, "spt-kit", "preflight.mjs");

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

function reciboDoc(trilhoPath: string, sha: string, linhaDesafio: string): any {
  return {
    schema: "dex.repertorio.spt.v1",
    trilho: path.basename(trilhoPath),
    trilho_sha256: sha,
    bloco: "teste-fronteira",
    quem_pagou: "vitest",
    registrado_em: "2026-12-09",
    perguntas: {
      o_que_sabemos: { resposta: "padrao ja provado no irmao recall_nivel", evidencias: [{ fonte: "memoria", achado: "irmao 0061" }] },
      consulta_toolsbook: { intencao: "linha do desafio", escada: { degrau_de_parada: "ferramenta_casa" }, consulta: "python -B dex-toolsbook/scripts/reuso.py \"teste\"" },
      oraculo_mentor: { consultado: null, justificativa: "tema sem oraculo catalogado" },
      tropecos_previstos: { tropeços: ["stub em teste"], consulta: "rg -n teste napkin" }
    },
    cumprido: { testemunhas: [
      { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "napkin.md", trecho: "qualquer trecho literal vinte caracteres", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "reuso.py", saida_em: "s.txt", trecho: "linha da saida", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: linhaDesafio, leitura: "linha do desafio" },
      { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg", saida_em: "s.txt", trecho: "tropeco medido com vinte chars", leitura: "l" }
    ] }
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
let trilhoSemFronteira: string;
let trilhoComFronteira: string;
let trilhoRascunhoSem: string;
let stubPath: string;

beforeAll(() => {
  ws = mkdtempSync(path.join(tmpdir(), "fronteira-"));
  writeFileSync(path.join(ws, "TOOLSBOOK.index.md"), idxLinhas.join("\n") + "\n");
  mkdirSync(path.join(ws, ".agents/receipts/repertorio-spt"), { recursive: true });
  stubPath = path.join(ws, "stub-verif.py");
  writeFileSync(stubPath, "import sys\nsys.exit(0)\n");

  // Trilho minimalista (a porteiro nao valida shape, le so o YAML): ATIVO com
  // recall_nivel e abertura SEM fronteira — recibo valido para isolar a prova.
  const sem = `---\ndex_contract: spt\nversion: 3\nstatus: 'PRONTO'\nrecall_nivel: 'N1'\nabertura:\n  contexto: 'ctx'\n  ferramentas: 'ferr'\n  mentor: 'mentor'\n---\n\n# Trilho ativo sem fronteira\n`;
  trilhoSemFronteira = path.join(ws, "trilho-sem-fronteira.md");
  writeFileSync(trilhoSemFronteira, sem);
  const reciboSem = reciboDoc(trilhoSemFronteira, createHash("sha256").update(readFileSync(trilhoSemFronteira)).digest("hex"), desafioLinha(ws, createHash("sha256").update(readFileSync(trilhoSemFronteira)).digest("hex")));
  writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/sem.json"), JSON.stringify(reciboSem));

  // Mesmo trilho COM abertura.fronteira preenchida + recibo valido.
  const com = sem.replace("  mentor: 'mentor'\n", "  mentor: 'mentor'\n  fronteira: 'nao — corte mecanico'\n");
  trilhoComFronteira = path.join(ws, "trilho-com-fronteira.md");
  writeFileSync(trilhoComFronteira, com);
  const shaCom = createHash("sha256").update(readFileSync(trilhoComFronteira)).digest("hex");
  const reciboCom = reciboDoc(trilhoComFronteira, shaCom, desafioLinha(ws, shaCom));
  writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/com.json"), JSON.stringify(reciboCom));

  // RASCUNHO sem fronteira: a porteira sai antes de cobrar.
  trilhoRascunhoSem = path.join(ws, "trilho-rascunho.md");
  writeFileSync(trilhoRascunhoSem, sem.replace("status: 'PRONTO'", "status: 'RASCUNHO'"));
});

afterAll(() => rmSync(ws, { recursive: true, force: true }));

function documento(extraAbertura: string): string {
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
    "  id: prova-fronteira",
    "  title: Provar fronteira",
    "  objective: Provar abertura.fronteira",
    "abertura:",
    "  contexto: 'ctx'",
    "  ferramentas: 'ferr'",
    "  mentor: 'mentor'",
    extraAbertura,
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

// timeout 60000: o preflight injeta o verificador real (spawn python) — frio no
// runner limpo do CI Windows (medido 2026-12-09 no corte 0061: infra, nao assercao).
describe("fronteira — motor (zod estrito, transicao compativel D1)", { timeout: 60000 }, () => {
  it("abertura.fronteira preenchida nao acusa chave desconhecida e chega no contrato (sem cast: o tipo publica o campo)", () => {
    const res = parseSptDocument(documento("  fronteira: 'nao — corte mecanico'"));
    expect(res.errors, `rejeitado: ${res.errors.join(" | ")}`).toEqual([]);
    expect(res.contract).not.toBeNull();
    expect((res.contract as SptV3Contract).abertura?.fronteira).toBe("nao — corte mecanico");
  });

  it("ausente valida (transicao compativel: Trilhos historicos seguem validos)", () => {
    const res = parseSptDocument(documento(""));
    expect(res.errors).toEqual([]);
    expect(res.contract).not.toBeNull();
    expect((res.contract as SptV3Contract).abertura?.fronteira).toBeUndefined();
  });

  it("abertura.fronteira vazio e rejeitado pelo motor (presenca nao-vazia)", () => {
    const res = parseSptDocument(documento("  fronteira: ''"));
    expect(res.contract).toBeNull();
    expect(res.errors.join(" | ")).toContain("fronteira");
  });

  it("abertura.fronteira null e rejeitado pelo motor (irmao do recall_nivel: String(null) nao engana)", () => {
    const res = parseSptDocument(documento("  fronteira:"));
    expect(res.contract).toBeNull();
    expect(res.errors.join(" | ")).toContain("fronteira");
  });
});

describe("fronteira — porteira de repertorio (S13)", () => {
  it("Trilho ATIVO com recall_nivel e abertura sem fronteira recebe reject tipado fronteira_ausente", () => {
    const r = runPorteira(["--conferir", trilhoSemFronteira, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubPath });
    expect(r.code, `saida: ${r.out} | ${r.err}`).toBe(1);
    expect(r.out + r.err).toContain("fronteira_ausente");
  });

  it("Trilho ATIVO com fronteira preenchida e recibo pago sai exit 0 (controle positivo)", () => {
    const r = runPorteira(["--conferir", trilhoComFronteira, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubPath });
    expect(r.code, `saida: ${r.out} | ${r.err}`).toBe(0);
  });

  it("Trilho RASCUNHO sem fronteira sai exit 0 (porteira nao cobra rascunho)", () => {
    const r = runPorteira(["--conferir", trilhoRascunhoSem, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubPath });
    expect(r.code, `saida: ${r.out} | ${r.err}`).toBe(0);
  });

  it("YAML malformado recebe reject de FORMA (nao fronteira_ausente com rota nao acionavel) — P3-1 do revisor-20, classe repetida pela 0261", () => {
    const quebrado = path.join(ws, "trilho-yaml-quebrado.md");
    writeFileSync(quebrado, "---\ndex_contract: spt\nversion: 3\nstatus: 'PRONTO'\nabertura:\n  fronteira: [quebrado: sem-fecho\n---\n\n# corpo\n");
    const r = runPorteira(["--conferir", quebrado, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubPath });
    const junto = r.out + r.err;
    expect(r.code).toBe(1);
    expect(junto).toContain("forma_invalida");
    expect(junto).not.toContain("fronteira_ausente");
  });
});

describe("fronteira — preflight (S10, irmao do recall_nivel)", () => {
  function runPreflight(conteudo: string) {
    const p = path.join(ws, "trilho-s10.md");
    writeFileSync(p, conteudo, "utf8");
    const r = spawnSync(process.execPath, [preflight, p], { encoding: "utf8" });
    return { code: r.status, out: String(r.stdout || "") + String(r.stderr || "") };
  }

  it("abertura.fronteira presente e vazia acusa S10", () => {
    const r = runPreflight(documento("  fronteira: ''"));
    expect(r.out).toContain("S10");
    expect(r.out).toContain("fronteira");
  });

  it("abertura sem fronteira NAO acusa chave desconhecida nem cobranca de fronteira (D1)", () => {
    const r = runPreflight(documento(""));
    expect(r.out).not.toContain("chave desconhecida");
    expect(r.out).not.toContain("fronteira");
  });

  it("abertura.fronteira preenchida nao acusa", () => {
    const r = runPreflight(documento("  fronteira: 'nao — corte mecanico'"));
    expect(r.out).not.toContain("chave desconhecida");
    expect(r.out).not.toContain("fronteira_ausente");
  });
});
