// Teste da derivação do desafio (ISSUE-LOCAL-0060).
// A porteira deriva a linha exigida entre as não-vazias do TOOLSBOOK.index.md;
// o verificador dex-testemunha reprova trechos < 20 caracteres. A derivacao
// precisa considerar somente linhas elegiveis (>= 20 caracteres aparados).
// Uso:
//   node tests/porteira-desafio.test.mjs               -- propriedade: nenhum desafio < 20
//   node tests/porteira-desafio.test.mjs --red         -- reproduz o bug (exit 1 quando acha)
//   node tests/porteira-desafio.test.mjs --degenerado  -- indice sem linha elegivel => null
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORTEIRA = path.join(RAIZ, "porteira-repertorio.mjs");

const MODO = process.argv.includes("--red") ? "red"
  : process.argv.includes("--degenerado") ? "degenerado" : "propriedade";

function desafio(trilhoPath, ws) {
  const r = spawnSync(process.execPath, [PORTEIRA, "--desafio", trilhoPath, "--workspace", ws],
    { encoding: "utf8" });
  const bruto = r.stdout || "";
  const inicio = bruto.indexOf("{");
  if (inicio < 0) throw new Error(`saida sem JSON: ${bruto.slice(0, 200)} | stderr: ${r.stderr.slice(0, 200)}`);
  return JSON.parse(bruto.slice(inicio));
}

// Indice realista: a maioria >= 20 caracteres, algumas curtas de verdade.
const LINHAS = [];
for (let i = 1; i <= 40; i++) LINHAS.push(`- [Ficha ${i}](ficha-${i}.md) — ferramenta ${i} com proposito de uma linha`);
LINHAS.push("## uv (reviewed)", "## gh", "## bd", "## ai");

function workspace(indice) {
  const ws = mkdtempSync(path.join(tmpdir(), "porteira-0060-"));
  writeFileSync(path.join(ws, "TOOLSBOOK.index.md"), indice.join("\n") + "\n");
  return ws;
}

function trilhoVariante(base, i) {
  return base + `\n<!-- variante ${i}: alterna o sha para varrer a derivacao -->\n`;
}

const TRILHO_BASE = `---
dex_contract: spt
version: 3
status: 'RASCUNHO'
title: 'fixture do desafio'
---

# fixture
`;

const trilho = path.join(tmpdir(), "porteira-0060-trilho.md");

if (MODO === "degenerado") {
  const ws = mkdtempSync(path.join(tmpdir(), "porteira-0060-"));
  // todas as nao-vazias < 20 chars: nenhuma linha elegivel
  writeFileSync(path.join(ws, "TOOLSBOOK.index.md"), "curta\noutra\nultima\n");
  writeFileSync(trilho, TRILHO_BASE);
  const d = desafio(trilho, ws);
  if (d.desafio !== null) {
    console.error(`DEGENERADO: desafio deveria ser null, veio ${JSON.stringify(d.desafio)}`);
    process.exit(1);
  }
  console.log("degenerado honesto: desafio null (NAO MEDIDO declarado)");
  rmSync(ws, { recursive: true, force: true });
  rmSync(trilho, { force: true });
  process.exit(0);
}

const ws = workspace(LINHAS);
let achou_curto = null;
const TENTATIVAS = 400;
for (let i = 0; i < TENTATIVAS; i++) {
  writeFileSync(trilho, trilhoVariante(TRILHO_BASE, i));
  const d = desafio(trilho, ws);
  if (!d.desafio) continue;
  const linha = String(d.desafio.trecho_exigido || "");
  if (linha.trim().length < 20) { achou_curto = { i, linha, n: d.desafio.linha_nao_vazia }; break; }
}
rmSync(ws, { recursive: true, force: true });
rmSync(trilho, { force: true });

if (MODO === "red") {
  if (achou_curto) {
    console.log(`RED reproduzido: variante ${achou_curto.i} deriva desafio de ${achou_curto.linha.trim().length} chars ("${achou_curto.linha}") — o verificador reprovara`);
    process.exit(0);
  }
  console.error(`RED nao reproduzido em ${TENTATIVAS} variantes — fixture insuficiente`);
  process.exit(1);
}

// Modo propriedade (pos-fix): nenhuma variante pode derivar desafio curto.
if (achou_curto) {
  console.error(`FALHOU: variante ${achou_curto.i} deriva desafio curto ("${achou_curto.linha}")`);
  process.exit(1);
  }
console.log(`propriedade OK: ${TENTATIVAS} variantes, nenhum desafio < 20 caracteres`);
process.exit(0);
