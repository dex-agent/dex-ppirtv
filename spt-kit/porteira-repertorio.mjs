#!/usr/bin/env node
// porteira-repertorio.mjs — check S13 do spt-kit: recibo de repertorio dex.repertorio.spt.v1
// vinculado ao sha256 do Trilho (ISSUE-LOCAL-0157 do registry, GO do dono 2026-11-28).
// A porteira cobra quando o Trilho sai de RASCUNHO; rascunho em edicao nao paga burocracia.
// Modo --nascimento (ISSUE-LOCAL-0212, GO da sessao 2026-12-04): gate do NASCIMENTO
// do Trilho — reprova de forma tipada (trilho_ausente) o trabalho de 3+ passos que
// chega sem Trilho SPT v3 registryado. Isencoes: --passos <3 ou --somente-leitura.
// Fronteira SDB: esta porteira cobra FORMA (hash, campos, justificativa presente, desafio
// de linha, chamada ao verificador, presenca do Trilho e sua forma); valor de justificativa e escolha de ferramenta sao
// semanticos (dono/mesa). Exit: 0 = sem achados; 1 = com achados.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { parse } from "yaml";
import path from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);

// Triade documental (P4 erro-que-ensina): --help/--schema/--usage respondem exit 0
// ANTES de qualquer leitura de arquivo — nunca ENOENT por flag.
const DOC = {
  name: "spt-kit porteira-repertorio.mjs",
  usage: [
    "node porteira-repertorio.mjs --conferir <trilho.md> --workspace <ws>",
    "node porteira-repertorio.mjs --molde",
    "node porteira-repertorio.mjs --desafio <trilho.md> --workspace <ws>",
    "node porteira-repertorio.mjs --nascimento [--passos <n> | --somente-leitura] --workspace <ws> [trilho.md]"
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
    nascimento: {
      gatilho: "trabalho de 3+ passos (ISSUE-LOCAL-0212): sem Trilho valido em .agents/PLAN-TASKS/ o modo --nascimento reprova de forma tipada",
      isencoes: "--passos 1|2 e --somente-leitura seguem verdes (leitura ou 1-2 passos nao nasce Trilho)",
      forma_cobrada: "Trilho presente, YAML na linha 1, dex_contract: spt, version: 3, uncertainties com 1+ item, recibo dex.repertorio.spt.v1 com trilho_sha256 BATER",
      reject: "JSON puro (ASCII) em stdout: {rejeicao, trilho_ausente, trilho_esperado, comando_de_cura, ...} — exit 1"
    },
    exit: "0 = sem achados; 1 = com achados; 2 = uso"
  },
  examples: [
    "node porteira-repertorio.mjs --conferir .agents/PLAN-TASKS/meu-trilho.md --workspace C:/Users/Administrator/.agents/skills",
    "node porteira-repertorio.mjs --molde > recibo.json",
    "node porteira-repertorio.mjs --nascimento --passos 3 --workspace C:/Users/Administrator/.agents/skills"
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

// parse seguro do bloco YAML do Trilho: a forma e cobrada (S00 do preflight
// cuida do resto); YAML ilegitimo vira defeito de forma, nunca crash.
function parseSafe(blocoYaml) { try { return parse(blocoYaml); } catch { return null; } }

// --- modo --nascimento (ISSUE-LOCAL-0212): gate do NASCIMENTO do Trilho
// Chocado antes do --conferir/--desafio: o Trilho pode NAO EXISTIR, e esta
// e exatamente a condicao que este modo cobra (reject tipado trilho_ausente).
// O sinal de 3+ passos e DECLARADO pela sessao (--passos n / --somente-leitura);
// a maquina cobra a FORMA e nunca infere conteudo (fronteira SDB).
function modoNascimento() {
  const wsNas = opt("--workspace");
  const passosArg = opt("--passos");
  const somenteLeitura = args.includes("--somente-leitura");
  const passos = passosArg === null ? 3 : (Number.isInteger(Number(passosArg)) ? Number(passosArg) : NaN);
  const trilhoSugerido = args.find((a, i) => a.endsWith(".md") && !a.startsWith("-") && i > 0 && a !== wsNas);
  const rejeicaoNas = () => {
    const doc = {
      rejeicao: "trilho_ausente",
      trilho_ausente: true,
      trilho_esperado: `.agents/PLAN-TASKS/YYYY-MM-DD-slug.md`,
      comando_de_cura: `node spt-kit/porteira-repertorio.mjs --molde — copie o BLOCO YAML do spt-kit/MOLDE.md (nunca o arquivo integral), preencha, salve em .agents/PLAN-TASKS/YYYY-MM-DD-slug.md do workspace ${wsNas} e pague o recibo em .agents/receipts/repertorio-spt/ (ISSUE-LOCAL-0212)`
    };
    console.log(JSON.stringify(doc, null, 2));
    process.exit(1);
  };
  if (!wsNas) { console.error("uso: node porteira-repertorio.mjs --nascimento [--passos <n> | --somente-leitura] --workspace <ws> [trilho.md]"); process.exit(2); }
  if (Number.isNaN(passos) && !somenteLeitura) { console.error("uso: --passos exige inteiro (ex.: --passos 3) ou --somente-leitura"); process.exit(2); }
  const isento = somenteLeitura || passos < 3;
  let trilhoArquivo = trilhoSugerido && (trilhoSugerido.includes(`${path.sep}.agents${path.sep}`) || trilhoSugerido.includes(".agents/")) ? trilhoSugerido : null;
  if (isento) {
    console.log(`porteira --nascimento: isento (${somenteLeitura ? "--somente-leitura" : `--passos ${passos} < 3`}) — leitura ou trabalho de 1-2 passos nao nasce Trilho; nada a cobrar`);
    process.exit(0);
  }
  // localiza o Trilho: sugestao explicita primeiro, senao o unico .md de .agents/PLAN-TASKS do workspace
  if (!trilhoArquivo || !existsSync(trilhoArquivo)) {
    const candidatos = [];
    const varrer = (d, prof) => {
      if (prof > 6) return;
      let entradas = [];
      try { entradas = readdirSync(d, { withFileTypes: true }); } catch { return; }
      for (const e of entradas) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) varrer(p, prof + 1);
        else if (e.isFile() && e.name.endsWith(".md") && p.includes(`${path.sep}.agents${path.sep}`)) candidatos.push(p);
      }
    };
    varrer(wsNas, 0);
    const doPlan = candidatos.filter((c) => c.includes(path.join(".agents", "PLAN-TASKS")));
    // dentro do ws? relativo sem subir (".." vira falso) — comparacao
    // imune a backslash em Windows (startsWith quebrou com ws relativo)
    const noWs = (p) => { const rel = path.relative(wsNas, p); return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel)); };
    trilhoArquivo = (doPlan.length === 1 && noWs(doPlan[0])) ? doPlan[0] : null;
  }
  if (!trilhoArquivo || !existsSync(trilhoArquivo)) return rejeicaoNas();
  // --- forma do Trilho (fronteira SDB: a maquina cobra FORMA)
  let bytes = null;
  try { bytes = readFileSync(trilhoArquivo); } catch { /* rejeita abaixo */ }
  if (!bytes) return rejeicaoNas();
  const shaNas = createHash("sha256").update(bytes).digest("hex");
  const txtNas = bytes.toString("utf8").replace(/^\uFEFF/, "");
  const forma = {
    yaml_linha_1: txtNas.startsWith("---"),
    dex_contract_spt: false,
    version_3: false,
    uncertainties_nao_vazio: false
  };
  const blocoM = txtNas.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (blocoM) {
    const docY = parseSafe(blocoM[1]);
    if (docY && typeof docY === "object") {
      forma.dex_contract_spt = docY.dex_contract === "spt";
      forma.version_3 = docY.version === 3;
      forma.uncertainties_nao_vazio = Array.isArray(docY.uncertainties) && docY.uncertainties.length >= 1;
    }
  }
  const defeitosForma = [];
  if (!forma.yaml_linha_1) defeitosForma.push("Trilho nao comeca com YAML na linha 1 (bloco do MOLDE.md: a primeira linha e '---')");
  if (!forma.dex_contract_spt) defeitosForma.push("dex_contract diferente de spt");
  if (!forma.version_3) defeitosForma.push("version diferente de 3");
  if (!forma.uncertainties_nao_vazio) defeitosForma.push("uncertainties ausente ou sem ao menos 1 item");
  const docYaml = blocoM ? (parseSafe(blocoM[1]) || {}) : {};
  const statusNas = String((docYaml.status || "").toUpperCase());
  const ativo = statusNas !== "RASCUNHO";
  let achadosNas = [];
  // recibo de repertorio: obrigatorio para Trilho ATIVO (mesma regra S13 de cobrar fora de RASCUNHO)
  if (ativo) {
    const dirRecibosNas = path.join(wsNas, ".agents", "receipts", "repertorio-spt");
    let reciboNas = null;
    if (existsSync(dirRecibosNas)) {
      for (const f of readdirSync(dirRecibosNas)) {
        if (!f.endsWith(".json")) continue;
        try {
          const doc = JSON.parse(readFileSync(path.join(dirRecibosNas, f), "utf8"));
          if (doc && doc.schema === "dex.repertorio.spt.v1" && doc.trilho_sha256 === shaNas) { reciboNas = { doc, arquivo: f }; break; }
        } catch { /* recibo ilegivel nao e prova */ }
      }
    }
    if (!reciboNas) {
      const reciboDivergente = existsSync(dirRecibosNas) && readdirSync(dirRecibosNas).some((f) => {
        if (!f.endsWith(".json")) return false;
        try { const d = JSON.parse(readFileSync(path.join(dirRecibosNas, f), "utf8")); return d && d.schema === "dex.repertorio.spt.v1" && typeof d.trilho_sha256 === "string" && d.trilho_sha256 !== shaNas; } catch { return false; }
      });
      const docRej = {
        rejeicao: reciboDivergente ? "trilho_sha256" : "sem_recibo",
        trilho_ausente: false,
        trilho_localizado: path.relative(wsNas, trilhoArquivo),
        trilho_sha256: shaNas,
        recibo_esperado: `recibo dex.repertorio.spt.v1 com trilho_sha256=${shaNas} em ${wsNas}/.agents/receipts/repertorio-spt/`,
        comando_de_cura: `node spt-kit/porteira-repertorio.mjs --desafio ${path.relative(process.cwd(), trilhoArquivo) || trilhoArquivo} --workspace ${wsNas} (informa o sha atual e a linha do desafio) — preencha o recibo e re-confira; ${reciboDivergente ? "recibo ja existente com trilho_sha256 DIVERGENTE: regrave o hash apos qualquer edicao do Trilho (o vinculo e pelos BYTES)" : ""}`.trim()
      };
      console.log(JSON.stringify(docRej, null, 2));
      process.exit(1);
    }
    // verificador de testemunhas (mesma regra S13: fail-closed)
    const verifNas = process.env.PORTEIRA_VERIFICADOR || path.join(wsNas, "dex-testemunha", "scripts", "verificar-recibo.py");
    if (existsSync(verifNas)) {
      const procNas = spawnSync("python", ["-B", verifNas, path.join(dirRecibosNas, reciboNas.arquivo), "--raiz", wsNas,
        "--exige", "o_que_sabemos", "--exige", "consulta_toolsbook", "--exige", "tropecos_previstos", "--json"], { encoding: "utf8" });
      if (procNas.status !== 0) {
        achadosNas = [`verificador reprovou o recibo ${reciboNas.arquivo} (exit ${procNas.status}): ${String(procNas.stdout || "").split("\n").filter(Boolean).slice(-3).join(" | ")}`];
      }
    } else {
      achadosNas = [`verificador ausente (${verifNas}) — testemunhas NAO MEDIDAS (fail-closed); aponte o workspace do registry ou copie o pacote dex-testemunha`];
    }
  }
  if (defeitosForma.length || achadosNas.length) {
    const docRej = {
      rejeicao: defeitosForma.length ? "forma_invalida" : "recibo_reprovado",
      trilho_ausente: false,
      forma_invalida: true,
      defeitos: [...defeitosForma, ...achadosNas],
      trilho_localizado: path.relative(wsNas, trilhoArquivo),
      comando_de_cura: "corrija a forma do Trilho no lugar (copie o BLOCO do spt-kit/MOLDE.md, nao redija de cabeca) e re-confira"
    };
    console.log(JSON.stringify(docRej, null, 2));
    process.exit(1);
  }
  console.log(`porteira --nascimento: OK — Trilho ${path.relative(wsNas, trilhoArquivo) || trilhoArquivo} (sha ${shaNas.slice(0, 12)}…, status ${statusNas || "?"}${ativo ? ", recibo pago" : " (rascunho em edicao)"}) cobre trabalho de ${passos} passos`);
  process.exit(0);
}
if (args.includes("--nascimento")) modoNascimento();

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
// O desafio exige um trecho LITERAL da linha derivada, e o verificador
// dex-testemunha reprova qualquer trecho com menos de 20 caracteres
// (MIN_CARACTERES). Derivar entre linhas curtas produzia recibos
// inconvergíveis por construção (ISSUE-LOCAL-0060): a derivacao considera
// somente linhas elegiveis (>= 20 caracteres aparados).
const MINIMO_DESAFIO = 20;
function linhaDesafio() {
  const idx = `${ws}/TOOLSBOOK.index.md`;
  if (!existsSync(idx)) return null;
  const naoVazias = readFileSync(idx, "utf8").split(/\r?\n/).filter((l) => l.trim().length > 0);
  const elegiveis = naoVazias.filter((l) => l.trim().length >= MINIMO_DESAFIO);
  if (!elegiveis.length) return null;
  const n = Number(BigInt("0x" + sha.slice(0, 16)) % BigInt(elegiveis.length));
  return { n, total: elegiveis.length, linha: elegiveis[n].trim() };
}
const desafio = linhaDesafio();

