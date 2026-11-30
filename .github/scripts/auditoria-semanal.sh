#!/usr/bin/env bash
# auditoria-semanal.sh — coleta DETERMINISTICA da auditoria semanal do GitHub.
#
# Fronteira (Lei 1 da casa): este script MEDE e publica fatos. Julgar
# gravidade, causa e prioridade continua sendo do agente/dono quando ler o
# relatorio. Nenhuma escrita remota acontece aqui: o unico efeito e gravar
# relatorio/relatorio.json + relatorio/relatorio.md no workspace do runner.
#
# Contrato de falha:
#   - coleta OBRIGATORIA que falha  => exit != 0 (fail-closed, nunca finge verde)
#   - item que a credencial nao permite ler => secao "NAO MEDIDO" com o motivo
#
# Uso: GH_TOKEN=<token> GITHUB_REPOSITORY=<owner/repo> bash auditoria-semanal.sh
# Sem GITHUB_REPOSITORY, resolve pelo remote do diretorio atual (gh repo view).

set -euo pipefail

REPO="${GITHUB_REPOSITORY:-}"
if [ -z "$REPO" ]; then
  REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
fi

OUT="relatorio"
mkdir -p "$OUT"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

NAO_MEDIDO="$TMP/nao-medido.txt"
: > "$NAO_MEDIDO"

falhar() {
  echo "ERRO DE COLETA (fail-closed): $*" >&2
  exit 1
}

nao_medido() {
  printf '%s\n' "$*" >> "$NAO_MEDIDO"
  echo "NAO MEDIDO: $*" >&2
}

# paginado <saida.json> <endpoint>
# --slurp + flatten: todas as paginas viram UM array; nunca subestima contagem.
paginado() {
  local saida="$1" endpoint="$2"
  gh api "$endpoint" --paginate --slurp > "$TMP/paginas.json" \
    || falhar "endpoint $endpoint"
  jq 'flatten' "$TMP/paginas.json" > "$saida" \
    || falhar "jq flatten em $endpoint"
}

AGORA="$(TZ=America/Sao_Paulo date '+%Y-%m-%d %H:%M:%S %Z')"
SERVER="${GITHUB_SERVER_URL:-https://github.com}"
RUN_URL="${SERVER}/${REPO}/actions/runs/${GITHUB_RUN_ID:-local}"

# ---------------------------------------------------------------- repositorio
gh api "repos/$REPO" > "$TMP/repo.raw.json" || falhar "repos/$REPO"
jq '{
  full_name, default_branch, visibility, private, archived, disabled,
  forks: .forks_count, open_issues: .open_issues_count,
  has_issues, pushed_at
}' "$TMP/repo.raw.json" > "$TMP/repo.json"

default_branch="$(jq -r '.default_branch' "$TMP/repo.json")"

# ------------------------------------------------------------------- branches
paginado "$TMP/branches.raw.json" "repos/$REPO/branches?per_page=100"
jq -r '.[] | [.name, .commit.sha, (.protected|tostring)] | @tsv' \
  "$TMP/branches.raw.json" > "$TMP/branches.tsv"
while IFS=$'\t' read -r nome sha prot; do
  data="$(gh api "repos/$REPO/commits/$sha" --jq '.commit.committer.date' 2>/dev/null || echo "NAO_MEDIDO")"
  jq -cn --arg n "$nome" --arg s "$sha" --arg p "$prot" --arg d "$data" \
    '{name:$n, sha:$s, protected:($p=="true"), ultimo_commit:$d}'
done < "$TMP/branches.tsv" > "$TMP/branches.jsonl"
jq -s '.' "$TMP/branches.jsonl" > "$TMP/branches.json"

# ---------------------------------------------------------------- tags/releases
paginado "$TMP/tags.json" "repos/$REPO/tags?per_page=100"
if ! gh release list --limit 20 --json tagName,name,isDraft,isPrerelease,publishedAt \
    > "$TMP/releases.json" 2>"$TMP/releases.err"; then
  printf '[]\n' > "$TMP/releases.json"
  nao_medido "releases: $(head -1 "$TMP/releases.err")"
