# QA funcional — v1 (home + stubs + 404)

Ambiente: `next dev` porta 3101. Navegador desktop (1000 px reais) + viewports 1280 e 390 via iframe same-origin (media queries reais). Data: 2026-11-09.
Evidência: DOM/HTTP/log do servidor. Screenshot indisponível (aba do navegador não visível no ambiente).

## Casos

| # | Caso | Esperado | Obtido | Resultado |
|---|---|---|---|---|
| F01 | Home `/` | HTTP 200, H1 "Tudo em um só lugar", 19 cards | 200, H1 correto, 19 cards | PASS |
| F02 | Grupos na home | Humanas 4, Exatas 4, Naturezas 3, Outros 8, ordem fixa | 4/4/3/8, ordem Humanas→Exatas→Naturezas→Outros | PASS |
| F03 | Contador inicial | "19 matérias" | "19 matérias" | PASS |
| F04 | Busca "mate" | Matemática + Matemática Financeira | 2 cards; contador "2 matérias" | PASS |
| F05 | Busca sem resultado | Estado vazio, contador "0 matérias", ação limpar | Estado vazio + "Limpar busca"; 0 cards | PASS |
| F06 | Limpar busca | Campo vazio, filtro "Todas", 19 cards, foco no campo | Tudo restaurado; foco em `#busca-input` | PASS |
| F07 | Filtro Humanas | 4 cards, "4 matérias em Humanas" | 4 cards, Humanas apenas | PASS |
| F08 | Filtro Exatas | 4 cards, "4 matérias em Exatas" | 4 cards, Exatas apenas | PASS |
| F09 | Filtro Naturezas | 3 cards, "3 matérias em Naturezas" | 3 cards, Naturezas apenas | PASS |
| F10 | Filtro Outros | 8 cards, "8 matérias em Outros" | 8 cards, Outros apenas | PASS |
| F11 | Filtro Todas (após outro) | 19 cards, "19 matérias" | 19 cards, 4 seções | PASS |
| F12 | Busca + filtro (Naturezas + "bio") | 1 card, "1 matéria em Naturezas" | Biologia, 1 seção | PASS |
| F13 | Busca + filtro (Exatas + "mate") | 2 cards, "2 matérias em Exatas" | Matemática e Mat. Financeira | PASS |
| F14 | Busca sem acento | "matematica" acha Matemática e Mat. Financeira | 2 cards | PASS |
| F15 | Busca por descrição | "juros" acha Matemática Financeira | 1 card | PASS |
| F16 | Card → stub | URL `/{area}?materia={slug}`, H1 com o nome | Clique em Filosofia → `/humanas/?materia=filosofia`, H1 "Filosofia" | PASS |
| F17 | 19 cards → H1 do stub | 19/19 com H1 igual ao nome | 19/19 corretos, badge da área correto | PASS |
| F18 | "Voltar ao painel" | Retorna `/` com H1 da home | `/`, H1 "Tudo em um só lugar", 19 cards | PASS |
| F19 | "Ver outras matérias" | `/#{area}` + scroll até a seção | `/#humanas`, scrollY 483 | PASS |
| F20 | Área sem `?materia` | H1 = rótulo do grupo | Humanas/Exatas/Naturezas/Outros corretos | PASS |
| F21 | Slug inválido | Fallback para nome do grupo, sem 404 | H1 "Humanas" | PASS |
| F22 | 404 multi-segmento `/qualquer/coisa/` | 404 customizada, HTTP 404 | 404, H1 "Página não encontrada" | PASS |
| F23 | 404 um segmento `/rota-inexistente-teste/` | 404 customizada, HTTP 404 | HTTP **500**, página em branco na 1ª visita; 404 visual só após `_not-found` compilar | **FAIL** |
| F24 | Link "Voltar ao painel" na 404 | Retorna `/` | Funciona quando a 404 renderiza | PASS |
| F25 | Mobile 390 (iframe) | 1 coluna, sem scroll horizontal, busca/filtros OK | 1 coluna (343 px), sem overflow; Exatas=4, "mate"=2 | PASS |
| F26 | Desktop 1280 (iframe) | 4 colunas, sem scroll horizontal | `259px ×4`, sem overflow | PASS |
| F27 | Stub em 390 | H1 correto, sem overflow, ações visíveis | H1 "História", sem overflow, 2 ações | PASS |
| F28 | Console do navegador | 0 erros | 0 erros | PASS |
| F29 | Console/log do servidor | 0 erros durante navegação | Erros 500 `missing param "/[area]" in generateStaticParams()` em rotas de 1 segmento e `/favicon.ico` | **FAIL** |

## Bugs reproduzíveis

### BUG-01 — Rota inexistente de 1 segmento responde 500 em vez de 404 (P2/alta)
Passos: (1) subir `npm.cmd run dev -- -p 3101`; (2) abrir `http://localhost:3101/rota-inexistente-teste/`.
Obtido: HTTP 500; na primeira visita o corpo pode vir vazio (tela em branco); depois o conteúdo da 404 customizada aparece, mas o status continua 500 e o log registra `Error: Page "/[area]/page" is missing param "/[area]" in "generateStaticParams()", which is required with "output: export" config.` `favicon.ico` também gera 500 intermitente.
Esperado: HTTP 404 com a página `Página não encontrada`.
Suspeita (sem alterar código): conflito entre `dynamicParams = false` + `notFound()` no `[area]` sob `output: "export"`; rotas de 2+ segmentos caem no `_not-found` e respondem 404 corretamente.

### BUG-02 — Resultado antigo permanece visível durante busca/filtro (P3/baixa)
Passos: na home, digitar "mate" ou clicar no chip "Exatas".
Obtido: contador já mostra "2 matérias"/"4 matérias em Exatas" enquanto as 4 seções e 17/19 cards antigos continuam na tela por ~400–700 ms (debounce 250 ms + saída do `AnimatePresence`). Em carga do dev server chegou a >700 ms.
Esperado (ux.md): debounce 150 ms e transição 200–250 ms; contador e lista devem convergir juntos.

### BUG-03 — Estado vazio sem ação "Ver todas as matérias" (P3/baixa)
`ux.md §2.7` prevê dois chips ("Limpar busca" e "Ver todas as matérias"); o `EmptyState` renderiza apenas "Limpar busca". Funciona, mas falta a ação secundária prevista.

### BUG-04 — Chips de área quebram linha no mobile (P3/baixa)
Em 390 px os 5 chips ocupam 2 linhas (altura 80 px). `ux.md §2.9` pede scroll horizontal com fade em 320 px. Não há overflow horizontal; é desvio de design, não quebra funcional.

## Cobertura de rotas
`/` · `/humanas/` · `/exatas/` · `/naturezas/` · `/outros/` · 4 variantes com `?materia=` válido (19 slugs) · 4 sem matéria · 1 slug inválido · 404 multi-segmento · 404 um segmento.

## Observações
- Busca casa nome e descrição, normaliza acento/caixa; `Esc` limpa o texto (código), `aria-pressed` correto nos chips.
- Não foi possível emular 320 px; 390 px validado em iframe com media queries reais.
