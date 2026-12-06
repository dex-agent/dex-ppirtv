#!/usr/bin/env python3
# TRIADE-DOC-261119 (--schema/--usage; casa GATE-DOC-ADMISSAO-HELP-SCHEMA-USAGE,
# cobranca do toolsbook --check registry 3.531.0) — intercept PRE-argparse.
_av = __import__("sys").argv[1:2]
if _av and _av[0] in ("--schema", "--usage"):
    _doc = {"tool": "mutacao-amostra", "purpose": "harness canonico de mutacao de amostra com restauracao byte-exata e veredito valido/pega invalido", "contract": "dex.triade.v1", "inputs": ["--src <arquivo>", "--simbolo <nome>", "--literal <trecho>", "--mutacao <trecho>", "--teste <seletor>", "--saida <dir>", "--espec <json> (rota: lista {nome, arquivo, alvo, novo, vezes} p/ qualquer arquivo de texto; tsc so quando o alvo e .ts)"], "outputs": ["stdout JSON {valido, pega, observacoes...} + copia de saida"]}
    if _av[0] == "--schema":
        print(__import__("json").dumps(_doc, ensure_ascii=False, indent=2))
    else:
        print('usage: mutacao-amostra.py --src SRC --simbolo SIMBOLO --literal LITERAL --mutacao MUTACAO --teste TESTE [--saida SAIDA] — muta o literal no simbolo, roda o seletor de teste e devolve veredito RED/PEGA/INVALIDO (JSON).')
        print('       mutacao-amostra.py --espec ESPEC_JSON --teste TESTE [--saida SAIDA] — lote {nome, arquivo, alvo, novo, vezes} em qualquer arquivo de texto (tsc so quando o alvo e .ts; contagem conferida; restauracao em finally; sha pos-lote conferido; SOBREVIVEU nunca e ok: exit 0=todos PEGA, 1=houve SOBREVIVEU, 2=INVALIDO).')
    raise SystemExit(0)