fi

# ------------------------------------------------------------------------ PRs
paginado "$TMP/pulls.raw.json" "repos/$REPO/pulls?state=open&per_page=100"
jq '[.[] | {
  number, title, created_at, updated_at, draft,
  autor: .user.login, additions, deletions,
  mergeable_state, comments, review_comments
}]' "$TMP/pulls.raw.json" > "$TMP/pulls_abertos.json"

if ! gh pr list --state merged --limit 20 \
      --json number,title,mergedAt,author,additions,deletions,mergeCommit,baseRefName \
      > "$TMP/pulls_mergeados.json" 2>"$TMP/prs.err"; then
  printf '[]\n' > "$TMP/pulls_mergeados.json"
  nao_medido "PRs mergeados: $(head -1 "$TMP/prs.err")"
fi

# --------------------------------------------------------------------- issues
# O endpoint /issues devolve PRs tambem; .pull_request == null separa.
paginado "$TMP/issues.raw.json" "repos/$REPO/issues?state=open&per_page=100"
jq '[.[] | select(.pull_request == null) | {
  number, title, created_at, updated_at,
  labels: [.labels[].name],
  assignees: [.assignees[].login],
  comments
}]' "$TMP/issues.raw.json" > "$TMP/issues_abertas.json"

if ! gh issue list --state closed --limit 10 \
      --json number,title,closedAt,stateReason,labels \
      > "$TMP/issues_fechadas.json" 2>"$TMP/issues.err"; then
  printf '[]\n' > "$TMP/issues_fechadas.json"
  nao_medido "issues fechadas: $(head -1 "$TMP/issues.err")"
fi

# -------------------------------------------------------------------- actions
gh api "repos/$REPO/actions/workflows" > "$TMP/workflows.raw.json" \
  || falhar "actions/workflows"
jq '[.workflows[] | {id, name, path, state}]' "$TMP/workflows.raw.json" > "$TMP/workflows.json"

gh api "repos/$REPO/actions/runs?per_page=30" > "$TMP/runs.raw.json" \
  || falhar "actions/runs"
jq '[.workflow_runs[] | {
  id, name, head_branch, head_sha, event, status, conclusion,
  created_at, updated_at, url: .html_url,
  duration_s: ((.updated_at|fromdate) - (.created_at|fromdate))
}] | . as $runs | [ $runs[] | . as $r | . + {
  # Fato, nao julgamento: ja existe run POSTERIOR verde no mesmo workflow?
  posterior_verde_no_mesmo_workflow:
    ([ $runs[] | select(.name == $r.name and .created_at > $r.created_at and .conclusion == "success") ] | length > 0)
}]' "$TMP/runs.raw.json" > "$TMP/runs.json"

jq '{
  total: length,
  success: ([.[]|select(.conclusion=="success")]|length),
  failure: ([.[]|select(.conclusion=="failure")]|length),
  cancelled: ([.[]|select(.conclusion=="cancelled")]|length),
  outros: ([.[]|select(.conclusion!="success" and .conclusion!="failure" and .conclusion!="cancelled")]|length),
  duracao_media_s: (if length > 0 then (([.[].duration_s]|add) / length | floor) else null end),
  duracao_max_s: (if length > 0 then ([.[].duration_s]|max) else null end)
}' "$TMP/runs.json" > "$TMP/runs_resumo.json"

