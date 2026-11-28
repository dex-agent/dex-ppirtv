#!/usr/bin/env node
// porteira-repertorio.mjs — check S13 do spt-kit: recibo de repertorio dex.repertorio.spt.v1
// vinculado ao sha256 do Trilho (ISSUE-LOCAL-0157 do registry, GO do dono 2026-11-28).
// A porteira cobra quando o Trilho sai de RASCUNHO; rascunho em edicao nao paga burocracia.
// Fronteira SDB: esta porteira cobra FORMA (hash, campos, justificativa presente, desafio
// de linha, chamada ao verificador); valor de justificativa e escolha de ferramenta sao
// semanticos (dono/mesa). Exit: 0 = sem achados; 1 = com achados.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parse } from "yaml";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);

// Triade documental (P4 erro-que-ensina): --help/--schema/--usage respondem exit 0
// ANTES de qualquer leitura de arquivo — nunca ENOENT por flag.
const DOC = {
  name: "spt-kit porteira-repertorio.mjs",
  usage: [
    "node porteira-repertorio.mjs --conferir <trilho.md> --workspace <ws>",
    "node porteira-repertorio.mjs --molde",
    "node porteira-repertorio.mjs --desafio <trilho.md> --workspace <ws>"
  ],
  schema: {
    contract: "dex.repertorio.spt.v1",
    vigencia: "recibo valido apenas para o SPT cujo trilho_sha256 bate com o sha256 dos bytes do Trilho",
    cobranca: "dispara quando o status do Trilho sai de RASCUNHO",
    perguntas: {
      o_que_sabemos: "obrigatoria: resposta + evidencias[]",
      consulta_toolsbook: "obrigatoria: escada (degrau de parada) + intencao + execucao da consulta com saida anexada + desafio de linha",
      oraculo_mentor: "opcional: ausente exige justificativa nao-vazia (maquina cobra SE justificou)",
      tropecos_previstos: "obrigatoria: lista + testemunha da consulta ao napkin/GATILHOS-VIVOS"
    },
    testemunhas: "cumprido.testemunhas[] pela porta dex.testemunha.v1; obrigatorias: o_que_sabemos, consulta_toolsbook, tropecos_previstos",
    exit: "0 = sem achados; 1 = com achados"
  },
  examples: [
    "node porteira-repertorio.mjs --conferir .agents/PLAN-TASKS/meu-trilho.md --workspace C:/Users/Administrator/.agents/skills",
    "node porteira-repertorio.mjs --molde > recibo.json"
  ]
};
const DOC_FLAGS = { "--help": "help", "-h": "help", "--schema": "schema", "--usage": "usage" };
const docFlag = args.find((a) => DOC_FLAGS[a]);
if (docFlag) {
  const map = {
    help: () => { console.log(`${DOC.name}\n\nUso:\n  ${DOC.usage.join("\n  ")}\n\nExemplos:\n  ${DOC.examples.join("\n  ")}`); },
    schema: () => { console.log(JSON.stringify(DOC.schema, null, 2)); },
    usage: () => { console.log(DOC.usage.join("\n")); }
  };
  map[DOC_FLAGS[docFlag]]();
  process.exit(0);
}

function opt(flag) {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
}

