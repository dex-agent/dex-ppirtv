#!/usr/bin/env python3
"""generate-playbook.py (versao generica da dex-playbook-entrada).

Projecao PLAYBOOK.md + PLAYBOOK.index.json (schema project.playbook.index.v1)
de AGENTS.md e/ou outros markdowns de regras + napkin + trilho do repo.

- Deterministico: sem timestamps; --write idempotente; --check diff byte-a-byte.
- O sha256 de cada fonte e do CONTEUDO com fim de linha normalizado (CRLF -> LF):
  nao depende de core.autocrlf nem de .gitattributes, entao a projecao commitada
  continua fresca em clone novo (ISSUE-LOCAL-0051).
- So ponteiros e extratos verbatim curtos; a decisao completa mora na fonte.
- Links markdown relativos de fonte em subpasta sao rebasados para a raiz da
  projecao (ISSUE-LOCAL-0061): extrato de docs/X.md com (INDEX.md) sai como
  (docs/INDEX.md), senao o clone apontaria para o arquivo errado.
- Nenhum artefato do playbook mora em .agents/ (nao viaja no clone).
- Selo pb-<8hex> = sha256(localizador#ancora)[:8]; so existe na projecao.

Fontes (nesta ordem de precedencia):
  1. --sources caminho1,caminho2  (override explicito)
  2. <repo>/tools/playbook/playbook-sources.txt (1 por linha; escrito pelo
     instalador da dex-playbook-entrada)
  3. auto-deteccao: AGENTS.md, 00-governanca-mesa-de-skills.md,
     .agents/napkin.md, .agents/PLAN-TASKS/ACTIVE.md (os que existirem)

Papel de cada fonte: arquivo terminado em napkin.md = runbook (itens datados);
demais .md = regras (secoes '## ' com token CAPS-hifen >=12 em backticks,
primeiro token top-down; listas numeradas = rotas). Faixas entre marcadores
<!-- nome:start/end --> (graphify-local, registry-catalog-shadow,
playbook-pointer) sao excluidas.
"""

import argparse
import hashlib
import html
import json
import re
import subprocess
import sys
from pathlib import Path

SCHEMA = "project.playbook.index.v1"
GENERATED_BY = "tools/playbook/generate-playbook.py"
AUTHORITY = "derived_projection"
CONFIG_NAME = "tools/playbook/playbook-sources.txt"
DEFAULT_CANDIDATES = [
    "AGENTS.md",
    "00-governanca-mesa-de-skills.md",
    ".agents/napkin.md",
    ".agents/PLAN-TASKS/ACTIVE.md",
]

GENERATED_MARKERS = ("graphify-local", "registry-catalog-shadow", "playbook-pointer")

MARK_RE = re.compile(r"<!--\s*([A-Za-z][A-Za-z0-9-]*)\s*:\s*(start|end)\s*-->", re.IGNORECASE)
TOKEN_RE = re.compile(r"`([A-Z][A-Z0-9]+(?:-[A-Z0-9]+)+)`")
# ISSUE-LOCAL-0031 (transplantado do gerador da rev 0030, restaurado em
# 2026-12-09): parser por DECLARACAO — citacao interna nunca nomeia a regra.
LOCALIZADOR_RE = re.compile(r"^\s*(?:[-*]\s*)?Localizador:\s*(.+)$", re.IGNORECASE)
GATILHO_RE = re.compile(r"^\s*(?:[-*]\s*)?Gatilho:\s*(.+)$", re.IGNORECASE)
SO_TOKEN_RE = re.compile(r"^[-*]\s*`([A-Z][A-Z0-9]+(?:-[A-Z0-9]+)+)`\s*$")
FENCE_RE = re.compile(r"^\s*(```|~~~)")
BULLET_RE = re.compile(r"^[-*]\s+")
NAO_DECLARADO = "não declarado"
NAPKIN_RE = re.compile(
    r"^(\d+)\.\s*\*\*\[(\d{4}-\d{2}-\d{2})(?:,\s*[^\]]+)?\]\s*"
    r"(?:\[([A-Z][A-Z0-9_-]{5,})\]\s*)?(.+?)\*\*"
)
FACA_RE = re.compile(r"Fa[cç]a em vez disso:\s*(.+)")
ROUTE_RE = re.compile(r"^\s*\d+[.)]\s+(.*)$")
MESA_KEY_RE = re.compile(r"^(Status|Escopo|Governance-Version):\s*(.+)$", re.MULTILINE)


