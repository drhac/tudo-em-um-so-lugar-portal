# Relatório — Literatura (`/outros/literatura/`)

Data: 2026-12-01 · Status: **15/15 aulas publicadas + filtro interativo UEM/UEL/UFPR/UNIOESTE**.

## Escopo entregue
- Capturados os 75 poemas e 14 autores da UEM no catálogo `lib/topics/literature-uem-poems.ts` (preservando a marcação honesta de pendência da ficha 67, *Sinais*, de Elisa Lucinda).
- Acrescentadas as 7 obras faltantes de prosa/teatro da UEM (*Memórias póstumas de Brás Cubas*, *Amor por anexins*, *Contos Gauchescos*, *Menino de engenho*, *Primeiras Estórias*, *Quarto de despejo* e *O santo inquérito*) e as listas oficiais vigentes (2026/2027) de **UEL**, **UFPR** e **UNIOESTE** em catálogo único sem duplicação (`lib/topics/literature-works.ts`, totalizando 119 entradas únicas).
- Criado `components/topics/literature-works-panel.tsx` com filtro `.chip` (`Todas · UEM · UEL · UFPR · UNIOESTE`), contagem por banca, agrupamento expansível para autores com muitos poemas e cards no padrão `OBRA:` âmbar.
- Escritas as 15 aulas em `lib/topics/literature-content/*.ts`, integradas a `topic-page.tsx` e `article-search-index.ts`.