const MOLDE = {
  schema: "dex.repertorio.spt.v1",
  trilho: "caminho/relativo/do-trilho.md",
  trilho_sha256: "<sha256 dos BYTES do arquivo do Trilho — node -e \"crypto...\" ou a propria porteira --desafio informa>",
  bloco: "nome-curto-do-bloco",
  quem_pagou: "sessao/agent que pagou as 4 perguntas",
  registrado_em: "AAAA-MM-DD",
  perguntas: {
    o_que_sabemos: {
      resposta: "sintese do que a casa ja sabe do tema",
      evidencias: [{ fonte: "memoria/doc/gatilho (caminho)", achado: "trecho ou achado concreto" }]
    },
    consulta_toolsbook: {
      intencao: "a intencao pesquisada em uma frase",
      escada: { degrau_de_parada: "plataforma|biblioteca_padrao|dependencia|ferramenta_casa|criar" },
      consulta: "comando real executado (ex.: python -B dex-toolsbook/scripts/reuso.py \"<intencao>\" --receipt)"
    },
    oraculo_mentor: {
      consultado: { quem: "oraculo-<eixo> ou mentor-documental-<tema>", pedido: "o que pediu", veredito: "o que devolveu" },
      justificativa: null
    },
    tropecos_previstos: {
      tropeços: ["tropeco previsto 1", "tropeco previsto 2"],
      consulta: "rg -n \"<termo>\" .agents/napkin.md .agents/GATILHOS-VIVOS.md (ou caminho consultado)"
    }
  },
  cumprido: {
    testemunhas: [
      { obrigacao: "o_que_sabemos", tipo: "citacao", fonte: "caminho/da/fonte.md", trecho: "trecho LITERAL e continuo, 20+ caracteres", leitura: "o que entendeu" },
      { obrigacao: "consulta_toolsbook", tipo: "execucao", comando: "python -B dex-toolsbook/scripts/reuso.py \"<intencao>\" --receipt", saida_em: ".agents/receipts/repertorio-spt/saida-consulta.txt", trecho: "linha LITERAL da saida salva", leitura: "o que a saida mostra" },
      { obrigacao: "consulta_toolsbook", tipo: "citacao", fonte: "TOOLSBOOK.index.md", trecho: "LINHA DO DESAFIO (a porteira --desafio informa qual)", leitura: "linha lida do indice pela proof-of-reading" },
      { obrigacao: "tropecos_previstos", tipo: "execucao", comando: "rg -n \"<termo>\" .agents/napkin.md .agents/GATILHOS-VIVOS.md", saida_em: ".agents/receipts/repertorio-spt/saida-tropecos.txt", trecho: "linha LITERAL da saida", leitura: "tropeco relevante achado" }
    ]
  }
};

if (args.includes("--molde")) { console.log(JSON.stringify(MOLDE, null, 1)); process.exit(0); }

const trilhoPath = opt("--conferir") || opt("--desafio");
const ws = opt("--workspace");
const soDesafio = args.includes("--desafio");

if (!trilhoPath || !ws) {
  console.error("uso: node porteira-repertorio.mjs --conferir <trilho.md> --workspace <ws>  (--molde | --desafio | --help)");
  process.exit(2);
}

const achados = [];
const add = (msg) => achados.push(msg);

// --- hash do Trilho (sha256 dos bytes) — mesmo algoritmo que sha256SptDocument
const trilhoBytes = existsSync(trilhoPath) ? readFileSync(trilhoPath) : null;
if (!trilhoBytes) { console.error(`S13: trilho inexistente: ${trilhoPath}`); process.exit(1); }
const sha = createHash("sha256").update(trilhoBytes).digest("hex");

// --- desafio de linha do TOOLSBOOK.index.md (derivado do sha do Trilho)
function linhaDesafio() {
  const idx = `${ws}/TOOLSBOOK.index.md`;
  if (!existsSync(idx)) return null;
  const naoVazias = readFileSync(idx, "utf8").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!naoVazias.length) return null;
  const n = Number(BigInt("0x" + sha.slice(0, 16)) % BigInt(naoVazias.length));
  return { n, total: naoVazias.length, linha: naoVazias[n].trim() };
}
const desafio = linhaDesafio();

if (soDesafio) {
  console.log(JSON.stringify({ trilho_sha256: sha, desafio: desafio ? { linha_nao_vazia: desafio.n, total: desafio.total, trecho_exigido: desafio.linha } : null }, null, 2));
  process.exit(0);
}

// --- status do Trilho: porteira so cobra fora do RASCUNHO
const txt = trilhoBytes.toString("utf8");
let status = null;
const m = txt.match(/^---\n([\s\S]*?)\n---/);
if (m) { try { status = (parse(m[1]) || {}).status || null; } catch { /* S00 do preflight cuida do yaml */ } }

if (String(status).toUpperCase() === "RASCUNHO") {
  console.log(`porteira: rascunho (status=RASCUNHO) — nao cobra; hash atual ${sha.slice(0, 12)}…`);
  process.exit(0);
}

// --- recibo com trilho_sha256 igual
const dirRecibos = `${ws}/.agents/receipts/repertorio-spt`;
let recibo = null;
if (existsSync(dirRecibos)) {
  const { readdirSync } = await import("node:fs");
  for (const f of readdirSync(dirRecibos)) {
    if (!f.endsWith(".json")) continue;
    try {
      const doc = JSON.parse(readFileSync(`${dirRecibos}/${f}`, "utf8"));
      if (doc && doc.schema === "dex.repertorio.spt.v1" && doc.trilho_sha256 === sha) { recibo = { doc, arquivo: f }; break; }
    } catch { /* recibo ilegivel nao e prova */ }
  }
}
if (!recibo) {
  console.error(`S13: sem recibo dex.repertorio.spt.v1 com trilho_sha256=${sha}`);
  console.error(`    rota: node spt-kit/porteira-repertorio.mjs --molde > ${ws}/.agents/receipts/repertorio-spt/<bloco>.json`);
  console.error(`          preencha (hash acima), pague as 4 perguntas com testemunhas e re-confira`);
  process.exit(1);
}
const r = recibo.doc;
const P = r.perguntas || {};

