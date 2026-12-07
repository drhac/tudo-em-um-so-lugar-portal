# Performance e SEO — auditoria do export estático

Data: 2026-11-09 · Escopo: `out/` (Next.js 15, App Router, `output: "export"`), home + 4 stubs + 404.
Método: inspeção dos HTML/CSS/JS do build; tamanhos raw/gzip medidos localmente; contraste calculado por luminância WCAG.
**Limitação:** Lighthouse mobile **não executado** — ambiente sem Chrome, Playwright/Puppeteer ou Lighthouse CLI (apenas Edge). Não há Core Web Vitals de laboratório/campo. Números abaixo são de peso e de HTML, não de LCP/INP/CLS.

## 1. Metadados por página (FAIL)

| Página | title (chars) | description (chars) | canonical | og:title | og:url | twitter |
|---|---|---|---|---|---|---|
| `/` | Tudo em um só lugar — Matérias do Ensino Médio (45) | 129 | `http://localhost:3000/` ❌ | correto | `http://localhost:3000/` ❌ | summary_large_image |
| `/exatas/` | Exatas — Tudo em um só lugar (29) | 91 | `http://localhost:3000/exatas/` ❌ | **home** ❌ | `http://localhost:3000/` ❌ | herda home ❌ |
| `/humanas/` | Humanas — Tudo em um só lugar (30) | 93 | `http://localhost:3000/humanas/` ❌ | **home** ❌ | `http://localhost:3000/` ❌ | herda home ❌ |
| `/naturezas/` | Naturezas — Tudo em um só lugar (32) | 95 | `http://localhost:3000/naturezas/` ❌ | **home** ❌ | `http://localhost:3000/` ❌ | herda home ❌ |
| `/outros/` | Outros — Tudo em um só lugar (28) | 94 | `http://localhost:3000/outros/` ❌ | **home** ❌ | `http://localhost:3000/` ❌ | herda home ❌ |
| `404` | Página não encontrada — Tudo em um só lugar | herda home | `http://localhost:3000/` ❌ | home | home | home |

Evidências (HTML gerado):
- Home: `<link rel="canonical" href="http://localhost:3000/"/>`, `<meta property="og:url" content="http://localhost:3000/"/>`.
- Stub: title/description próprios (`<title>Exatas — Tudo em um só lugar</title>`), mas `og:title` = "Tudo em um só lugar — Matérias do Ensino Médio" e `og:url` = `http://localhost:3000/`.
- 404: `<meta name="robots" content="index, follow"/>` + canonical `/` → soft 404 indexável.
- Causa raiz: `metadataBase: new URL("http://localhost:3000")` em `app/layout.tsx:24`; `openGraph`/`twitter` definidos só no layout (não mesclam por página).
- `og:image` OK: `/og/home.png`, 1200×630, 29.572 B, existe em `out/og/home.png`.
- Título/descrição dentro de faixas usuais (título home 45 chars; descrições 91–129).

## 2. Headings e semântica (PASS, com ressalva)

- Home: `h1=1` ("Tudo em um só lugar"), `h2=4` (áreas), `h3=19` (matérias). Ordem H1→H2→H3(h3×N)→H2… sem pulos.
- Stubs: `h1=1` (nome da área). Sem H2/H3 — stub é uma tela única, aceitável, mas o HTML pré-renderizado contém **apenas o fallback**; o conteúdo de `AreaStub` (client + `useSearchParams`) não entra no HTML estático.
- 404: `h1=1`.
- Links de matéria são `<a href="/humanas/?materia=filosofia">` (rastreáveis), bom.

## 3. Lang, favicon, robots, sitemap

- `lang="pt-BR"`: PASS — `<html lang="pt-BR" ...>`.
- Favicon: PASS — `<link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any"/>`; sem `apple-touch-icon`/manifest.
- **`robots.txt`: FAIL — ausente.** Não existe em `out/` nem em `app/`/`public/`.
- **`sitemap.xml`: FAIL — ausente.** Não existe em `out/` nem em `app/`/`public/`. O doc `docs/conteudo/seo.md` exige `/` + 4 stubs.

## 4. Contraste e foco (PASS no que é usado)

Razões calculadas (WCAG 2.2):
- `#F2F4F8`/`#0B0D12` = **17.65:1**; `#F2F4F8`/`#12151C` = **16.59:1**
- `#A7AFBF`/`#12151C` = **8.29:1**; `#8A93A6`/`#0B0D12` = **6.30:1**; `#8A93A6`/`#12151C` = **5.92:1**
- `#6B7484` (borda UI)/`#12151C` = **3.88:1** (≥3:1 UI, PASS)
- `#C7D2FE` (anel)/`#12151C` = **12.24:1**
- Acentos sobre tint 12%: violeta **8.73:1**, sky **11.68:1**, emerald **11.92:1**, amber **12.12:1**
- `#5C6474`/`#0B0D12` = **3.27:1** → reprovado para texto; `text-faint` não é usado em nenhum componente (grep = 0), só token.
- CTA `#0B0D12`/`#F2F4F8` = **17.65:1**.
- Foco visível: `focus-visible:shadow-focus` presente em header (2 links), busca, chips, card, empty-state, área-stub e skip-link. PASS.
- Risco: `app/globals.css:77` aplica `:focus-visible { outline: none }` globalmente; só é seguro enquanto todo elemento interativo declarar `shadow-focus`. P2 (fallback).

