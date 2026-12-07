# UI — componentes e microinterações (v1)

Fonte de tokens: `docs/02-design-system.md`. Copy: `docs/conteudo/copy-home.md`.
Escopo: home (painel). Stubs de área reaproveitam header/rodapé/botões.
Stack: Tailwind + `lucide-react` + `motion/react`. Sem outra dependência.

Convenções
- Ícones: `lucide-react`, `size={18}` em UI, `strokeWidth={1.75}`; 20 px no card.
- Todo interativo: `focus-visible:shadow-focus focus-visible:outline-none`.
- Transição padrão: `transition-[color,background-color,border-color,box-shadow,transform] duration-base ease-standard`.
- `hover` só com `@media (hover:hover)` (Tailwind `hover:` já é condicional em v4; em v3 usar `motion-safe` + classe utilitária).
- Container: `mx-auto w-full max-w-[72rem] px-[var(--gutter-x)]`.
- Área sempre com `data-area="humanas|exatas|naturezas|outros"` e `style={{ "--accent": ... }}` vindo de `lib/subjects.ts`.

---

## 1. Header

Anatomia: `<header>` sticky → container → marca (mark + wordmark) · badge de total · âncora "Buscar".

```html
<header class="sticky top-0 z-40 h-16 border-b border-line/70 bg-bg/70 backdrop-blur-xl">
  <div class="mx-auto flex h-full max-w-[72rem] items-center justify-between gap-4 px-[var(--gutter-x)]">
    <a href="/" class="group flex items-center gap-2.5 rounded-sm"> ... </a>
    <div class="flex items-center gap-3">
      <span class="hidden sm:inline-flex items-center gap-1.5 text-sm text-text-muted">19 matérias</span>
      <a href="#busca" class="...">Buscar</a>
    </div>
  </div>
</header>
```

Marca: mark `grid h-6 w-6 grid-cols-2 gap-0.5 rounded-xs` com 4 dots `h-2 w-2 rounded-full` nas cores
`bg-humanas/70`, `bg-exatas/70`, `bg-naturezas/70`, `bg-outros/70`; wordmark
`font-display text-[15px] font-semibold tracking-[-0.02em] text-text`.

| Estado | Aplicação |
|---|---|
| default | `bg-bg/70`, borda `border-line/70`, dots a 70% |
| hover | dots → 100% + `scale-105`, wordmark `text-text` (já) e `opacity-90` |
| focus-visible | `shadow-focus` no `<a>` (raio `rounded-sm`) |
| active | `scale-[0.98]` |
| scrolled (`>8px`) | `bg-bg/85`, `border-line`, `shadow-card` — transição `duration-base` |
| disabled | não se aplica |

Âncora "Buscar": `inline-flex h-9 items-center gap-1.5 rounded-sm border border-line-ui px-3 text-sm text-text-soft` ·
hover `border-line-ui bg-surface-2 text-text` · active `shadow-press` · focus `shadow-focus`.

---

## 2. Hero

```html
<section class="relative overflow-hidden pb-10 pt-16 md:pb-14 md:pt-24">
  <div aria-hidden class="pointer-events-none absolute inset-0"> <!-- orbes --> </div>
  <div class="relative mx-auto w-full max-w-[72rem] px-[var(--gutter-x)]">
    <p class="text-label uppercase text-text-muted">Ensino médio · painel de estudos</p>
    <h1 class="mt-4 max-w-[16ch] font-display text-display text-text">
      Tudo em um <em class="italic font-normal text-focus">só</em> lugar
    </h1>
    <p class="mt-5 max-w-[46ch] text-lead text-text-soft">As matérias do ensino médio, organizadas para você começar a estudar em segundos.</p>
    <p class="mt-2 text-sm text-text-muted">Escolha uma matéria. O resto é com você.</p>
  </div>
</section>
```

Orbes: 4 `div` circulares `h-64 w-64 rounded-full blur-[80px] opacity-[0.12]`
nas cores de acento, posicionados nos cantos, `-z-10`; nenhum interage com ponteiro.

