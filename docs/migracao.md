# Atomica — plano de migração detalhado

Decisão de stack fechada em 01/01/2027: TypeScript + React 19 + Vite com
prerender das fichas (React Router framework mode, sem Next.js), pnpm
workspaces, Three.js WebGL2 como base e WebGPU/TSL como acelerador opcional,
Ketcher integrado, RDKit.js em worker, 3Dmol.js, Mol* só para
macromoléculas, SQLite WASM/OPFS local-first, PWA, Tauri 2 mantido, backend
FastAPI opcional. Sem Rust por enquanto; Rust e Blood são candidatos futuros
a camada de kernels, só com benchmark.

Princípio diretor: **tudo que pode rodar local, roda local**. Servidor entra
para cálculo pesado, sincronização e colaboração — nunca para mostrar a
ficha do ferro.

Regra de migração: **nenhuma fase quebra o app**. Cada fase termina com o
site publicável, testes verdes e caminho de volta. Nada de big bang.

## Estado atual (main, commit 0b3ea9e)

- Vite 8 + HTML/CSS/JS vanilla; única dependência de runtime: `three` 0.180.
- `build.mjs` (39 linhas) roda o Vite sobre `site/` com 6 rotas
  (`''`, `app/`, `elements/`, `privacy/`, `shape/`, `flame/`), gera as 118
  fichas estáticas via `tools/articles.mjs` e aliases de URL limpa.
- Dados em `site/data/`: `elements.js`, `chemistry.js` (340 linhas),
  `atomic.js`, `physical.js`. O PR #4 adiciona `atlas.js` (aguardando merge;
  correção do bismuto pendente).
- Lógica e cenas em `site/js/` (~3.500 linhas): `atom.js`, `scene.js`,
  `density-*`, `shape.js`, `molbuilder.js`, `protein*.js`, `flame.js`,
  `tools.js`, `calculate.js`, `geometry.js`, `thermal.js`, `deeplink.js`,
  `welcome.js`, `element-theme.js`, `app.js`.
- CSS próprio em `site/css/` (10 arquivos).
- Tauri 2 em `src-tauri/` consumindo o `dist/`.
- Testes: `node --test tests/*.test.js` + fluxos Playwright
  (`tests/flow.mjs`, `density-flow.mjs`, etc.). Sem CI no GitHub hoje.

## Fase 0 — Medir antes de mexer

Objetivo: linha de base para provar ganho e detectar regressão.

- Registrar: tamanho do bundle por rota, LCP das fichas, frame time das
  cenas (átomo, densidade, shape) em desktop e em aparelho fraco simulado,
  tempo de build, contagem de testes.
- Ligar CI no GitHub Actions: `npm test` + build em cada PR. Hoje não há
  nenhum check; é o buraco que deixou o PR #4 sem verificação automática.
- Critério de saída: números registrados em `docs/perf-baseline.md` e CI
  verde no main.
- Risco: baixo. Reversível: total.

## Fase 1 — Monorepo e núcleo em TypeScript puro

Objetivo: separar dados e química do DOM, sem mudar comportamento.

- Introduzir pnpm workspaces: `apps/web` (o Vite atual, movido),
  `apps/desktop` (Tauri), `packages/data`, `packages/chem-core`,
  `packages/render`, `packages/lab`, `packages/ui`, `packages/protocol`.
  Turborepo só quando o CI/build repetido doer.
- `packages/data`: mover `site/data/*.js` + `atlas.js` do PR #4 para
  TypeScript com schemas (zod ou validação própria) e tipos exportados.
  Dados continuam arquivos versionados; nenhuma fonte externa em runtime.
- `packages/chem-core`: extrair de `site/js/` o que é química pura —
  fórmulas, balanceamento, geometria VSEPR, unidades, regras — sem
  framework e sem DOM. Testes existentes migram junto e ganham Vitest.
- O app vanilla continua consumindo os pacotes via workspace. Nada visual
  muda.
- Critério de saída: build e testes idênticos ao baseline; `chem-core` e
  `data` importáveis sem navegador.
- Risco: médio-baixo (movimentação de arquivos). Reversível por fase.