# ------------------------------------------------------------------ seguranca
# Alerts: falta de permissao e esperada no GITHUB_TOKEN => NAO MEDIDO, nao exit.
if gh api "repos/$REPO/dependabot/alerts?state=open&per_page=100" --paginate --slurp \
      > "$TMP/dep.paginas.json" 2>"$TMP/dep.err"; then
  jq 'flatten | {
    total: length,
    por_severidade: (group_by(.security_advisory.severity) | map({(.[0].security_advisory.severity): length}) | add // {}),
    alertas: [.[] | {
      severity: .security_advisory.severity,
      pacote: .dependency.package.name,
      manifest: .dependency.manifest_path,
      fix: (.security_vulnerability.first_patched_version.identifier // null),
      ghsa: .security_advisory.ghsa_id
    }]
  }' "$TMP/dep.paginas.json" > "$TMP/dependabot.json"
else
  printf 'null\n' > "$TMP/dependabot.json"
  nao_medido "dependabot alerts: $(head -1 "$TMP/dep.err")"
fi

if gh api "repos/$REPO/code-scanning/alerts?state=open&per_page=100" --paginate --slurp \
      > "$TMP/cs.paginas.json" 2>"$TMP/cs.err"; then
  jq 'flatten | {total: length}' "$TMP/cs.paginas.json" > "$TMP/code_scanning.json"
else
  printf 'null\n' > "$TMP/code_scanning.json"
  nao_medido "code scanning alerts: $(head -1 "$TMP/cs.err")"
fi

if gh api "repos/$REPO/secret-scanning/alerts?state=open&per_page=100" --paginate --slurp \
      > "$TMP/ss.paginas.json" 2>"$TMP/ss.err"; then
  jq 'flatten | {total: length}' "$TMP/ss.paginas.json" > "$TMP/secret_scanning.json"
else
  printf 'null\n' > "$TMP/secret_scanning.json"
  nao_medido "secret scanning alerts: $(head -1 "$TMP/ss.err")"
fi

tem_arquivo() { git ls-files --error-unmatch "$1" >/dev/null 2>&1; }
codeowners=false
if tem_arquivo ".github/CODEOWNERS" || tem_arquivo "CODEOWNERS" || tem_arquivo "docs/CODEOWNERS"; then
  codeowners=true
fi
security_md=false
if tem_arquivo "SECURITY.md" || tem_arquivo ".github/SECURITY.md"; then
  security_md=true
fi

# Secrets citados pelos workflows x secrets existentes no repo.
grep -Rho '\$\{\{[[:space:]]*secrets\.[A-Za-z0-9_]*' .github/workflows 2>/dev/null \
  | sed 's/.*secrets\.//' | sort -u > "$TMP/secrets_citados.txt" || true
jq -R -s 'split("\n") | map(select(length>0))' "$TMP/secrets_citados.txt" > "$TMP/secrets_citados.json"

if gh secret list --json name > "$TMP/secrets_repo.raw.json" 2>"$TMP/secrets.err"; then
  jq '[.[].name] | sort' "$TMP/secrets_repo.raw.json" > "$TMP/secrets_repo.json"
else
  printf 'null\n' > "$TMP/secrets_repo.json"
  nao_medido "lista de secrets do repo: $(head -1 "$TMP/secrets.err")"
fi

jq -n \
  --slurpfile dependabot "$TMP/dependabot.json" \
  --slurpfile code_scanning "$TMP/code_scanning.json" \
  --slurpfile secret_scanning "$TMP/secret_scanning.json" \
  --slurpfile secrets_citados "$TMP/secrets_citados.json" \
  --slurpfile secrets_repo "$TMP/secrets_repo.json" \
  --argjson codeowners "$codeowners" \
  --argjson security_md "$security_md" \
  '{
    dependabot: $dependabot[0],
    code_scanning: $code_scanning[0],
    secret_scanning: $secret_scanning[0],
    codeowners: $codeowners,
    security_md: $security_md,
    secrets_citados: $secrets_citados[0],
    secrets_repo: $secrets_repo[0]
  }' > "$TMP/seguranca.json"

