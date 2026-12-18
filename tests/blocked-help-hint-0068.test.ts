import { describe, expect, it } from "vitest";
import { fiscalBlockedAction } from "../src/error-envelope.js";
import { nextRequiredActionFor } from "../src/fiscal-blockers.js";
import { memoryRequiredErrorAction } from "../src/server.js";

// ISSUE-LOCAL-0068 (registry, flow_20261218193419653_5249_0001): flow travado
// em status blocked com next_required_action puramente mecanico — nenhuma
// rota indicava chamar oraculo ou mentor-documental quando o executor empaca
// (~1h de retries ate o dono mandar chamar o oraculo-clean-code, que resolveu
// na 1a consulta). Cura: help_hint opcional no next_required_action disparado
// quando a MENSAGEM carrega regress_count > 0 (o sinal ja chega: l.267 do
// error-envelope parseia) ou o blocker persiste — conteudo da constante
// BLOCKED_HELP_HINT (lang-utils, fonte unica) com a palavra do dono 18/12:
// "TRAVOU? 2+ recusas no mesmo ponto: PARE e chame o oraculo do eixo ou
// mentor-documental; perguntas discriminantes fixadas antes de consultar".
// Sem disparo: payload byte-igual (campo ausente — padrao 0067 provado).

const MSG_REGRESS = "PPIRTV_FISCAL_BLOCKED: review_required; attempt_count=2, regress_count=2, max=3, meetings=0; required_cooperation=";

function flowFake() {
  return {
    flow_id: "flow_teste_0068",
    changed_files: ["src/um.ts"],
    scope: { in: ["src/um.ts"], out: [] },
    goal_binding: null,
    verdicts: [],
    history: []
  } as never;
}
const MSG_PRIMEIRA = "PPIRTV_FISCAL_BLOCKED: review_required; attempt_count=0, regress_count=0, max=3, meetings=0; required_cooperation=";

describe("ISSUE-LOCAL-0068 — help_hint no next_required_action do blocked fiscal", () => {
  it("C-03: com regress_count > 0 na mensagem, o action carrega help_hint com >= 2 encaminhamentos (1 oraculo + 1 memoria/mentor)", () => {
    const action = fiscalBlockedAction(MSG_REGRESS, "flow_teste_0068") as unknown as { help_hint?: { tipo: string }[] };
    expect(Array.isArray(action.help_hint)).toBe(true);
    expect(action.help_hint!.length).toBeGreaterThanOrEqual(2);
    expect(action.help_hint!.some((h) => h.tipo === "oraculo")).toBe(true);
    expect(action.help_hint!.some((h) => ["memoria", "mentor"].includes(h.tipo))).toBe(true);
  });

  it("C-04: sem regresso (regress_count=0/ausente), o action fica SEM help_hint (byte-igual: campo ausente, nunca null nem [])", () => {
    const action = fiscalBlockedAction(MSG_PRIMEIRA, "flow_teste_0068") as unknown as Record<string, unknown>;
    expect(action).not.toHaveProperty("help_hint");
  });

  it("C-05: o texto do hint traz o gatilho do dono (TRAVOU + oraculo + perguntas discriminantes)", () => {
    const action = fiscalBlockedAction(MSG_REGRESS, "flow_teste_0068") as unknown as { help_hint?: { tipo: string; referencia: string }[] };
    const junto = (action.help_hint ?? []).map((h) => h.referencia).join(" ");
    expect(junto).toContain("oraculo");
    expect(junto.toLowerCase()).toContain("travou");
    expect(junto.toLowerCase()).toContain("discriminantes");
  });

  it("C-06 (emenda pos-revisor-13): memoryRequiredErrorAction puro fica SEM hint na 1a ocorrencia (ruido); o hint do loop vem pelo caminho fiscal (nextRequiredActionFor com regresso)", () => {
    // 1a ocorrencia: byte-igual (a funcao nao tem sinal de regresso — e o REQ-03)
    const primeira = memoryRequiredErrorAction("flow_teste_0068") as unknown as Record<string, unknown>;
    expect(primeira).not.toHaveProperty("help_hint");
    // o loop real (memory_required entre os blockers fiscais COM regresso) carrega:
    const flow = flowFake();
    const action = nextRequiredActionFor(flow, [], ["memory_required_but_empty"], null, 2, false, null) as unknown as { help_hint?: { tipo: string }[] };
    expect(Array.isArray(action.help_hint)).toBe(true);
    expect(action.help_hint!.length).toBeGreaterThanOrEqual(2);
  });

  it("P1 (emenda pos-revisor-13): o next_required_action do goal_status com regresso carrega help_hint — o caminho do caso real 5249_0001", () => {
    const flow = flowFake();
    const com = nextRequiredActionFor(flow, [], ["review_required"], null, 2, false, null) as unknown as Record<string, unknown>;
    const sem = nextRequiredActionFor(flow, [], ["review_required"], null, 0, false, null) as unknown as Record<string, unknown>;
    expect(com.help_hint).toBeTruthy();
    expect(sem).not.toHaveProperty("help_hint");
  });

  it("C-07: campos mecanicos intactos (type/tool/reason nao mudam com o hint)", () => {
    const com = fiscalBlockedAction(MSG_REGRESS, "f1") as unknown as Record<string, unknown>;
    const sem = fiscalBlockedAction(MSG_PRIMEIRA, "f1") as unknown as Record<string, unknown>;
    expect(com.type).toBe(sem.type);
    expect(com.tool).toBe(sem.tool);
  });
});
