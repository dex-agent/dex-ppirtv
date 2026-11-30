#!/usr/bin/env bash
# publicar-auditoria.sh — publica o relatorio ja coletado numa issue UNICA.
#
# Regra que evita 52 issues por ano: se existe issue ABERTA com o titulo
# "Auditoria semanal — <repo>", comenta nela; senao cria. Nunca abre uma
# segunda. Concorrencia serializada pelo group do workflow.
#
# Nao coleta nada: falha aqui significa que nao existe relatorio/relatorio.md
# (a coleta anterior e que deve ter falhado) => exit != 0.

set -euo pipefail

REPO="${GITHUB_REPOSITORY:-}"
if [ -z "$REPO" ]; then
  echo "GITHUB_REPOSITORY ausente" >&2
  exit 2
fi

TITULO="Auditoria semanal — $REPO"
RELATORIO="relatorio/relatorio.md"
[ -f "$RELATORIO" ] || { echo "relatorio/relatorio.md ausente; coleta nao rodou" >&2; exit 2; }

SERVER="${GITHUB_SERVER_URL:-https://github.com}"
RUN_URL="${SERVER}/${REPO}/actions/runs/${GITHUB_RUN_ID:-local}"
AGORA="$(TZ=America/Sao_Paulo date '+%Y-%m-%d %H:%M %Z')"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
CORPO="$TMP/corpo.md"

{
  echo "Relatório automático da auditoria semanal. O script **mede**; a análise"
  echo "semântica (gravidade, causa, prioridade) continua sendo do agente/dono."
  echo
  echo "- Execução: $RUN_URL"
  echo "- Horário (America/Sao_Paulo): $AGORA"
  echo "- Artifact: \`auditoria-semanal-${GITHUB_RUN_ID:-local}\`"
  echo
  echo "<details><summary>Relatório determinístico completo</summary>"
  echo
  cat "$RELATORIO"
  echo
  echo "</details>"
} > "$CORPO"

# Limite de comentario do GitHub: 65536 chars. Trunca com aviso, nunca em silencio.
if [ "$(wc -c < "$CORPO")" -gt 62000 ]; then
  head -c 60000 "$CORPO" > "$TMP/corpo.trunc"
  printf '\n\n_(relatorio truncado — versao completa no artifact do run)_\n' >> "$TMP/corpo.trunc"
  mv "$TMP/corpo.trunc" "$CORPO"
fi

BUSCA="\"$TITULO\" in:title"
NUM="$(gh issue list --state open --search "$BUSCA" --limit 20 \
        --json number,title \
        --jq ".[] | select(.title == \"$TITULO\") | .number" | head -1 || true)"

if [ -n "${NUM:-}" ]; then
  gh issue comment "$NUM" --body-file "$CORPO"
  echo "OK: relatorio comentado na issue aberta #$NUM"
else
  URL="$(gh issue create --title "$TITULO" --body-file "$CORPO")"
  echo "OK: issue criada $URL"
fi