def clip(text, limit):
    flat = " ".join(text.split())
    if len(flat) <= limit:
        return flat
    return flat[: limit - 1].rstrip() + "..."


MD_LINK_RE = re.compile(r"(\]\()([^()\s]+)(\))")
LINK_SKIP_RE = re.compile(r"^(?:[A-Za-z][A-Za-z0-9+.-]*:|[/#])")


def rebase_links(text, rel):
    """Rebasa links markdown relativos da pasta da fonte para a raiz do repo.

    A projecao mora na raiz; extrato verbatim de fonte em subpasta apontaria
    para outro arquivo (ISSUE-LOCAL-0061). Url com esquema (http:), ancora
    (#) e caminho absoluto (/) ficam como estao; fonte na raiz devolve o
    texto intacto. Aplicado DEPOIS do clip: o prefixo da subpasta nunca
    corta um link no meio (o extrato rebasado pode passar do limite pelo
    prefixo, e o clip nao reformata o que ja foi rebasado).
    """
    base = rel.rsplit("/", 1)[0] if "/" in rel else ""
    if not base:
        return text

    def fix(match):
        url = match.group(2)
        if LINK_SKIP_RE.match(url):
            return match.group(0)
        return match.group(1) + base + "/" + url + match.group(3)

    return MD_LINK_RE.sub(fix, text)


def seal_of(locator, anchor):
    return "pb-" + hashlib.sha256((locator + "#" + anchor).encode("utf-8")).hexdigest()[:8]


def digest_of(path):
    """sha256 do conteudo logico: fim de linha normalizado (CRLF -> LF).

    Unico ponto que le bytes de fonte para hash: a tabela de fontes da
    projecao e o --check-sent passam por aqui, nunca por leitura crua direta.
    """
    return hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def read_lines(path):
    return path.read_text(encoding="utf-8-sig").splitlines()


def generated_mask(lines):
    mask = [False] * len(lines)
    stack = []
    lowered = {m.lower() for m in GENERATED_MARKERS}
    for idx, line in enumerate(lines):
        m = MARK_RE.search(line)
        if m and m.group(1).lower() in lowered:
            mask[idx] = True
            if m.group(2).lower() == "start":
                stack.append(m.group(1).lower())
            elif stack:
                stack.pop()
            continue
        mask[idx] = bool(stack)
    return mask


def split_sections(lines, mask):
    heads = [i for i, ln in enumerate(lines) if ln.startswith("## ")]
    sections = []
    for pos, start in enumerate(heads):
        end = heads[pos + 1] if pos + 1 < len(heads) else len(lines)
        if mask[start]:
            continue
        sections.append((lines[start][3:].strip(), start, lines[start:end]))
    return sections


def tokens_of(text):
    return [t for t in TOKEN_RE.findall(text) if len(t) >= 12]


def locator_of(title, body):
    """ISSUE-LOCAL-0031: token que DECLARA o nome da regra — no titulo, numa
    linha 'Localizador:' ou sozinho na primeira bala do corpo. Citacao interna
    nunca nomeia a regra; sem declaracao devolve ''."""
    no_titulo = tokens_of(title)
    if no_titulo:
        return no_titulo[0]
    for ln in body[1:]:
        m = LOCALIZADOR_RE.match(ln)
        if m:
            declarado = tokens_of(m.group(1))
            if declarado:
                return declarado[0]
    primeira = next((ln for ln in body[1:] if ln.strip()), "")
    m = SO_TOKEN_RE.match(primeira.strip())
    return m.group(1) if m else ""


def gatilho_of(body):
    """Valor da linha que declara 'Gatilho:'; '' quando a fonte nao declara."""
    for ln in body[1:]:
        m = GATILHO_RE.match(ln)
        if m and m.group(1).strip():
            return clip(m.group(1).strip(), 140)
    return ""


def extrato_of(body):
    """Primeira linha de prosa do corpo: pula titulo, localizador, gatilho,
    rota numerada e cerca de codigo. '' quando a fonte nao tem prosa."""
    em_cerca = False
    for ln in body[1:]:
        if FENCE_RE.match(ln):
            em_cerca = not em_cerca
            continue
        alvo = ln.strip()
        if (em_cerca or not alvo or alvo.startswith("#")
                or LOCALIZADOR_RE.match(ln) or GATILHO_RE.match(ln)
                or ROUTE_RE.match(ln) or SO_TOKEN_RE.match(alvo)):
            continue
        return clip(BULLET_RE.sub("", alvo), 140)
    return ""