## 5. Peso e requests (medidos)

| Item | Valor |
|---|---|
| HTML home | 61.671 B raw · **9,4 KB gzip** |
| HTML stub | 14.831 B raw |
| CSS (1 arquivo) | 32.202 B raw · **6,3 KB gzip** |
| **First Load JS home** | 10 scripts · 612,5 KB raw · **193,7 KB gzip** |
| **First Load JS stub** | 9 scripts · 468,6 KB raw · **145,7 KB gzip** |
| Maior chunk carregado | `255-0e5ac6...js` 170,3 KB raw / 45,7 KB gzip (`4bd1b696` = 53,1 KB gzip) |
| `framework` (build) | 213,9 KB raw / 67,3 KB gzip (não listado no HTML da página) |
| Fontes self-hosted | 13 `.woff2`, **390,4 KB** total; 35 `@font-face`; **0 `<link rel="preload" as="font">`** |
| Requests aprox. home (sem cache) | 1 HTML + 1 CSS + 10 JS + 1 icon + 2–4 fontes ≈ **15–17** |

Regressões/observações:
- 193,7 KB gzip de JS na home é acima do orçamento comum (~130 KB); `polyfills` sozinho = 38,5 KB gzip.
- Nenhum preload de fonte: possível atraso de texto/LCP; 390 KB de woff2 disponíveis, mas só os rostos usados baixam.
- Sem imagens de conteúdo na home (só orbes CSS); bom para LCP, que deve ser o H1 textual.
- Não há dados de campo nem Lighthouse; recomenda-se rodar em CI com Chrome.

## 6. Dados estruturados (parcial)

- Home: 1 `<script type="application/ld+json">` com `WebSite` (`name`, `url`, `inLanguage`, `description`). **Sem `SearchAction`**, que o doc de SEO previa (busca é por âncora/filtro client-side).
- `url` do JSON-LD = `http://localhost:3000/` ❌.
- Stubs: **0 JSON-LD** (sem `WebSite`, `ItemList`, `BreadcrumbList`).
- Não existem páginas de artigo; `Article`/`BlogPosting` ausente por não haver conteúdo. Quando os stubs virarem artigos, incluir `Article` + `BreadcrumbList`.

## 7. Recomendações priorizadas

**P0**
1. Trocar `metadataBase` para a URL pública real (env `NEXT_PUBLIC_SITE_URL` com fallback) — corrige canonical, `og:url`, `og:image` e JSON-LD de uma vez.
2. Criar `app/robots.ts` e `app/sitemap.ts` (ou `public/robots.txt` + `public/sitemap.xml`) cobrindo `/`, `/humanas/`, `/exatas/`, `/naturezas/`, `/outros/`; validar no export.
3. 404: definir `robots: { index: false, follow: false }` e remover canonical `/` (evitar soft 404).

**P1**
4. Definir `openGraph`/`twitter` por stub em `generateMetadata` (título, descrição, `url` próprio) — hoje herdam a home.
5. Adicionar `preload` das fontes críticas (ou revisar `next/font` para emitir preload) e considerar subset/weights mínimos; 390 KB de woff2 é folga desnecessária.
6. JSON-LD: acrescentar `SearchAction` ao `WebSite` (se a busca por `?q=` for real) ou remover a promessa do doc; adicionar `ItemList`/`BreadcrumbList` nos stubs.
7. Reduzir First Load JS: revisar `motion` (43,6 KB gzip no chunk 547) e `polyfills`; medir com Lighthouse/CI.

**P2**
8. Publicar páginas estáticas por matéria (`/humanas/filosofia/`) em vez de `?materia=`, com metadata e JSON-LD próprios — melhora indexação e compartilhamento.
9. Adicionar `apple-touch-icon` e `manifest` (PWA leve) se fizer parte do escopo.
10. Manter fallback global de foco (ex.: `:focus-visible { outline: 2px solid var(--focus) }` antes das classes) para não depender de cada componente.

## Critério de pronto — status

- Metadados: **FAIL** (host localhost; OG de stubs incorreto; 404 indexável).
- Headings: **PASS**.
- Lang/favicon: **PASS**; robots/sitemap: **FAIL**.
- Contraste/foco: **PASS** (1 risco P2).
- Peso: medido (**193,7 KB gzip** home); Lighthouse indisponível (limitação registrada).
- JSON-LD: **PARCIAL** (home sim, stubs não; URL inválida; sem SearchAction/Article).
