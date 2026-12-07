# 02 — Design system (v1 · hub de estudos)

Status: **pronto para implementação** (tokens fechados, sem TBD).
Direção: base escura sofisticada (tinta azul-noite), superfícies em camadas, 1 acento por área,
display serifado + texto sans, movimento discreto e preciso.

Dependências permitidas: **Tailwind CSS · lucide-react · motion**. Nada além.

---

## 1. Tokens

### 1.1 Cores de base

| Token Tailwind | CSS var | Hex | Uso |
|---|---|---|---|
| `bg-bg` | `--bg` | `#0B0D12` | fundo da página |
| `bg-deep` | `--bg-deep` | `#07080C` | rodapé, faixas profundas |
| `bg-surface` | `--surface` | `#12151C` | card, seção |
| `bg-surface-2` | `--surface-2` | `#171B24` | card hover, chip inativo |
| `bg-surface-3` | `--surface-3` | `#1E232E` | chip ativo, campo de busca |
| `bg-overlay` | `--overlay` | `rgba(7,8,12,0.72)` | header com blur, scrim |

| Token | CSS var | Hex | Uso |
|---|---|---|---|
| `border-line` | `--line` | `#262B36` | divisórias decorativas |
| `border-line-strong` | `--line-strong` | `#3A4152` | borda de card (decorativa) |
| `border-line-ui` | `--line-ui` | `#6B7484` | borda de controle que exige 3:1 |

### 1.2 Texto

| Token | CSS var | Hex | Uso |
|---|---|---|---|
| `text-text` | `--text` | `#F2F4F8` | títulos e texto principal |
| `text-text-soft` | `--text-soft` | `#A7AFBF` | subtítulo, descrição |
| `text-text-muted` | `--text-muted` | `#8A93A6` | apoio, metadados |
| `text-text-faint` | `--text-faint` | `#5C6474` | **só** disabled/decorativo |
| `text-inverse` | `--inverse` | `#0B0D12` | texto sobre superfície clara |
| `text-focus` | `--focus` | `#C7D2FE` | anel de foco e realce neutro |

### 1.3 Acentos por área

Cada seção recebe `data-area` e herda 4 variáveis. Nenhuma cor fora desta tabela.

| Área | `--accent` | `--accent-soft` | `--accent-text` | `--accent-glow` |
|---|---|---|---|---|
| Humanas | `#8B5CF6` | `#A78BFA` | `#C4B5FD` | `rgba(139,92,246,0.35)` |
| Exatas | `#0EA5E9` | `#38BDF8` | `#BAE6FD` | `rgba(14,165,233,0.35)` |
| Naturezas | `#10B981` | `#34D399` | `#A7F3D0` | `rgba(16,185,129,0.32)` |
| Outros | `#F59E0B` | `#FBBF24` | `#FDE68A` | `rgba(245,158,11,0.30)` |

Regra de uso:
- `--accent-text` → texto/ícone sobre tint de acento (badge, chip ativo, ícone do card).
- `--accent-soft` → traço, underline, ícone em repouso.
- `--accent` → preenchimento de elementos **não textuais** (dot, barra, glow).
- **Nunca** texto branco sobre `--accent` (violet/amber ficam abaixo de 4.5:1).
  CTA primário usa superfície clara (`bg-text` + `text-inverse`).

Tints padrão (via `color-mix`, sem novas cores):
`12%` para fundo de chip/badge · `22%` para borda · `35%` para glow.

### 1.4 Tipografia

Google Fonts, carregadas com `next/font/google` (`display: swap`, `preload`).

| Papel | Família | Pesos | Fallback |
|---|---|---|---|
| Display | **Fraunces** | 400, 600 + itálico 400 | `Georgia, "Times New Roman", serif` |
| Texto/UI | **Inter** | 400, 500, 600 | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |

Escala (fluid com `clamp`, `tabular-nums` em números):

| Classe | Tamanho | Line-height | Tracking | Peso |
|---|---|---|---|---|
| `text-display` | `clamp(2.5rem, 1.55rem + 3.8vw, 4rem)` | `1.04` | `-0.03em` | Fraunces 600 |
| `text-h2` | `clamp(1.5rem, 1.2rem + 1.2vw, 2rem)` | `1.15` | `-0.02em` | Fraunces 600 |
| `text-h3` | `1.125rem` | `1.35` | `-0.01em` | Inter 600 |
| `text-lead` | `1.0625rem` | `1.65` | `0` | Inter 400 |
| `text-body` | `0.9375rem` | `1.6` | `0` | Inter 400 |
| `text-sm` | `0.8125rem` | `1.5` | `0.005em` | Inter 400 |
| `text-label` | `0.75rem` | `1.4` | `0.08em` (uppercase) | Inter 600 |
| `text-xs` | `0.75rem` | `1.4` | `0` | Inter 500 |

