// ISSUE-LOCAL-0067: mapa de encaminhamento dos rejects do PPIRTV para as
// fontes de solucao ja gravadas (oraculo do dominio, mentor-documental do
// tema, memoria/napkin/plaquinha do caso-irmao). O reject tipado hoje diz
// "code + proximo comando" e o operador entra em loop de retries mecanicos
// (caso medido flow 4556_0110: 6 recusas, ~40min, destravado por fontes que
// nenhum reject citou). Fundamento: mentor-documental-fronteira
// (SDB, arXiv 2605.20173 v2, l.429) — "The reject signal is the typed
// response back to the proposer when verification fails"; reject pobre faz o
// proposer alucinar sucesso (openai-agents-js #1104).
//
// Fronteira (abertura.fronteira do Trilho 2026-12-13-issue0067): o mapa e
// CONTEUDO semantico curado por humano/lente (quais fontes resolvem cada
// code); a maquina so TRANSPORTA (wrapper no classifyToolError, src/server.ts)
// e confere a FORMA (entrada presente implica >= 2 encaminhamentos, tipo no
// enum, referencia nao vazia). Code sem entrada: nenhum campo e adicionado —
// a saida fica byte-igual a de antes deste modulo.
//
// Este modulo e puro (sem imports de runtime): pode ser consumido pelo
// server, por testes e por futuros ganchos sem puxar o motor.

export type EncaminhamentoTipo =
  | "oraculo"
  | "mentor"
  | "memoria"
  | "napkin"
  | "plaquinha"
  | "spg";

export interface Encaminhamento {
  tipo: EncaminhamentoTipo;
  referencia: string;
}

