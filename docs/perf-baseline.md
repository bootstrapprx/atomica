# Linha de base de performance (fase 0 da migração)

Medido em 01/01/2027 sobre o main `5cc4f64` (pós-merge dos PRs #4 e #5),
Node 24, ambiente de desenvolvimento. Serve de comparação para as fases
seguintes; remediar no mesmo ambiente antes de concluir ganho ou regressão.

| Métrica | Valor |
|---|---|
| Build Vite | ~0,6 s (124 páginas geradas) |
| Build total (`npm run build`) | ~1,6 s |
| Testes (`npm test`, após build) | 18/18 em ~0,9 s |
| `dist/` total | 2,6 MB, 273 arquivos |
| Maior JS (`scene`) | 107 kB (gzip 35 kB) |
| JS principal (`index`) | 61 kB (gzip 26 kB) |
| JS total | ~183 kB |

Notas:

- `npm test` depende de `dist/` existente (teste de páginas estáticas lê
  `dist/index.html`): a ordem correta é build → test, como no CI.
- LCP das fichas e frame time das cenas em aparelho fraco ainda não
  medidos; entram na fase 2 (renderizador) com tiers por frame time.
