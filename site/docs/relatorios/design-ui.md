# Relatório — Design UI (v1)

**Feito:** tokens completos e fechados (cores hex, 4 acentos por área, Fraunces + Inter com fallback, escala tipográfica fluida, espaçamento 4 px + semânticos, raios, 6 sombras, durações/easings e springs); mapa Tailwind v3/v4; tabela de contraste com razões calculadas (17.6:1 principal, 8.3:1 corpo suave, ≥6.7:1 acentos) e pares proibidos; 9 componentes com classes Tailwind e estados default/hover/focus/active/disabled (header, hero, busca, chips, área-section, subject-card, badge, rodapé, estado vazio, botões); 4 famílias de animação (cascata 35/80 ms, hover magnético + glow, filtro com layout, feedback de clique) e regras de reduced-motion e performance.
**Falta:** validar razões de contraste no build (script de auditoria); produzir `public/og/home.png`; confirmar versão do Tailwind no scaffold (v3 usa `hover:` condicional via plugin/tema).
**Riscos:** `shadow-glow` e tints usam `color-mix` — exige navegadores modernos (fallback: `border-color` de acento fixo); glass do header pode pesar em mobile; 8 cards em "Outros" pedem grade de 2 colunas já em `sm`.
**Arquivos:** `docs/02-design-system.md`, `docs/design/ui.md`, `docs/relatorios/design-ui.md`.