## Fase 2 — Renderizador novo atrás de flag

Objetivo: atacar a lentidão onde ela mora — desenho de cena.

- `packages/render`: Three.js WebGL2 com impostors analíticos para
  átomos/ligações, instancing, poucos draw calls, tiers de qualidade por
  frame time medido, DPR com teto, transparência e sombras sob orçamento.
- Nuvem de pontos amostrada de |ψ|² para probabilidade eletrônica;
  marching cubes em worker para isosuperfícies orbitais (grade moderada).
- Cristais: célula unitária + repetição instanciada com LOD; nunca
  materializar supercélula editável.
- Picking analítico para edição; GPU ID picking só em cena grande.
- Acessibilidade: camada DOM paralela (lista de átomos/ligações, teclado,
  resumo textual, `prefers-reduced-motion`, nunca informação só por cor).
- Testar cedo no WebKitGTK real do Tauri no Linux — é o ambiente mais
  restrito e não tem WebGPU; WebGL2 é a base obrigatória por isso.
- Protótipo WebGPURenderer/TSL atrás de flag, medido em aparelhos reais;
  só vira caminho padrão onde o benchmark mandar.
- Critério de saída: frame time das cenas igual ou melhor que o baseline em
  todos os tiers, com a cena antiga ainda disponível por flag até a troca.
- Risco: médio (é código novo). Reversível: flag.

## Fase 3 — React entra por uma rota nova: compostos

Objetivo: estrear React onde ele já é exigido pelo Ketcher, sem tocar no
restante.

- Adicionar React 19 + React Compiler ao Vite existente; rota nova
  `/compostos` montada em React, resto do site intacto.
- Ketcher integrado como componente (não iframe): desenho 2D, seleção
  sincronizada com o 3D, tema único. Carregamento preguiçoso por rota.
- RDKit.js em Web Worker: validação, SMILES/InChI/InChIKey, descritores,
  fingerprints, subestrutura. Identidade química é InChIKey; desenho e
  SMILES são representações.
- 3Dmol.js para molécula pequena e cristal; Mol* só sob demanda para
  macromoléculas e mapas de densidade.
- Geometria em níveis honestos e rotulados: VSEPR educacional → ETKDG +
  MMFF94/UFF → (servidor) OpenFF/OpenMM → DFT/xTB. Toda propriedade
  carrega tipo e proveniência: medido, calculado, previsto, desconhecido.
- Estado: Zustand como ponte entre UI, loop de render e workers. Loop de
  60–120 fps nunca passa por re-render de framework.
- Critério de saída: desenhar, validar, gerar 3D e salvar um composto sem
  sair da rota; bundle das demais rotas inalterado.
- Risco: médio. Reversível: remover a rota.

## Fase 4 — Tabela e painel do elemento em React

Objetivo: paridade funcional do coração do app.

- Portar tabela periódica e painel do elemento para React, consumindo
  `packages/data` e `packages/render`. Deeplinks atuais preservados
  (`site/js/deeplink.js` vira contrato de URL testado).
- Portar ferramentas (`tools.js`, `calculate.js`, `flame.js`, exercícios,
  balanceador, solubilidade) uma a uma, cada uma com teste de paridade.
- `welcome.js` e tema (`element-theme.js`) viram componentes/tokens em
  `packages/ui`.
- Critério de saída: paridade completa medida pelos fluxos Playwright
  existentes, adaptados; nenhuma rota antiga removida antes da paridade.
- Risco: médio. Reversível por ferramenta.

## Fase 5 — Prerender das fichas e PWA

Objetivo: atlas público rápido, indexável e offline.