/** Codes do incidente medido (ISSUE-LOCAL-0067) com as fontes REais dele. */
const ENCAMINHAMENTOS_POR_CODE: Record<string, Encaminhamento[]> = {
  SPT_V3_EVIDENCE_STALE: [
    {
      tipo: "napkin",
      referencia:
        ".agents/napkin.md — CP bound ao proprio flow.json e AUTO-ALVO MOVEL (SPT_V3_EVIDENCE_STALE garantido); provar por receipts estaveis e re-selecionar o verdict sem o ID velho",
    },
    {
      tipo: "memoria",
      referencia:
        ".agents/GATILHOS-VIVOS.md — receita do re-ateste a cada SPT_V3_EVIDENCE_STALE: hash do arquivo -> re-atestar 1x cada CP que o cita -> trocar TODOS os ids velhos da lista do verdict",
    },
    {
      tipo: "plaquinha",
      referencia:
        "plaquinha global PPIRTV-VERDICT-STALE-SELECAO-EVIDENCE-IDS (denso ~/.agents/CONTRACTS/PPIRTV-VERDICT-STALE-SELECAO-EVIDENCE-IDS.md) — EVIDENCE_STALE e da SELECAO, nao do flow",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-refatoracao (owner do flow-engine) ou $oraculo-clean-code — reformular a pergunta: erro repetido no mesmo ponto = desenho errado ou chamada errada (sequencia vs flag)",
    },
  ],
  REVIEW_SNAPSHOT_FINGERPRINT_MISMATCH: [
    {
      tipo: "napkin",
      referencia:
        ".agents/GATILHOS-VIVOS.md — coreografia MCP: fp da review e o PUBLICADO por goal_status detail=full; evidence_add e mm_memory_mining re-ancoram; anexar a review por ULTIMO, antes do verdict",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code — recalcular o fp com goal_status detail=full antes de re-anexar; comparar cada tentativa antes de repetir (METODO-INTERROGAR-PARA-SOLUCIONAR)",
    },
  ],
  SPT_V3_CRITERION_COVERAGE_REQUIRED: [
    {
      tipo: "napkin",
      referencia:
        ".agents/GATILHOS-VIVOS.md — vacinas de cerimonia: 1 CP = 1 criterion_id; review cobre changed_files por MEMBRO EXATO; criteria single-condition (S03 preflight)",
    },
    {
      tipo: "mentor",
      referencia:
        "mentor-documental-test-driven-development — done_when da task declara os criterios que o proprio ER prova; re-ler o trilho do corte e colher 1 CP por criterio citado",
    },
  ],
  PPIRTV_FISCAL_BLOCKED: [
    {
      tipo: "napkin",
      referencia:
        ".agents/GATILHOS-VIVOS.md — vacinas de cerimonia: commits do meio caem em pending_review_additions quando o flow abre com worktree limpo; declarar TODOS como provided.changed_files no gate_check (changed_files vai DENTRO do provided)",
    },
    {
      tipo: "memoria",
      referencia:
        "memoria do projeto ppirtv-required-cooperation-receita-satisfies-blockers (receita satisfies_blockers) e ppirtv-flow-stale-fechamento-3-minas-verdict",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code — mesmo erro 2x no mesmo ponto = escalar o metodo, nao repetir a chamada (a recusa boa indica a cura minima; a causa e o conhecimento gravado)",
    },
  ],
  REVIEW_SCOPE_DECLARED_PATH: [
    {
      tipo: "napkin",
      referencia:
        "napkin do registry (C:/Users/Administrator/.agents/skills/.agents/napkin.md) — ficha FORMA-MOTOR-PPIRTV-261203: revisao com targets EXATAMENTE o conjunto mudado, nem mais nem menos paths",
    },
    {
      tipo: "memoria",
      referencia:
        "L2 global veredito-ppirtv-travado-por-janela-paralela-scope-a-0c040aa9400c.md — unlock real: evidence_add kind review_scope_attribution citado via scope_attribution_evidence_ids no verdict",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code (conselheiro ativo) — caminho congelado/declarado nao pode ser excluido da revisao (src/review-scope-attribution.ts:101 protectedReviewPaths)",
    },
  ],
  REVIEW_SCOPE_UNATTRIBUTED_PATH: [
    {
      tipo: "napkin",
      referencia:
        "napkin do registry (C:/Users/Administrator/.agents/skills/.agents/napkin.md) — ficha FORMA-MOTOR-PPIRTV-261203: alinhar o conjunto revisado ao conjunto mudado antes do verdict",
    },
    {
      tipo: "memoria",
      referencia:
        "L2 global veredito-ppirtv-travado-por-janela-paralela-scope-a-0c040aa9400c.md — atribuicao de escopo destrava flow travado por janela paralela",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code — caminho novo sem atribuicao: declarar no gate (provided.changed_files) ou anexar review_scope_attribution antes do verdict",
    },
  ],
  // Emenda pos-aceite-final do registry (261213): codes reais do incidente da
  // fase timeline de la, curados ao vivo por napkin FORMA-MOTOR + L2
  // scope-attribution + oraculo clean-code.
  EVIDENCIA_AUSENTE: [
    {
      tipo: "napkin",
      referencia:
        "napkin do registry (C:/Users/Administrator/.agents/skills/.agents/napkin.md) — ficha FORMA-MOTOR-PPIRTV-261203: o caso-irmao de evidence/review que destravou o fecho A-10",
    },
    {
      tipo: "memoria",
      referencia:
        "memoria do projeto ppirtv-cerimonia-prova-por-criterio-retomada-261123 — evidence faltando no verdict: retomada colhendo IDs do ledger .ppirtv/flows/<flow>.json (a recusa nomeia o criterio descoberto)",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code — o reject nomeia o criterio e o proximo comando: colher a prova que falta em vez de repetir a chamada",
    },
  ],
  SPG_ATRASADO: [
    {
      tipo: "memoria",
      referencia:
        "receita da casa workflow/spg-grafo-contexto (WORKFLOW.md em ~/.agents/workflow/spg-grafo-contexto/) — SPG atrasado e delta pendente, nao grafo morto: sincronizar com sync-spg --session e re-consultar",
    },
    {
      tipo: "mentor",
      referencia:
        "mentor-documental-graphrag (redirecionador global) para o tema grafo/contexto do workspace",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code — sinal atrasado nao invalida a decisao: medir a defasagem (delta) e re-consultar pela camada FTS5/vetorial",
    },
  ],
};

/** Fallback por FAMILIA (prefixo) — receitas da casa para codes irmaos sem
 * entrada especifica ainda. O fallback nunca inventa texto generico de cura. */
