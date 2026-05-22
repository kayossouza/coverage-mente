# coverage-mente

**100% de cobertura de linha. 15.79% de mutation score. Os dois numeros sao do mesmo codigo, com os mesmos testes.**

Um repositorio minimo para mostrar, na pratica, uma ideia que o Robert C. Martin
("Uncle Bob") vem defendendo sobre desenvolvimento assistido por IA: ele **nao
revisa codigo gerado linha a linha — ele mede**. E é direto ao dizer que usar
percentual de cobertura de linha como criterio de release é um *"reprehensible
release criterion"*.

Este repo é a demonstracao mais curta que consegui montar do porque.

## O experimento

O codigo em [`src/pricing.ts`](src/pricing.ts) é uma funcao de precificacao com
varias ramificacoes. Existem dois conjuntos de teste para ela:

| Sinal                        | Testes fracos          | Testes fortes          |
| ----------------------------- | ---------------------- | ---------------------- |
| Testes passam?                | sim                    | sim                    |
| Cobertura de linha            | **100%**               | **100%**               |
| Cobertura de branch           | **100%**               | **100%**               |
| **Mutation score**            | **15.79%**             | **97.37%**             |

A cobertura é identica nos dois casos — os dois conjuntos executam exatamente as
mesmas linhas. O que muda é se os testes **verificam o resultado** ou apenas
**executam o codigo**. A cobertura de linha nao consegue ver essa diferenca. O
mutation testing ve.

## Rode voce mesmo

```bash
npm install

npm run coverage   # 100% em statements, branches, functions, lines
npm test           # 4 testes, todos verdes
npm run mutation   # mutation score: 15.79%
```

O conjunto de testes ativo (`test/pricing.test.ts`) usa asserções fracas de
proposito — coisas como `expect(result).toBeGreaterThan(0)`. Elas rodam todas as
linhas e passam, mas nao travam o comportamento.

Para ver o numero subir, troque os testes pela versao forte e rode de novo:

```bash
cp examples/pricing.strong.test.ts test/pricing.test.ts
npm run mutation   # mutation score: 97.37%
```

A unica diferenca entre os dois arquivos: a versao forte verifica o **valor
exato** (`expect(...).toBe(85)`) e cobre os limites das faixas (4 vs 5 anos,
9 vs 10 anos, o teto de 30%).

## Por que a cobertura mente

Mutation testing funciona assim: a ferramenta ([Stryker](https://stryker-mutator.io/))
introduz pequenas alteracoes no seu codigo — um *mutante* — e roda os testes.

- Se algum teste **falha**, o mutante foi **morto**. Seus testes pegaram a mudanca.
- Se todos os testes **passam mesmo com o codigo alterado**, o mutante
  **sobreviveu**. Seus testes nao verificam aquele comportamento.

Com os testes fracos, o Stryker trocou `return Math.round(price * 100) / 100` por
`return Math.round(price * 100) * 100` — uma mudanca que destroi o calculo — e
**nenhum teste reclamou**. A linha estava "coberta". O comportamento, nao.

Mutation score = mutantes mortos / mutantes totais. É a fracao do seu codigo
cujo comportamento os testes realmente prendem. Cobertura de linha é so a
fracao que foi *executada*.

## Os tres sinais que o gate mede

Em vez de uma nota de cobertura, este repo usa tres medidas:

1. **Mutation score** — `npm run mutation`. Os testes prendem o comportamento?
   Limite de reprovacao configurado em 80% ([`stryker.config.mjs`](stryker.config.mjs)).
2. **Saude estrutural** — `npm run metrics`. Complexidade ciclomatica por funcao,
   linhas por funcao, linhas por modulo. Limites em
   [`scripts/metrics.mjs`](scripts/metrics.mjs); o script sai com erro se algum
   for ultrapassado.
3. **Limites no linter** — `npm run lint`. As regras `complexity`,
   `max-lines-per-function` e `max-depth` em [`eslint.config.mjs`](eslint.config.mjs)
   transformam estrutura em pass/fail automatico, sem depender de alguem "achar
   que ta ok" na revisao.

```bash
npm run gate   # roda os tres: lint + mutation + metrics
```

Cobertura de linha continua disponivel via `npm run coverage` — mas como
**diagnostico** (onde voce ainda nao tocou), nao como criterio de aprovacao.

## Creditos e leitura

A ideia central vem do Robert C. Martin (Uncle Bob). Vale ler as fontes
diretamente em vez de confiar no meu resumo:

- Blog do Uncle Bob: <https://blog.cleancoder.com/>
- Stryker Mutator (mutation testing para JS/TS): <https://stryker-mutator.io/>

## Licenca

MIT — veja [LICENSE](LICENSE).
