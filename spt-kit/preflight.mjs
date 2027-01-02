#!/usr/bin/env node
// preflight SPT v3 — checks S00..S13: regras R1-R09 (S01..S08, S11), anti-drift S09, shape S10, abertura S12 (R19), repertorio S13 (porteira dex.repertorio.spt.v1) — forma local; spt_validate MCP permanece a autoridade. S10 inclui a rejeição do MOTOR quando o build está ao lado do kit (paridade, GitHub #51).
// Uso: node preflight.mjs <spt.md> | node preflight.mjs --checksum <molde.md> | node preflight.mjs --trabalho <n> [--workspace <ws> [trilho.md]]
// --trabalho (ISSUE-LOCAL-0212): expoe o gate de NASCIMENTO — trabalho de 3+ passos
// sem Trilho SPT v3 registryado vira achado S13 nomeando trilho_ausente; leitura
// ou 1-2 passos (--trabalho <3) segue isento. O sinal de passos e declarado, nunca inferido.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parseDocument } from "yaml";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);

// Triade documental (P4 erro-que-ensina): --help/--schema/--usage respondem
// exit 0 ANTES de qualquer leitura de arquivo — nunca ENOENT por flag.
const PRE_FLIGHT_DOC = {
  name: "spt-kit preflight.mjs",
  usage: [
    "node preflight.mjs <spt.md>",
    "node preflight.mjs --checksum <molde.md>",
    "node preflight.mjs --trabalho <n> [--workspace <ws> [trilho.md]]"
  ],
  schema: {
    contract: "dex.spt.preflight.doc.v1",
    checks: "S00..S13 (forma local; spt_validate MCP permanece a autoridade); --trabalho expoe o gate de nascimento (ISSUE-LOCAL-0212)",
    trabalho: "n inteiro; n < 3 = isento (leitura ou 1-2 passos nao nasce Trilho, exit 0); n >= 3 cobra Trilho SPT v3 registryado via porteira --nascimento e traduz a recusa em achado S13 (trilho_ausente / forma_invalida / trilho_sha256 / sem_recibo / recibo_reprovado)",
    exit: "0 = achados=0; 1 = achados>0"
  },
  examples: [
    "node preflight.mjs .agents/PLAN-TASKS/2026-10-31-meu-trilho.md",
    "node preflight.mjs --checksum MOLDE.md",
    "node preflight.mjs --trabalho 3 --workspace C:/Users/Administrator/.agents/skills"
  ]
};
const DOC_FLAGS = { "--help": "help", "-h": "help", "--schema": "schema", "--usage": "usage" };
const docFlag = args.find((a) => DOC_FLAGS[a]);
if (docFlag) {
  const kind = DOC_FLAGS[docFlag];
  if (kind === "schema") console.log(JSON.stringify(PRE_FLIGHT_DOC.schema, null, 2));
  else if (kind === "usage") console.log([PRE_FLIGHT_DOC.name, "", "Exemplos:", ...PRE_FLIGHT_DOC.examples].join("\n"));
  else console.log([PRE_FLIGHT_DOC.name, "", "Uso:", ...PRE_FLIGHT_DOC.usage, "", "Contrato completo: node preflight.mjs --schema"].join("\n"));
  process.exit(0);
}

const achados = [];
const add = (code, msg) => achados.push(`${code}: ${msg}`);
let textoLido = ""; // texto do Trilho (sem BOM) — repassado ao motor na conferência de forma

