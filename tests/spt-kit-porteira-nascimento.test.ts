import { describe, expect, it, beforeAll, afterAll } from "vitest";
import {
  cpSync, mkdirSync, writeFileSync, readFileSync
} from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

// ISSUE-LOCAL-0212 (Trilho 2026-12-04-porteira-spt-nascimento): o modo
// --nascimento da porteira cobra de forma TYPADA se um Trilho SPT v3
// registryado NASCEU antes de trabalho de 3+ passos. Fronteira SDB: a
// maquina cobra a FORMA (trilho presente? YAML na linha 1? dex_contract:
// spt? version: 3? uncertainties nao vazio? recibo vinculado ao sha?);
// o CONTEUDO segue semantico. Isencoes: --passos 2 e --somente-leitura
// seguem verdes (leitura ou 1-2 passos nao nasce Trilho).
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const porteira = path.join(repoRoot, "spt-kit", "porteira-repertorio.mjs");
const preflight = path.join(repoRoot, "spt-kit", "preflight.mjs");
const stubVerificador = path.join(repoRoot, "spt-kit", "fixtures", "nascimento", "stub-verificador.py");
const dirFixture = path.join(repoRoot, "spt-kit", "fixtures", "nascimento");
const wsSemTrilho = path.join(dirFixture, "sem-trilho");

// Trilho minimo valido em forma: YAML na linha 1, dex_contract spt,
// version 3, uncertainties com 1+ item — a forma que o modo nascimento cobra.
const trilhoValidoYaml = `---
dex_contract: spt
version: 3
status: 'PRONTO'
owner: 'fixture'
date: '2026-01-05'
workspace: 'fixture'
abertura:
  contexto: 'fixture de teste'
  ferramentas: 'fixture de teste'
  mentor: 'fixture de teste'
origin: 'fixture'
goal:
  id: fixture
  title: 'fixture'
  objective: 'fixture'
context: 'fixture'
problem: 'fixture'
decision: 'fixture'
scope:
  include:
    - 'fixture'
  exclude:
    - 'fixture'
requirements:
  - id: REQ-01
    statement: 'fixture'
    criteria:
      - id: C-01
        statement: 'fixture'
plan:
  - 'fixture'
tasks:
  - id: A-01
    action: 'fixture'
    covers: [REQ-01]
    done_when: [C-01]
    depends_on: []
closure_gates:
  - 'fixture'
risks:
  - 'fixture'
uncertainties:
  - 'fixture'
gates:
  - 'fixture'
validation:
  - 'fixture'
execution_prompt: |
  /GOAL
  fixture
---
`;

