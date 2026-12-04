#!/usr/bin/env python
# stub do verificador de testemunhas para a suite de nascimento (mesmo padrao
# da suite spt-kit-porteira-repertorio: o verificador real dex-testemunha tem
# suíte propria e nao é simulado aqui). Sem --json (requisitos da porta reais):
# confere APENAS a forma minima do recibo; exit 0 = ok, 1 = forma reprovada.
import json
import sys

def main():
    args = sys.argv[1:]
    if not args:
        print("uso: stub-verificador.py <recibo.json> [--raiz <ws>] [--exige <obrigacao>]... [--json]", file=sys.stderr)
        return 2
    recibo = args[0]
    try:
        doc = json.load(open(recibo, encoding="utf-8"))
    except Exception as e:
        print(f"recibo ilegivel: {e}", file=sys.stderr)
        return 1
    achados = []
    for k in ("schema", "trilho_sha256"):
        if not doc.get(k):
            achados.append(f"campo {k} ausente")
    per = doc.get("perguntas", {}) or {}
    if not (per.get("o_que_sabemos", {}) or {}).get("resposta"):
        achados.append("o_que_sabemos.resposta ausente")
    ct = per.get("consulta_toolsbook", {}) or {}
    if not ct.get("intencao") or not (ct.get("escada", {}) or {}).get("degrau_de_parada"):
        achados.append("consulta_toolsbook incompleta")
    tp = per.get("tropecos_previstos", {}) or {}
    if not tp.get("tropeços") and not tp.get("tropecos"):
        achados.append("tropecos_previstos lista ausente/vazia")
    for a in achados:
        print(f"  - {a}", file=sys.stderr)
    if achados:
        return 1
    if "--json" in args:
        print(json.dumps({"valid": True, "verificador": "stub-nascimento"}, ensure_ascii=False))
    return 0

if __name__ == "__main__":
    sys.exit(main())
