# UX — Fluxos e wireframes (v1: hub)

Fonte: `00-visao-geral.md`, `03-decisoes.md`, `04-arquitetura.md`, `conteudo/mapa-materias.md`, `conteudo/copy-home.md`.
Escopo: home (painel) + stubs por área. Sem artigos (v2). Sem backend.

## 1. Princípios de uso

1. **Segundos até estudar.** A busca é o caminho mais curto: foco → digitar → 1 clique.
2. **Sem beco sem saída.** Toda tela tem saída explícita (voltar ao painel) e nunca mostra página em branco.
3. **Escaneável, não decorativo.** 4 grupos fixos, ordem alfabética dentro do grupo (D-012).
4. **Um clique, um feedback.** Todo card responde em ≤100 ms com "Abrindo {matéria}…".
5. **Navegação por teclado equivalente ao mouse.** Ordem de tabulação = ordem de leitura.

---

## 2. Tela 1 — Home (`/`)

**Objetivo:** dar entrada imediata às 19 matérias, com no máximo um filtro e uma busca.
**Ação primária:** escolher uma matéria (clique/tap/Enter no card).
**Ação secundária:** buscar ou filtrar por área.

### 2.1 Wireframe em blocos (topo → base)

```
┌──────────────────────────────────────────────────────────────┐
│ [BLOCO A] HEADER                                             │
│  Logo/nome "Tudo em um só lugar"        (nada mais)          │
├──────────────────────────────────────────────────────────────┤
│ [BLOCO B] HERO                                               │
│  H1  Tudo em um só lugar                                     │
│  Sub  As matérias do ensino médio, organizadas para você     │
│       começar a estudar em segundos.                         │
│  Apoio (1 linha, opcional) Escolha uma matéria...            │
├──────────────────────────────────────────────────────────────┤
│ [BLOCO C] BUSCA + FILTROS  (sticky ao rolar)                 │
│  ┌─────────────────────────────┐  [Limpar busca]            │
│  │ 🔍 Buscar matéria           │                            │
│  └─────────────────────────────┘                            │
│  Filtrar por área:                                           │
│  (Todas) (Humanas) (Exatas) (Naturezas) (Outros)            │
│  Contador: "19 matérias"  /  "4 matérias em Humanas"        │
├──────────────────────────────────────────────────────────────┤
│ [BLOCO D] SEÇÕES DE GRUPO (4) — ordem fixa                   │
│  ┌ D1 — Humanas · "Sociedade, tempo e espaço." ────────────┐ │
│  │ [História] [Geografia] [Filosofia] [Sociologia]        │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌ D2 — Exatas · "Números, formas e lógica." ──────────────┐ │
│  │ [Matemática] [Geometria] [Estatística] [Mat. Financeira]│ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌ D3 — Naturezas · "Vida, matéria e fenômenos." ──────────┐ │
│  │ [Biologia] [Física] [Química]                          │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌ D4 — Outros · "Línguas, linguagens e corpo." ───────────┐ │
│  │ [Artes] [Ed. Física] [Espanhol] [Inglês]               │ │
│  │ [Literatura] [Português] [Projeto de Vida] [Redação]   │ │
│  └────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│ [BLOCO E] RODAPÉ                                             │
│  Tudo em um só lugar — um painel de estudos para o ensino    │
│  médio. · Conteúdo de exemplo nesta versão.                  │
└──────────────────────────────────────────────────────────────┘
```

### 2.2 Bloco A — Header

- **Conteúdo:** nome do site como texto (link para `/`, `aria-current="page"` na home).
- **Ação primária:** voltar ao topo/tela inicial.
- Sem menu, sem login, sem redes (D-006).

### 2.3 Bloco B — Hero

- **Conteúdo:** H1 "Tudo em um só lugar" + subtítulo; apoio opcional em 1 linha, cor secundária.
- **Ação primária:** nenhuma própria — o hero conduz o olho ao Bloco C.
- Altura contida: não deve empurrar a busca para fora da primeira dobra em 768 px+.

### 2.4 Bloco C — Busca + filtros

Componentes e copy exata de `copy-home.md`.

| Elemento | Comportamento |
|---|---|
| Campo de busca | `type="search"`, placeholder "Buscar matéria", rótulo acessível "Buscar matéria por nome" (visualmente oculto). Filtra a cada tecla (debounce curto, 150 ms), sem acento/caixa como diferencial. |
| Botão "Limpar busca" | Só aparece com campo preenchido OU filtro ≠ Todas. Limpa texto **e** volta o filtro para "Todas". |
| Chips de área | `Todas` (padrão), Humanas, Exatas, Naturezas, Outros. Grupo com `role="group"` + rótulo "Filtrar por área"; seleção única; `aria-pressed` (ou radios) — nunca só cor. |
| Contador | `aria-live="polite"`. Sem filtro: "{n} matérias" / "1 matéria". Com filtro: "{n} matérias em {grupo}". Com busca: "{n} matérias" + termo ecoado. |
| Sticky | Em 768 px+ o bloco inteiro gruda no topo ao rolar; em 320 px gruda só a linha da busca (ver §2.9). |