def dedupe_rules(rules):
    """ISSUE-LOCAL-0031: primeira ocorrencia de cada localizador ganha; a
    repetida vira nao decodificada apontando a fonte que ganhou."""
    vencedora, unicas, repetidas = {}, [], []
    for rule in rules:
        if rule["locator"] in vencedora:
            repetidas.append({
                "titulo": rule["title"],
                "ancora": rule["fonte"],
                "motivo": "localizador `%s` ja projetado por `%s`" % (rule["locator"], vencedora[rule["locator"]]),
            })
            continue
        vencedora[rule["locator"]] = rule["fonte"]
        unicas.append(rule)
    return unicas, repetidas


def parse_rules_file(repo, rel):
    path = repo / Path(rel)
    if not path.exists():
        return [], []
    lines = read_lines(path)
    sections = split_sections(lines, generated_mask(lines))
    rules, undecoded = [], []
    for title, start, body in sections:
        locator = locator_of(title, body)
        if not locator:
            undecoded.append({
                "titulo": title,
                "ancora": "%s#L%d" % (rel, start + 1),
                "motivo": "sem localizador declarado (no titulo, numa linha 'Localizador:' ou sozinho na primeira bala)",
            })
            continue
        anchor = "%s#L%d-L%d" % (rel, start + 1, start + len(body))
        rotas = []
        for ln in body[1:]:
            r = ROUTE_RE.match(ln)
            if r and r.group(1).strip():
                rotas.append(rebase_links(clip(r.group(1), 60), rel))
            if len(rotas) == 4:
                break
        rules.append({
            "seal": seal_of(locator, anchor),
            "locator": locator,
            "title": title,
            "gatilho": rebase_links(clip(gatilho_of(body) or NAO_DECLARADO, 140), rel),
            "extrato": rebase_links(clip(extrato_of(body), 140), rel),
            "rotas": rotas,
            "fonte": anchor,
        })
    return rules, undecoded


def parse_mesa_keys(repo, rel):
    path = repo / Path(rel)
    if not path.exists():
        return {}
    keys = {}
    for m in MESA_KEY_RE.finditer(path.read_text(encoding="utf-8-sig")):
        keys.setdefault(m.group(1), clip(m.group(2), 140))
    return keys


def parse_mesa_sections(repo, rel):
    path = repo / Path(rel)
    if not path.exists():
        return []
    lines = read_lines(path)
    return [
        {"titulo": ln[3:].strip(), "ancora": "%s#L%d" % (rel, i + 1)}
        for i, ln in enumerate(lines) if ln.startswith("## ")
    ]


def parse_napkin(repo, rel):
    path = repo / Path(rel)
    if not path.exists():
        return []
    lines = read_lines(path)
    items = []
    for i, ln in enumerate(lines):
        m = NAPKIN_RE.match(ln)
        if not m:
            continue
        block = [ln]
        j = i + 1
        while j < len(lines) and lines[j].strip():
            block.append(lines[j])
            j += 1
        faca = ""
        for bl in block:
            f = FACA_RE.search(bl)
            if f:
                faca = clip(f.group(1), 140)
                break
        items.append({
            "data": m.group(2),
            "localizador": m.group(3) or "",
            "titulo": clip(m.group(4), 140),
            "faca": faca,
            "ancora": "%s#L%d" % (rel, i + 1),
            "local": True,
        })
    return items + promoted_tactics(lines, rel)


HUB_HEADER = "| Gatilho | Quem | Quando lembrar | Fonte viva / ação |"
HUB_RULE = "| --- | --- | --- | --- |"


