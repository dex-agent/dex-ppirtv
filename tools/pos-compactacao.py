#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""REGRA 0 — retomada pos-compactacao, geracao 2C (GO do dono 2026-12-07, quiz).

Depois de compactar a ferramenta faz SO duas coisas, lendo o que JA existe
(combinados e demandas ja estao extraidos nos indices — NAO vasculha a conversa):

  Q1  a retomada comeca com $dex-continuidade (a skill; a ferramenta so lembra);
  Q2  MEMORIA QUENTE — devolve inteiros .agents/COMBINADOS/INDEX.md e
      .agents/DEMANDAS/INDEX.md;
  Q3  RECALL — devolve o indice de memorias do projeto (MEMORY.md) e aponta
      $dex-locate-memories para o resto.

O recibo nasce PREENCHIDO pela propria ferramenta: ninguem responde Q1..Q7 e
ninguem pede OK do dono. A sessao do host serve so para saber se houve
compactacao (aberta em mode=ro).

Uso:
  python -X utf8 -B pos-compactacao.py --auto --repo <raiz> [--json]
  python -X utf8 -B pos-compactacao.py --checar --repo <raiz>
Exit 0 = retomada em dia; --checar sai 1 quando ha compactacao sem --auto rodado depois dela.
"""
import argparse
import datetime
import glob
import json
import os
import pathlib
import re
import sqlite3

DB = pathlib.Path.home() / ".zcode" / "cli" / "db" / "db.sqlite"
GERACAO = "2C"
PERGUNTAS = [
    ("Q1", "INICIAR COM dex-continuidade", "A retomada depois de compactar comeca pela skill $dex-continuidade."),
    ("Q2", "MEMORIA QUENTE — Combinados e Demandas", "Os dois indices, inteiros, lidos do disco."),
    ("Q3", "RECALL DE MEMORIAS", "O indice de memorias do projeto e o $dex-locate-memories para o resto."),
]
MARCA = "this session is being continued from a previous conversation"
RESPONDIDO = "_a preencher pela janela._"
ROTULO_RESPOSTA = "**Resposta:**"
_RE_SECAO = re.compile(r"^### Q(\d+)([^\n]*)$", re.M)
_RE_PROXIMO_TITULO = re.compile(r"^#{1,3} ", re.M)
_RE_CABECALHO = re.compile(r"^# RECIBO DE RETOMADA POS-COMPACTACAO(?: \((\w+)\))? — (\d{4}-\d{2}-\d{2} \d{2}:\d{2})", re.M)


# --- leitura do que ja existe no disco -------------------------------------

def _ler(caminho):
    try:
        return pathlib.Path(caminho).read_text(encoding="utf-8", errors="replace")
    except OSError:
        return None


def _contar_fichas(pasta):
    """Fichas do acervo = .md ao lado do INDEX (o INDEX nao conta)."""
    try:
        return sum(1 for f in pathlib.Path(pasta).glob("*.md") if f.name != "INDEX.md")
    except OSError:
        return 0


def memoria_quente(repo):
    """PONTEIROS por acervo (corte D2, GO do dono): caminho absoluto do INDEX +
    contagem de fichas + a acao DAR-1-OLHADINHA. Os INDEX inteiros NAO entram no
    contexto do hook — a leitura completa vira acao da janela."""
    partes = []
    for nome in ("COMBINADOS", "DEMANDAS"):
        p = pathlib.Path(repo) / ".agents" / nome / "INDEX.md"
        if not p.is_file():
            partes.append("%s — PONTEIRO: AUSENTE em %s" % (nome, p.resolve().as_posix()))
            continue
        partes.append(
            "%s — PONTEIRO: %s\n"
            "  fichas: %d\n"
            "  leia o INDEX na ordem dos gatilhos (DAR-1-OLHADINHA); rode --auto na mao para os inteiros"
            % (nome, p.resolve().as_posix(), _contar_fichas(p.parent)))
    return "\n\n".join(partes)


def dir_de_memorias(memory_dir=None, repo=None):
    """Pasta de memorias DO PROJETO. Ordem: parametro > projeto (candidatos
    "<basename-do-repo>-*" no host; mtime so ENTRE eles) > fallback antigo
    (a mais recente do host, so quando o projeto nao tem pasta no host).
    Cura 261208: o mtime global podia devolver a memoria de OUTRO projeto —
    69 pastas de projeto com MEMORY.md neste host (cross-talk medido)."""
    if memory_dir:
        return pathlib.Path(memory_dir)
    raiz_projetos = pathlib.Path.home() / ".zcode" / "cli" / "memories" / "projects"
    if repo:
        try:
            slug = pathlib.Path(repo).resolve().name
        except OSError:
            slug = pathlib.Path(repo).name
        do_projeto = glob.glob(str(raiz_projetos / (glob.escape(slug) + "-*") / "memory"))
        if do_projeto:
            return pathlib.Path(max(do_projeto, key=os.path.getmtime))
    casa = pathlib.Path(os.environ.get("DEX_MEMORIA_HOME") or (pathlib.Path.home() / ".agents" / "memories"))
    if (casa / "MEMORY.md").exists():
        return casa
    candidatas = glob.glob(str(raiz_projetos / "*" / "memory" / "MEMORY.md"))
    if not candidatas:
        return None
    return pathlib.Path(max(candidatas, key=os.path.getmtime)).parent


def recall(repo, memory_dir=None):
    """PONTEIRO do MEMORY.md (corte D2): o host ZCode ja carrega o arquivo por fora
    (Tubo 1) — o hook injeta caminho absoluto + contagens + a rota, nunca o inteiro."""
    d = dir_de_memorias(memory_dir, repo=repo)
    rota = '$dex-locate-memories e rg --hidden --no-ignore "<termo>" no vault'
    if d is None:
        return "MEMORIA — pasta de memorias do projeto nao achada (NAO MEDIDO)\n  rota: " + rota
    p = d / "MEMORY.md"
    t = _ler(p)
    if t is None:
        return ("MEMORIA — PONTEIRO: AUSENTE em %s\n  rota: %s"
                % (p.resolve().as_posix(), rota))
    linhas = len(t.splitlines())
    entradas = sum(1 for l in t.splitlines() if l.lstrip().startswith("- ["))
    return ("MEMORIA — PONTEIRO: %s\n"
            "  linhas: %d (entradas: %d)\n"
            "  o host ja carrega este arquivo na conversa; rota para o resto: "
            "rg --hidden --no-ignore \"<termo>\" %s e %s"
            % (p.resolve().as_posix(), linhas, entradas, p.resolve().as_posix(), rota))


def executar(repo, memory_dir=None):
    """As duas coisas, prontas: {Qn: resposta}. Q1 e o lembrete da skill."""
    return {"Q1": "Iniciar pela skill $dex-continuidade antes de qualquer trabalho.",
            "Q2": memoria_quente(repo),
            "Q3": recall(repo, memory_dir)}


# --- recibo -----------------------------------------------------------------

def texto_recibo(respostas, sid, rotulo, data=None):
    data = data or datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    linhas = ["# RECIBO DE RETOMADA POS-COMPACTACAO (%s) — %s" % (GERACAO, data), "",
              "Sessao: `%s` | %s" % (sid, rotulo), "",
              "Recibo PREENCHIDO pela ferramenta (geracao %s): nao ha resposta a dar." % GERACAO, ""]
    for qid, titulo, _corpo in PERGUNTAS:
        linhas += ["### %s — %s" % (qid, titulo), "", "%s" % (respostas.get(qid) or RESPONDIDO), ""]
    return "\n".join(linhas) + "\n"


def _secoes(texto):
    achados = []
    for m in _RE_SECAO.finditer(texto):
        proximo = _RE_PROXIMO_TITULO.search(texto, m.end())
        fim = proximo.start() if proximo else len(texto)
        achados.append((int(m.group(1)), texto[m.end():fim]))
    return achados


def pendencias(texto):
    """O que falta na FORMA do recibo da geracao 2C: [(rotulo, motivo)]. [] = completo.
    Recibo de outra geracao entrega o contrato inteiro (secao ausente em todas)."""
    cab = _RE_CABECALHO.search(texto)
    if not cab or cab.group(1) != GERACAO:
        return [("%s — %s" % (q, t), "recibo de outra geracao (antigo)") for q, t, _c in PERGUNTAS]
    presente = {n: corpo for n, corpo in _secoes(texto)}
    faltas = []
    for n, qid in enumerate(PERGUNTAS, 1):
        corpo = presente.get(n)
        if corpo is None:
            faltas.append(("%s — %s" % tuple(qid[:2]), "secao ausente"))
        elif RESPONDIDO in corpo or not corpo.strip():
            faltas.append(("%s — %s" % tuple(qid[:2]), "passo vazio"))
    return faltas


def _pago(texto):
    return RESPONDIDO not in texto and not pendencias(texto)


def _recibos(repo):
    pasta = pathlib.Path(repo) / "evidencias" / "pos-compactacao"
    if not pasta.is_dir():
        return []
    itens = []
    for f in pasta.glob("recibo-*.md"):
        try:
            itens.append((int(f.stat().st_mtime * 1000), f, f.read_text(encoding="utf-8", errors="replace")))
        except OSError:
            continue
    return sorted(itens, key=lambda item: item[0], reverse=True)


def recibo_respondido(repo):
    """mtime do recibo pago (geracao 2C, forma completa) mais recente. 0 se nenhum."""
    return max((mt for mt, _, texto in _recibos(repo) if _pago(texto)), default=0)


# --- sessao do host: so para saber se compactou -----------------------------

def _con():
    return sqlite3.connect("file:" + DB.as_posix() + "?mode=ro", uri=True)


def compactacoes(sid):
    con = _con()
    try:
        rows = con.execute(
            """select m.time_created, p.data from message m join part p on p.message_id = m.id
               where m.session_id=? and m.data like '%"role":"user"%' order by m.sequence, p.sequence""",
            (sid,)).fetchall()
    finally:
        con.close()
    marcadas = []
    for tc, data in rows:
        j = json.loads(data)
        if j.get("type") == "text" and str(j.get("text", "")).lower().startswith(MARCA):
            marcadas.append(int(tc))
    return marcadas


def _norm_dir(caminho):
    return str(caminho).replace("\\", "/").rstrip("/").lower()


def _alvos_repo(repo):
    alvos = {_norm_dir(repo)}
    try:
        alvos.add(_norm_dir(pathlib.Path(repo).resolve()))
    except OSError:
        pass
    return alvos


def _sessoes_no_diretorio(alvos):
    con = _con()
    try:
        rows = con.execute(
            """select id, directory from session
               where task_type='interactive' and time_deleted is null
               order by time_updated desc""").fetchall()
    finally:
        con.close()
    return [sid for sid, d in rows if d and _norm_dir(d) in alvos]


def descobrir_sessao(repo):
    for sid in _sessoes_no_diretorio(_alvos_repo(repo)):
        return sid
    return None


def sessoes_do_repo(repo):
    return _sessoes_no_diretorio(_alvos_repo(repo))


def contagem(sid, repo=None):
    if repo is not None:
        alvos = _alvos_repo(repo)
    else:
        con = _con()
        try:
            r = con.execute("select directory from session where id=?", (sid,)).fetchone()
        finally:
            con.close()
        alvos = {_norm_dir(r[0])} if r and r[0] else set()
    na_maquina = sum(len(compactacoes(s)) for s in _sessoes_no_diretorio(alvos))
    return len(compactacoes(sid)), na_maquina


def nome_recibo(sid, marcas):
    # Cura 261208 (bug reportado pela orquestracao): o nome sem geracao colidia
    # com recibos do rito legado (Q1..Q6) e sobrescrevia evidencia commitada.
    # A geracao vai no NOME: 2C nunca reusa caminho de outra geracao.
    ts = max(marcas) if marcas else 0
    return "recibo-%s-%s-%d.md" % (sid.replace("sess_", "")[:8], GERACAO.lower(), ts)


# --- pagar e checar ----------------------------------------------------------

def pagar(sid, repo, memory_dir=None, saida=None):
    """Executa as 2 coisas, grava o recibo preenchido (idempotente) e devolve (texto, caminho)."""
    marcas = compactacoes(sid)
    n_sess, n_maq = contagem(sid, repo)
    rotulo = "compactacoes — na sessao: %d · nesta maquina: %d" % (n_sess, n_maq)
    caminho = pathlib.Path(saida) if saida else (pathlib.Path(repo) / "evidencias" / "pos-compactacao" / nome_recibo(sid, marcas))
    if caminho.exists():
        atual = _ler(caminho) or ""
        if _pago(atual):
            return atual, caminho
    texto = texto_recibo(executar(repo, memory_dir), sid, rotulo)
    caminho.parent.mkdir(parents=True, exist_ok=True)
    caminho.write_text(texto, encoding="utf-8", newline="\n")
    return texto, caminho


def checar(repo):
    """Exit 1 se ha compactacao posterior ao ultimo recibo pago da geracao 2C."""
    pares = [(s, compactacoes(s)) for s in sessoes_do_repo(repo)]
    marcas = [m for _, ms in pares for m in ms]
    if not marcas:
        print("REGRA 0: nenhuma compactacao registrada — nada devido (exit 0)")
        return 0
    ultima = max(marcas)
    quando = datetime.datetime.fromtimestamp(ultima / 1000).strftime("%d/%m %H:%M")
    rotulo = "compactacoes nesta maquina: %d, ultima %s" % (len(marcas), quando)
    if recibo_respondido(repo) >= ultima:
        print("REGRA 0: QUITADO — %s; retomada (memoria quente + recall) rodou depois dela (exit 0)" % rotulo)
        return 0
    print("REGRA 0: EM DIVIDA — %s e a retomada ainda nao rodou depois dela (exit 1)" % rotulo)
    print("CURA: python -X utf8 -B %s --auto --repo %s  (devolve Combinados, Demandas e o indice "
          "de memorias; depois iniciar pela skill $dex-continuidade)"
          % (pathlib.Path(__file__).as_posix(), pathlib.Path(repo).as_posix()))
    return 1


def main():
    ap = argparse.ArgumentParser(add_help=True, description=__doc__)
    ap.add_argument("--session", default=None, help="sessao explicita; sem ele, a mais recente do --repo")
    ap.add_argument("--checar", action="store_true", help="exit 1 se ha compactacao sem retomada rodada depois dela")
    ap.add_argument("--auto", action="store_true", help="paga a retomada (2 coisas) e grava o recibo preenchido; NUNCA falha (exit 0)")
    ap.add_argument("--json", action="store_true", help="com --auto: emite {additional_context} para injecao do hook SessionStart")
    ap.add_argument("--memory-dir", default=None, help="pasta de memorias do projeto (default: a mais recente do host)")
    ap.add_argument("--repo", default=".", help="raiz do repo consumidor (default: diretorio corrente)")
    ap.add_argument("--schema", action="store_true")
    ap.add_argument("--usage", action="store_true")
    a = ap.parse_args()
    repo = str(pathlib.Path(a.repo).resolve())
    if a.schema:
        print(json.dumps({
            "contract": "dex.pos-compactacao.regra0.%s" % GERACAO.lower(),
            "faz": ["Q1 lembrar de iniciar com $dex-continuidade",
                    "Q2 memoria quente: .agents/COMBINADOS/INDEX.md e .agents/DEMANDAS/INDEX.md inteiros",
                    "Q3 recall: indice de memorias do projeto (MEMORY.md) + rota $dex-locate-memories"],
            "nao_faz": ["vasculhar a conversa", "extrair prompts do dono", "exigir respostas Q1..Q7", "pedir OK do dono"],
            "sessao_do_host": "so para saber se houve compactacao; banco aberto em mode=ro",
            "flags": {"--auto": "paga e grava o recibo preenchido em <repo>/evidencias/pos-compactacao/; exit 0 sempre",
                      "--json": "com --auto: {additional_context}",
                      "--checar": "exit 0 QUITADO | exit 1 EM DIVIDA (compactacao sem --auto depois dela)",
                      "--repo": "raiz do repo (default .)", "--session": "id da sessao (default: a mais recente do repo)",
                      "--memory-dir": "pasta de memorias do projeto"},
            "recibo": "cabecalho '# RECIBO DE RETOMADA POS-COMPACTACAO (2C) — <data>' + secoes '### Qn — ...' preenchidas; recibo de outra geracao NAO conta como pago",
        }, ensure_ascii=True, indent=1))
        return 0
    if a.usage:
        print("EXEMPLOS — pos-compactacao.py (geracao 2C)\n"
              "1) Hook SessionStart (injecao na conversa):\n"
              "   python -X utf8 -B tools/pos-compactacao.py --auto --json --repo <raiz>\n"
              "2) Na mao, depois de compactar:\n"
              "   python -X utf8 -B tools/pos-compactacao.py --auto --repo <raiz>\n"
              "3) Trava do hook post-commit (aviso de acao, nao bloqueia):\n"
              "   python -X utf8 -B tools/pos-compactacao.py --checar --repo <raiz>\n"
              "4) Contrato: python -X utf8 -B tools/pos-compactacao.py --schema\n")
        return 0
    if a.checar:
        raise SystemExit(checar(repo))
    if not a.auto and not a.session:
        raise SystemExit("uso: --auto | --checar | --session <id>")
    try:
        sid = a.session or descobrir_sessao(repo)
        if not sid:
            print("REGRA 0: sessao deste diretorio nao achada no banco; nada a pagar (exit 0)")
            return 0
        texto, caminho = pagar(sid, repo, a.memory_dir)
        if a.json:
            print(json.dumps({"additional_context": texto}, ensure_ascii=False))
            return 0
        print("=" * 60)
        print("REGRA 0 — RETOMADA POS-COMPACTACAO (as duas coisas, lidas do disco)")
        print("=" * 60)
        print(texto)
        print("Recibo:", caminho)
        print("=" * 60)
        return 0
    except Exception as exc:  # hook de abertura NUNCA derruba a sessao
        msg = "REGRA 0: falhou sem bloquear: " + repr(exc)[:200]
        if a.json:
            print(json.dumps({"additional_context": msg}, ensure_ascii=False))
        else:
            print(msg)
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