# ------------------------------------------------------- drift local x remoto
HEAD_SHA="$(git rev-parse HEAD 2>/dev/null || echo NAO_MEDIDO)"
if git rev-parse --verify --quiet "origin/$default_branch" >/dev/null; then
  ORIGIN_SHA="$(git rev-parse "origin/$default_branch")"
  set +e
  ABC="$(git rev-list --left-right --count "HEAD...origin/$default_branch" 2>/dev/null)"
  set -e
  AHEAD="$(printf '%s' "$ABC" | awk '{print $1}')"
  BEHIND="$(printf '%s' "$ABC" | awk '{print $2}')"
else
  ORIGIN_SHA="NAO_MEDIDO"
  AHEAD="NAO_MEDIDO"
  BEHIND="NAO_MEDIDO"
  nao_medido "origin/$default_branch ausente no checkout; drift ahead/behind nao medido"
fi
WORKTREE_SUJO=false
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then WORKTREE_SUJO=true; fi

jq -n \
  --arg head "$HEAD_SHA" \
  --arg origin "$ORIGIN_SHA" \
  --arg ahead "$AHEAD" \
  --arg behind "$BEHIND" \
  --argjson sujo "$WORKTREE_SUJO" \
  '{head:$head, origin_default:$origin, ahead:$ahead, behind:$behind, worktree_sujo:$sujo}' \
  > "$TMP/drift.json"

# ------------------------------------------------------------- JSON final
jq -R -s 'split("\n") | map(select(length>0))' "$NAO_MEDIDO" > "$TMP/nao_medido.json"

jq -n \
  --arg gerado_em "$AGORA" \
  --arg fuso "America/Sao_Paulo" \
  --arg repo_alvo "$REPO" \
  --arg run_url "$RUN_URL" \
  --slurpfile repo "$TMP/repo.json" \
  --slurpfile branches "$TMP/branches.json" \
  --slurpfile tags "$TMP/tags.json" \
  --slurpfile releases "$TMP/releases.json" \
  --slurpfile pulls_abertos "$TMP/pulls_abertos.json" \
  --slurpfile pulls_mergeados "$TMP/pulls_mergeados.json" \
  --slurpfile issues_abertas "$TMP/issues_abertas.json" \
  --slurpfile issues_fechadas "$TMP/issues_fechadas.json" \
  --slurpfile workflows "$TMP/workflows.json" \
  --slurpfile runs "$TMP/runs.json" \
  --slurpfile runs_resumo "$TMP/runs_resumo.json" \
  --slurpfile seguranca "$TMP/seguranca.json" \
  --slurpfile drift "$TMP/drift.json" \
  --slurpfile nao_medido "$TMP/nao_medido.json" \
  '{
    gerado_em: $gerado_em,
    fuso: $fuso,
    repo_alvo: $repo_alvo,
    run_url: $run_url,
    repo: $repo[0],
    branches: $branches[0],
    tags: $tags[0],
    releases: $releases[0],
    pulls_abertos: $pulls_abertos[0],
    pulls_mergeados: $pulls_mergeados[0],
    issues_abertas: $issues_abertas[0],
    issues_fechadas: $issues_fechadas[0],
    workflows: $workflows[0],
    runs: $runs[0],
    runs_resumo: $runs_resumo[0],
    seguranca: $seguranca[0],
    drift: $drift[0],
    nao_medido: $nao_medido[0]
  }' > "$OUT/relatorio.json"