def promoted_tactics(lines, rel):
    items = []
    seen = set()
    visible = []
    fence = ""
    for n, line in enumerate(lines):
        marker = re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$", line)
        if marker and not fence:
            fence = marker[1]
        elif marker and marker[1].startswith(fence) and not marker[2].strip():
            fence = ""
        elif not fence:
            visible.append(n)
    pos = 0
    while pos < len(visible):
        i = visible[pos]
        anchor = re.fullmatch(r'<a id="([a-z0-9-]+)"></a>', lines[i])
        heading_i = i + 1 if anchor else i
        match = re.fullmatch(r"### `([A-Z0-9]+(?:-[A-Z0-9]+)+)`(?:\s+—\s+(.+))?", lines[heading_i] if heading_i < len(lines) else "")
        if not match:
            pos += 1
            continue
        key, title = match.groups()
        if anchor and anchor[1] != key.lower():
            raise ValueError(f"{rel}:{i+1}: âncora divergente para {key}")
        if key in seen:
            raise ValueError(f"{rel}:{i+1}: ficha duplicada para {key}")
        seen.add(key)
        end = next((j for j in visible if j > heading_i and re.match(r'^#{1,3} |^<a id=', lines[j])), len(lines))
        body = "\n".join(lines[heading_i + 1:end]).strip()
        fields = {}
        starts = [j for j in visible if i + 1 < j < end and re.match(r"^- \*\*[^*]+\*\*:", lines[j])]
        for j, stop in zip(starts, starts[1:] + [end]):
            name, first = lines[j][4:].split("**:", 1)
            value = "\n".join([first, *lines[j + 1:stop]])
            if name in fields and name != "E se??":
                raise ValueError(f"{key}: campo duplicado {name}")
            fields[name] = value.strip()
            if not fields[name] or (name == "E se??" and not re.fullmatch(r".+?\s+→\s+.+", fields[name], re.S)):
                raise ValueError(f"{key}: campo incompleto {name}")
        for name in ("Quem", "Quando", "O quê", "Por que", "Onde", "Como", "Quanto", "E se??"):
            if not fields.get(name):
                raise ValueError(f"{key}: falta {name}")
        if not title:
            title = next((ln.strip() for ln in body.splitlines() if ln.strip() and not re.match(r"^- \*\*[^*]+\*\*:", ln)), "")
        items.append(dict(localizador=key, titulo=title or key, ancora=f"{rel}#{key.lower()}",
                          quem=fields["Quem"], quando=fields["Quando"],
                          faca=rebase_links(fields["Como"], rel),
                          ficha=rebase_links(body, rel), local=True))
        pos = next((k for k in range(pos, len(visible)) if visible[k] > heading_i), len(visible))
    return items


def project_hub(text, tactics):
    """Reconciliar apenas as linhas do Napkin na tabela canônica."""
    if not tactics and "[Tática](napkin.md#" not in text:
        return text
    lines = text.splitlines(keepends=True)
    headers = [i for i, line in enumerate(lines) if line.strip() == HUB_HEADER]
    if not headers:
        if not tactics:
            return text
        pos = next((i for i, line in enumerate(lines) if line.strip() == "<!-- gatilhos-manuais:END -->"), len(lines))
        lines[pos:pos] = ["\n", HUB_HEADER + "\n", HUB_RULE + "\n", "\n"]
        headers = [pos + 1]
    start = headers[0] + 2
    if len(headers) != 1 or start > len(lines) or lines[start-1].strip() != HUB_RULE:
        raise ValueError("Tabela de gatilhos ambígua ou sem separador")
    end = next((i for i in range(start, len(lines)) if not lines[i].strip().startswith("|")), len(lines))
    manual = [line for line in lines[start:end] if not re.search(r"\| \[Tática\]\(napkin\.md#[a-z0-9-]+\) \|\s*$", line)]
    if tactics:
        lines[start - 1] = lines[start - 1].rstrip("\n") + "\n"
        if manual:
            manual[-1] = manual[-1].rstrip("\n") + "\n"
    reserved = {line.split("|")[1].strip() for line in manual}
    for item in tactics:
        key = item["localizador"]
        if key in reserved:
            raise ValueError(f"{key}: migrar a ficha existente antes de projetar")
        cells = [html.escape(" ".join(value.split()), quote=False).replace("|", "&#124;")
                 for value in (key, item["quem"], item["quando"])]
        manual.append("| " + " | ".join(cells) + f" | [Tática](napkin.md#{key.lower()}) |\n")
    return "".join(lines[:start] + manual + lines[end:])


def resolve_sources(repo, override):
    if override:
        rels = [s.strip().replace("\\", "/") for s in override.split(",") if s.strip()]
    else:
        cfg = repo / CONFIG_NAME
        if cfg.exists():
            rels = [ln.strip().replace("\\", "/") for ln in read_lines(cfg) if ln.strip() and not ln.startswith("#")]
        else:
            rels = list(DEFAULT_CANDIDATES)
    solved = []
    for rel in rels:
        if (repo / Path(rel)).exists():
            solved.append(rel)
    return solved


