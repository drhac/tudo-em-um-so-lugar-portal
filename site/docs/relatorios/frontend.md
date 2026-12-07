# Relatório — Front-end

- **Ciclo de correção 1 concluído.** `npm.cmd run build` passa sem erros de tipo; export estático em `out/`.
- **P0:** `lib/site.ts` centraliza `SITE_URL` (env `NEXT_PUBLIC_SITE_URL`, fallback local) em metadataBase/canonical/OG/JSON-LD; `robots.txt` e `sitemap.xml` gerados e presentes em `out/`.
- **P0:** rotas de área passaram a ser estáticas (`app/humanas|exatas|naturezas|outros`), eliminando o 500 de 1 segmento; `/rota-inexistente-teste/` responde 404 com a página customizada.
- **P1:** metadata própria por área (title/description/canonical/OG/twitter), 404 sem canonical e com `noindex`; foco global de 2px restaurado; card usa `next/link` e anuncia “Abrindo…” via `role="status"`; script `lint` removido.
- **P2:** estado vazio ganhou “Ver todas as matérias”; `layout` do motion desligado com reduced motion; cor `#E2E6EF` substituída por `text`/90.
- **Ciclo 2 (visual):** `--section-gap` reduzido para `clamp(2rem, 3.5vw, 3rem)`, `mt-6`→`mt-4` e sem padding no último bloco; seções mais próximas com respiro interno intacto.
- **Ciclo 2 (cards):** glow radial segue `--mx/--my` via rAF e inclinação de até 6° no wrapper interno; reset suave em 240ms, desligado em reduced-motion e pointer coarse.
- **Ciclo 2 (busca):** barra sticky compacta em `md+` ao grudar (input 40px, chips 32px, `py-2`, contador `sr-only`, borda/sombra), com transições de 180ms; mobile inalterado.
- **Robustez (ciclo 2):** busca atualiza estado direto no scroll com throttle de 80ms (sem rAF), funcionando em aba em segundo plano; resize e carga inicial preservados.
- **Robustez (ciclo 2):** tilt/glow escrevem direto no `pointermove` com deduplicação; reset transiciona via `.subject-card-tilt-settle`; reduced-motion e pointer coarse seguem desativando.
- **Falta:** domínio público definitivo (definir `NEXT_PUBLIC_SITE_URL`); auditoria axe/Lighthouse formal pelo QA.
- **Riscos:** `npm audit` mantém 2 avisos no postcss interno do Next 15 (correção exigiria Next 16); com URL local, canonical/OG apontam para `localhost:3000` até configurar o domínio.
- **Arquivos:** `lib/site.ts`, `app/{robots,sitemap,not-found,layout,page}.tsx`, `app/{humanas,exatas,naturezas,outros}/page.tsx`, `components/stub/{area-page,area-stub}.tsx`, `components/hub/{subject-card,area-section,empty-state}.tsx`, `app/globals.css`, `package.json`.

## Ciclo 3 — ferramentas de Matemática Financeira

- **Rota dedicada:** `/exatas/matematica-financeira/` (estática, 9,07 kB / 115 kB first load). `Subject.href` opcional faz o card do hub apontar para ela; os demais seguem no stub `/{area}/?materia=slug`.
- **8 ferramentas:** juros simples, juros compostos, comparador com gráfico SVG, porcentagem (3 modos), taxas equivalentes, juro real, financiamento Price/SAC com tabela e meta de poupança (2 modos).
- **Cálculo:** `lib/finance.ts` puro (sem React); aceita “1.234,56” e “1234.56”; resultados recalculam a cada tecla, sem botão.
- **Acessibilidade:** labels associados, erros com `aria-invalid`/`aria-describedby`, resultado primário em `role="status"`, `aria-pressed` nos segmentados, tabelas com `caption` e `th scope`, SVG com `role="img"` e descrição.
- **Layout:** grade de 2 colunas em `lg`, cards de largura total para comparador/financiamento/meta; menu de ferramentas sticky sob o header com rolagem horizontal e fade; `scroll-mt-32` para os anchors não ficarem sob as barras.
- **Tokens:** `--danger` e cor `danger` adicionadas; `.tool-chip` e `.no-scrollbar` no `globals.css`. Sem novas dependências.

## Ciclo 4 — História por tópicos