function loadFront(file) {
  let raw = readFileSync(file, "utf8");
  if (raw.startsWith("\uFEFF")) raw = raw.slice(1); // BOM UTF-8: o parser oficial tolera; aqui tambem ignora
  textoLido = raw;
  if (raw.includes("\r\n")) add("S07", "arquivo usa CRLF; use apenas LF (R7)");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) {
    // ISSUE-LOCAL-2027: sem o PAR de --- (m=null) o caso mais comum e a
    // ausencia do --- de FECHAMENTO — contar as linhas --- e dizer isso em
    // vez de induzir a causa errada ("titulo antes? BOM UTF-8?").
    const linhasTraco = raw.match(/^---\r?$/gm) || [];
    if (linhasTraco.length === 1) {
      add("S00", "só há 1 linha ---: falta o --- de fechamento do frontmatter");
      return null;
    }
    const abertura = JSON.stringify(raw.slice(0, 40));
    add("S00", `front matter ausente — o arquivo inicia com: ${abertura}; esperado '---' na linha 1 (titulo antes do bloco? BOM UTF-8? use o bloco do MOLDE)`);
    return null;
  }
  const doc = parseDocument(m[1]).toJS({ maxAliasCount: 100 });
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) { add("S00", "front matter invalido"); return null; }
  return doc;
}

// S10: shape — 22 campos obrigatorios + recall_nivel como CHAVE CONHECIDA (nao
// obrigatoria: a presenca e cobrada pela porteira FORA de RASCUNHO e o motor
// aplica default N1 — ISSUE-LOCAL-0061/D1; lista espelha SCHEMA/dex.spt.v3.schm.md,
// bump junto quando o schema mudar)
const REQUIRED_FIELDS = ["dex_contract", "version", "status", "owner", "date", "workspace", "abertura", "origin", "goal", "context", "problem", "decision", "scope", "requirements", "plan", "tasks", "closure_gates", "risks", "uncertainties", "gates", "validation", "execution_prompt"];
const KNOWN_FIELDS = [...REQUIRED_FIELDS, "recall_nivel"];

function checkRequiredShape(d) {
  const ausentes = REQUIRED_FIELDS.filter((k) => d[k] === undefined || d[k] === null);
  if (ausentes.length) add("S10", `campo obrigatorio ausente: ${ausentes.join(", ")}`);
  if (!Array.isArray(d.plan) || d.plan.some((p) => typeof p !== "string")) add("S10", "plan deve ser array de strings");
  if (!Array.isArray(d.tasks) || d.tasks.some((t) => typeof t !== "object" || t === null)) add("S10", "tasks devem ser array de objetos");
  if (!Array.isArray(d.uncertainties) || d.uncertainties.length < 1) add("S10", "uncertainties exige no minimo 1 item");
  const desconhecidas = Object.keys(d).filter((k) => !KNOWN_FIELDS.includes(k));
  if (desconhecidas.length) add("S10", `chave desconhecida: ${desconhecidas.join(", ")}; validas: ${KNOWN_FIELDS.join(", ")}`);
  if (d.recall_nivel !== undefined) {
    const niveis = ["N1", "N2", "N3", "N4", "N5"];
    if (!niveis.includes(String(d.recall_nivel)))
      add("S10", `recall_nivel invalido '${String(d.recall_nivel)}' (RECALL_NIVEL_INVALIDO: so N1|N2|N3|N4|N5; N0 nunca e valor valido)`);
  }
  // ISSUE-LOCAL-0261: abertura.fronteira (irmao do recall_nivel, campo do
  // abertura) — quando presente, nao-vazio E texto (String(null)="null" nao
  // engana: typeof cobre null/numero como o irmao pega fora do enum); a
  // PRESENCA fora de RASCUNHO e cobrada pela porteira S13 (fronteira_ausente)
  // e o motor aceita optional (transicao compativel: Trilhos historicos
  // seguem validos). Revisao independente 2026-12-09 (P3-2).
  if (d.abertura && Object.prototype.hasOwnProperty.call(d.abertura, "fronteira")) {
    const v = d.abertura.fronteira;
    if (typeof v !== "string" || !v.trim())
      add("S10", `abertura.fronteira presente mas vazio ou nao-texto (a porteira cobra a presenca fora de RASCUNHO: fronteira_ausente; resposta 'nao' segue, 'sim' convoca dex-auditoria-fronteiras + mentor-documental-fronteira-estocastico-deterministica)`);
  }
  // R19 (abertura obrigatoria): as 3 perguntas base de TODO trabalho viram
  // gate — o hook cobra a FORMA (presenca nao-vazia dos 3 campos), o LLM
  // paga e mostra o CONTEUDO (doc 10 lei 1; plaquinha global
  // ABERTURA-DE-TRABALHO-REPERTORIO-PRIMEIRO, GO 261122).
  const aberturaFaltantes = ["contexto", "ferramentas", "mentor"].filter(
    (campo) => typeof d.abertura?.[campo] !== "string" || !d.abertura[campo].trim()
  );
  if (aberturaFaltantes.length)
    add("S12", `bloco abertura incompleto (R19): pague as 3 perguntas base — faltam: ${aberturaFaltantes.join(", ")} (contexto=$dex-find-contexto-integrado; ferramentas=$dex-find-tools; mentor=mentor-documental-<assunto> p/ interrogar na dificuldade)`);
}