def fontes_declaradas_ausentes(repo, override):
    """Fontes DECLARADAS (override ou manifesto) ausentes no disco — TRACKER
    0030: so fonte declarada ausente sinaliza clone consumidor; candidato da
    autodeteccao e opcional e nao declara nada (GitHub #43)."""
    if override:
        rels = [s.strip().replace("\\", "/") for s in override.split(",") if s.strip()]
    else:
        cfg = repo / CONFIG_NAME
        if not cfg.exists():
            return []
        rels = [ln.strip().replace("\\", "/") for ln in read_lines(cfg) if ln.strip() and not ln.startswith("#")]
    return [rel for rel in rels if not (repo / Path(rel)).exists()]


def git_ls_files(repo):
    try:
        out = subprocess.run(
            ["git", "-C", str(repo), "ls-files"],
            capture_output=True, text=True, encoding="utf-8", check=True,
        ).stdout
    except Exception:
        return set()
    return {ln.strip().replace("\\", "/") for ln in out.splitlines() if ln.strip()}


def sources_table(repo, rels, sent):
    rows = []
    for rel in rels:
        digest = digest_of(repo / Path(rel))
        rows.append({"caminho": rel, "sha256": digest, "enviado": rel in sent})
    return rows


def revision_of(rows, only_sent=False):
    parts = []
    for row in rows:
        if only_sent and not row["enviado"]:
            continue
        parts.append(row["caminho"] + ":" + row["sha256"])
    return "sha256:" + hashlib.sha256("\n".join(parts).encode("utf-8")).hexdigest()


def collect(repo, override):
    rels = resolve_sources(repo, override)
    if not rels:
        print("SEM FONTES: nenhum arquivo de regras existe neste repo (exit 3)")
        print("  aponte com --sources ou crie um AGENTS.md antes (exit 3)")
        sys.exit(3)
    sent = git_ls_files(repo)
    rules, undecoded = [], []
    mesa_rel = "00-governanca-mesa-de-skills.md"
    napkin_rel = next((r for r in rels if r.endswith("napkin.md")), "")
    plan_rel = next((r for r in rels if r == ".agents/PLAN-TASKS/ACTIVE.md"), "")
    for rel in rels:
        if rel == napkin_rel or rel == plan_rel:
            continue
        r, u = parse_rules_file(repo, rel)
        rules.extend(r)
        undecoded.extend(u)
    # ISSUE-LOCAL-0031: dedupe por localizador entre fontes — a repetida vira
    # nao decodificada apontando a fonte que ganhou.
    rules, repetidas = dedupe_rules(rules)
    undecoded.extend(repetidas)
    return {
        "repo_name": repo.resolve().name,
        "rules": rules,
        "undecoded": undecoded,
        "mesa_keys": parse_mesa_keys(repo, mesa_rel) if mesa_rel in rels else {},
        "mesa_secoes": parse_mesa_sections(repo, mesa_rel) if mesa_rel in rels else [],
        "tem_mesa": mesa_rel in rels,
        "napkin": parse_napkin(repo, napkin_rel) if napkin_rel else [],
        "plan_rel": plan_rel,
        "fontes": sources_table(repo, rels, sent),
    }


