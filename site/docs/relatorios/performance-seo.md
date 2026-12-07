# Relatório — performance-seo

- Feito: auditoria do export `out/` (home, 4 stubs, 404); metadados, headings, lang/favicon, robots/sitemap, contraste, foco, peso de JS/CSS/fontes e JSON-LD.
- FAIL P0: canonical/OG/JSON-LD apontam para `http://localhost:3000` (`app/layout.tsx:24`).
- FAIL P0: `robots.txt` e `sitemap.xml` ausentes no build e no código.
- FAIL P1: stubs herdam `og:title`/`og:url` da home; 404 tem `index, follow` e canonical `/`.
- PASS: `lang="pt-BR"`, favicon SVG, H1 único (home 1×H1/4×H2/19×H3, sem pulos), links de matéria em `<a>`.
- PASS contraste: texto 17,65:1; soft 8,29:1; muted 5,92:1; borda 3,88:1; anel 12,24:1; acentos 8,73–12,12:1.
- Peso medido: HTML 61.671 B (9,4 KB gz); CSS 32.202 B (6,3 KB gz); First Load JS home **193,7 KB gz** (612,5 KB raw, 10 scripts); stub 145,7 KB gz.
- Fontes: 13 woff2 / 390,4 KB, **0 preload**; sem dados Lighthouse (sem Chrome/Playwright no ambiente).
- JSON-LD: só home (`WebSite`), URL localhost, sem `SearchAction`; stubs sem schema; não há artigo.
- Falta: corrigir URL pública, criar robots/sitemap, OG por stub, 404 noindex, preload de fontes, schema nos stubs.
- Riscos: ausência de CWV de laboratório; JS acima do orçamento (~130 KB gz); conteúdo de stub só client-side.
- Arquivos: `docs/qa/performance-seo.md` (detalhe com evidências), `app/layout.tsx`, `app/[area]/page.tsx`, `next.config.ts`.
- Nota: nenhum código de produção foi alterado.
