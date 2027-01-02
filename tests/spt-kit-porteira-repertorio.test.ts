import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

// A-03 do Trilho 2026-11-28-redesign-gate-repertorio-porteira-spt (ISSUE-LOCAL-0157):
// porteira de repertorio dex.repertorio.spt.v1 — recibo vinculado por sha256 do
// Trilho, cobrado quando sai de RASCUNHO, com desafio de linha do TOOLSBOOK.index.md.
// O verificador de testemunhas real (dex-testemunha, suíte própria) é substituído
// por stub python via PORTEIRA_VERIFICADOR: o que se testa aqui é a PORTEIRA
// (chamada, exit codes e achados), não o verificador.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const porteira = path.join(repoRoot, "spt-kit", "porteira-repertorio.mjs");

let ws: string;
let trilho: string;
let sha: string;
const idxLinhas = ["# TOOLSBOOK", "## caixa-lab (reviewed)", "ficha-1 ferramenta de exemplo com conteudo", "ficha-2 outra ferramenta", "## fim"];

function run(argv: string[], env: Record<string, string> = {}) {
  const r = spawnSync(process.execPath, [porteira, ...argv], { encoding: "utf8", env: { ...process.env, ...env } });
  return { code: r.status, out: String(r.stdout || ""), err: String(r.stderr || "") };
}

function reciboDoc(extra: Record<string, unknown> = {}) {
  type Testemunha = {
    obrigacao: string;
    tipo: "citacao" | "execucao";
    fonte?: string;
    comando?: string;
    saida_em?: string;
    trecho: string;
    leitura: string;
  };
  return {
    schema: "dex.repertorio.spt.v1",
    trilho: path.basename(trilho),
    trilho_sha256: sha,
    bloco: "teste-porteira",
    quem_pagou: "vitest",
    registrado_em: "2026-11-28",
    perguntas: {
      o_que_sabemos: { resposta: "sabemos o suficiente", evidencias: [{ fonte: "memoria", achado: "achado" }] },
      consulta_toolsbook: { intencao: "achar ferramenta de teste", escada: { degrau_de_parada: "ferramenta_casa" }, consulta: "python -B dex-toolsbook/scripts/reuso.py \"teste\"" },
      oraculo_mentor: { consultado: null, justificativa: "tema sem oraculo catalogado" },
      tropecos_previstos: { tropeços: ["stub em teste"], consulta: "rg -n teste napkin" }
    },
    cumprido: { testemunhas: [] as Testemunha[] },
    ...extra
  };
}

function linhaDesafioFixture(): string {
  // Replica do contador da porteira POS-0060: a derivacao considera somente
  // linhas elegiveis (>= 20 caracteres aparados), nao todas as nao-vazias.
  const elegiveis = idxLinhas.filter((l) => l.trim().length >= 20);
  const n = Number(BigInt("0x" + sha.slice(0, 16)) % BigInt(elegiveis.length));
  return elegiveis[n].trim();
}

beforeAll(() => {
  ws = mkdtempSync(path.join(tmpdir(), "porteira-spt-"));
  writeFileSync(path.join(ws, "TOOLSBOOK.index.md"), idxLinhas.join("\n") + "\n");
  trilho = path.join(ws, "trilho-teste.md");
  const corpo = `---\ndex_contract: spt\nversion: 3\nstatus: 'PRONTO'\nrecall_nivel: 'N1'\nabertura:\n  contexto: 'ctx'\n  ferramentas: 'ferr'\n  mentor: 'mentor'\n  fronteira: 'nao — fixture de teste'\n---\n\n# Trilho de teste\n`;
  writeFileSync(trilho, corpo);
  sha = createHash("sha256").update(readFileSync(trilho)).digest("hex");
});

afterAll(() => rmSync(ws, { recursive: true, force: true }));

