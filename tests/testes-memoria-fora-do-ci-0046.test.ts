import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * ISSUE-LOCAL-0046 (L1): anticorrosão da documentação dos 4 its de integração
 * real com o dex-memoria que ficam FORA do CI por decisão do dono (2026-12-06).
 * Se o guia perder o nome de uma variável, ou se o ci.yml passar a citá-la sem
 * o guia ser atualizado, esta suíte falha. Controles internos provam que a
 * auditoria pega cada classe de apodrecimento (vacina por construção).
 */
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GUIDE = "docs/guides/testes-integracao-dex-memoria.md";
const TEST_FILES = ["tests/dex-memoria-v2-adapter.test.ts", "tests/mcp.test.ts"];
const CI = ".github/workflows/ci.yml";
const VARS = ["PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT", "PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT"] as const;

type Fontes = { guide: string; tests: string[]; ci: string };

function lerFontes(): Fontes {
  return {
    guide: readFileSync(path.join(repoRoot, GUIDE), "utf8"),
    tests: TEST_FILES.map((f) => readFileSync(path.join(repoRoot, f), "utf8")),
    ci: readFileSync(path.join(repoRoot, CI), "utf8"),
  };
}

/** Auditoria pura: recebe os textos, devolve os problemas encontrados. */
export function auditar(f: Fontes): string[] {
  const problemas: string[] = [];
  // ER-02: as duas variáveis exportadas na MESMA linha de comando, e a linha do vitest.
  const linhasComando = f.guide
    .split(/\r?\n/)
    .filter((l) => VARS.every((v) => l.includes(v)) && l.includes("="));
  if (!linhasComando.some((l) => /npx vitest run/.test(linhaOuSeguinte(f.guide, l)))) problemas.push("guia sem comando com as 2 variáveis seguido de linha vitest");
  if (!/npx vitest run[^\n]*dex-memoria-v2-adapter\.test\.ts/.test(f.guide) || !/npx vitest run[^\n]*mcp\.test\.ts/.test(f.guide)) problemas.push("guia sem linha vitest cobrindo os 2 arquivos");
  // ER-03: data da decisão e a palavra CI (limite de palavra, caixa exata).
  if (!/2026-12-(06|20)/.test(f.guide)) problemas.push("guia sem data da decisão");
  if (!/\bCI\b/.test(f.guide)) problemas.push("guia sem a palavra CI");
  // ER-05: os DOIS arquivos de teste citam o guia.
  TEST_FILES.forEach((tf, i) => {
    if (!f.tests[i].includes(GUIDE)) problemas.push(`${tf} não cita o guia`);
  });
  // Os its continuam opt-in (runIf) nos dois arquivos.
  TEST_FILES.forEach((tf, i) => {
    if (!f.tests[i].includes("it.runIf(")) problemas.push(`${tf} sem it.runIf`);
  });
  // CI segue SEM as variáveis (decisão do dono); marcador positivo proibido.
  VARS.forEach((v) => {
    if (f.ci.includes(v)) problemas.push(`ci.yml cita ${v} sem decisão do dono`);
  });
  if (/(?<!N[AÃ]O )(?<![A-Z])LIGADO NO CI/.test(f.guide)) problemas.push("guia declara 'LIGADO NO CI' (decisão é o contrário)");
  return problemas;
}

/** Devolve a linha seguinte à agulha (para o comando multi-linha do bash). */
function linhaOuSeguinte(texto: string, linha: string): string {
  const linhas = texto.split(/\r?\n/);
  const i = linhas.indexOf(linha);
  return i >= 0 && i + 1 < linhas.length ? linha + "\n" + linhas[i + 1] : linha;
}

describe("testes de integração dex-memoria fora do CI (ISSUE-LOCAL-0046 L1)", () => {
  it("guia, comentários e ci.yml estão coerentes com a decisão do dono", () => {
    const problemas = auditar(lerFontes());
    expect(problemas, problemas.join("; ")).toEqual([]);
  });

  it("CONTROLE: guia sem a primeira variável é pego pela auditoria", () => {
    const f = lerFontes();
    const furado = f.guide.replaceAll(VARS[0], "PPIRTV_TEST_XXX");
    const problemas = auditar({ ...f, guide: furado });
    expect(problemas.join("; ")).toContain("vitest");
  });

  it("CONTROLE: ci.yml citando a variável sem decisão é pego", () => {
    const f = lerFontes();
    const problemas = auditar({ ...f, ci: f.ci + `\n        ${VARS[1]}: x\n` });
    expect(problemas.join("; ")).toContain(VARS[1]);
  });

  it("CONTROLE: guia declarando 'LIGADO NO CI' é pego (marcador não casa 'NAO LIGADO NO CI')", () => {
    const f = lerFontes();
    const problemas = auditar({ ...f, guide: f.guide + "\nStatus: LIGADO NO CI\n" });
    expect(problemas.join("; ")).toContain("LIGADO NO CI");
    expect(auditar({ ...f, guide: f.guide + "\nStatus: NAO LIGADO NO CI\n" })).toEqual([]);
  });

  it("CONTROLE: arquivo de teste sem o ponteiro do guia é pego", () => {
    const f = lerFontes();
    const problemas = auditar({ ...f, tests: [f.tests[0], f.tests[1].replaceAll(GUIDE, "outro.md")] });
    expect(problemas.join("; ")).toContain("mcp.test.ts");
  });
});