| Estado | Comportamento |
|---|---|
| entrada | H1 `y:14 → 0`, `opacity 0→1`, `duration-hero`, `ease-out-expo`; label +0 ms, H1 +60 ms, subtítulo +120 ms, apoio +160 ms |
| hover | orbes fazem parallax de `6px` seguindo o cursor (`spring 300/30`), só em `pointer:fine` |
| reduced-motion | só `opacity`, `duration 0.01ms`, sem parallax |

---

## 3. Barra de busca + chips + contador

```html
<div id="busca" class="mx-auto w-full max-w-[72rem] px-[var(--gutter-x)]">
  <div class="relative">
    <Search class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
    <input type="search" placeholder="Buscar matéria" aria-label="Buscar matéria por nome"
      class="h-12 w-full rounded-md border border-line-ui bg-surface-2 pl-11 pr-11 text-body text-text
             placeholder:text-text-muted shadow-hair
             transition-[border-color,box-shadow,background-color] duration-base ease-standard" />
    <button type="button" aria-label="Limpar busca" class="..."> <X size={16} /> </button>
  </div>
  <div role="group" aria-label="Filtrar por área" class="mt-4 flex flex-wrap gap-2"> ...chips... </div>
  <p class="mt-4 text-sm text-text-muted" aria-live="polite">19 matérias</p>
</div>
```

Campo — estados

| Estado | Classes |
|---|---|
| default | `border-line-ui bg-surface-2 text-text` |
| hover | `border-text-muted/70 bg-surface-3` |
| focus | `border-focus bg-surface-3 shadow-focus` (anel 4 px com offset de 2 px) |
| active | igual a focus + `shadow-press` |
| preenchido | `text-text`; botão `X` visível (`opacity-100`, `pointer-events-auto`) |
| disabled | `border-line bg-surface text-text-faint cursor-not-allowed` (não usado na v1) |
| erro | não se aplica (busca sem validação) |

Botão limpar: `absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-sm text-text-muted`
· hover `bg-surface-3 text-text` · active `scale-95` · focus `shadow-focus` · oculto quando vazio (`opacity-0 pointer-events-none`, transição `duration-fast`).

Chips (5: Todas · Humanas · Exatas · Naturezas · Outros)

```html
<button aria-pressed="false"
  class="group inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-sm text-text-soft
         transition-[color,background-color,border-color,transform] duration-base ease-standard">
  <span class="h-1.5 w-1.5 rounded-full" style="background: var(--accent-soft)" /> Humanas
</button>
```

| Estado | Classes |
|---|---|
| default | `border-line bg-surface text-text-soft` + dot `bg-[var(--accent-soft)]` |
| hover | `border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-text` · dot `scale-110` |
| focus-visible | `shadow-focus` |
| active | `scale-[0.97]` |
| selecionado (`aria-pressed="true"`) | `border-[color-mix(in_srgb,var(--accent)_45%,transparent)] bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent-text)]` · dot `bg-[var(--accent-soft)]` |
| selecionado + hover | tint 22%, texto permanece `--accent-text` |
| disabled | `opacity-45 cursor-not-allowed` |
| chip "Todas" | usa `--accent: #C7D2FE` (neutro claro) |

Chips têm alvo de 36 px de altura com `py-2` no wrapper para ≥ 44 px de área clicável em touch.

Contador: `text-sm text-text-muted tabular-nums`; singular "1 matéria"; com filtro "4 matérias em Exatas".
Troca de número: `AnimatePresence mode="popLayout"`, `opacity 0→1` + `y:4→0`, `duration-fast`.

---

## 4. Área-section

```html
<section data-area="exatas" class="[--accent:#0EA5E9] [--accent-soft:#38BDF8] [--accent-text:#BAE6FD] [--accent-glow:rgba(14,165,233,0.35)]">
  <div class="mx-auto w-full max-w-[72rem] px-[var(--gutter-x)] py-[var(--section-gap)]">
    <div class="flex items-end justify-between gap-4 border-b border-line pb-4">
      <div class="flex items-start gap-3">
        <span aria-hidden class="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent-glow)]"></span>
        <div>
          <h2 class="font-display text-h2 text-text">Exatas</h2>
          <p class="mt-1 text-sm text-text-muted">Números, formas e lógica.</p>
        </div>
      </div>
      <Badge>4</Badge>
    </div>
    <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"> ...cards... </div>
  </div>
</section>
```