// Mesma forma do Trilho ATIVO da suite (spt-kit-porteira-repertorio.test.ts):
// a suite do kit usa stub python via PORTEIRA_VERIFICADOR — o verificador
// real (dex-testemunha) tem suíte própria e não é simulado aqui.
function reciboDoc(trilhoArquivo: string, sha: string, linhaCita: string, extra: Record<string, unknown> = {}) {
  return {
    schema: "dex.repertorio.spt.v1",
    trilho: trilhoArquivo,
    trilho_sha256: sha,
    bloco: "fixture-nascimento",
    quem_pagou: "vitest",
    registrado_em: "2026-01-05",
    perguntas: {
      o_que_sabemos: { resposta: "sabemos o suficiente", evidencias: [{ fonte: "memoria", achado: "achado" }] },
      consulta_toolsbook: { intencao: "achar ferramenta de teste", escada: { degrau_de_parada: "ferramenta_casa" }, consulta: "python -B dex-toolsbook/scripts/reuso.py \"fixture\"" },
      oraculo_mentor: { consultado: null, justificativa: "tema sem oraculo catalogado" },
      tropecos_previstos: { tropeços: ["stub em teste"], consulta: "rg -n fixture napkin" }
    },
    cumprido: {
      testemunhas: [
        { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "nao-validado-pelo-stub.md", trecho: "trecho literal do fixture com vinte caracteres", leitura: "fixture" },
        { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: linhaCita, leitura: "linha do desafio derivada do sha" },
        { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg -n fixture napkin", saida_em: ".agents/receipts/repertorio-spt/saida.txt", trecho: "fixture: tropeco previsto 1", leitura: "fixture" }
      ]
    },
    ...extra
  };
}

// Mesmo algoritmo do desafio de linha da porteira (derivado do sha do Trilho).
function linhaDesafioPara(trilhoBytes: Buffer, linhasIdx: string[]) {
  const sha = createHash("sha256").update(trilhoBytes).digest("hex");
  const naoVazias = linhasIdx.filter((l) => l.trim().length > 0);
  const n = Number(BigInt("0x" + sha.slice(0, 16)) % BigInt(naoVazias.length));
  return { sha, linha: naoVazias[n].trim() };
}

function run(argv: string[], env: Record<string, string> = {}) {
  const r = spawnSync(process.execPath, [porteira, ...argv], { encoding: "utf8", env: { ...process.env, ...env } });
  return { code: r.status, out: String(r.stdout || ""), err: String(r.stderr || "") };
}

const LINHAS_IDX = [
  "# TOOLSBOOK (fixture nascimento)",
  "## caixa-lab (fixture)",
  "ficha-1 ferramenta de exemplo com conteudo",
  "ficha-2 outra ferramenta",
  "## fim"
];

// ---- workspaces de fixture (scope.include: spt-kit/fixtures/nascimento/)
const wsPago = path.join(dirFixture, "trilho-pago");
const wsDivergente = path.join(dirFixture, "recibo-divergente");
const wsFormaRuim = path.join(dirFixture, "forma-ruim");

beforeAll(() => {
  for (const d of [dirFixture, wsSemTrilho, wsPago, wsDivergente, wsFormaRuim]) {
    if (d) mkdirSync(d, { recursive: true });
  }
  // trilho-pago: Trilho ATIVO + recibo com trilho_sha256 BATER + stub de verificador
  const arquivoPago = path.join(wsPago, ".agents", "PLAN-TASKS", "2026-01-05-exemplo.md");
  mkdirSync(path.dirname(arquivoPago), { recursive: true });
  writeFileSync(arquivoPago, trilhoValidoYaml);
  const { sha, linha } = linhaDesafioPara(readFileSync(arquivoPago), LINHAS_IDX);
  writeFileSync(path.join(wsPago, "TOOLSBOOK.index.md"), LINHAS_IDX.join("\n") + "\n");
  const dirRecibos = path.join(wsPago, ".agents", "receipts", "repertorio-spt");
  mkdirSync(dirRecibos, { recursive: true });
  writeFileSync(path.join(dirRecibos, "fixture-pago.json"), JSON.stringify(reciboDoc("2026-01-05-exemplo.md", sha, linha)));
  // verificador LOCAL no fixture: o modo nascimento usa PORTEIRA_VERIFICADOR
  // senao <ws>/dex-testemunha/scripts/verificar-recibo.py — o fixture pago
  // embute o stub para rodar SEM env (ER-08 do Trilho), o padrao da suite.
  const dirVerifLocal = path.join(wsPago, "dex-testemunha", "scripts");
  mkdirSync(dirVerifLocal, { recursive: true });
  cpSync(stubVerificador, path.join(dirVerifLocal, "verificar-recibo.py"));
  // recibo-divergente: o MESMO layout, mas trilho_sha256 divergente (shas falsos)
  const arquivoDiv = path.join(wsDivergente, ".agents", "PLAN-TASKS", "2026-01-05-exemplo.md");
  mkdirSync(path.dirname(arquivoDiv), { recursive: true });
  writeFileSync(arquivoDiv, trilhoValidoYaml);
  const dirRecibosDiv = path.join(wsDivergente, ".agents", "receipts", "repertorio-spt");
  mkdirSync(dirRecibosDiv, { recursive: true });
  writeFileSync(path.join(dirRecibosDiv, "fixture-divergente.json"), JSON.stringify(reciboDoc("2026-01-05-exemplo.md", "0".repeat(64), LINHAS_IDX[2], {})));
  // Trilhos de FORMA ruim (C-07..C-10) em workspaces com o trilho no lugar esperado
  const formaRuim: Array<[string, string]> = [
    ["sem-yaml-linha-1.md", "# Titulo antes do bloco\n\n---\ndex_contract: spt\nversion: 3\n---\n"],
    ["dex-contract-errado.md", `---\ndex_contract: fluxo\nversion: 3\nuncertainties:\n  - 'fixture'\n---\n`],
    ["versao-diferente.md", `---\ndex_contract: spt\nversion: 2\nuncertainties:\n  - 'fixture'\n---\n`],
    ["uncertainties-vazio.md", `---\ndex_contract: spt\nversion: 3\nuncertainties: []\n---\n`]
  ];
  for (const [nome, conteudo] of formaRuim) {
    const ws = path.join(wsFormaRuim, nome.replace(/\.md$/, ""));
    const dest = path.join(ws, ".agents", "PLAN-TASKS", nome);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, conteudo);
  }
});

function parseRejeto(r: { out: string; err: string }) {
  // recusa tipada: JSON puro em stdout (ASCII) com campo trilho_ausente
  const bruto = r.out.trim() || r.err.trim();
  return JSON.parse(bruto);
}