**Regra combinada (busca E filtro):**

1. Base = 19 matérias de `lib/subjects.ts` na ordem fixa de grupos + alfabética dentro do grupo.
2. Aplicar **filtro de área** primeiro (reduz o universo).
3. Aplicar **busca** sobre o resultado: casa com `name` e `description`, normalizados (sem acento, minúsculas, trim).
4. Seções sem nenhuma matéria resultante **desaparecem** (não ficam com cabeçalho vazio), preservando a ordem Humanas → Exatas → Naturezas → Outros.
5. Contador sempre reflete o resultado final da combinação.
6. Limpar = estado inicial (19 matérias, chip "Todas", campo vazio, foco de volta no campo).

### 2.5 Bloco D — Seções de grupo

**Objetivo da seção:** agrupar matérias com contexto de 1 linha e permitir escolher uma.

- **Conteúdo:** rótulo do grupo (H2) + descrição curta (1 linha) + grade de cards.
- **Ação primária:** abrir uma matéria pelo card.
- **Card (`subject-card`)**: ícone lucide, nome (peso forte), descrição ≤10 palavras, ação implícita "Abrir matéria"; wrapper é um `<a>`/botão com rótulo acessível `Abrir matéria de {matéria}` e alvo ≥44×44 px.
- Contagem por grupo: Humanas 4, Exatas 4, Naturezas 3, Outros 8 (Outros ocupa 2 linhas no desktop).

### 2.6 Bloco E — Rodapé

- Duas linhas de texto, sem links institucionais obrigatórios.
- Único link opcional: voltar ao topo (âncora), rotulado.
- Sem newsletter, sem preços, sem redes.

### 2.7 Estado vazio e erro

| Estado | Quando | O que aparece | Ação primária |
|---|---|---|---|
| Busca sem resultado | busca e/ou filtro retornam 0 | Ilustração/ícone discreto + "Nada por aqui com esse termo. Tente outro nome ou limpe o filtro." + chip "Limpar busca" e chip "Ver todas as matérias" | Limpar busca |
| Grupo vazio (defensivo) | seção sem itens | Cabeçalho do grupo + "Nenhuma matéria neste grupo por enquanto." (não deve ocorrer) | — |
| Erro de carregamento | falha de JS/consulta local | Texto curto "Não foi possível carregar as matérias. Recarregue a página." + botão "Tentar de novo" | Recarregar |
| 404 | rota inexistente | "Página não encontrada" + link "Voltar ao painel" | Voltar ao painel |

Ao entrar no estado vazio: contador mostra "0 matérias"; foco permanece no campo de busca (não roubar o foco para a mensagem); mensagem anunciada por `aria-live`.

### 2.8 Interações e microfeedback

- **Hover (ponteiro fino):** card eleva 2–4 px, borda acento do grupo, ícone desloca 2 px; 120–160 ms; desligado em toque (`@media (hover: hover)`).
- **Foco por teclado:** anel visível 2 px + offset, nunca removido; estado de foco ≠ hover (sobreposição permitida mas anel sempre presente). Foco em card = mesmo realce do hover.
- **Chip:** hover muda fundo; selecionado tem preenchimento + `aria-pressed="true"`; foco visível.
- **Clique/Enter no card:** 1) estado `pressed` imediato (escala 0.98, 90 ms); 2) texto do card troca para "Abrindo {matéria}…" com spinner/ícone curto e `aria-live` no container; 3) após ~300 ms navega para o stub da área (`/humanas`, `/exatas`, `/naturezas`, `/outros` — D-011); 4) se a navegação falhar, o texto volta ao nome e aparece toast discreto "Não foi possível abrir. Tente de novo."
- **Transição para stub:** fade/slide de 200–250 ms na entrada do conteúdo; o stub já renderiza com `scroll` no topo. Toda animação desativada com `prefers-reduced-motion` (D-013).
- **Digitação:** resultados atualizam sem recarregar; evitar `layout` brusco — os cards saem/entram com opacidade, seções colapsam suavemente.
- **Sem hover-only:** nenhuma informação depende de hover.

### 2.9 Responsivo

| Breakpoint | Grade de cards | Header/hero | Busca + filtros | Notas |
|---|---|---|---|---|
| **320 px (mobile)** | 1 coluna, cards full-width | Nome pequeno; H1 em 2 linhas; subtítulo 2–3 linhas | Busca full-width; chips em scroll horizontal com fade nas bordas; só a linha da busca fica sticky (evita cobrir 40% da tela) | Alvo ≥44 px; rodapé empilhado; contador abaixo dos chips |
| **768 px (tablet)** | 2 colunas | Hero compacto; H1 1–2 linhas | Busca + chips na mesma faixa, chips quebram linha | Bloco sticky inteiro; contador à direita dos chips |
| **1280 px (desktop)** | 4 colunas (3 em Naturezas) | Hero centralizado, largura máx. ~72ch | Busca ~480 px + chips à direita; contador abaixo | Conteúdo centralizado, máx. ~1200 px; "Outros" em 2 linhas de 4 |