def render(repo, data):
    name = repo.resolve().name
    rows = data["fontes"]
    out = []
    out.append("---")
    out.append('name: "%s playbook"' % name)
    out.append('description: "Regras de decisao e procedimentos deste projeto - projecao gerada das fontes citadas. Nao editar a mao."')
    out.append("type: playbook")
    out.append('generated_by: "%s"' % GENERATED_BY)
    out.append("authority: %s" % AUTHORITY)
    out.append('sources_revision: "%s"' % revision_of(rows))
    out.append('sent_revision: "%s"' % revision_of(rows, only_sent=True))
    out.append("do_not_edit: true")
    out.append("---")
    out.append("# Playbook - %s" % name)
    out.append("")
    out.append("## Como usar este playbook")
    out.append("")
    out.append("Projecao GERADA das regras de decisao deste repo; a decisao completa mora na fonte citada.")
    out.append("Extratos terminam em '...' quando truncados. Táticas promovidas incluem a ação integral na seção de procedimentos.")
    out.append("Regenerar apos editar fonte: `python -B %s --repo . --write`." % GENERATED_BY)
    out.append("Verificar frescor: `python -B %s --repo . --check` (exit 0 limpo, exit 2 drift)." % GENERATED_BY)
    out.append("Ativar trava de commit: `git config core.hooksPath tools/playbook/hooks`.")
    out.append("Destinatario do projeto: `--check-sent` valida as fontes enviadas neste clone.")
    out.append("")
    out.append("## Regras de decisao (plaquinhas)")
    out.append("")
    by_loc = {r["locator"]: r for r in data["rules"]}
    assoc = {}
    for it in data["napkin"]:
        if "ficha" not in it and it["localizador"] and it["localizador"] in by_loc:
            assoc.setdefault(it["localizador"], []).append(it)
    if not data["rules"]:
        out.append("- (nenhuma regra com localizador decodificada neste repo; veja Secoes nao decodificadas)")
    for rule in data["rules"]:
        out.append("### %s" % rule["title"])
        out.append("")
        out.append("- Localizador: `%s`" % rule["locator"])
        out.append("- Gatilho: %s" % rule["gatilho"])
        if rule["extrato"]:
            out.append("- Extrato: %s" % rule["extrato"])
        if rule["rotas"]:
            out.append("- Rotas (nomes, na ordem):")
            for r in rule["rotas"]:
                out.append("  - %s" % r)
        out.append("- Fonte: `%s`" % rule["fonte"])
        out.append("- Selo: `%s`" % rule["seal"])
        for it in assoc.get(rule["locator"], []):
            out.append("- Procedimento associado: [%s] %s - %s -> `%s (local)`"
                       % (it["data"], it["titulo"], it["faca"] or "ver fonte", it["ancora"]))
        out.append("")
    if data["tem_mesa"]:
        keys, mesa_secs = data["mesa_keys"], data["mesa_secoes"]
        out.append("## Mesa de governanca")
        out.append("")
        out.append("- Status: %s" % keys.get("Status", "ndeclarado"))
        out.append("- Escopo: %s" % keys.get("Escopo", "ndeclarado"))
        out.append("- Governance-Version: %s" % keys.get("Governance-Version", "ndeclarado"))
        out.append("- Indice (%d secoes, contagem derivada em runtime):" % len(mesa_secs))
        for sec in mesa_secs:
            out.append("  - %s -> `%s`" % (sec["titulo"], sec["ancora"]))
        out.append("")
    out.append("## Runbook <-> Playbook (procedimentos)")
    out.append("")
    for it in data["napkin"]:
        if "ficha" in it:
            out.extend(["", "### `%s` — %s" % (it["localizador"], it["titulo"]), "", it["ficha"], ""])
            continue
        out.append("- [%s] %s - Faca: %s -> `%s (local)`"
                   % (it["data"], it["titulo"], it["faca"] or "ver fonte", it["ancora"]))
    if not data["napkin"]:
        out.append("- (napkin ausente nesta copia)")
    out.append("")
    out.append("## Plano de execucao vigente")
    out.append("")
    if data["plan_rel"]:
        out.append("-> `%s (local)` - nao viaja no clone." % data["plan_rel"])
    else:
        out.append("- (sem trilho declarado neste repo)")
    out.append("")
    out.append("## Fontes e revisao")
    out.append("")
    out.append("| caminho | sha256 | Enviado? |")
    out.append("| --- | --- | --- |")
    for row in rows:
        out.append("| `%s` | `%s` | %s |" % (row["caminho"], row["sha256"], "sim" if row["enviado"] else "nao"))
    out.append("")
    out.append("sha256 = conteudo com fim de linha normalizado (CRLF -> LF); so bate com `sha256sum` do arquivo se ele estiver em LF.")
    out.append("")
    out.append("## Superficie enviada vs local")
    out.append("")
    out.append("- O clone entrega: raiz commitada (fontes enviadas, PLAYBOOK.md, PLAYBOOK.index.json, tools/).")
    out.append("- Nao viajam: `.agents/` inteiro (napkin, trilhos, auditorias) - itens marcados (local).")
    out.append("- Para táticas promovidas, consulte o campo Como neste Playbook. Para extratos locais, consulte a fonte pelo localizador.")
    out.append("")
    out.append("## Secoes nao decodificadas")
    out.append("")
    if data["undecoded"]:
        for u in data["undecoded"]:
            out.append("- %s -> `%s` (sem token de localizador)" % (u["titulo"], u["ancora"]))
    else:
        out.append("- (nenhuma)")
    out.append("")
    return "\n".join(out)