- **Rota de índice:** `/humanas/historia/` (9,2 kB / 116 kB first load) reusa a linguagem da home: hero com breadcrumb, cards 1:1, grid de 4 colunas em `xl`.
- **Dados:** `lib/historia.ts` concentra 5 blocos (`antiguidade-medievo`, `modernidade-revolucoes`, `brasil-colonia-imperio`, `brasil-republica`, `mundo-contemporaneo`) e 41 tópicos com `year` (1/2/3), ícone e descrição; helpers `allHistoryTopics`, `getHistoryTopic`, `getHistoryGroupOf`.
- **Rotas de tópico:** `/humanas/historia/[topico]/` com `generateStaticParams` + `dynamicParams = false` — 41 páginas estáticas; slug desconhecido cai no 404 do site. Cada página traz ano, bloco, descrição, bloco “Conteúdo em breve” e até 5 tópicos relacionados do mesmo bloco.
- **Interação:** cards de tópico reaproveitam tilt + glow do hub (`components/topics/topic-card.tsx`); filtro por ano sticky com `aria-pressed` e contagem em `role="status"` (Todos 41 · 1º ano 14 · 2º ano 13 · 3º ano 14, grupos sem resultado somem).
- **Acessibilidade:** o card não tem `aria-label` próprio; o nome acessível é o texto visível precedido de `sr-only` “Abrir tópico:” (D-020), eliminando `label-content-name-mismatch`. Rótulos de ano passaram de `text-text-faint` para `text-text-muted` (contraste ≥ 4,5:1). Lighthouse 100/100/100 no índice e na página de tópico.
- **SEO:** metadata/canonical/OG por tópico, 42 URLs de História no `sitemap.xml` (48 no total); hub já aponta para `/humanas/historia/` via `Subject.href`.
- **Arquivos:** `lib/historia.ts`, `components/topics/{topic-card,topic-icon,history-browser}.tsx`, `app/humanas/historia/page.tsx`, `app/humanas/historia/[topico]/page.tsx`, `app/sitemap.ts`, `lib/subjects.ts`.

## Ciclo 5 — tópicos das 17 matérias restantes

- **Sistema genérico:** `lib/topics/types.ts` (`Topic`, `TopicGroup`, `SubjectTopics`) + 17 arquivos de dados em `lib/topics/` + registro em `lib/topics/index.ts` com helpers de rota/sitemap. História permanece no módulo próprio já validado (D-019).
- **Rotas:** `app/[area]/[materia]/page.tsx` e `app/[area]/[materia]/[topico]/page.tsx` com `generateStaticParams` + `dynamicParams = false`. As rotas estáticas de História e Matemática Financeira têm precedência e não colidem.
- **Volume:** 257 tópicos novos em 17 matérias (13 a 17 por matéria, 3 blocos cada) + 41 de História = **298 páginas de tópico**; 19 páginas de matéria. Build: **328 páginas** estáticas.
- **Componentes reutilizáveis:** `components/topics/subject-page.tsx` (índice com breadcrumb, hero e CTA), `topic-page.tsx` (detalhe com bloco “Conteúdo em breve” e até 5 relacionados), `topic-browser.tsx` (filtro por ano só quando o dado existe) e `topic-card.tsx` agora com `year` opcional.
- **Hub:** as 19 matérias passaram a apontar para páginas próprias via `Subject.href`; nenhum card cai mais no stub `?materia=slug`.
- **Sitemap:** 322 URLs, sem duplicatas (dedupe por `Set`), incluindo todos os tópicos das 17 matérias.
- **Ícones:** `tools/gen-topic-icons.cjs` varre os dados e regenera `components/topics/topic-icon.tsx` — 126 ícones mapeados, todos existentes no `lucide-react`.
- **Acessibilidade:** mesmo padrão do ciclo 4 (nome acessível com `sr-only`, contraste ≥ 4,5:1, `aria-pressed` no filtro, contagem em `role="status"`). Lighthouse 100/100/100 em índice e página de tópico.
- **Verificado:** contagens por página conferidas no navegador (Filosofia 14, Matemática 16, Física 16, Inglês 15, Ed. Física 14, Projeto de Vida 13), filtro “2º ano” em Filosofia → 3 tópicos/1 bloco, 404 para matéria e tópico inexistentes, hub com 19 links corretos, sem erros de console e sem overflow horizontal.
- **Verificado no navegador:** simples 5.000×1,5%×12 = R$ 5.900; compostos 10.000×2%×12 = R$ 12.682,42; 1% a.m. = 12,6825% a.a.; 10% com 4% de inflação = 5,7692% real; Price 30.000/24 m = R$ 1.446,06 e SAC = R$ 1.610,00; sem erros de console e sem overflow horizontal.
