# MUTACOES-RECONSTRUCAO — ISSUE-LOCAL-0046 (L2), 2026-12-20

As 16 especificações originais dos Trilhos P e K morreram com o harness de
sessão (só nomes + veredito "PEGA" sobreviveram). Reconstruídas pelos pontos
curados, com alvos medidos no código atual; vereditos da rodada final
(`npm run test:mutacoes`, exit 0) congelados em `trilho-p-playbook.veredito.json`
e `trilho-k-forma-spt.veredito.json` ao lado deste arquivo.

| # | M (orig.) | Ponto curado | Mutação (espec) | Veredito |
| --- | --- | --- | --- | --- |
| 1 | P-M1 | #0030/#42/#43 — gate do modo consumidor | P1-consumidor-gate-0030 | PEGA |
| 2 | P-M2 | #0030 — check-sent do clone consumidor | P2-consumidor-check-sent-0030 | PEGA |
| 3 | P-M3 | #0031 — parser Gatilho | P3-parser-gatilho-0031 | PEGA |
| 4 | P-M4 | #0031 — parser Localizador | P4-parser-localizador-0031 | PEGA |
| 5 | P-M5 | #0031 — parser so-token (locator) | P5-parser-so-token-0031 | PEGA |
| 6 | P-M6 | #0031 — renderização do Gatilho no MD | P6-renderizador-gatilho-md-0031 | PEGA |
| 7 | P-M7 | #0031 — clip 140 do gatilho | P7-parser-clip-140-0031 | PEGA |
| 8 | K-M1 | #0048 — paridade com o motor | K1-motor-paridade-0048 | PEGA |
| 9 | K-M2 | #0048/R19 — campos da abertura (S12) | K2-s12-campos-abertura-0048 | PEGA |
| 10 | K-M3 | #0009 — detecção tsc direto (S11) | K3-s11-deteccao-tsc-0009 | PEGA |
| 11 | K-M8 | #0050 — boundary de separadores do S11 | K4-s11-boundary-separadores-0050 | PEGA |
| 12 | K-M4 | R19 — template mentor | K5-template-mentor-r19 | PEGA |
| 13 | K-M5 | R19 — QUICKSTART mentor | K6-quickstart-mentor-r19 | PEGA |
| 14 | K-M6 | #0053 — guia × ledger (modo do record) | K7-guia-ledger-modo-0053 | PEGA |
| 15 | K-M7a | R19 — template contexto | K8-template-contexto-r19 | PEGA |
| 16 | K-M7b | R19 — QUICKSTART ferramentas | K9-quickstart-ferramentas-r19 | PEGA |

## Controles versionados

- **Sobrevivente injetada** (comentário fora da cobertura): exit **1** (SOBREVIVEU) —
  `controle-sobrevivente.json` ao lado.
- **Sem a sobrevivente** (lote P da rodada final): exit **0**, 7/7 PEGA — dentro
  da cadeia `&&` do `npm run test:mutacoes` (rodada 4; rodadas 1–3 com os 2
  ajustes de alvo documentados abaixo).

## Ajustes de alvo durante a reconstrução (transparência)

- P6 nasceu como cerca de código (`FENCE_RE`) — SOBREVIVEU (os testes do parser
  exercem a fonte de regras, não a cerca); 2º alvo (filtro do napkin) também
  SOBREVIVEU (tactics não é assertado nesse lote); forma final: renderizador
  `"- Gatilho: %s"` (l.525), asserção diretamente dependente.
- K3 nasceu matando só o ramo `npx tsc` — SOBREVIVEU porque o teste-controle usa
  `npx tsc -p` que casa pelo ramo `\btsc\s+-p`; forma final mata os dois ramos.

## Defeito da ferramenta (issue no tracker, A-09)

A rota `--espec` do `tools/mutacao-amostra.py` NÃO roda a base antes de mutar:
com a base vermelha toda mutação sai "PEGA". O comando do npm roda a base verde
antes de cada lote (`&&`); a correção da ferramenta fica fora deste bloco.