// --- forma das 4 perguntas
if (!P.o_que_sabemos || !P.o_que_sabemos.resposta) add("pergunta obrigatoria o_que_sabemos ausente/resposta vazia");
const ct = P.consulta_toolsbook || {};
if (!ct.intencao) add("consulta_toolsbook: intencao ausente");
if (!ct.escada || !ct.escada.degrau_de_parada) add("consulta_toolsbook: escada.degrau_de_parada ausente (plataforma|biblioteca_padrao|dependencia|ferramenta_casa|criar)");
const om = P.oraculo_mentor;
const omOk = om && ((om.consultado && om.consultado.quem) || (typeof om.justificativa === "string" && om.justificativa.trim().length > 0));
if (!omOk) add("oraculo_mentor: nem consultado.quem nem justificativa nao-vazia (o campo e opcional; a ausencia exige justificativa)");
if (!P.tropecos_previstos || !Array.isArray(P.tropecos_previstos.tropeços) || !P.tropecos_previstos.tropeços.length) add("tropecos_previstos: lista ausente/vazia (consulte napkin/GATILHOS-VIVOS; vazio so com consulta anexada provando ausencia)");

// --- testemunhas: 1 conferida por obrigacao obrigatoria + desafio de linha
const ts = (r.cumprido && Array.isArray(r.cumprido.testemunhas)) ? r.cumprido.testemunhas : [];
const tem = (obg) => ts.some((t) => t && t.obrigacao === obg && t.tipo !== "declarado");
for (const obg of ["o_que_sabemos", "consulta_toolsbook", "tropecos_previstos"]) {
  if (!tem(obg)) add(`nenhuma testemunha para a obrigacao '${obg}' (declarado nunca conta)`);
}
if (desafio) {
  const bate = ts.some((t) => t.obrigacao === "consulta_toolsbook" && t.tipo === "citacao" && String(t.trecho || "").trim() === desafio.linha);
  if (!bate) add(`desafio de linha: trecho da citacao (obrigacao consulta_toolsbook, fonte TOOLSBOOK.index.md) nao bate com a linha ${desafio.n + 1}-nao-vazia de ${desafio.total}; rode --desafio para ver a linha exigida`);
} else {
  add("TOOLSBOOK.index.md ausente no workspace — desafio NAO MEDIDO (fail-closed)");
}

// --- verificador de testemunhas (fail-closed: ausente = nao medido)
// PORTEIRA_VERIFICADOR (env) vence o padrao — usado pela suite com stub; o
// verificador real (dex-testemunha) tem suíte própria e não é simulado aqui.
const verif = process.env.PORTEIRA_VERIFICADOR || `${ws}/dex-testemunha/scripts/verificar-recibo.py`;
if (!existsSync(verif)) {
  add(`verificador ausente (${verif}) — testemunhas NAO MEDIDAS (fail-closed); copie o pacote dex-testemunha ou aponte o workspace do registry`);
} else {
  const proc = spawnSync("python", ["-B", verif, `${dirRecibos}/${recibo.arquivo}`, "--raiz", ws,
    "--exige", "o_que_sabemos", "--exige", "consulta_toolsbook", "--exige", "tropecos_previstos", "--json"],
    { encoding: "utf8" });
  const saida = String(proc.stdout || "");
  if (proc.status !== 0) add(`verificar-recibo reprovou (exit ${proc.status}): ${saida.split("\n").filter(Boolean).slice(-3).join(" | ")}`);
}

if (achados.length) {
  console.error(`S13: porteira de repertorio — ${achados.length} achado(s)`);
  for (const a of achados) console.error(`  - ${a}`);
  process.exit(1);
}
console.log(`porteira: recibo ${recibo.arquivo} OK para o trilho ${sha.slice(0, 12)}… (desafio linha ${desafio ? desafio.n + 1 : "?"}/${desafio ? desafio.total : "?"} conferido)`);
process.exit(0);