- Divisória com gradiente sutil: `bg-gradient-to-r from-line via-line to-transparent` (alternativa à borda sólida).
- `ml-[1.25rem]` no grid em `md+` para alinhar com o texto após o dot (opcional; manter alinhamento à esquerda do container por padrão).
- Estados: sem interação própria. Em `loading`, 4 skeletons `animate-pulse bg-surface-2` com `rounded-lg` e altura do card — sem shimmer colorido.

---

## 5. Subject-card

Botão que ocupa o card inteiro (não `<a>` decorado).

```html
<button type="button"
  class="group relative flex h-full min-h-[5.75rem] w-full items-start gap-3 overflow-hidden rounded-lg
         border border-line-strong bg-surface p-4 text-left shadow-card
         transition-[transform,border-color,box-shadow,background-color] duration-base ease-standard
         focus-visible:shadow-focus focus-visible:outline-none">
  <span aria-hidden class="grid h-10 w-10 shrink-0 place-items-center rounded-sm
        bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]
        text-[var(--accent-text)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--accent)_22%,transparent)]">
    <Landmark size={20} strokeWidth={1.75} />
  </span>
  <span class="min-w-0 flex-1">
    <span class="block text-h3 text-text">História</span>
    <span class="mt-1 block text-sm text-text-soft line-clamp-2">Do passado ao presente, com causas e consequências.</span>
  </span>
  <ArrowUpRight aria-hidden size={16}
    class="mt-1 shrink-0 text-text-muted transition-transform duration-base ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]" />
  <span aria-hidden class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-base ease-standard
        bg-[radial-gradient(220px_circle_at_var(--mx,50%)_var(--my,50%),var(--accent-glow),transparent_70%)] group-hover:opacity-60"></span>
</button>
```

| Estado | Efeito |
|---|---|
| default | `border-line-strong bg-surface shadow-card` |
| hover | `-translate-y-0.5 border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-surface-2 shadow-glow` · ícone-tile `bg` 18% e `scale-105` |
| focus-visible | `shadow-focus` + ícone-tile em 18% |
| active | `translate-y-0 scale-[0.985] shadow-press` (feedback de clique) |
| disabled ("em breve" interno) | `opacity-50 cursor-not-allowed` sem transform/glow |
| clique confirmado | rótulo troca por "Abrindo {matéria}…" com crossfade `duration-fast`; anel de acento `opacity 0.35 → 0` em 320 ms |

Card com destaque (primeiro de cada seção, opcional): `bg-gradient-to-br from-surface-2 to-surface` + hairline de acento no topo (2 px).

---

## 6. Badge de contagem

```html
<span class="inline-flex h-6 min-w-6 items-center justify-center gap-1 rounded-full px-2
  bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-[var(--accent-text)]
  ring-1 ring-inset ring-[color-mix(in_srgb,var(--accent)_22%,transparent)]
  text-xs font-semibold tabular-nums">4</span>
```

| Estado | Regra |
|---|---|
| default | estático |
| mudança de valor | `scale 1 → 1.06 → 1`, `ease-snap`, 240 ms |
| hover/focus | nenhum (não interativo) |
| neutral (contador global) | `--accent: #C7D2FE` |
| disabled | não se aplica |

Altura 24 px é decorativa; nunca é alvo de toque isolado.

---

## 7. Botões (primitivos usados em hero/stub/estado vazio)

| Variante | Classes | Hover | Active | Disabled |
|---|---|---|---|---|
| Primário | `inline-flex h-11 items-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair` | `bg-[#E2E6EF]` | `scale-[0.98] shadow-press` | `opacity-40 cursor-not-allowed` |
| Secundário | `h-11 rounded-md border border-line-ui bg-transparent px-4 text-sm text-text` | `bg-surface-2` | `scale-[0.98]` | `opacity-40` |
| Ghost | `h-11 rounded-md px-3 text-sm text-text-soft` | `bg-surface-2 text-text` | `scale-[0.98]` | `opacity-40` |

Todos: `focus-visible:shadow-focus focus-visible:outline-none`, transição `duration-base ease-standard`.
Ícone opcional com `gap-2`; nenhum botão usa preenchimento de acento com texto claro (contraste).

---