### 1.5 Espaçamento

Base 4 px: `0,1=4,2=8,3=12,4=16,5=20,6=24,8=32,10=40,12=48,16=64,20=80,24=96,32=128`.
Semânticos:

| Token | Valor | Uso |
|---|---|---|
| `--gutter-x` | `clamp(1rem, 4vw, 2.5rem)` | padding lateral |
| `--section-gap` | `clamp(2.5rem, 6vw, 4.5rem)` | entre seções de área |
| `--stack-sm` / `md` / `lg` | `0.5rem` / `1rem` / `1.5rem` | ritmo interno |
| `--container` | `72rem` (1152 px) | largura máxima |
| `--grid-gap` | `0.75rem` → `1rem` (md+) | grade de cards |
| altura mín. de card | `5.75rem` (92 px) · alvo de toque ≥ 44 px | cards/botões |

### 1.6 Raios

| Token | Valor | Uso |
|---|---|---|
| `rounded-xs` | `6px` | tag minúscula |
| `rounded-sm` | `10px` | chip, botão pequeno |
| `rounded-md` | `12px` | campo de busca |
| `rounded-lg` | `14px` | subject-card, badge |
| `rounded-xl` | `20px` | bloco/seção |
| `rounded-2xl` | `28px` | painel do hero |
| `rounded-full` | `999px` | dot, pill |

### 1.7 Sombras

Tema escuro = sombra preta em camadas + hairline clara interna.

| Token | Valor |
|---|---|
| `shadow-hair` | `inset 0 1px 0 rgba(255,255,255,0.04)` |
| `shadow-card` | `inset 0 1px 0 rgba(255,255,255,0.04), 0 4px 12px -6px rgba(0,0,0,0.55), 0 16px 32px -24px rgba(0,0,0,0.75)` |
| `shadow-lift` | `inset 0 1px 0 rgba(255,255,255,0.06), 0 20px 44px -22px rgba(0,0,0,0.85)` |
| `shadow-glow` | `0 0 0 1px color-mix(in srgb, var(--accent) 26%, transparent), 0 18px 44px -18px var(--accent-glow)` |
| `shadow-focus` | `0 0 0 2px var(--bg), 0 0 0 4px var(--focus)` |
| `shadow-press` | `inset 0 2px 6px rgba(0,0,0,0.45)` |

### 1.8 Motion