- React Router em framework mode (`ssr: false` + `prerender`): gerar as
  236 fichas bilíngues (118 × 2) em HTML estático com metadados, a partir
  de `packages/data` — substituindo `tools/articles.mjs` sem perder URL
  nem conteúdo (atlas do PR #4 incluído).
- `vite-plugin-pwa` (Workbox): atlas e tabela offline; laboratório degrada
  com elegância sem rede.
- Orçamento de bundle e Lighthouse nas fichas como teste de CI.
- Critério de saída: LCP das fichas igual ou melhor que o baseline, leitura
  completa sem JS, instalação como PWA funcionando.
- Risco: médio-baixo. Reversível: manter o gerador antigo até o corte.

## Fase 6 — Laboratório local-first

Objetivo: o laboratório como produto, não como demo.

- `packages/lab`: modelo de bancada em três modos — explorar (tipo PhET),
  medir (tipo ChemCollective) e missão guiada curta — com estado próprio,
  fora do React no caminho quente.
- Solver de pH/equilíbrio aquoso no cliente, validado contra PHREEQC;
  eletroquímica, padrão isotópico e espectroscopia educacional locais.
  Dinâmica molecular curta e educacional local, com aproximações
  declaradas; MD séria e DFT vão para o servidor.
- Caderno do usuário em SQLite WASM + OPFS, exportação/importação aberta;
  IndexedDB como cache e fallback. DuckDB WASM só preguiçosamente, se
  exploração analítica de compostos/materiais virar necessidade real.
- Critério de saída: experimento completo salvo, reaberto offline e
  exportado; números do solver conferidos contra referência.
- Risco: médio-alto (é produto novo). Reversível: módulo isolado.

## Fase 7 — Backend científico opcional

Objetivo: cálculo pesado sem contaminar o cliente.

- `services/chem-api`: FastAPI + RDKit/ASE/pymatgen, atrás de feature flag.
  Simulação longa é job isolado: limites, artefatos, cache por hash,
  proveniência completa de cada resultado.
- PostgreSQL; fila de jobs inicialmente no próprio Postgres ou
  Dramatiq/Redis. Conta, sincronização e colaboração por último — Yjs se
  colaboração real surgir, Automerge como alternativa.
- Fontes externas (PubChem, ChEMBL, Materials Project, COD): pré-baixar e
  curar acervo local com proveniência; API ao vivo só como busca assistida
  com cache, respeitando limites e licenças.
- Critério de saída: job de DFT/MD submetido, acompanhado e reproduzível
  pelo hash; app continua completo sem o backend.
- Risco: médio. Reversível: flag desligada = app local puro.

## Fase 8 — Desktop e distribuição

- Tauri 2 acompanha cada fase sobre o mesmo build web; AppImage continua.
  Electron só se medição provar necessidade de Chromium uniforme;
  Capacitor só se loja mobile virar prioridade. Não manter três cascas.
- Observabilidade mínima e respeitosa: Sentry no frontend, OpenTelemetry
  no backend, métricas agregadas.

## Fora do plano (decisões registradas)

- **Rust**: fora por enquanto. Se um kernel (solver, marching cubes,
  amostragem orbital) virar gargalo medido, Rust/WASM entra como camada de
  kernels atrás de interface estreita em `chem-core`, com benchmark contra
  a versão TS. Comandos nativos do Tauri podem usar Rust quando arquivo/
  índice local pedir.
- **Blood** (anomalyco/blood): linguagem pre-alpha, sem compatibilidade
  antes do 1.0. Candidata ao mesmo lugar de kernel, pelo WASM menor
  prometido — só com protótipo medido contra Rust e TS.
- **Next.js**: descartado; static export amputa o framework. Reavaliar só
  se o produto virar serviço com servidor.
- **3D Gaussian Splatting e raymarching SDF**: não são motor de química.
- **Open Babel**: GPL; nunca embutido/linkado — no máximo processo/serviço
  isolado ou ferramenta de build.

## Ordem e dependências

0 → 1 → 2 e 3 em paralelo → 4 → 5 → 6 → 7; 8 acompanha tudo.
A fase 3 pode começar antes da 2 terminar (compostos não dependem do
renderizador novo, só o consomem quando pronto). A fase 5 depende da 4
para não prerenderizar duas vezes. A fase 7 não bloqueia nenhuma outra.

## Pendências imediatas antes da fase 0

1. Merge do PR #4 (atlas) após a correção do bismuto — classificação de
   origem separada de elementos só-decaimento, com teste de fronteira.
2. Ligar CI (fase 0) para o próximo PR já nascer verificado.
