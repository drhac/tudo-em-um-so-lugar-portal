# Instruções de Handoff — Somente Design & Experiência Interativa (Para Outra IA)

> **Escopo exclusivo:** Você vai atuar **APENAS no design visual, microinterações, fluidez e experiência de uso (UI/UX)** do site em `site/`.
> **NÃO altere conteúdo pedagógico, textos das aulas, slugs, rotas, catálogos de obras ou lógica de busca.** Todo o conteúdo das **19 matérias** (346 rotas estáticas) já foi concluído, auditado e aprovado.

---

## 1. Pedido Exato do Usuário (Direção Criativa)

- **Objetivo:** Elevar o design do site para um patamar **ainda mais profissional, fluido, despojado e de extrema qualidade**, mantendo a **identidade base atual** (base escura sofisticada, superfícies em camadas, cores por área, tipografia Fraunces + Inter).
- **Sensação desejada:** **Interativo e com estímulos dopaminérgicos ao usar** — microinterações táteis e recompensadoras, resposta visual imediata ao passar o mouse/clicar/filtrar/mudar de página/completar leitura, ritmo fluido e envolvente, **sem** virar um site infantil, carnavalesco ou poluído.
- **Identidade preservada (inegociável):**
  - Base escura azul-noite (`#0B0D12`), superfícies em camadas (`#12151C`, `#171B24`, `#1E232E`), texto claro (`#F2F4F8`, `#A7AFBF`, `#8A93A6`).
  - Acentos exclusivos por área via `data-area`:
    - `humanas`: `#8B5CF6` / `#A78BFA` / `#C4B5FD`
    - `exatas`: `#0EA5E9` / `#38BDF8` / `#BAE6FD`
    - `naturezas`: `#10B981` / `#34D399` / `#A7F3D0`
    - `outros`: `#F59E0B` / `#FBBF24` / `#FDE68A`
  - Tipografia: **Fraunces** (display serifado) + **Inter** (texto e UI) via `next/font/google`.
  - Dependências permitidas (não instalar bibliotecas pesadas novas): **Tailwind CSS · `lucide-react` · `motion`** (já instaladas no `package.json`).
  - Acessibilidade **WCAG 2.2 AA** obrigatória: nunca texto branco sobre `--accent` (violeta/âmbar falham contraste), foco sempre visível (`shadow-focus`), alvo de toque ≥ 44×44 px, e respeitar `@media (prefers-reduced-motion: reduce)`.

---

## 2. Onde Você PODE Editar (Escopo Exclusivo de Design)

Edite **somente arquivos de estilo e apresentação visual** dentro de `site/`:

| Arquivo | Papel visual | Oportunidades de evolução (fluidez + estímulo dopaminérgico) |
|---|---|---|
| `app/globals.css` | Tokens CSS, animações, `.subject-card`, `.chip`, `.tool-chip`, glow e tilt | Aprimorar profundidade das superfícies (hairlines sutis, gradientes radiais suaves por `--accent`, spotlight seguindo o cursor nos cards, transições elásticas refinadas, barras de progresso e efeitos de estado ativo mais táteis) |
| `app/page.tsx` | Hero inicial e hub principal das 19 matérias | Refinar presença visual do Hero (atmosfera luminosa sutil, ritmo tipográfico, feedback visual ao buscar e filtrar) |
| `components/layout/header.tsx` e `footer.tsx` | Cabeçalho glassmorphism e rodapé | Polimento do blur/borda luminosa ao rolar, indicador de leitura ou navegação mais fluida |
| `components/hub/subject-card.tsx`, `area-section.tsx`, `search-bar.tsx`, `hub.tsx` | Cards das matérias, filtros de área e busca | Efeito spotlight/brilho acompanhando o mouse no card, micro-bounce satisfatório ao filtrar chips, transições suaves de entrada/saída |
| `components/topics/topic-card.tsx`, `topic-browser.tsx`, `subject-page.tsx`, `subject-search.tsx` | Páginas de matéria e grade de tópicos | Melhorar hierarquia visual dos grupos, hover/press dos cards de tópico e apresentação da barra de busca interna |
| `components/topics/lesson-reader.tsx` | **Leitor de aulas** (texto, tabelas, `Subtópicos deste tema`, paginação, modal `Créditos`) | **Alto impacto!** Barra de progresso de leitura no topo, transições suaves entre Página 1 → Página 2 (com feedback tátil/visual ao avançar ou concluir a aula), tabelas ainda mais elegantes e legíveis (especialmente mapas mentais de Redação e tabelas de 60 repertórios), destaque visual refinado para fórmulas, blocos `OBRA:` e painéis de subtópicos |
| `components/topics/literature-works-panel.tsx` | Painel interativo de obras PR (UEM, UEL, UFPR, UNIOESTE) em Literatura | **Preservar 100% da funcionalidade já aprovada** (filtro `Todas · UEM · UEL · UFPR · UNIOESTE`, badge de escola literária em cada obra, todos os autores recolhíveis inclusive 1 obra, botão `Expandir todas` / `Recolher todas`), aprimorando animação de abrir/fechar, chips e cards |
| `components/topics/topic-page.tsx` | Layout da página de aula (breadcrumbs, cabeçalho, relacionados, navegação anterior/próximo) | Melhorar acabamento visual e fluidez dos botões de navegação entre aulas (sem alterar o mapeamento de `lessons`!) |
| `components/intro/intro-overlay.tsx` | Abertura do livro animado | Manter a assinatura do livro animado; apenas polir fluidez se necessário |
| `components/tools/*` | Calculadoras de Matemática Financeira | Polimento visual mantendo toda a lógica matemática intacta |