def build_index(data):
    return {
        "schema": SCHEMA,
        "generated_by": GENERATED_BY,
        "authority": AUTHORITY,
        "repo_name": data["repo_name"],
        "sources_revision": revision_of(data["fontes"]),
        "sent_revision": revision_of(data["fontes"], only_sent=True),
        "rules": data["rules"],
        "mesa": {
            "status": data["mesa_keys"].get("Status", ""),
            "escopo": data["mesa_keys"].get("Escopo", ""),
            "governance_version": data["mesa_keys"].get("Governance-Version", ""),
            "secoes": data["mesa_secoes"],
            "total_derived": len(data["mesa_secoes"]),
        },
        "runbook": data["napkin"],
        "nao_decodificadas": data["undecoded"],
        "fontes": data["fontes"],
    }


def section_diff(old_text, new_text):
    def secs(t):
        parts = t.split("\n## ")
        return {"## " + p.splitlines()[0] if i else p.splitlines()[0]: p for i, p in enumerate(parts)}
    old, new = secs(old_text), secs(new_text)
    return [k for k in sorted(set(old) | set(new)) if old.get(k) != new.get(k)]


def write_bytes(path, text):
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)


def check_sent(repo, idx_path):
    """Confere as fontes ENVIADAS citadas no PLAYBOOK.index.json recebido."""
    if not idx_path.exists():
        print("PLAYBOOK.index.json ausente neste clone (exit 2)")
        return 2
    idx = json.loads(idx_path.read_text(encoding="utf-8-sig"))
    problems = []
    for row in idx.get("fontes", []):
        if not row.get("enviado"):
            continue
        path = repo / Path(row["caminho"])
        if not path.exists():
            problems.append("fonte enviada ausente: %s" % row["caminho"])
            continue
        if digest_of(path) != row["sha256"]:
            problems.append("sha256 divergente: %s" % row["caminho"])
    if revision_of(idx.get("fontes", []), only_sent=True) != idx.get("sent_revision"):
        problems.append("sent_revision divergente")
    if problems:
        print("CHECK-SENT FALHOU (exit 2):")
        for p in problems:
            print("  - " + p)
        return 2
    print("CHECK-SENT OK: %d fontes enviadas conferem" % sum(1 for r in idx.get("fontes", []) if r.get("enviado")))
    return 0


def check_sent_sources(repo, md_path, idx_path):
    """TRACKER 0030 (transplantado do gerador da rev 0030): o clone consumidor
    confere o PAR RECEBIDO (PLAYBOOK.md + PLAYBOOK.index.json) + as fontes
    ENVIADAS citadas no indice. Rota do MODO CONSUMIDOR para --check e
    --check-sent; --write e recusado antes (exit 2)."""
    faltando = [rotulo for caminho, rotulo in ((md_path, "PLAYBOOK.md"), (idx_path, "PLAYBOOK.index.json")) if not caminho.exists()]
    if faltando:
        print("CHECK-SENT FALHOU (exit 2):")
        for rotulo in faltando:
            print("  - arquivo recebido ausente: %s" % rotulo)
        return 2
    try:
        idx = json.loads(idx_path.read_text(encoding="utf-8-sig"))
    except (ValueError, OSError) as error:
        print("CHECK-SENT FALHOU (exit 2): PLAYBOOK.index.json ilegivel: %s" % error)
        return 2

    problems = []
    sent = [row for row in idx.get("fontes", []) if row.get("enviado")]
    for row in sent:
        path = repo / Path(row["caminho"])
        if not path.is_file():
            problems.append("fonte enviada ausente: %s" % row["caminho"])
            continue
        if digest_of(path) != row["sha256"]:
            problems.append("sha256 divergente: %s" % row["caminho"])
    if revision_of(sent, only_sent=True) != idx.get("sent_revision"):
        problems.append("sent_revision divergente")
    if problems:
        print("CHECK-SENT FALHOU (exit 2):")
        for problem in problems:
            print("  - " + problem)
        return 2
    print("CHECK-SENT OK: %d fontes enviadas conferem" % len(sent))
    return 0