function checkGraph(d) {
  const reqs = d.requirements || [];
  const tasks = d.tasks || [];
  const critByReq = new Map();
  for (const r of reqs) for (const c of (r.criteria || [])) critByReq.set(c.id, r.id);
  const badIds = [];
  const seen = new Set();
  const idOk = (id, pre) => typeof id === "string" && new RegExp(`^${pre}-\\d+$`).test(id);
  for (const r of reqs) {
    if (!idOk(r.id, "REQ")) badIds.push(String(r.id));
    if (seen.has(r.id)) badIds.push(String(r.id) + "#dup"); seen.add(r.id);
    for (const c of (r.criteria || [])) {
      if (!idOk(c.id, "C")) badIds.push(String(c.id));
      if (seen.has(c.id)) badIds.push(String(c.id) + "#dup"); seen.add(c.id);
      // R3 (S03): segunda oracao com verbo apos " e " ou ";"
      // shortcut: heuristica lexical, lapidar com corpus maior
      if (/;|\be\s+(retorna|existe|declara|cont[eé]m|imprime|termina)\b/i.test(String(c.statement || "")))
        add("S03", `criterio ${c.id} com possivel 2+ condicoes (R3): "${String(c.statement).slice(0, 70)}"`);
    }
  }
  for (const t of tasks) {
    if (!idOk(t.id, "A")) badIds.push(String(t.id));
    if (seen.has(t.id)) badIds.push(String(t.id) + "#dup"); seen.add(t.id);
    const dw = new Set(t.done_when || []);
    for (const c of dw) {
      const rid = critByReq.get(c);
      if (!rid) add("S02", `task ${t.id}: criterio ${c} inexistente (R2)`);
      else if (!(t.covers || []).includes(rid)) add("S02", `task ${t.id} usa ${c} de ${rid} fora do covers (R2)`);
    }
    for (const e of (t.evidence_requirements || [])) {
      if (!idOk(e.id, "ER")) badIds.push(String(e.id));
      if (seen.has(e.id)) badIds.push(String(e.id) + "#dup"); seen.add(e.id);
      if (!e.proves || !e.proves.length) add("S01", `${e.id}: proves vazio (R1)`);
      for (const p of (e.proves || [])) if (!dw.has(p)) add("S01", `${e.id} prova ${p} fora do done_when da ${t.id} (R1)`);
      const k = e.expectation && e.expectation.kind;
      if (!["boolean_assertion", "command_exit", "hash_equality", "measurement", "text"].includes(k))
        add("S04", `${e.id}: expectation kind ausente/invalido (R4)`);
      else if (k === "boolean_assertion" && typeof e.expectation.expected !== "boolean")
        add("S04", `${e.id}: boolean_assertion exige expected boolean (R4)`);
      else if (k === "command_exit" && !Number.isInteger(e.expectation.expected_exit_code))
        add("S04", `${e.id}: command_exit exige expected_exit_code inteiro (R4)`);
      // R9 (S11): prova de tipos integral — tsc direto sem o script do projeto
      // (ISSUE-LOCAL-0009: verde parcial de tsc src-only tomado por verde total)
      // Frente H (GitHub #39): nomes COMPLETOS com boundary de fim de token —
      // "npm run check:capacity"/"check:flow-engine" contêm o prefixo
      // "npm run check" mas NÃO são prova de tipagem (package.json define
      // operações distintas); substring silenciava o fiscal.
      // GitHub #50 (2026-11-23): o limite depois do nome completo aceita os
      // separadores do shell colados (`;`, `&&`, `||`, `|`) e `)` — antes só
      // espaço ou fim de texto, e "… check:types; npm test" dava falso S11.
      const proc = String(e.procedure || "");
      if (/(npx\s+tsc|\btsc\s+(-p|--noEmit|--project))/.test(proc) && !/npm run check(:types)?(\s|[;&|)]|$)/.test(proc))
        add("S11", `${e.id}: prova de tipos com tsc direto (R9) — cite npm run check:types ou npm run check INTEIRO`);
    }
  }
  if (badIds.length) add("S08", `ID fora do padrao estavel ou duplicado (R8): ${[...new Set(badIds)].join(", ")}`);
  if (!Array.isArray(d.closure_gates) || !d.closure_gates.length) add("S05", "closure_gates ausente/ vazio (R5)");
  if (!Array.isArray(d.gates) || !d.gates.length) add("S06", "gates do plano ausentes/ vazios (R6)");
  if (d.dex_contract !== "spt" || d.version !== 3) add("S00", "dex_contract: spt e version: 3 obrigatorios");
}

