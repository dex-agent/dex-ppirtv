import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

// RED test para ISSUE-LOCAL-0054: --desafio imprime linha N-1 (0-based) enquanto
// --conferir exige linha N (1-based). Paridade: o numero anunciado por --desafio
// deve ser o mesmo que --conferir usa.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const porteira = path.join(repoRoot, "spt-kit", "porteira-repertorio.mjs");

let ws: string;
let trilho: string;
let sha: string;
const idxLinhas = [
  "# TOOLSBOOK",
  "## caixa-lab (reviewed)",
  "ficha-1 ferramenta de exemplo com conteudo",
  "ficha-2 outra ferramenta",
  "## fim",
];

function run(argv: string[], env: Record<string, string> = {}) {
  const r = spawnSync(process.execPath, [porteira, ...argv], { encoding: "utf8", env: { ...process.env, ...env } });
  return { code: r.status, out: String(r.stdout || ""), err: String(r.stderr || "") };
}

// Replica exata do contador da porteira (linhaDesafio): n e 0-based, derivado
// entre as linhas ELEGIVEIS (>= 20 caracteres aparados) desde a cura 0060.
function desafioContador(shaHex: string): { nZeroBased: number; linhaUmBaseado: number; trecho: string; total: number } {
  const elegiveis = idxLinhas.filter((l) => l.trim().length >= 20);
  const n = Number(BigInt("0x" + shaHex.slice(0, 16)) % BigInt(elegiveis.length));
  return { nZeroBased: n, linhaUmBaseado: n + 1, trecho: elegiveis[n].trim(), total: elegiveis.length };
}

beforeAll(() => {
  ws = mkdtempSync(path.join(tmpdir(), "porteira-parity-"));
  writeFileSync(path.join(ws, "TOOLSBOOK.index.md"), idxLinhas.join("\n") + "\n");
  trilho = path.join(ws, "trilho-teste.md");
  const corpo = `---\ndex_contract: spt\nversion: 3\nstatus: 'PRONTO'\nrecall_nivel: 'N1'\nabertura:\n  contexto: 'ctx'\n  ferramentas: 'ferr'\n  mentor: 'mentor'\n  fronteira: 'nao — fixture de teste'\n---\n\n# Trilho de teste\n`;
  writeFileSync(trilho, corpo);
  sha = createHash("sha256").update(readFileSync(trilho)).digest("hex");
});

afterAll(() => rmSync(ws, { recursive: true, force: true }));

describe("porteira-repertorio: paridade --desafio vs --conferir (off-by-one)", () => {
  it("--desafio deve anunciar linha 1-baseada igual ao que --conferir exige", () => {
    const esperado = desafioContador(sha);
    const r = run(["--desafio", trilho, "--workspace", ws]);
    expect(r.code).toBe(0);
    const doc = JSON.parse(r.out);
    // antes da cura (ISSUE-LOCAL-0054) --desafio devolvia linha_nao_vazia = n (0-based)
    // --conferir exige n + 1 (1-based); hoje os dois modos usam a mesma base
    expect(doc.desafio.linha_nao_vazia).toBe(esperado.linhaUmBaseado);
    expect(doc.desafio.trecho_exigido).toBe(esperado.trecho);
    expect(doc.desafio.total).toBe(esperado.total);
  });

  it("--conferir com recibo na linha que --desafio anuncia deve passar (mesmo numero nos dois modos)", () => {
    const esperado = desafioContador(sha);
    const stub = path.join(ws, "stub-verif.py");
    writeFileSync(stub, "import sys\nsys.exit(0)\n");

    mkdirSync(path.join(ws, ".agents/receipts/repertorio-spt"), { recursive: true });

    const doc = {
      schema: "dex.repertorio.spt.v1",
      trilho: path.basename(trilho),
      trilho_sha256: sha,
      bloco: "teste-paridade",
      quem_pagou: "vitest",
      registrado_em: "2026-12-06",
      perguntas: {
        o_que_sabemos: { resposta: "s", evidencias: [{ fonte: "m", achado: "a" }] },
        consulta_toolsbook: { intencao: "i", escada: { degrau_de_parada: "ferramenta_casa" }, consulta: "c" },
        oraculo_mentor: { consultado: null, justificativa: "sem oraculo" },
        tropecos_previstos: { tropeços: ["t"], consulta: "rg" }
      },
      cumprido: {
        testemunhas: [
          { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "napkin.md", trecho: "trecho literal com vinte caracteres", leitura: "l" },
          { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "reuso.py", saida_em: "s.txt", trecho: "linha da saida", leitura: "l" },
          { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: esperado.trecho, leitura: "linha do desafio" },
          { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg", saida_em: "s.txt", trecho: "tropeco com vinte caracteres", leitura: "l" }
        ]
      }
    };
    writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/paridade.json"), JSON.stringify(doc));

    const r = run(["--conferir", trilho, "--workspace", ws], { PORTEIRA_VERIFICADOR: stub });
    expect(r.code).toBe(0);
    expect(r.out).toContain(`desafio linha ${esperado.linhaUmBaseado}`);
  });
});