---

## 3. O que Você NÃO PODE Alterar (Proibições Estritas)

1. **NÃO editar nenhum arquivo em `site/lib/topics/*`** (nem `*-content/`, nem `literature-works.ts`, nem `literature-uem-poems.ts`, nem `article-search-index.ts`, nem `topic-sequences.ts`, nem `redacao.ts`, etc.).
2. **NÃO quebrar o parser do `LessonReader`** (`components/topics/lesson-reader.tsx`): ele precisa continuar renderizando exatamente `#`, `##`, `###`, `**negrito**`, `[link](url)`, listas `- ` e `1. `, tabelas `|...|`, `Fórmula: ` e blocos `OBRA: ...\nResumo: ...` — além de manter o painel `Subtópicos deste tema` e o modal `Créditos`.
3. **NÃO remover nem quebrar funcionalidades aprovadas pelo usuário:**
   - Em `LiteratureWorksPanel`: filtro `Todas · UEM · UEL · UFPR · UNIOESTE`, badge da escola literária (`work.school`) em cada obra/poema, **todos** os grupos recolhíveis (incluindo obra única) e botão global `Expandir todas` / `Recolher todas`.
   - Atalhos de teclado, busca interna em cada matéria, paginação entre páginas da aula e navegação Próximo/Anterior.
4. **NÃO alterar `COBERTURA.md`** (todas as 19 matérias estão em 100% `Aula publicada`).
5. **NÃO instalar novas dependências de UI pesadas** — use apenas Tailwind CSS, CSS moderno, `lucide-react` e `motion`.

---

## 4. Ideias Concretas de Estímulos Dopaminérgicos (Sem Perder Elegância)

- **Barra de progresso de leitura + feedback de conclusão:** uma linha luminosa na cor `--accent` da área no topo da aula que acompanha a leitura e dá um micro-feedback visual satisfatório (ex.: selo discreto “Aula concluída” ou pulso luminoso suave salvo em `localStorage`) ao chegar à última página do `LessonReader`, mostrando progresso por matéria sem poluir a tela!
- **Spotlight magnético suave nos cards (`.subject-card` e `TopicCard`):** brilho radial sutil seguindo o ponteiro (`--mx`, `--my`) combinado ao tilt 3D existente e borda luminosa na cor da área (`--accent`).
- **Microtransições elásticas (`motion` / CSS spring):** transição fluida ao alternar páginas no `LessonReader`, ao filtrar chips em Literatura e na Home, e ao expandir/recolher grupos de obras (altura/opacidade suaves).
- **Tabelas de elite (Mapas Mentais e Banco de Repertórios):** cabeçalho com tint sutil da área, zebragem ultradiscreta, hover suave por linha e bordas arredondadas com scroll horizontal elegante em telas menores.
- **Feedback tátil nos cliques:** `active:scale-[0.97]` consistente, pulso suave no chip ativo e indicadores claros de página atual/próxima aula.

---

## 5. Como Executar, Compilar e Validar (Windows PowerShell)

1. **Ler antes de começar:** `LEIA-PRIMEIRO.md`, `site/docs/02-design-system.md` e `GUIA-HANDOFF-IA.md`.
2. **Build obrigatório após alterações:**
   ```powershell
   cd site
   npm.cmd run build
   ```
   *(Sempre usar `npm.cmd`, nunca `npm`; deve finalizar com exit code `0`.)*
3. **Servidor local para inspeção visual:**
   ```powershell
   cd site
   node serve.mjs
   ```
   Acessar `http://localhost:8080/` (encerrar antes qualquer outra instância na porta 8080).
4. **Páginas obrigatórias para validar visualmente antes de entregar:**
   - Home: `http://localhost:8080/` (cards, busca, filtros de área, tilt/spotlight)
   - Literatura (filtro + recolher + escola literária): `http://localhost:8080/outros/literatura/poesia-romantica/`
   - Redação (mapas mentais + 60 repertórios): `http://localhost:8080/outros/redacao/redacao-uem/` e `http://localhost:8080/outros/redacao/banco-de-repertorios/`
   - Outra área (verificar mudança automática de cor `--accent`!): `http://localhost:8080/exatas/matematica/` e `http://localhost:8080/naturezas/biologia/`
   - Conferir **0 erros no console JS**, contraste WCAG AA e funcionamento de `prefers-reduced-motion`.
5. **Registrar a decisão de design** ao final em `site/docs/03-decisoes.md` (próxima entrada: `D-031` — as evoluções `D-028`, `D-029` e `D-030` já foram implementadas, incluindo o laboratório 2D/3D interativo de Geometria em `solid-3d.tsx` e `geometry-visual.tsx`).
