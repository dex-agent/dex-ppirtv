# tools/mutacoes/ — especificações reexecutáveis de mutação de vigília

ISSUE-LOCAL-0046 (L2). Aqui vivem as **especificações** (`*.espec.json`, listas
`{nome, arquivo, alvo, novo, vezes}`) reconstruídas dos pontos curados dos
Trilhos P (2026-11-23-aud2-p-playbook-gerador) e K (2026-11-23-aud2-k-forma-spt-v3)
— as originais morreram com o harness de sessão descartado. Os **vereditos
congelados** de cada rodada vão para
`docs/architecture/ledger-evidence/2026-12-20-issue0046-cobertura-regressao/MUTACOES/`
(padrão que o repo já usa para recibos de mutação).

## Arquivos

| Arquivo | Lote | Pontos curados |
| --- | --- | --- |
| `trilho-p-playbook.espec.json` | 7 mutações | modo consumidor do gerador do PLAYBOOK (#0030/#42/#43) e parser por declaração (#0031) |
| `trilho-k-forma-spt.espec.json` | 9 mutações | preflight × motor (#0048/#49/#50), S11, S12/R19 (template + QUICKSTART) e guia × ledger (#0053) |
| `controle-sobrevivente.espec.json` | 1 mutação | CONTROLE: alvo que NENHUM teste do lote cobre (comentário) — DEVE sobreviver |

## Comando local (não está no CI; decisão do dono pendente na ficha 0046)

```bash
npm run test:mutacoes
```

O script roda **a base verde antes de cada lote** (`npx vitest run … && python …`,
com `&&` entre os dois lotes) — a rota `--espec` do `tools/mutacao-amostra.py`
não roda a base sozinha (defeito conhecido, issue no tracker). Saída esperada:
16/16 `PEGA`, restauração byte-exata de tudo, exit 0.

## Controles versionados (prova de que o lote não é carimbo)

```bash
# 1) base verde do lote P + SOBREVIVENTE injetada: DEVE dar exit 1 (sobrevivente)
python -B tools/mutacao-amostra.py --espec tools/mutacoes/controle-sobrevivente.espec.json --teste "tests/issue-0030-playbook-clone-consumidor.test.ts tests/issue-0042-0043-playbook-consumidor.test.ts tests/issue-local-0031-playbook-parser.test.ts"
# esperado: exit 1 (SOBREVIVEU)

# 2) sem a sobrevivente, o mesmo lote: DEVE dar exit 0
python -B tools/mutacao-amostra.py --espec tools/mutacoes/trilho-p-playbook.espec.json --teste "tests/issue-0030-playbook-clone-consumidor.test.ts tests/issue-0042-0043-playbook-consumidor.test.ts tests/issue-local-0031-playbook-parser.test.ts"
# esperado: exit 0 (7/7 PEGA)
```

`INVALIDO` (exit 2) não satisfaz nenhum dos dois controles.

## Limites

- A ferramenta muta arquivos rastreados no disco (restaura em `try/finally`
  byte-exato): **nunca rode dois lotes ao mesmo tempo**.
- `--teste` é um argumento único por invocação: a coluna "teste" de qualquer
  tabela é informativa; o lote inteiro roda com o mesmo conjunto de testes.