if (soDesafio) {
  console.log(JSON.stringify({ trilho_sha256: sha, desafio: desafio ? { linha_nao_vazia: desafio.n + 1, total: desafio.total, trecho_exigido: desafio.linha } : null }, null, 2));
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

// --- forma do YAML: parse quebrado rejeita COMO FORMA (nao como campo ausente
// — revisor-20 P3-1: catch silenciado derivava "recall_nivel_ausente" com rota
// nao acionavel num bloco que nem parseia; classe repetida pela 0261)
// ISSUE-LOCAL-2027: sem o PAR de --- (m=null) o yamlDoc fica null e o acesso
// yamlDoc.recall_nivel lancava TypeError — a guarda abaixo tipa a rejeicao.
let yamlOk = true;
let yamlDoc = null;
if (m) {
  try { yamlDoc = parse(m[1]) || {}; } catch { yamlOk = false; }
}
if (!yamlOk) {
  console.error(`S13: porteira de repertorio — YAML do front matter invalido (forma_invalida)`);
  console.error(`    rota: corrija o YAML primeiro — o preflight (S00/S10) mostra os erros reais de sintaxe; as cobrancas de recall_nivel/fronteira so fazem sentido em YAML valido`);
  process.exit(1);
}
if (!m || !yamlDoc) {
  console.error(`S13: porteira de repertorio — front matter YAML ausente ou sem fechamento (sem par de --- na coluna 0)`);
  console.error(`    rota: feche o bloco YAML com uma linha --- na coluna 0 (o preflight S00 conta as linhas --- e diz quando falta o fechamento); as cobrancas de recall_nivel/fronteira so fazem sentido em YAML valido`);
  process.exit(1);
}

// --- recall_nivel: porteira cobra presenca e enum fora do RASCUNHO (D1, D2)
let recallNivel = yamlDoc.recall_nivel ?? null;
const niveisValidos = ["N1", "N2", "N3", "N4", "N5"];
if (!recallNivel) {
  console.error(`S13: porteira de repertorio — Trilho ATIVO sem recall_nivel (recall_nivel_ausente)`);
  console.error(`    rota: acrescente recall_nivel: 'N1' (ou N2..N5) ao bloco YAML do Trilho e regrave o recibo (o trilho_sha256 vincula aos BYTES do Trilho)`);
  process.exit(1);
}
if (!niveisValidos.includes(String(recallNivel))) {
  console.error(`S13: porteira de repertorio — recall_nivel invalido '${String(recallNivel)}' (RECALL_NIVEL_INVALIDO: so N1|N2|N3|N4|N5 sao validos)`);
  console.error(`    rota: corrija recall_nivel para N1..N5 e regrave o recibo`);
  process.exit(1);
}

// --- fronteira: porteira cobra PRESENCA nao-vazia fora do RASCUNHO
// (ISSUE-LOCAL-0261, GO do dono via registry 2026-12-09; irma do recall_nivel,
// campo mora dentro do abertura; conteudo semantico e da LLM — lei 1)
let fronteira = ((yamlDoc.abertura || {}).fronteira) ?? null;
if (!fronteira || !String(fronteira).trim()) {
  console.error(`S13: porteira de repertorio — Trilho ATIVO sem abertura.fronteira (fronteira_ausente)`);
  console.error(`    rota: preencha abertura.fronteira no bloco YAML (este trabalho cruza a fronteira semantico x deterministico? nao = segue; sim = convoque dex-auditoria-fronteiras + mentor-documental-fronteira-estocastico-deterministica como cooperadores das fases que tocam a fronteira e finque a bandeira: teste de regressao na dor) e regrave o recibo`);
  process.exit(1);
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
  if (!bate) add(`desafio de linha: trecho da citacao (obrigacao consulta_toolsbook, fonte TOOLSBOOK.index.md) nao bate com a linha ${desafio.n + 1}-elegivel de ${desafio.total}; rode --desafio para ver a linha exigida`);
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
  // ISSUE-LOCAL-0070 (2026-12-23, ligação do registry): o dex-testemunha grita a
  // BRONCA-COM-CUSTO + cura no STDERR quando reprova (o stdout --json fica
  // limpo para o parse) — o stderr entra no achado ANTES do split/slice, senão
  // a bronca morre e o agente segue iterando sem o aviso.
  const saida = String(proc.stdout || "") + "\n" + String(proc.stderr || "");
  if (proc.status !== 0) add(`verificar-recibo reprovou (exit ${proc.status}): ${saida.split("\n").filter(Boolean).slice(-3).join(" | ")}`);
}

if (achados.length) {
  console.error(`S13: porteira de repertorio — ${achados.length} achado(s)`);
  for (const a of achados) console.error(`  - ${a}`);
  process.exit(1);
}
console.log(`porteira: recibo ${recibo.arquivo} OK para o trilho ${sha.slice(0, 12)}… (desafio linha ${desafio ? desafio.n + 1 : "?"}/${desafio ? desafio.total : "?"} conferido)`);
process.exit(0);