Regras transversais: nada de scroll horizontal na página; tipografia fluida (`clamp`); sem hover em touch; contraste e foco conforme `a11y.md`.

### 2.10 Hierarquia de leitura

1. H1 "Tudo em um só lugar"
2. Subtítulo
3. Campo de busca (o elemento mais evidente da dobra)
4. Chips de área + contador
5. Rótulos dos grupos (H2) com descrição
6. Cards: nome → descrição → ícone
7. Rodapé

Visual: busca e cards competem por atenção, mas o H1 nunca é maior que o necessário para ofuscar a busca.

### 2.11 Ordem de tabulação (home)

1. Link do nome no header (→ `/`)
2. Campo de busca
3. Botão "Limpar busca" (quando visível)
4. Chips: Todas → Humanas → Exatas → Naturezas → Outros
5. Cards na ordem renderizada: Humanas (História, Geografia, Filosofia, Sociologia) → Exatas (Estatística, Geometria, Matemática, Matemática Financeira) → Naturezas (Biologia, Física, Química) → Outros (Artes, Educação Física, Espanhol, Inglês, Literatura, Português, Projeto de Vida, Redação)
6. Link "Voltar ao topo" no rodapé

Skip link "Pular para as matérias" (primeiro tab, oculto até foco) salta direto ao Bloco D. Elementos filtrados/ocultos não são focáveis. Foco nunca é preso; `Esc` no campo limpa a busca.

---

## 3. Tela 2 — Stub de área (`/{area}`)

**Objetivo:** confirmar que o clique funcionou e orientar o retorno, sem prometer conteúdo inexistente.
**Ação primária:** voltar ao painel.
**Ação secundária:** ver as matérias do grupo (âncora na home).

### 3.1 Wireframe

```
┌──────────────────────────────────────────────────────────────┐
│ HEADER  ← Voltar ao painel        (nome do site)            │
├──────────────────────────────────────────────────────────────┤
│ [badge do grupo: Humanas]                                    │
│ H1  {Matéria}                                                │
│ Texto: Esta matéria chega na próxima versão.                 │
│ (1 linha de contexto do grupo: "Sociedade, tempo e espaço.") │
│                                                              │
│ [ Botão: Voltar ao painel ]   [ Link: Ver outras matérias de │
│                                  Humanas ]                   │
├──────────────────────────────────────────────────────────────┤
│ RODAPÉ (igual à home)                                        │
└──────────────────────────────────────────────────────────────┘
```

- **Conteúdo:** badge da área com cor de acento, H1 com o nome da matéria clicada (via `?materia=` ou fallback para o rótulo do grupo), copy fixa "Esta matéria chega na próxima versão."
- **Ação primária:** "Voltar ao painel" → `/`.
- **Ação secundária:** "Ver outras matérias de {grupo}" → `/#{area}` com foco no H2 da seção.
- **Estados:** stub sem matéria identificada mostra o nome do grupo e o mesmo texto; nunca 404.
- **Transição:** entrada com fade 200 ms; link de volta não bloqueia.

---

## 4. Fluxo completo

```
Home
 ├─ digita na busca ──► lista filtra (contador atualiza)
 ├─ escolhe chip ─────► lista filtra (seções vazias ocultas)
 ├─ 0 resultados ─────► estado vazio ──► "Limpar busca" ──► Home inicial
 ├─ clica card ───────► feedback "Abrindo {matéria}…"
 │                        └─► Stub /{area}
 │                              ├─ "Voltar ao painel" ──► Home (topo, foco no H1)
 │                              └─ "Ver outras matérias" ──► Home/#area
 └─ clica seção/grupo (se houver link no título) ──► mesma âncora
404 ──► "Voltar ao painel" ──► Home
```

Regras do fluxo:

- Voltar do stub restaura a home **no estado anterior** (busca/filtro preservados) quando possível; sem estado, topo com foco no H1.
- Botão "voltar" do navegador funciona em todos os passos (rotas reais, não modais).
- Nenhum caminho termina sem ação visível.

---

## 5. Checklist de aceite

- [ ] 5 blocos da home descritos com conteúdo e ação (A–E) — §2.
- [ ] Busca + filtro combinados, contador e estado vazio — §2.4, §2.7.
- [ ] Hover, foco, clique com "Abrindo {matéria}…" e transição — §2.8.
- [ ] 320 / 768 / 1280 descritos — §2.9.
- [ ] Hierarquia e ordem de tabulação completas — §2.10–2.11.
- [ ] Home → stub → voltar fechado — §3–§4.
- [ ] Copy alinhada a `conteudo/copy-home.md`; dados a `mapa-materias.md`.