## 8. Estado vazio

```html
<div class="rounded-xl border border-dashed border-line-strong bg-surface/60 p-8 text-center">
  <SearchX class="mx-auto text-text-muted" size={24} strokeWidth={1.5} />
  <p class="mt-3 text-body text-text-soft">Nada por aqui com esse termo. Tente outro nome ou limpe o filtro.</p>
  <button class="mt-5 ...secundário...">Limpar busca</button>
</div>
```

Entrada: `opacity 0→1` + `y:8→0`, `duration-enter`, `ease-out-expo`. Sem loop, sem bounce.

---

## 9. Rodapé

```html
<footer class="border-t border-line bg-deep">
  <div class="mx-auto flex w-full max-w-[72rem] flex-col gap-1.5 px-[var(--gutter-x)] py-10 text-sm text-text-muted sm:flex-row sm:items-center sm:justify-between">
    <p class="text-text-soft">Tudo em um só lugar — um painel de estudos para o ensino médio.</p>
    <p>Conteúdo de exemplo nesta versão.</p>
  </div>
</footer>
```

Linha superior com gradiente de acento discreto: `h-px bg-gradient-to-r from-transparent via-humanas/40 to-transparent` (decorativa, `aria-hidden`).
Estados: apenas `hover` em eventual link (nenhum na v1). Foco aplicável a links futuros.

---

## 10. Especificação de animações

### 10.1 Entrada em cascata
- Seções: `opacity 0→1`, `y 16→0`, `duration-enter`, `ease-out-expo`, `stagger 80ms` (via `whileInView`, `viewport={{ once:true, margin:"-80px" }}`).
- Cards dentro da seção: `stagger 35ms`, teto de 6 itens; restantes entram no último passo.
- Hero é excluído do `whileInView` (entra no mount, `duration-hero`).
- Nunca animar `height`, `filter` ou `background` na entrada.

### 10.2 Hover magnético + glow
- `pointermove` no card → `translateX/Y` de até `3px` (`(x-0.5)*6`) e `rotate` de até `0.6deg`; `spring(300, 30)`.
- Variáveis `--mx`/`--my` (em `%`) alimentam o radial-gradient de acento (`opacity 0 → 0.6`).
- Ícone-tile: `scale 1 → 1.05`; seta: `+2px` diagonal. Tudo em `transform`.
- Só em `(hover:hover) and (pointer:fine)`; em touch, o card usa apenas `active`.

### 10.3 Transição de filtro
- Grade com `layout` do motion (`spring 260/28`) + `AnimatePresence mode="popLayout"`.
- Saída: `opacity 1→0`, `scale 1→0.98`, `duration-fast`; entrada: `opacity 0→1`, `y:8→0`, `duration-base`, `delay 40ms`.
- Contador atualiza com crossfade de 120 ms e `aria-live="polite"`.
- Altura da grade anima em `duration-slow`/`ease-in-out-soft` (única exceção permitida a `height`).
- Filtro "Todas" restaura a ordem original sem animar cor de todos os cards ao mesmo tempo.

### 10.4 Feedback de clique
1. `pointerdown`: `scale 0.985`, `duration-fast`.
2. `pointerup`: retorna com `spring(300, 30)` e dispara pulso de acento (`box-shadow` de `0 0 0 0 var(--accent-glow)` → `0 0 0 12px transparente`, 320 ms).
3. Rótulo do card troca para "Abrindo {matéria}…" via `AnimatePresence` (crossfade 120 ms, sem mover o layout → largura reservada).
4. Navegação ocorre em até 180 ms; se a rota stub carregar, o card permanece no estado "abrindo".

### 10.5 Reduced motion
`@media (prefers-reduced-motion: reduce)`: `animation-duration/none`, `transition-duration: 0.01ms`,
sem `translate`, `scale`, `rotate`, `blur` ou parallax; manter apenas `opacity` (≤ 120 ms).
`useReducedMotion()` do motion define `initial={false}` nas entradas e desliga o magnético.

### 10.6 Orçamento de performance
Animar só `transform` e `opacity`; `will-change: transform` apenas durante hover (remover no `pointerleave`);
sem `backdrop-filter` além do header; `blur` dos orbes é estático e `contain: paint` na seção.