def main():
    ap = argparse.ArgumentParser(description="Projecao PLAYBOOK (generico, dex-playbook-entrada)")
    ap.add_argument("--repo", default=".")
    ap.add_argument("--sources", default="", help="override: caminho1,caminho2 (POSIX, relativos ao repo)")
    mode = ap.add_mutually_exclusive_group(required=False)
    mode.add_argument("--write", action="store_true")
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--check-sent", action="store_true")
    ap.add_argument("--schema", action="store_true",
                    help="imprime o contrato do gerador e sai (triade documental)")
    ap.add_argument("--usage", action="store_true",
                    help="imprime receitas canonicas e sai (triade documental)")
    args = ap.parse_args()
    if not (args.schema or args.usage or args.write or args.check or args.check_sent):
        ap.error("one of the arguments --write --check --check-sent is required")
    if args.schema:
        print(json.dumps({
            "contract": "dex.playbook.projection.v1",
            "repo": "raiz do repo com .agents/napkin.md e fontes declaradas",
            "modes": ["--write", "--check", "--check-sent"],
            "ficha_promovida": "heading so-gatilho (### `GATILHO`); legado <a id> aceito em leitura; slug = gatilho.lower()",
            "selo": "pb-<8hex> = sha256(localizador#slug)[:8]",
            "digest_fonte": "sha256 do conteudo com CRLF normalizado para LF (independente de core.autocrlf e de .gitattributes)",
            "outputs": ["PLAYBOOK.md", "PLAYBOOK.index.json", "indice de taticas no hub"],
        }, ensure_ascii=False, indent=2))
        return 0
    if args.usage:
        print("USO: python -B tools/playbook/generate-playbook.py --repo . --write  # regenera projecao")
        print("     python -B tools/playbook/generate-playbook.py --repo . --check  # exit 0 FRESCO / 2 drift")
        print("FONTE EDITADA -> regenere NA MESMA SESSAO (hook pre-commit cobra FRESCO).")
        return 0
    repo = Path(args.repo).resolve()

    # MODO CONSUMIDOR (TRACKER 0030, GitHub #42/#43/#57): fonte DECLARADA
    # (manifesto/override) ausente sinaliza clone do destinatario — o clone
    # confere o par recebido pelas fontes enviadas, nunca regenera.
    ausentes = fontes_declaradas_ausentes(repo, args.sources)
    if ausentes:
        md_path, idx_path = repo / "PLAYBOOK.md", repo / "PLAYBOOK.index.json"
        print("MODO CONSUMIDOR: %d fonte(s) declarada(s) ausente(s) neste clone: %s"
              % (len(ausentes), ", ".join(ausentes)))
        print("  o projeto fonte confere a projecao completa; este clone confere as fontes enviadas.")
        if args.write:
            print("RECUSA: --write degradaria a projecao recebida (fontes ausentes) — clone consumidor nao regenera (exit 2).")
            print("  Para conferir as fontes ENVIADAS neste clone: --check-sent")
            return 2
        return check_sent_sources(repo, md_path, idx_path)

    try:
        data = collect(repo, args.sources)
        tactics = [it for it in data["napkin"] if "ficha" in it]
        hub = repo / ".agents/GATILHOS-VIVOS.md"
        original = projected = ""
        if not args.check_sent and any(s["caminho"] == ".agents/napkin.md" for s in data["fontes"]):
            original = hub.read_text(encoding="utf-8-sig") if hub.exists() else ""
            projected = project_hub(original or ("# Gatilhos Vivos\n" if tactics else ""), tactics)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    md_text = render(repo, data)
    idx_text = json.dumps(build_index(data), ensure_ascii=False, indent=2) + "\n"
    md_path, idx_path = repo / "PLAYBOOK.md", repo / "PLAYBOOK.index.json"

    if args.write:
        if projected != original:
            write_bytes(hub, projected)
        write_bytes(md_path, md_text)
        write_bytes(idx_path, idx_text)
        print("PLAYBOOK written: %d regras, %d itens runbook, %d nao decodificadas, fontes: %s"
              % (len(data["rules"]), len(data["napkin"]), len(data["undecoded"]), ", ".join(r["caminho"] for r in data["fontes"])))
        return 0

    if args.check:
        problems = ["GATILHOS-VIVOS divergente do Napkin"] if projected != original else []
        for path, want, label in ((md_path, md_text, "PLAYBOOK.md"), (idx_path, idx_text, "PLAYBOOK.index.json")):
            if not path.exists():
                problems.append("%s ausente" % label)
                continue
            got = path.read_text(encoding="utf-8-sig")
            if got != want:
                diverged = section_diff(got, want) if label == "PLAYBOOK.md" else ["(json)"]
                problems.append("%s divergente: %s" % (label, "; ".join(diverged[:8])))
        if problems:
            print("DRIFT DETECTADO (exit 2):")
            for p in problems:
                print("  - " + p)
            return 2
        print("FRESCO: projecao bate byte-a-byte com as fontes (%d regras, %d itens runbook)"
              % (len(data["rules"]), len(data["napkin"])))
        return 0

    if args.check_sent:
        return check_sent(repo, idx_path)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