// GitHub #51 (2026-11-23) — fechar a CLASSE, não a porta: o preflight e o
// motor validavam a mesma forma com políticas diferentes (o S10 cobria só as
// chaves do topo e o S12 só os 3 campos de `abertura`; o zod do motor é
// estrito em TODOS os subobjetos). A fonte única da forma é o schema do motor
// (src/spt-contract.ts). Quando o build está ao lado do kit, o preflight
// PERGUNTA ao motor e traduz a rejeição em achado; sem o build, segue só com
// as regras locais e declara isso — nunca finge paridade. Doc 10 lei 1: o
// hook cobra a forma; o conteúdo segue sendo do autor.
async function conferirComOMotor(frontPresente) {
  const motorUrl = new URL("../dist/spt-contract.js", import.meta.url);
  if (!existsSync(motorUrl)) {
    console.log("nota: paridade de forma com o motor desligada (dist/spt-contract.js ausente ao lado deste kit) — rode `npm run build` no repo do motor para habilita-la; valem so as regras locais S00-S13.");
    return;
  }
  if (!frontPresente) return; // o S00 já acusou o front matter
  const { parseSptDocument } = await import(motorUrl.href);
  for (const erro of parseSptDocument(textoLido).errors) {
    // GitHub #49 (decisão do dono 2026-11-23: declarar a capacidade exigida,
    // sem subir a versão): kit novo emite `abertura`; motor anterior rejeita a
    // CHAVE `abertura`. Recusa de subcampo dentro de `abertura` é outra coisa
    // (campo extra) e recebe a rota de correção de campo, nunca a de update.
    const rota = /Unrecognized key\(s\) in object: 'abertura'/.test(erro)
      ? " — o motor DESTA instalação é anterior ao bloco abertura (R19): atualize o motor antes de usar este kit (ordem: motor primeiro, kit depois)"
      : /Unrecognized key\(s\) in object: 'recall_nivel'/.test(erro)
        ? " — o motor DESTA instalação é anterior ao campo recall_nivel (ISSUE-LOCAL-0061): atualize o motor antes de usar este kit (ordem: motor primeiro, kit depois); NÃO remova o campo — a porteira cobra a declaração fora de RASCUNHO"
      : /Unrecognized key\(s\) in object: 'fronteira'/.test(erro)
        ? " — o motor DESTA instalação é anterior ao campo fronteira (ISSUE-LOCAL-0261): atualize o motor antes de usar este kit (ordem: motor primeiro, kit depois); NÃO remova o campo — a porteira cobra a declaração fora de RASCUNHO"
        : " — corrija o campo citado; a lista oficial é o schema do motor (src/spt-contract.ts)";
    add("S10", `rejeitado pelo motor: ${erro}${rota}`);
  }
}