describe("porteira-repertorio (S13)", () => {
  it("triade documental responde exit 0 antes de ler arquivo", () => {
    for (const f of ["--help", "--schema", "--usage"]) expect(run([f]).code).toBe(0);
  });

  it("--molde emite JSON valido com schema const e as 4 perguntas", () => {
    const doc = JSON.parse(run(["--molde"]).out);
    expect(doc.schema).toBe("dex.repertorio.spt.v1");
    expect(doc.perguntas.o_que_sabemos).toBeTruthy();
    expect(doc.perguntas.consulta_toolsbook.escada.degrau_de_parada).toBeTruthy();
    expect(doc.perguntas.oraculo_mentor.justificativa).toBeNull();
    expect(doc.perguntas.tropecos_previstos.tropeços).toBeInstanceOf(Array);
  });

  it("rascunho nao cobra (exit 0)", () => {
    writeFileSync(trilho, readFileSync(trilho, "utf8").replace("status: 'PRONTO'", "status: 'RASCUNHO'"));
    const r = run(["--conferir", trilho, "--workspace", ws]);
    expect(r.code).toBe(0);
    expect(r.out).toContain("rascunho");
    writeFileSync(trilho, readFileSync(trilho, "utf8").replace("status: 'RASCUNHO'", "status: 'PRONTO'"));
  });

  it("fora do RASCUNHO sem recibo reprova com rota", () => {
    const r = run(["--conferir", trilho, "--workspace", ws]);
    expect(r.code).toBe(1);
    expect(r.err).toContain("S13");
    expect(r.err).toContain("--molde");
  });

  it("recibo com hash ERRADO nao e prova (nao e achado)", () => {
    mkdirSync(path.join(ws, ".agents/receipts/repertorio-spt"), { recursive: true });
    const errado = reciboDoc({ trilho_sha256: "0".repeat(64) });
    writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/errado.json"), JSON.stringify(errado));
    expect(run(["--conferir", trilho, "--workspace", ws]).code).toBe(1);
  });

  it("hash certo + forma + desafio + verificador OK = exit 0; o valor do oraculo e a justificativa presente", () => {
    const stub = path.join(ws, "stub-verif.py");
    writeFileSync(stub, "import sys\nsys.exit(0)\n");
    const doc = reciboDoc();
    doc.cumprido.testemunhas = [
      { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "napkin.md", trecho: "qualquer trecho literal vinte chars", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "reuso.py", saida_em: "saida.txt", trecho: "linha da saida", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: linhaDesafioFixture(), leitura: "linha do desafio" },
      { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg", saida_em: "saida.txt", trecho: "tropeco medido com vinte chars", leitura: "l" }
    ];
    writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/certo.json"), JSON.stringify(doc));
    const r = run(["--conferir", trilho, "--workspace", ws], { PORTEIRA_VERIFICADOR: stub });
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
  });

  it("desafio de linha errado reprova", () => {
    const stub = path.join(ws, "stub-verif.py");
    const doc = reciboDoc();
    doc.cumprido.testemunhas = [
      { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "napkin.md", trecho: "qualquer trecho literal vinte chars", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "reuso.py", saida_em: "saida.txt", trecho: "linha da saida", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: "linha que nao e a do desafio", leitura: "errada" },
      { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg", saida_em: "saida.txt", trecho: "tropeco medido com vinte chars", leitura: "l" }
    ];
    writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/certo.json"), JSON.stringify(doc));
    const r = run(["--conferir", trilho, "--workspace", ws], { PORTEIRA_VERIFICADOR: stub });
    expect(r.code).toBe(1);
    expect(r.err).toContain("desafio de linha");
  });

  it("oraculo ausente SEM justificativa reprova; sem justificativa vazia", () => {
    const stub = path.join(ws, "stub-verif.py");
    const doc = reciboDoc({ perguntas: { ...reciboDoc().perguntas, oraculo_mentor: { consultado: null, justificativa: "" } } });
    writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/certo.json"), JSON.stringify(doc));
    const r = run(["--conferir", trilho, "--workspace", ws], { PORTEIRA_VERIFICADOR: stub });
    expect(r.err).toContain("oraculo_mentor");
  });

  it("verificador ausente = NAO MEDIDO (fail-closed), mesmo com o resto certo", () => {
    const doc = reciboDoc();
    doc.cumprido.testemunhas = [
      { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "napkin.md", trecho: "qualquer trecho literal vinte chars", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "reuso.py", saida_em: "saida.txt", trecho: "linha da saida", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: linhaDesafioFixture(), leitura: "linha do desafio" },
      { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg", saida_em: "saida.txt", trecho: "tropeco medido com vinte chars", leitura: "l" }
    ];
    writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/certo.json"), JSON.stringify(doc));
    const r = run(["--conferir", trilho, "--workspace", ws]); // sem PORTEIRA_VERIFICADOR e sem pacote no fixture
    expect(r.code).toBe(1);
    expect(r.err).toContain("NAO MEDIDAS");
  });

  it("verificador que reprova (exit 1) reprova a porteira", () => {
    const stubRuim = path.join(ws, "stub-ruim.py");
    writeFileSync(stubRuim, "import sys\nprint('trecho_ausente')\nsys.exit(1)\n");
    const r = run(["--conferir", trilho, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubRuim });
    expect(r.code).toBe(1);
    expect(r.err).toContain("verificar-recibo reprovou");
  });

  // ISSUE-LOCAL-0070 (2026-12-23, ligação do registry): o dex-testemunha real
  // grita a BRONCA-COM-CUSTO + cura no STDERR quando reprova (stdout --json
  // fica limpo); a porteira só propagava o stdout e a bronca morria. O achado
  // S13 tem de carregar a bronca E o custo na cara do agente.
  it("ISSUE-LOCAL-0070: achado S13 propaga a BRONCA-COM-CUSTO do stderr do verificador", () => {
    const stubBronca = path.join(ws, "stub-bronca.py");
    writeFileSync(stubBronca, [
      "import sys",
      "sys.stdout.write('{\"recibos\": [{\"obrigacoes_sem_prova\": [\"o_que_sabemos\"]}]}')",
      "sys.stderr.write('BRONCA-COM-CUSTO: trecho_ausente — custo acumulado do ledger ADVINHOU-SCHEMA (16 bloqueios/~1320 min). CURA: extraia o trecho literal do disco com extrair_trecho_literal.py.')",
      "sys.exit(1)"
    ].join("\n"));
    const doc = reciboDoc();
    doc.cumprido.testemunhas = [
      { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "napkin.md", trecho: "qualquer trecho literal vinte chars", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "reuso.py", saida_em: "saida.txt", trecho: "linha da saida", leitura: "l" },
      { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: linhaDesafioFixture(), leitura: "linha do desafio" },
      { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg", saida_em: "saida.txt", trecho: "tropeco medido com vinte chars", leitura: "l" }
    ];
    writeFileSync(path.join(ws, ".agents/receipts/repertorio-spt/bronca.json"), JSON.stringify(doc));
    const r = run(["--conferir", trilho, "--workspace", ws], { PORTEIRA_VERIFICADOR: stubBronca });
    expect(r.code).toBe(1);
    expect(r.err).toContain("BRONCA-COM-CUSTO");
    expect(r.err).toContain("custo acumulado");
  });

  // ISSUE-LOCAL-2027 (2027-01-02): sem o PAR de --- (m=null) o yamlDoc fica null
  // e o acesso yamlDoc.recall_nivel lancava TypeError — a guarda tipa a rejeicao.
  it("ISSUE-LOCAL-2027: fixture sem fechamento rejeita COM 'fechamento' SEM TypeError", () => {
    const semFechamento = path.join(ws, "sem-fechamento.md");
    writeFileSync(semFechamento, "---\ndex_contract: spt\nversion: 3\nstatus: 'EM EXECUCAO'\nrecall_nivel: 'N4'\n");
    const r = run(["--conferir", semFechamento, "--workspace", ws]);
    expect(r.code).toBe(1);
    expect(r.err).toContain("S13");
    expect(r.err).toContain("fechamento");
    expect(r.err).not.toContain("TypeError");
  });

  // ISSUE-LOCAL-2027: preflight S00 conta linhas --- e quando ha so 1, mensagem literal
  it("ISSUE-LOCAL-2027: preflight S00 mensagem literal quando ha so 1 linha ---", () => {
    const preflight = path.join(repoRoot, "spt-kit", "preflight.mjs");
    const semFechamento = path.join(ws, "preflight-sem-fechamento.md");
    writeFileSync(semFechamento, "---\ndex_contract: spt\nversion: 3\nstatus: 'EM EXECUCAO'\n");
    const r = spawnSync(process.execPath, [preflight, semFechamento], { encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("S00");
    expect(r.stdout).toContain("só há 1 linha ---");
    expect(r.stdout).toContain("falta o --- de fechamento do frontmatter");
  });

  // ISSUE-LOCAL-2027: controle positivo — SPT valido (YAML com 2 linhas ---) continua passando
  it("ISSUE-LOCAL-2027: controle positivo — SPT valido continua passando (S00=0)", () => {
    const preflight = path.join(repoRoot, "spt-kit", "preflight.mjs");
    const sptValido = path.join(ws, "spt-valido.md");
    const corpo = "---\ndex_contract: spt\nversion: 3\nstatus: 'EM EXECUCAO'\nrecall_nivel: 'N4'\nabertura:\n  contexto: 'ctx'\n  ferramentas: 'ferr'\n  mentor: 'mentor'\n---\n\n# SPT valido\n";
    writeFileSync(sptValido, corpo);
    const r = spawnSync(process.execPath, [preflight, sptValido], { encoding: "utf8" });
    // Pode ter outros achados (S10, S13), mas NAO deve ter S00
    expect(r.stdout).not.toContain("S00");
  });
});