describe("porteira modo nascimento — trilho ausente (RED ISSUE-LOCAL-0212)", () => {
  it("workspace SEM Trilho: --nascimento --passos 3 sai exit 1 com reject tipado trilho_ausente", () => {
    const r = run(["--nascimento", "--passos", "3", "--workspace", wsSemTrilho]);
    expect(r.code).toBe(1);
    const doc = parseRejeto(r);
    expect(doc.trilho_ausente).toBe(true);
  });

  it("o reject nomeia o caminho esperado .agents/PLAN-TASKS/YYYY-MM-DD-slug.md", () => {
    const doc = parseRejeto(run(["--nascimento", "--passos", "3", "--workspace", wsSemTrilho]));
    expect(String(doc.trilho_esperado || doc.caminho_esperado || ""))
      .toMatch(/\.agents\/PLAN-TASKS\/YYYY-MM-DD-slug\.md/);
  });

  it("o reject traz comando de cura nao vazio", () => {
    const doc = parseRejeto(run(["--nascimento", "--passos", "3", "--workspace", wsSemTrilho]));
    const cura = String(doc.comando_de_cura || doc.cura || doc.rota || "");
    expect(cura.trim().length).toBeGreaterThan(0);
  });
});

describe("porteira modo nascimento — forma do trilho (C-07..C-10)", () => {
  for (const [nome, _conteudo] of [
    ["sem-yaml-linha-1.md", ""],
    ["dex-contract-errado.md", ""],
    ["versao-diferente.md", ""],
    ["uncertainties-vazio.md", ""]
  ]) {
    it(`reprova Trilho ${nome} (falha de forma)`, () => {
      const ws = path.join(wsFormaRuim, nome.replace(/\.md$/, ""));
      const r = run(["--nascimento", "--passos", "3", "--workspace", ws]);
      expect(r.code).toBe(1);
    });
  }

  it("control positivo: Trilho valido em forma nao reprova forma (recibo pago: exit 0, sem reject)", () => {
    const r = run(["--nascimento", "--passos", "3", "--workspace", wsPago], {
      PORTEIRA_VERIFICADOR: stubVerificador
    });
    expect(r.code).toBe(0);
    expect(r.out).toContain("OK");
    expect(r.out).not.toContain('"rejeicao"');
  });
});

describe("porteira modo nascimento — isencao (C-14, C-15)", () => {
  it("--passos 2 segue isento: exit 0 mesmo sem Trilho", () => {
    expect(run(["--nascimento", "--passos", "2", "--workspace", wsSemTrilho]).code).toBe(0);
  });

  it("--somente-leitura segue isento: exit 0 mesmo sem Trilho", () => {
    expect(run(["--nascimento", "--somente-leitura", "--workspace", wsSemTrilho]).code).toBe(0);
  });
});

describe("porteira modo nascimento — recibo (C-16, C-17, C-18)", () => {
  it("Trilho ATIVO + recibo com trilho_sha256 BATER + verificador pago: exit 0 (controle positivo)", () => {
    const r = run(["--nascimento", "--passos", "3", "--workspace", wsPago], {
      PORTEIRA_VERIFICADOR: stubVerificador
    });
    expect(r.code).toBe(0);
  });

  it("recibo com trilho_sha256 divergente: exit 1 e o reject nomeia trilho_sha256", () => {
    const r = run(["--nascimento", "--passos", "3", "--workspace", wsDivergente], {
      PORTEIRA_VERIFICADOR: stubVerificador
    });
    expect(r.code).toBe(1);
    const doc = parseRejeto(r);
    expect(String(doc.trilho_sha256 || doc.rejeicao || "").length > 0 || JSON.stringify(doc).includes("trilho_sha256"))
      .toBe(true);
  });
});

// ---- preflight: a flag --trabalho que expoe o gate (C-11, C-12)
function runPreflight(argv: string[], env: Record<string, string> = {}) {
  const r = spawnSync(process.execPath, [preflight, ...argv], { encoding: "utf8", env: { ...process.env, ...env } });
  return { code: r.status, out: String(r.stdout || ""), err: String(r.stderr || "") };
}

describe("preflight --trabalho (RED C-11, C-12)", () => {
  it("--trabalho 3 sem Trilho: exit 1 e o achado nomeia trilho_ausente", () => {
    const r = runPreflight(["--trabalho", "3", "--workspace", wsSemTrilho]);
    expect(r.code).toBe(1);
    expect(r.out + r.err).toContain("trilho_ausente");
  });

  it("--trabalho 2 segue isento: exit 0 sem Trilho (controle positivo)", () => {
    expect(runPreflight(["--trabalho", "2", "--workspace", wsSemTrilho]).code).toBe(0);
  });

  it("--trabalho 3 com Trilho valido e recibo pago: exit 0 (controle positivo)", () => {
    const r = runPreflight(["--trabalho", "3", "--workspace", wsPago], { PORTEIRA_VERIFICADOR: stubVerificador });
    expect(r.code).toBe(0);
  });
});