// S13 (ISSUE-LOCAL-0157 do registry, GO do dono 2026-11-28): a cobranca de
// repertorio mora na PORTEIRA, nao no commit. A logica vive no irmao
// porteira-repertorio.mjs (recibo dex.repertorio.spt.v1 vinculado ao sha256
// deste Trilho, cobrado quando o status sai de RASCUNHO); aqui so traduzimos
// a recusa em achado. Workspace = cwd de quem roda o preflight.
function conferirPorteira(sptPath) {
  const porteiraUrl = new URL("./porteira-repertorio.mjs", import.meta.url);
  // kit PARCIAL (só o preflight copiado): S13 desligado com nota declarada —
  // mesmo padrão da paridade do motor (GitHub #51): nunca finge cobrança,
  // nunca quebra a cópia parcial legítima; o kit completo traz a porteira.
  if (!existsSync(porteiraUrl)) {
    console.log("nota: porteira-repertorio.mjs ausente ao lado do preflight — kit parcial: S13 desligado (declaracao, nao prova); copie o spt-kit inteiro para habilitar a porteira de repertorio.");
    return;
  }
  // ISSUE-LOCAL-0061: a porteira confere testemunhas com o verificador da
  // dex-testemunha; o padrão do kit procura ${ws}/dex-testemunha/... (copie o
  // pacote), mas na janela do repo o verificador REAL mora na skill global —
  // injeta no env quando existir. Nem global nem copia: fail-closed declarado
  // com a rota (testemunhas NAO MEDIDAS nunca viram prova).
  function spawnEnv(sptPathRef) {
    const env = { ...process.env };
    const global = path.join(os.homedir(), ".agents", "skills", "dex-testemunha", "scripts", "verificar-recibo.py");
    if (!env.PORTEIRA_VERIFICADOR && existsSync(global)) env.PORTEIRA_VERIFICADOR = global;
    return env;
  }
  const r = spawnSync(process.execPath, [porteiraUrl.pathname.replace(/^\/([A-Za-z]:)/, "$1"), "--conferir", sptPath, "--workspace", process.cwd()], { encoding: "utf8", env: spawnEnv(sptPath) });
  if (r.status === 0) return; // rascunho nao cobra; recibo valido passa
  const bruto = String(r.stderr || r.stdout || "");
  const todas = bruto.split(String.fromCharCode(10)).filter((l) => l.trim());
  const linhas = todas.filter((l) => !/^\s*-\s/.test(l) && !l.startsWith("    "));
  const cabeca = linhas.find((l) => l.includes("S13")) || linhas[0] || `porteira saiu com exit ${r.status}`;
  // ISSUE-LOCAL-0061: recusa de recall_nivel JA TRAZ a rota especifica da
  // porteira (recall_nivel_ausente / RECALL_NIVEL_INVALIDO) — as linhas de
  // rota dela são INDENTADAS (4 espaços), então extraí-las do BRUTO (o filtro
  // de indentação abaixo as descartaria; revisão independente 2026-12-09).
  // ISSUE-LOCAL-0261: fronteira_ausente segue o mesmo desenho (irmao).
  if (/recall_nivel|fronteira_ausente/.test(cabeca)) {
    const rotas = todas.filter((l) => l.trim().startsWith("rota:"));
    add("S13", cabeca.replace(/^S13:\s*/, "") + (rotas.length ? " — " + rotas.map((l) => l.trim().replace(/^rota:\s*/, "rota: ")).join("; ") : ""));
    return;
  }
  if (/verificador ausente/.test(cabeca)) {
    add("S13", cabeca.replace(/^S13:\s*/, "") + " — rota: instale a skill dex-testemunha no registry ou aponte PORTEIRA_VERIFICADOR para o verificar-recibo.py real (testemunhas NAO MEDIDAS nao viram prova)");
    return;
  }
  add("S13", cabeca.replace(/^S13:\s*/, "") + " — rota: node spt-kit/porteira-repertorio.mjs --molde (preencha, pague as 4 perguntas com testemunhas e re-confira)");
}