# ---------------------------------------------------------------- Markdown
{
  echo "# Auditoria semanal — $REPO"
  echo
  echo "> Relatorio deterministico. O script MEDE; julgar gravidade e causa"
  echo "> continua sendo do agente/dono. Item ilegivel aparece em NAO MEDIDO."
  echo
  echo "- Gerado em: $AGORA"
  echo "- Run: $RUN_URL"
  echo "- JSON completo: \`relatorio/relatorio.json\` (artifact do run)"
  echo
  echo "## 1. Repositorio e branches"
  echo
  jq -r '"| Item | Valor |\n|---|---|\n| Default branch | \(.repo.default_branch) |\n| Visibilidade | \(.repo.visibility) |\n| Archived | \(.repo.archived) |\n| Forks | \(.repo.forks) |\n| Issues abertas (contador da API) | \(.repo.open_issues) |\n| Tags | \(.tags|length) |\n| Releases | \(.releases|length) |\n| Codeowners | \(.seguranca.codeowners) |\n| SECURITY.md | \(.seguranca.security_md) |"' "$OUT/relatorio.json"
  echo
  echo "| Branch | Ultimo commit | Protegida |"
  echo "|---|---|---|"
  jq -r '.branches[] | "| \(.name) | \(.ultimo_commit[0:10]) | \(.protected) |"' "$OUT/relatorio.json"
  echo
  echo "## 2. Pull requests"
  echo
  echo "### Abertos ($(jq '.pulls_abertos|length' "$OUT/relatorio.json"))"
  echo
  if [ "$(jq '.pulls_abertos|length' "$OUT/relatorio.json")" -eq 0 ]; then
    echo "_Nenhum PR aberto._"
  else
    echo "| # | Titulo | Criado | Draft | Mergeable | Autor | +/- |"
    echo "|---|---|---|---|---|---|---|"
    jq -r '.pulls_abertos[] | "| \(.number) | \(.title|gsub("\\|";"/")) | \(.created_at[0:10]) | \(.draft) | \(.mergeable_state) | \(.autor) | +\(.additions)/-\(.deletions) |"' "$OUT/relatorio.json"
  fi
  echo
  echo "### Ultimos PRs mergeados ($(jq '.pulls_mergeados|length' "$OUT/relatorio.json"))"
  echo
  if [ "$(jq '.pulls_mergeados|length' "$OUT/relatorio.json")" -eq 0 ]; then
    echo "_Nenhum PR mergeado no historico._"
  else
    echo "| # | Titulo | Mergeado | +/- | Autor |"
    echo "|---|---|---|---|---|"
    jq -r '.pulls_mergeados[] | "| \(.number) | \(.title|gsub("\\|";"/")) | \(.mergedAt[0:10]) | +\(.additions)/-\(.deletions) | \(.author.login) |"' "$OUT/relatorio.json"
    echo
    echo "Tamanho medio (linhas alteradas) dos mergeados listados: $(jq '[.pulls_mergeados[] | (.additions + .deletions)] | if length>0 then (add/length|floor) else 0 end' "$OUT/relatorio.json")"
  fi
  echo
  echo "## 3. Issues"
  echo
  echo "### Abertas ($(jq '.issues_abertas|length' "$OUT/relatorio.json"))"
  echo
  if [ "$(jq '.issues_abertas|length' "$OUT/relatorio.json")" -eq 0 ]; then
    echo "_Nenhuma issue aberta._"
  else
    echo "| # | Titulo | Criado | Labels | Assignee | Comentarios |"
    echo "|---|---|---|---|---|---|"
    jq -r '.issues_abertas[] | "| \(.number) | \(.title|gsub("\\|";"/")) | \(.created_at[0:10]) | \([.labels[]]|join(", ")) | \([.assignees[]]|join(", ")) | \(.comments) |"' "$OUT/relatorio.json"
  fi
  echo
  echo "### Ultimas issues fechadas ($(jq '.issues_fechadas|length' "$OUT/relatorio.json"))"
  echo
  if [ "$(jq '.issues_fechadas|length' "$OUT/relatorio.json")" -eq 0 ]; then
    echo "_Nenhuma issue fechada no historico._"
  else
    echo "| # | Titulo | Fechada | Motivo |"
    echo "|---|---|---|---|"
    jq -r '.issues_fechadas[] | "| \(.number) | \(.title|gsub("\\|";"/")) | \(.closedAt[0:10]) | \(.stateReason) |"' "$OUT/relatorio.json"
  fi
  echo
  echo "## 4. Actions"
  echo
  jq -r '"Workflows: \(.workflows|length) — " + ([.workflows[] | "\(.name)=\(.state)"]|join(", "))' "$OUT/relatorio.json"
  echo
  jq -r '"Ultimos \(.runs_resumo.total) runs: success=\(.runs_resumo.success), failure=\(.runs_resumo.failure), cancelled=\(.runs_resumo.cancelled), outros=\(.runs_resumo.outros); duracao media=\(.runs_resumo.duracao_media_s)s; max=\(.runs_resumo.duracao_max_s)s"' "$OUT/relatorio.json"
  echo
  echo "| Run | Criado | Branch | SHA | Evento | Conclusao | Duracao | Verde posterior no mesmo workflow |"
  echo "|---|---|---|---|---|---|---|---|"
  jq -r '.runs[] | "| \(.id) | \(.created_at[0:10]) | \(.head_branch) | \(.head_sha[0:7]) | \(.event) | \(.conclusion // .status) | \(.duration_s)s | \(.posterior_verde_no_mesmo_workflow) |"' "$OUT/relatorio.json"
  echo
  echo "## 5. Seguranca (read-only)"
  echo
  if [ "$(jq '.seguranca.dependabot' "$OUT/relatorio.json")" = "null" ]; then
    echo "- Dependabot: NAO MEDIDO (ver secao 6)"
  else
    jq -r '"- Dependabot: \(.seguranca.dependabot.total) alertas abertos — " + ([.seguranca.dependabot.por_severidade | to_entries[] | "\(.key)=\(.value)"]|join(", "))' "$OUT/relatorio.json"
    echo
    echo "| Severidade | Pacote | Manifest | Fix disponivel |"
    echo "|---|---|---|---|"
    jq -r '.seguranca.dependabot.alertas[] | "| \(.severity) | \(.pacote) | \(.manifest) | \(.fix // "SEM FIX") |"' "$OUT/relatorio.json"
  fi
  echo
  if [ "$(jq '.seguranca.code_scanning' "$OUT/relatorio.json")" = "null" ]; then
    echo "- Code scanning: NAO MEDIDO (ver secao 6)"
  else
    jq -r '"- Code scanning: \(.seguranca.code_scanning.total) alertas abertos"' "$OUT/relatorio.json"
  fi
  if [ "$(jq '.seguranca.secret_scanning' "$OUT/relatorio.json")" = "null" ]; then
    echo "- Secret scanning: NAO MEDIDO (ver secao 6)"
  else
    jq -r '"- Secret scanning: \(.seguranca.secret_scanning.total) alertas abertos"' "$OUT/relatorio.json"
  fi
  echo "- Secrets citados pelos workflows: $(jq -r '.seguranca.secrets_citados | if length==0 then "nenhum" else join(", ") end' "$OUT/relatorio.json")"
  if [ "$(jq '.seguranca.secrets_repo' "$OUT/relatorio.json")" = "null" ]; then
    echo "- Secrets existentes no repo: NAO MEDIDO (ver secao 6)"
  else
    echo "- Secrets existentes no repo: $(jq -r '.seguranca.secrets_repo | if length==0 then "nenhum" else join(", ") end' "$OUT/relatorio.json")"
  fi
  echo
  echo "## 6. Drift local x remoto"
  echo
  jq -r '"- HEAD: \(.drift.head)\n- origin/\(.repo.default_branch): \(.drift.origin_default)\n- Ahead/Behind: \(.drift.ahead)/\(.drift.behind)\n- Worktree sujo: \(.drift.worktree_sujo)"' "$OUT/relatorio.json"
  echo
  echo "## 7. NAO MEDIDO"
  echo
  if [ "$(jq '.nao_medido|length' "$OUT/relatorio.json")" -eq 0 ]; then
    echo "_Nada ficou sem medir._"
  else
    jq -r '.nao_medido[] | "- \(.)"' "$OUT/relatorio.json"
  fi
} > "$OUT/relatorio.md"

echo "OK: $OUT/relatorio.json e $OUT/relatorio.md gerados"
echo "NAO MEDIDO: $(wc -l < "$NAO_MEDIDO") item(ns)"