| Token | Valor | Uso |
|---|---|---|
| `duration-fast` | `120ms` | feedback de clique, troca de rótulo |
| `duration-base` | `180ms` | hover, foco, cor |
| `duration-slow` | `240ms` | filtro, altura, expansão |
| `duration-enter` | `320ms` | entrada de card |
| `duration-hero` | `560ms` | entrada do hero |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | cor, opacidade |
| `ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | entrada, deslocamento |
| `ease-in-out-soft` | `cubic-bezier(0.65, 0, 0.35, 1)` | layout, altura |
| `ease-snap` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | pop de badge (escala ≤ 1.06) |
| spring hover | `stiffness 300 · damping 30 · mass 0.9` | hover magnético |
| spring layout | `stiffness 260 · damping 28 · mass 0.9` | reordenação de cards |

Stagger: `40ms` por item, teto de `6` itens (resto entra junto). Deslocamento de entrada: `12px`.

### 1.9 Tailwind (config)

```ts
theme: { extend: {
  colors: {
    bg: "#0B0D12", deep: "#07080C",
    surface: { DEFAULT: "#12151C", 2: "#171B24", 3: "#1E232E" },
    line: { DEFAULT: "#262B36", strong: "#3A4152", ui: "#6B7484" },
    text: { DEFAULT: "#F2F4F8", soft: "#A7AFBF", muted: "#8A93A6", faint: "#5C6474" },
    inverse: "#0B0D12", focus: "#C7D2FE",
    humanas: "#8B5CF6", exatas: "#0EA5E9", naturezas: "#10B981", outros: "#F59E0B",
  },
  fontFamily: { display: ["var(--font-fraunces)", "Georgia", "serif"], sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
  fontSize: { display: ["clamp(2.5rem,1.55rem+3.8vw,4rem)", { lineHeight: "1.04", letterSpacing: "-0.03em", fontWeight: "600" }], /* + h2,h3,lead,body,sm,label,xs */ },
  borderRadius: { xs: "6px", sm: "10px", md: "12px", lg: "14px", xl: "20px", "2xl": "28px" },
  boxShadow: { hair: "...", card: "...", lift: "...", glow: "...", focus: "...", press: "..." },
  transitionDuration: { fast: "120ms", base: "180ms", slow: "240ms", enter: "320ms", hero: "560ms" },
  transitionTimingFunction: { standard: "cubic-bezier(0.2,0,0,1)", "out-expo": "cubic-bezier(0.16,1,0.3,1)", "in-out-soft": "cubic-bezier(0.65,0,0.35,1)", snap: "cubic-bezier(0.34,1.56,0.64,1)" },
}}
```

Tailwind v4: os mesmos nomes em `@theme` (`--color-surface-2`, `--shadow-card`, `--ease-out-expo`).

---

## 2. Contraste (WCAG 2.2 AA)

Pares **aprovados** (≥ 4.5:1 texto · ≥ 3:1 UI):

| Texto | Fundo | Razão |
|---|---|---|
| `#F2F4F8` | `#0B0D12` | **17.6:1** |
| `#F2F4F8` | `#12151C` | **16.6:1** |
| `#A7AFBF` | `#12151C` | **8.3:1** |
| `#A7AFBF` | `#171B24` | **7.8:1** |
| `#8A93A6` | `#0B0D12` | **6.3:1** |
| `#8A93A6` | `#12151C` | **5.9:1** |
| `#C4B5FD` (s/ tint violeta 12%) | `#211E36` | **8.7:1** |
| `#BAE6FD` (s/ tint sky 12%) | `#122635` | **11.7:1** |
| `#A7F3D0` (s/ tint emerald 12%) | `#122928` | **11.9:1** |
| `#FDE68A` (s/ tint amber 12%) | `#2D251A` | **12.1:1** |
| `#A78BFA` (ícone, UI) | `#12151C` | **6.7:1** |
| `#0B0D12` | `#F2F4F8` (CTA primário) | **17.6:1** |
| `#0B0D12` | `#E2E6EF` (CTA hover) | **15.4:1** |
| `#C7D2FE` (anel de foco) | `#12151C` | **12.2:1** |
| `#6B7484` (borda de campo) | `#12151C` | **3.9:1** |

**Reprovados / restritos**
- `#5C6474` em `#0B0D12` = **3.3:1** → só disabled e elementos decorativos (isentos).
- `#FFFFFF` sobre `#8B5CF6` = 4.2:1 e sobre `#F59E0B` = 2.2:1 → **proibido**; acento nunca recebe texto branco.
- `#262B36` é divisória decorativa (1.4:1) — nunca delimita controle.

Regras: texto ≥ 4.5:1 sempre; ícone/borda de controle ≥ 3:1; foco visível com `shadow-focus`, nunca `outline: none` sem substituto; alvo ≥ 44×44 px.

---

## 3. Componentes

Especificação completa (anatomia, classes, estados, motion) em **`docs/design/ui.md`**.
Resumo:

| Componente | Arquivo | Papel |
|---|---|---|
| Header | `components/layout/header.tsx` | marca, contagem, âncora de busca |
| Hero | `app/page.tsx` | H1, subtítulo, apoio, orbes de acento |
| Search bar | `components/hub/search-bar.tsx` | busca + limpar + contador |
| Chips de filtro | `components/hub/search-bar.tsx` | Todas + 4 áreas, `aria-pressed` |
| Área-section | `components/hub/area-section.tsx` | cabeçalho de grupo + grade |
| Subject-card | `components/hub/subject-card.tsx` | botão de matéria |
| Badge de contagem | `components/ui/badge.tsx` | contagem por grupo/resultado |
| Rodapé | `components/layout/footer.tsx` | 2 linhas, sem links sociais |
| Estado vazio | `components/hub/search-bar.tsx` | sem resultado + limpar |

## 4. Acessibilidade

WCAG 2.2 AA. Detalhamento em `docs/design/a11y.md` (outro dono). Aqui ficam fixados:
contraste (tabela acima), foco sempre visível, alvo ≥ 44 px, `prefers-reduced-motion`
desliga transform/blur e reduz duração a `0.01ms` mantendo apenas opacidade.