if (args[0] === "--checksum") {
  if (!args[1]) { console.error("uso: --checksum <arquivo-do-molde>"); process.exit(2); }
  const sha = createHash("sha256").update(readFileSync(args[1])).digest("hex");
  const schm = readFileSync(new URL("../SCHEMA/dex.spt.v3.schm.md", import.meta.url), "utf8");
  const m = schm.match(/MOLDE\.md sha256:([0-9a-f]{64})/);
  if (!m) add("S09", "registro de checksum ausente no SCHEMA/dex.spt.v3.schm.md");
  else if (m[1] !== sha) add("S09", `checksum divergente: arquivo ${sha.slice(0, 12)} x registro ${m[1].slice(0, 12)}`);
} else if (args[0] === "--trabalho") {
  // --trabalho <n> (ISSUE-LOCAL-0212): expoe o gate de NASCIMENTO. O sinal de
  // passos e DECLARADO pela sessao (risco: heuristica de texto gera falso
  // positivo — mitigacao do Trilho: declaracao explicita pela flag); a
  // maquina cobra a forma via porteira --nascimento e traduz a recusa em achado S13.
  const n = Number(args[1]);
  if (!Number.isInteger(n) || n < 1) {
    console.error("uso: node preflight.mjs --trabalho <n> [--workspace <ws> [trilho.md]]");
    process.exit(2);
  }
  if (n < 3) {
    console.log(`preflight --trabalho ${n}: isento (leitura ou 1-2 passos nao nasce Trilho) — achados=0`);
    process.exit(0);
  }
  const iWs = args.indexOf("--workspace");
  const ws = iWs >= 0 && args[iWs + 1] ? args[iWs + 1] : process.cwd();
  const trilhoSug = args.find((a, i) => i > 0 && a.endsWith(".md") && !a.startsWith("-") && a !== ws && !(iWs >= 0 && i === iWs + 1));
  const porteiraUrl = new URL("./porteira-repertorio.mjs", import.meta.url);
  if (!existsSync(porteiraUrl)) {
    // kit PARCIAL (mesmo padrao da paridade do motor, GitHub #51): declara,
    // nunca finge cobranca.
    add("S13", `gate de nascimento desligado: porteira-repertorio.mjs ausente ao lado do preflight — kit parcial (declaracao, nao prova); copie o spt-kit inteiro para cobrar trabalho de ${n}+ passos`);
  } else {
    const argvNas = ["--nascimento", "--passos", String(n), "--workspace", ws];
    if (trilhoSug) argvNas.push(trilhoSug);
    const r = spawnSync(process.execPath, [porteiraUrl.pathname.replace(/^\/([A-Za-z]:)/, "$1"), ...argvNas], { encoding: "utf8", env: process.env });
    if (r.status === 0) {
      console.log(`preflight --trabalho ${n}: gate de nascimento OK (${String(r.stdout || "").trim().split("\n")[0]})`);
    } else {
      const bruto = String(r.stdout || r.stderr || "");
      const mR = bruto.match(/"rejeicao"\s*:\s*"([a-z_]+)"/);
      const nome = mR ? mR[1] : `porteira saiu com exit ${r.status}`;
      const esperado = ws.replace(/\\/g, "/") + "/.agents/PLAN-TASKS/YYYY-MM-DD-slug.md";
      add("S13", `trabalho de ${n}+ passos sem Trilho SPT v3 registryado — reject ${nome} (trilho_ausente${nome === "trilho_ausente" ? "" : "+forma/recibo"}): esperado ${esperado}; rota: node spt-kit/porteira-repertorio.mjs --nascimento --passos ${n} --workspace ${ws}`);
    }
  }
  console.log(`preflight: achados=${achados.length}`);
  for (const a of achados) console.log(a);
  process.exit(achados.length ? 1 : 0);
} else if (args[0]) {
  const d = loadFront(args[0]);
  if (d) { checkRequiredShape(d); checkGraph(d); }
  await conferirComOMotor(d !== null);
  conferirPorteira(args[0]);
} else {
  console.error("uso: node preflight.mjs <spt.md> | node preflight.mjs --checksum <molde.md>");
  process.exit(2);
}
console.log(`preflight: achados=${achados.length}`);
for (const a of achados) console.log(a);
process.exit(achados.length ? 1 : 0);