# -*- coding: utf-8 -*-
"""Harness canônico de MUTAÇÃO DE AMOSTRA (promovido a tools/ no D-46; nasceu como
harness-v2.py no corte D-45 — 2º consumidor real paga a promoção, régua R17/MECANISMO-PAGA-O-CUSTO).
EMENDADO pela adversarial D-46 (R2): operação em BYTES (restauração byte-exata,
imune a CRLF/LF), TimeoutExpired vira INVALIDO com JSON (nunca crash seco),
vitest sem linha de resumo vira INVALIDO (nunca falso veredito), span tolera
tipo de retorno objetual (re-balance enquanto o span não contém `return`),
`export const` sem `;` aborta, e o JSON congela literal+mutacao (re-auditável).
CURADO no D-47 (incidente pago ao vivo): INVALIDO era SILENCIOSO — `return`
de guard dentro do try pulava o print/salva/exit que vinham APÓS o finally
(latente desde o D-45; forense por sys.settrace); agora o ciclo mora em
`_ciclo()` e o veredito é INCONDICIONAL. Emendas adversarial D-47 (R2):
fallback de span para FUNÇÃO INTERNA (`^function N` ancorado em linha);
função void/throw-only ganha o 1º span balanceado com flag
`span_heuristico` (o loop antigo inflava até a função seguinte); guard
anti-no-op (literal==mutação) e `viva_no_disco` obrigatório. Lições de
desenho de mutação: mutar MENSAGEM/valor (guarda de fluxo `if (false) throw`
mata narrowing → TS18048); mutação de VIGÍLIA precisa romper substring
(sufixo `_MUT` preserva prefixo e escapa de toThrow por substring).

Emenda D-49 (2026-11-14): ancora de simbolo aceita GENERICS (nome<T>(...)) — lastIndexWhere/withDirectAction eram inalcancaveis ("simbolo nao achado" falso). 4 VACINAS do incidente D-45 (10 falsos sobreviventes por str.replace sem match):
(1) LITERAL curto com count==1 em todo o arquivo + leitura viva do disco;
(2) VÍNCULO sítio↔símbolo: o literal deve cair DENTRO do span do símbolo;
(3) GUARD de compilação: `tsc --noEmit` sobre o mutante ANTES do veredito —
    mutante que não compila = run INVALIDO, nunca PEGA (nem SOBREVIVE);
(4) RESTAURAÇÃO byte-exata à prova de crash: try/finally com veredito de
    restauração gravado no JSON (crash nunca semeia mutante como BASE).

Veredito: `sobreviveu=true` (vitest exit 0) = LACUNA REAL (classe b) — it de
caracterização + re-mutação de vigília; `failed>0` = PEGA (coberta); erros de
guard = INVALIDO (nunca conta como cobertura).

CONTRATO DE EXIT: 0 = veredito VÁLIDO (leia o JSON — exit 0 NÃO significa
PEGA; distinga pelo campo `sobreviveu`) · 2 = INVALIDO/erro de guarda ·
1 = crash inesperado.

Limitações declaradas: `export const` cobre statement simples até o primeiro
`;` (objeto multi-linha não tem span; sem `;` o run aborta); genéricos
`f<T>`, generators `function*` e `export default` não são achados; o span de
função usa heurística "span que contém `return`" para pular o tipo de retorno
objetual — função sem `return` pode parar no primeiro span; baseline do
arquivo de teste DEVE estar verde antes (it vermelho pré-existente = falso
positivo de vigília — lição M8 do D-45); escopo é o arquivo de teste passado
(declará-lo por artefato).

Uso:
  python -B tools/mutacao-amostra.py \
    --src src/verdict-fiscal-policy.ts \
    --simbolo reportFiscalSignals \
    --literal 'if (condicao) {' \
    --mutacao 'if (condicao && false) {' \
    --teste 'tests/fiscal-recurrence.test.ts' \
    [--saida .agents/AUDITORIAS/<corte>/MUTACOES/M1.json]

Rota --espec (emenda 0047, 2026-12-06; promove o harness de sessao do
Trilho K .agents/TMP/mut-p/muta.py — REUSO-LAPIDA-NAO-DESCARTE):
  python -B tools/mutacao-amostra.py --espec espec.json --teste tests/x.test.ts
  espec.json = lista {nome, arquivo, alvo, novo, vezes} para QUALQUER arquivo
  de texto (mudanca promovida pela issue 0047 — antes o motor era so TS).
  Invariantes trazidas do harness de sessao:
  (I1) contagem conferida do alvo: `alvo` aparece `vezes` vezes (default 1)
      ANTES de mutar; `alvo` com \n casa tambem em arquivo CRLF;
  (I2) restauracao do arquivo em `finally` (por mutacao E no fim do lote);
  (I3) sha256 de cada arquivo conferido DEPOIS do lote (campo `sha_pos_lote`
      no JSON: true = todos iguais ao de antes);
  (I4) SOBREVIVEU nunca e ok: exit 0 = todos PEGARAM, exit 1 = houve
      SOBREVIVENTE (lacuna real), exit 2 = INVALIDO/erro de guarda.
  tsc so e obrigatorio quando o alvo e .ts (mutante que quebra tsc =
  INVALIDO, vacina 3 — emenda: em alvo nao-.ts a compilacao nao se aplica
  e a mutacao vai direto ao veredito do teste).

Reuso: nenhum externo — stdlib (argparse/json/re/subprocess); invoca npx tsc/vitest
Perigo: MUTA o arquivo-alvo no disco durante o run (restauracao byte-exata em
  try/finally; conferir sha256 pre/pos lote; mutante que quebra tsc = INVALIDO)
Custo: R17 pago no D-46 (promocao do harness-v2 com 2o consumidor real; 9 runs
  congelados em .agents/AUDITORIAS/2026-11-13-rede-verdict-fiscal-policy/MUTACOES/)
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

LOCK = ROOT / ".mutacao-amostra.lock"


def adquirir_lock():
    """Emenda adversarial D-48/R2-P1-1: exclusao mutua REAL entre lotes.

    O incidente do D-48 (vitest concorrente leu o mutante VIVO no disco)
    provou que 'conferir git diff antes' e TOCTOU. Lock O_EXCL no ROOT:
    2o lote/qualquer run concorrente aborta INVALIDO com diagnostico.
    Stale (SIGKILL do harness no finally): remover manualmente — o conteudo
    carrega PID+timestamp para o diagnostico.
    """
    try:
        fd = os.open(str(LOCK), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        os.write(fd, ("pid=%d ts=%s\n" % (os.getpid(), time.strftime("%Y-%m-%dT%H:%M:%S"))).encode())
        os.close(fd)
        return LOCK
    except FileExistsError:
        return None


def balancear(base: bytes, inicio_chave: int):
    """Devolve (fim, prof_zero_em) balanceando {} a partir da chave em inicio_chave."""
    prof, i = 1, inicio_chave + 1
    while prof > 0 and i < len(base):
        c = base[i:i+1]
        prof += (c == b"{") - (c == b"}")
        i += 1
    return i, prof == 0


def span_simbolo(base: bytes, nome: str):
    """Span (inicio, fim) em BYTES do símbolo exportado; None se não achado.

    Função: regex casa até o `)` da assinatura, depois a PRIMEIRA `{`; se o
    span balanceado não contém `return` (era o tipo de retorno objetual),
    tenta a PRÓXIMA `{` (heurística do corpo). Const: até o primeiro `;`
    (sem `;` = span indefinido → erro).
    """
    m = re.search(rb"export (?:async )?function " + re.escape(nome).encode() + rb"(?:<(?:[^<>]|\{[^}]*\})*>)?\([^)]*\)", base)
    if not m:
        # Extensão D-47 (R17, 3º consumidor): fallback para FUNÇÃO INTERNA do
        # módulo (evaluateExpectation/staleRevisionPaths são alvos legítimos de
        # rede mas não são exportadas); export vence quando ambos existem.
        m = re.search(rb"(?m)^(?:async )?function " + re.escape(nome).encode() + rb"(?:<(?:[^<>]|\{[^}]*\})*>)?\([^)]*\)", base)
    if m:
        cursor = m.end()
        primeiro_span = None
        for _ in range(8):  # no máximo 8 tentativas de re-balance
            chave = base.find(b"{", cursor)
            if chave == -1:
                break
            fim, fechou = balancear(base, chave)
            if not fechou:
                break
            span = (m.start(), fim)
            if primeiro_span is None:
                primeiro_span = span
            if re.search(rb"\breturn\b", base[m.start():fim]):
                return span[0], span[1], False
            cursor = fim
        # Emenda adversarial D-47/R2-P2-1: função void/throw-only NÃO contém
        # return — o loop antigo inflava o span até a função SEGUINTE. Fallback:
        # o PRIMEIRO span balanceado com flag span_heuristico (proveniência
        # declarada no JSON; veredito continua decidido por tsc/vitest).
        if primeiro_span is not None:
            return primeiro_span[0], primeiro_span[1], True
        return None
    m = re.search(rb"export const " + re.escape(nome).encode() + rb"\b", base)
    if m:
        j = base.find(b";", m.end())
        if j == -1:
            return ("SEM_PONTO_E_VIRGULA",)
        return m.start(), j + 1, False
    return None


class _EspecEntradaInvalida(Exception):
    """Rejeicao tipada de erro de ENTRADA/validacao da rota --espec
    (P2-4: entrada errada e INVALIDO — exit 2, nunca o 1 de SOBREVIVEU).
    Excecao de programacao inesperada continua estourando (crash, exit 1)."""


def main_espec(args) -> None:
    """Rota --espec (emenda 0047): lote {nome, arquivo, alvo, novo, vezes} em
    qualquer arquivo de texto, com as invariantes do harness de sessao.

    (I1) contagem conferida do alvo ANTES de mutar (vezes, default 1; `alvo`
         com \\n casa tambem em arquivo CRLF; recusa quando nao casa);
    (I2) restauracao do arquivo em `finally` (por mutacao E no fim do lote);
    (I3) sha256 de cada arquivo conferido DEPOIS do lote (`sha_pos_lote`);
    (I4) SOBREVIVEU nunca e ok: exit 0=todos PEGARAM · 1=houve SOBREVIVENTE
         (lacuna real) · 2=INVALIDO/erro de guarda.
    tsc so e obrigatorio quando o alvo e .ts (mutante que quebra tsc =
    INVALIDO, vacina 3); alvo nao-.ts vai direto ao veredito do teste.
    """
    try:
        espec = json.loads(Path(args.espec).resolve().read_text(encoding="utf-8"))
    except Exception as e:
        print(json.dumps({"rota": "espec", "valido": False, "erro": "espec ilegivel: %s" % e}, ensure_ascii=False))
        sys.exit(2)
    if not isinstance(espec, list) or len(espec) == 0:
        # P2-1: lote vazio nunca e verde (exit 0 = todos PEGARAM — vazio nao
        # prova coisa nenhuma); ensina a forma esperada.
        print(json.dumps({"rota": "espec", "valido": False,
                          "erro": "espec deve ser uma lista NAO-VAZIA de itens {nome, arquivo, alvo, novo, vezes} (ex.: [{\"nome\": \"M1\", \"arquivo\": \"spt-kit/preflight.mjs\", \"alvo\": \"trecho exato\", \"novo\": \"trecho mutado\", \"vezes\": 1}]) — lote vazio nao produz veredito, run INVALIDO"}, ensure_ascii=False))
        sys.exit(2)
    for mut in espec:
        if not isinstance(mut, dict):
            print(json.dumps({"rota": "espec", "valido": False, "erro": "item de espec nao e um objeto {nome, arquivo, alvo, novo, vezes} — run INVALIDO (entrada invalida)"}, ensure_ascii=False))
            sys.exit(2)
        for chave in ("nome", "arquivo", "alvo", "novo"):
            if chave not in mut:
                print(json.dumps({"rota": "espec", "valido": False, "erro": "item de espec sem campo obrigatorio '%s' (estrutura invalida — recusa do lote)" % chave}, ensure_ascii=False))
                sys.exit(2)
    resultado = {
        "rota": "espec",
        "espec": args.espec,
        "teste": args.teste,
        "mutacoes": [],
        "sobreviventes": [],
        "restaurado": True,
        "sha_pos_lote": None,
        "valido": False,
    }
    lock_path = None
    try:
        # P2-4: erro de ENTRADA (tipo errado / caminho fora da raiz) rejeita
        # com exit 2 = INVALIDO, nunca vira crash exit 1
        for mut in espec:
            if not isinstance(mut["arquivo"], str):
                raise _EspecEntradaInvalida("campo 'arquivo' do item '%s' deve ser string (recebi %s) — run INVALIDO" % (mut.get("nome", "?"), type(mut["arquivo"]).__name__))
            for chave in ("alvo", "novo"):
                if not isinstance(mut[chave], str):
                    raise _EspecEntradaInvalida("campo '%s' do item '%s' deve ser string (recebi %s) — run INVALIDO" % (chave, mut.get("nome", "?"), type(mut[chave]).__name__))
            caminho = (ROOT / mut["arquivo"]).resolve()
            if ROOT not in caminho.parents and caminho != ROOT:
                raise _EspecEntradaInvalida("arquivo '%s' resolve FORA da raiz do repo (%s) — recusa (rota --espec opera em arquivos do repo)" % (mut["arquivo"], ROOT))
            if "vezes" in mut and not isinstance(mut["vezes"], int):
                raise _EspecEntradaInvalida("campo 'vezes' do item '%s' deve ser int (recebi %s) — run INVALIDO" % (mut.get("nome", "?"), type(mut["vezes"]).__name__))
        lock_path = adquirir_lock()
        if lock_path is None:
            print(json.dumps({"rota": "espec", "valido": False, "erro": "outro lote de mutacao ATIVO (.mutacao-amostra.lock existe) — run INVALIDO (exclusao mutua)"}, ensure_ascii=False))
            sys.exit(2)
        originais = {}
        for mut in espec:
            caminho = (ROOT / mut["arquivo"]).resolve()
            vezes = mut.get("vezes", 1)
            mutacao_reg = {"nome": mut["nome"], "arquivo": mut["arquivo"], "vezes": vezes}
            if mut["alvo"] == mut["novo"]:
                mutacao_reg["veredito"] = "INVALIDO"
                mutacao_reg["erro"] = "mutacao identica ao alvo (no-op) — run INVALIDO"
                resultado["mutacoes"].append(mutacao_reg)
                continue
            base = None
            if caminho.exists():
                base = caminho.read_bytes()
            else:
                mutacao_reg["veredito"] = "INVALIDO"
                mutacao_reg["erro"] = "arquivo alvo nao encontrado: %s" % caminho
                resultado["mutacoes"].append(mutacao_reg)
                continue
            originais.setdefault(mut["arquivo"], base)
            texto = base.decode("utf-8")
            alvo = mut["alvo"]
            novo = mut["novo"]
            if alvo not in texto and "\n" in mut["alvo"]:
                alvo = mut["alvo"].replace("\n", "\r\n")  # I1: casa tambem em arquivo CRLF
                if "\n" in novo:
                    novo = novo.replace("\n", "\r\n")
            mutacao_reg["alvo_efetivo_crlf"] = alvo != mut["alvo"]
            contagem = texto.count(alvo)
            if contagem != vezes:
                # I1: contagem conferida ANTES de mutar — recusa, nao muta
                mutacao_reg["veredito"] = "INVALIDO"
                mutacao_reg["alvo_count"] = contagem
                mutacao_reg["erro"] = "contagem do alvo=%d (esperado %d) ANTES de mutar — recusa (I1)" % (contagem, vezes)
                resultado["mutacoes"].append(mutacao_reg)
                continue
            mutacao_reg["tsc"] = "obrigatorio" if mut["arquivo"].endswith(".ts") else "nao_se_aplica"
            proc = None
            try:
                caminho.write_bytes(texto.replace(alvo, novo).encode("utf-8"))
                if mutacao_reg["tsc"] == "obrigatorio":
                    try:
                        tsc = subprocess.run(
                            "npx tsc --noEmit -p tsconfig.json",
                            shell=True, capture_output=True, text=True, timeout=600, cwd=str(ROOT),
                        )
                    except subprocess.TimeoutExpired:
                        raise RuntimeError("timeout tsc — run INVALIDO")
                    if tsc.returncode != 0:
                        raise RuntimeError("mutante quebra compilacao — run INVALIDO (vacina 3)")
                proc = subprocess.run(
                    "npx vitest run " + args.teste,
                    shell=True, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1200, cwd=str(ROOT),
                )
            except Exception as e:  # guarda: nunca semeia mutante como BASE
                mutacao_reg["veredito"] = "INVALIDO"
                mutacao_reg["erro"] = "erro de guarda: %s" % e
            finally:
                try:  # I2: restauracao por mutacao
                    caminho.write_bytes(originais[mut["arquivo"]])
                except Exception as e:  # pragma: no cover - defesa de crash
                    resultado["restaurado"] = "ERRO: %s" % e
            if "veredito" not in mutacao_reg and proc is not None:
                out = re.sub(r"\x1b\[[0-9;]*m", "", proc.stdout + proc.stderr)
                m = re.search(r"Tests\s+(?:(\d+)\s+failed\s*\|)?\s*(\d+)\s+passed", out)
                mf = re.search(r"Tests\s+(\d+)\s+failed\s*\(\d+\)", out)
                if m is None and mf is None:
                    mutacao_reg["veredito"] = "INVALIDO"
                    mutacao_reg["erro"] = "vitest sem linha de resumo (crash?) — run INVALIDO"
                elif m is not None:
                    mutacao_reg["failed"] = int(m.group(1) or 0)
                    mutacao_reg["passed"] = int(m.group(2))
                    mutacao_reg["sobreviveu"] = proc.returncode == 0
                    mutacao_reg["veredito"] = "PEGA" if proc.returncode != 0 else "SOBREVIVEU"  # I4
                else:
                    # vitest 3.x, quando NENHUM teste passou: "Tests  N failed (N)"
                    mutacao_reg["failed"] = int(mf.group(1))
                    mutacao_reg["passed"] = 0
                    mutacao_reg["sobreviveu"] = proc.returncode == 0
                    mutacao_reg["veredito"] = "PEGA" if proc.returncode != 0 else "SOBREVIVEU"  # I4
            resultado["mutacoes"].append(mutacao_reg)
        # I2 (no fim do lote) + I3: sha256 de cada arquivo conferido DEPOIS do
        # lote contra o de ANTES (campos por arquivo; true = todos iguais)
        resultado["sha_antes"] = {rel: hashlib.sha256(base).hexdigest() for rel, base in originais.items()}
        resultado["sha_depois"] = {rel: hashlib.sha256((ROOT / rel).resolve().read_bytes()).hexdigest() for rel in originais}
        for rel, base in originais.items():
            if (ROOT / rel).resolve().read_bytes() != base:
                resultado["restaurado"] = False
                break
        resultado["sha_pos_lote"] = resultado["restaurado"] is True and all(
            resultado["sha_antes"][k] == resultado["sha_depois"][k] for k in resultado["sha_antes"])
        resultado["sobreviventes"] = [m["nome"] for m in resultado["mutacoes"] if m["veredito"] == "SOBREVIVEU"]
        resultado["invalidos"] = [m["nome"] for m in resultado["mutacoes"] if m["veredito"] == "INVALIDO"]
        if resultado["invalidos"] or resultado["restaurado"] is not True:
            exit_code = 2
        elif resultado["sobreviventes"]:
            exit_code = 1
        else:
            exit_code = 0
        resultado["valido"] = not resultado["invalidos"] and resultado["restaurado"] is True
        print(json.dumps(resultado, ensure_ascii=False))
        if args.saida:
            Path(args.saida).parent.mkdir(parents=True, exist_ok=True)
            Path(args.saida).write_text(json.dumps(resultado, ensure_ascii=False, indent=2), encoding="utf-8")
        sys.exit(exit_code)
    except _EspecEntradaInvalida as e:
        # P2-4: erro de entrada/validacao = INVALIDO (exit 2), nunca o 1 de
        # SOBREVIVEU; a excecao de programacao inesperada continua estourando
        print(json.dumps({"rota": "espec", "valido": False, "erro": "entrada invalida: %s" % e, "restaurado": resultado["restaurado"]}, ensure_ascii=False))
        try:
            if lock_path is not None:
                lock_path.unlink()
        except OSError:  # pragma: no cover - defesa de crash
            pass
        sys.exit(2)
    finally:
        try:
            if lock_path is not None:
                lock_path.unlink()
        except OSError:  # pragma: no cover - defesa de crash
            pass


def main() -> None:
    ap = argparse.ArgumentParser(description="Mutacao de amostra com as 4 vacinas do D-45 (emenda adversarial D-46) + rota --espec (emenda 0047)")
    ap.add_argument("--src", default=None, help="arquivo TypeScript alvo (relativo a raiz do repo); obrigatorio sem --espec")
    ap.add_argument("--simbolo", default=None, help="nome do simbolo exportado dono do literal; obrigatorio sem --espec")
    ap.add_argument("--literal", default=None, help="literal EXATO a substituir (count==1 no arquivo); obrigatorio sem --espec")
    ap.add_argument("--mutacao", default=None, help="texto mutado que substitui o literal; obrigatorio sem --espec")
    ap.add_argument("--teste", required=True, help="arquivo(s) de teste vitest (string unica, espacos separem)")
    ap.add_argument("--espec", default=None, help="rota --espec: caminho de lista JSON {nome, arquivo, alvo, novo, vezes} para qualquer arquivo de texto (emenda 0047)")
    ap.add_argument("--saida", default=None, help="caminho .json para congelar o veredito (opcional)")
    args = ap.parse_args()

    if args.espec:
        main_espec(args)
        return

    for falta in (args.src, args.simbolo, args.literal, args.mutacao):
        if falta is None:
            ap.error("rota literal/simbolo exige --src --simbolo --literal --mutacao (ou use --espec)")

    src = (ROOT / args.src).resolve()
    resultado = {
        "src": args.src,
        "simbolo": args.simbolo,
        "literal": args.literal,
        "mutacao": args.mutacao,
        "teste": args.teste,
        "valido": False,
        "restaurado": False,
    }
    lit_b = args.literal.encode("utf-8")
    mut_b = args.mutacao.encode("utf-8")
    lock_path = adquirir_lock()
    if lock_path is None:
        resultado["erro"] = "outro lote de mutacao ATIVO (.mutacao-amostra.lock existe) — run INVALIDO (emenda R2-P1-1: exclusao mutua)"
        print(json.dumps(resultado, ensure_ascii=False))
        sys.exit(2)
    base = src.read_bytes()

    def _ciclo() -> None:
        """Ciclo muta→tsc→vitest. Guards só SAEM do ciclo (return daqui) — o
        print/salva/exit do main são INCONDICIONAIS (cura D-47: INVALIDO
        silencioso com exit 0 — return de guard pulava tudo que vinha depois
        do try/finally; latente desde o harness-v2 do D-45, 1º disparo real
        no D-47 com o mutante TS18048)."""
        span = span_simbolo(base, args.simbolo)
        if not span:
            resultado["erro"] = "simbolo nao achado"
            return
        if span == ("SEM_PONTO_E_VIRGULA",):
            resultado["erro"] = "export const sem ; - span indefinido (abort)"
            return
        n = base.count(lit_b)
        if n != 1:
            # Emenda adversarial D-48/R2-P2-4: literal multi-linha contra
            # arquivo CRLF cai no count=0 generico desde o D-46 — detectar a
            # classe e ensinar a cura (single-line) em vez de queimar o run.
            if n == 0 and b"\n" in lit_b and base.count(lit_b.replace(b"\n", b"\r\n")) == 1:
                resultado["erro"] = "literal multi-linha em arquivo CRLF (count=0 com \\n) — use literal SINGLE-LINE (lição D-46/D-48)"
                return
            resultado["erro"] = "literal count=%d (exige count==1)" % n
            return
        pos = base.find(lit_b)
        resultado["linha"] = base[:pos].count(b"\n") + 1
        if not (span[0] <= pos < span[1]):
            resultado["erro"] = "literal FORA do span do simbolo (linha %d)" % resultado["linha"]
            return
        if lit_b == mut_b:
            resultado["erro"] = "mutacao identica ao literal (no-op) - run INVALIDO"
            return
        src.write_bytes(base.replace(lit_b, mut_b, 1))
        resultado["viva_no_disco"] = src.read_bytes().count(mut_b) == 1
        if not resultado["viva_no_disco"]:
            resultado["erro"] = "mutacao nao viva no disco - run INVALIDO"
            return
        if span[2]:
            resultado["span_heuristico"] = True
        try:
            tsc = subprocess.run(
                "npx tsc --noEmit -p tsconfig.json",
                shell=True, capture_output=True, text=True, timeout=600, cwd=str(ROOT),
            )
        except subprocess.TimeoutExpired:
            resultado["erro"] = "timeout tsc - run INVALIDO"
            return
        if tsc.returncode != 0:
            resultado["erro"] = "mutante quebra compilacao - run INVALIDO (vacina 3)"
            return
        try:
            proc = subprocess.run(
                "npx vitest run " + args.teste,
                shell=True, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1200, cwd=str(ROOT),
            )
        except subprocess.TimeoutExpired:
            resultado["erro"] = "timeout vitest - run INVALIDO"
            return
        out = re.sub(r"\x1b\[[0-9;]*m", "", proc.stdout + proc.stderr)
        m = re.search(r"Tests\s+(?:(\d+)\s+failed\s*\|)?\s*(\d+)\s+passed", out)
        mf = re.search(r"Tests\s+(\d+)\s+failed\s*\(\d+\)", out)
        if m is None and mf is None:
            resultado["erro"] = "vitest sem linha de resumo (crash?) - run INVALIDO"
            return
        if m is not None:
            failed, passed = int(m.group(1) or 0), int(m.group(2))
        else:
            # P2-5: vitest 3.x, quando NENHUM teste passou, o resumo e
            # "Tests  N failed (N)" (sem o "M passed" — o regex misto nao
            # casa e dava INVALIDO falso onde o mutante PEGOU)
            failed, passed = int(mf.group(1)), 0
        resultado["vitest_saida"] = out[-20000:]  # cauda sanitizada p/ citar its que pegaram
        resultado.update({
            "valido": True,
            "failed": failed,
            "passed": passed,
            "sobreviveu": proc.returncode == 0,
        })

    try:
        _ciclo()
    finally:
        try:
            src.write_bytes(base)
            resultado["restaurado"] = src.read_bytes() == base
        except Exception as e:  # pragma: no cover - defesa de crash
            resultado["restaurado"] = "ERRO: %s" % e
        try:
            lock_path.unlink()
        except OSError:  # pragma: no cover - defesa de crash
            pass
    print(json.dumps({k: v for k, v in resultado.items() if k != "vitest_saida"}, ensure_ascii=False))
    if args.saida:
        Path(args.saida).parent.mkdir(parents=True, exist_ok=True)
        Path(args.saida).write_text(json.dumps(resultado, ensure_ascii=False, indent=2), encoding="utf-8")
    sys.exit(0 if resultado.get("valido") else 2)


if __name__ == "__main__":
    main()