const ENCAMINHAMENTOS_POR_FAMILIA: Record<string, Encaminhamento[]> = {
  SPT_V3_: [
    {
      tipo: "memoria",
      referencia:
        "memoria do projeto ppirtv-cerimonia-prova-por-criterio-retomada-261123 — as 7 recusas ordenadas do qualifyCriterionProof (src/spt-traceability.ts) e a retomada colhendo IDs do ledger .ppirtv/flows/<flow>.json",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-refatoracao + $oraculo-clean-code — ler o expected do proprio reject e o trilho do corte antes de repetir a chamada",
    },
  ],
  REVIEW_SNAPSHOT_: [
    {
      tipo: "napkin",
      referencia:
        ".agents/GATILHOS-VIVOS.md — coreografia MCP (fp publicado por goal_status detail=full; review anexa por ULTIMO; 1 CP = 1 criterio; review por membro exato)",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-refatoracao — snapshot/fingerprint: comparar a arvore da revisao antes de re-atestar (PPIRTV-VERDICT-STALE-SELECAO-EVIDENCE-IDS)",
    },
  ],
  REVIEW_SCOPE_: [
    {
      tipo: "napkin",
      referencia:
        "napkin do registry — ficha FORMA-MOTOR-PPIRTV-261203 (targets EXATAMENTE o conjunto mudado; nem mais nem menos paths)",
    },
    {
      tipo: "memoria",
      referencia:
        "L2 global veredito-ppirtv-travado-por-janela-paralela-scope-a-0c040aa9400c.md — review_scope_attribution destrava flow com paths externos",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code — atribuicao de escopo: caminho declarado/frozen nao se exclui (protectedReviewPaths); alinhar o conjunto revisado ao conjunto mudado antes do verdict",
    },
  ],
  MEETING_: [
    {
      tipo: "memoria",
      referencia:
        "memoria do projeto ppirtv-required-cooperation-receita-satisfies-blockers (receita satisfies_blockers) e ppirtv-trilho-r-lock-disputa-ajuda-parser-261123 (lock le disputa como disputa)",
    },
    {
      tipo: "oraculo",
      referencia:
        "$oraculo-clean-code — reuniao/bloqueio material: registrar turno material e fechar a reuniao antes de novo veredito",
    },
  ],
};

const FAMILIA_PREFIXOS = Object.keys(ENCAMINHAMENTOS_POR_FAMILIA);

/** Devolve os encaminhamentos do code: entrada EXATA primeiro; senao a
 * receita da FAMILIA (prefixo); senao vazio — nunca inventa encaminhamento. */
export function rejectForwardings(code: string): Encaminhamento[] {
  const exato = ENCAMINHAMENTOS_POR_CODE[code];
  if (exato) return [...exato];
  for (const prefixo of FAMILIA_PREFIXOS) {
    if (code.startsWith(prefixo)) return [...ENCAMINHAMENTOS_POR_FAMILIA[prefixo]];
  }
  return [];
}

/** Wrapper do gancho: payload de code sem entrada volta IDÊNTICO (mesma
 * referencia, nenhum campo novo); com entrada ganha fontes_de_solucao sem
 * tocar code/next_required_action. */
export function withRejectForwardings<T extends Record<string, unknown>>(
  payload: T
): T {
  const code = typeof payload.code === "string" ? payload.code : null;
  if (!code) return payload;
  const encaminhamentos = rejectForwardings(code);
  if (encaminhamentos.length === 0) return payload;
  return { ...payload, fontes_de_solucao: encaminhamentos };
}

/** Regra de FORMA (deterministico): toda entrada do mapa deve ter >= 2
 * encaminhamentos, tipo no enum e referencia nao vazia. Devolve a lista de
 * violacoes (vazia = mapa conforme) para o teste de forma do mapa. */
export function validaEncaminhamentosDoMapa(): string[] {
  const TIPOS: readonly EncaminhamentoTipo[] = [
    "oraculo",
    "mentor",
    "memoria",
    "napkin",
    "plaquinha",
    "spg",
  ];
  const violacoes: string[] = [];
  const confere = (origem: string, encaminhamentos: Encaminhamento[]): void => {
    if (encaminhamentos.length < 2) {
      violacoes.push(`${origem}: menos de 2 encaminhamentos`);
    }
    for (const encaminhamento of encaminhamentos) {
      if (!TIPOS.includes(encaminhamento.tipo)) {
        violacoes.push(`${origem}: tipo fora do enum (${String(encaminhamento.tipo)})`);
      }
      if (!encaminhamento.referencia || encaminhamento.referencia.trim().length === 0) {
        violacoes.push(`${origem}: referencia vazia`);
      }
    }
  };
  for (const [code, encaminhamentos] of Object.entries(ENCAMINHAMENTOS_POR_CODE)) {
    confere(`code ${code}`, encaminhamentos);
  }
  for (const [familia, encaminhamentos] of Object.entries(ENCAMINHAMENTOS_POR_FAMILIA)) {
    confere(`familia ${familia}`, encaminhamentos);
  }
  return violacoes;
}
