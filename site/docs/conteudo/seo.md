# SEO da home — v1

## Metadados

- **Title (57 chars):** Tudo em um só lugar — Matérias do Ensino Médio
- **Description (152 chars):** Acesse todas as matérias do ensino médio em um só painel: Humanas, Exatas, Naturezas e Outros. Busque, filtre e comece a estudar.
- **Keywords:** matérias do ensino médio, estudar ensino médio, humanas, exatas, naturezas, resumo escolar, painel de estudos, conteúdo ensino médio
- **Canonical:** `/`
- **Lang:** `pt-BR`
- **Robots:** `index, follow`

## Open Graph

| Propriedade | Valor |
|---|---|
| `og:type` | `website` |
| `og:locale` | `pt_BR` |
| `og:site_name` | Tudo em um só lugar |
| `og:title` | Tudo em um só lugar — Matérias do Ensino Médio |
| `og:description` | Todas as matérias do ensino médio em um painel: Humanas, Exatas, Naturezas e Outros. |
| `og:url` | `/` |
| `og:image` | `/og/home.png` (1200×630, a produzir no design) |
| `og:image:alt` | Painel com as matérias do ensino médio agrupadas por área |

## Twitter / X

- `twitter:card` = `summary_large_image`
- `twitter:title` e `twitter:description`: iguais ao OG.
- `twitter:image`: `/og/home.png`

## Técnico

- **H1 único:** "Tudo em um só lugar" (o título da aba pode diferir).
- **Hierarquia:** H1 → H2 por grupo (Humanas, Exatas, Naturezas, Outros) → H3 por matéria.
- **Dados estruturados:** `WebSite` com `name`, `url`, `inLanguage` e `SearchAction` (busca client-side por âncora `?q={termo}` opcional).
- **Sitemap/robots:** sitemap com `/` e os 4 stubs de área; `robots.txt` liberando tudo.
- **Imagens:** `alt` descritivo, `width`/`height` fixos, formato WebP.
- **Acessibilidade como SEO:** links reais nos cards (`<a>`), texto visível, sem conteúdo só em animação.
