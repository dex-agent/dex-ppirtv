# Testes de integração com o dex-memoria real (fora do CI)

> Publicado em 2026-12-20 pela ISSUE-LOCAL-0046 (L1). Decisão do dono
> (2026-12-06, `.agents/REVIEWS/frentes-tracker/A-decisao.md`): **não ligar
> estes testes no CI** — documentar aqui o comando que os habilita e o motivo
> de ficarem fora.

## O que são

Quatro testes de INTEGRAÇÃO REAL com o [dex-memoria](https://github.com/) da
frota (o gravador canônico de memória V2). Eles só rodam quando as duas
variáveis de ambiente abaixo estão definidas; sem elas, o `vitest` os pula —
são os **"4 skipped"** que aparecem em toda corrida local e no CI:

| Teste (título) | Arquivo |
| --- | --- |
| `executes the real canonical V2 plan/apply/validation boundary against disposable roots` | `tests/dex-memoria-v2-adapter.test.ts` |
| `keeps dedupe evidence current after an intervening write changes L1` | `tests/dex-memoria-v2-adapter.test.ts` |
| `writes an explicit everyday V2 project memory on the first clean MCP call without internal directives` | `tests/mcp.test.ts` |
| `mm_memory_candidate_resolve promotes an ordinary unresolved V2 candidate to COMMITTED over MCP stdio` | `tests/mcp.test.ts` |

## As duas variáveis

```bash
PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT  # raiz absoluta do clone do dex-memoria (ex.: C:/CodexProjetos/dex-memoria)
PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT    # entrypoint JS do CLI V2, DENTRO da raiz canônica (ex.: C:/CodexProjetos/dex-memoria/bin/dex-memoria.js)
```

Regras medidas no adaptador (`src/memory/dex-memoria-v2-adapter.ts`): os dois
caminhos devem ser **absolutos** e o entrypoint deve ficar **dentro** da raiz
canônica (`DEX_MEMORIA_V2_CANONICAL_PATHS_MUST_BE_ABSOLUTE` /
`DEX_MEMORIA_V2_ENTRYPOINT_OUTSIDE_CANONICAL_ROOT`). O executor roda
`node <entrypoint> <args>` com cwd na raiz canônica. Nos testes de MCP, as
variáveis são repassadas ao servidor como `PPIRTV_DEX_MEMORIA_CANONICAL_ROOT`
e `PPIRTV_DEX_MEMORIA_V2_ENTRYPOINT` (sem o sufixo `TEST_`).

## Comando para rodar (habilita os 4 its)

Git Bash (linha única — as duas variáveis e o vitest na mesma linha):

```bash
PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT=C:/CodexProjetos/dex-memoria PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT=C:/CodexProjetos/dex-memoria/bin/dex-memoria.js npx vitest run tests/dex-memoria-v2-adapter.test.ts tests/mcp.test.ts
```

PowerShell:

```powershell
$env:PPIRTV_TEST_DEX_MEMORIA_CANONICAL_ROOT = "C:/CodexProjetos/dex-memoria"
$env:PPIRTV_TEST_DEX_MEMORIA_V2_ENTRYPOINT = "C:/CodexProjetos/dex-memoria/bin/dex-memoria.js"
npx vitest run tests/dex-memoria-v2-adapter.test.ts tests/mcp.test.ts
```

## Por que ficam fora do CI

1. **Acoplamento entre repos da frota**: os its dirigem o dex-memoria REAL
   (outro repositório, outra bancada). O runner do CI não tem esse clone
   versionado nem pinado — ligar aqui criaria dependência cruzada de CI.
2. **Custo e tempo**: cada it cria raízes descartáveis e roda o CLI canônico
   várias vezes (timeouts de 30 s por chamada MCP).
3. **Decisão do dono** (2026-12-06): "Não ligar os testes de memória no CI;
   documentar o comando que os habilita e o motivo de ficarem fora" — este
   guia é essa documentação.

A vigília contra apodrecimento fica em
`tests/testes-memoria-fora-do-ci-0046.test.ts`: se este guia perder o nome de
uma variável, ou se o `ci.yml` passar a citá-la sem este guia ser atualizado,
a suíte falha.

## Vínculos

- Issue: `ISSUE-LOCAL-0046` (`.agents/TRACKER/issues/0046-cobertura-de-regressao-seis-lacunas-medidas.md`), lacuna L1.
- Adaptador: `src/memory/dex-memoria-v2-adapter.ts` · Config: `src/config.ts`.
- Decisão: `.agents/REVIEWS/frentes-tracker/A-decisao.md` (seção ISSUE-LOCAL-0046).
