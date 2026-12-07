# 04 — Arquitetura (v1: hub)

## Rotas
- `/` — painel com 4 grupos de matérias, busca e filtro
- `/humanas`, `/exatas`, `/naturezas`, `/outros` — stubs "em breve" (SSG)
- `not-found` — 404 customizada

## Estrutura de pastas
```
app/
  layout.tsx            # shell, fontes, metadata
  page.tsx              # hub
  globals.css           # tokens Tailwind + base
  [area]/page.tsx       # stub por área
  not-found.tsx
components/
  hub/area-section.tsx  # seção de um grupo
  hub/subject-card.tsx  # botão/card de matéria
  hub/search-bar.tsx    # busca + filtro
  layout/header.tsx
  layout/footer.tsx
  motion/               # wrappers de animação (client)
  ui/                   # primitivos (badge, button)
lib/
  subjects.ts           # dados e tipos
  motion.ts             # variantes compartilhadas
public/                 # fontes/ícones estáticos
```

## Contrato de dados (`lib/subjects.ts`)
```ts
type Area = {
  id: "humanas" | "exatas" | "naturezas" | "outros";
  label: string;        // "Humanas"
  tagline: string;      // 1 linha
  accent: string;       // token de cor, ex. "violet"
  subjects: Subject[];
};
type Subject = {
  name: string;
  slug: string;         // kebab-case, único
  description: string;  // máx. 10 palavras
  icon: string;         // nome lucide, ex. "book-open"
};
```
`lib/subjects.ts` é a única fonte de verdade do conteúdo da home.

## Regras técnicas
- Next.js App Router + Tailwind; `output: "export"` no `next.config.ts` quando possível.
- Componentes interativos são `"use client"`; o resto server.
- Animação: `motion/react` para entrada/scroll/hover; CSS para foco e feedback imediato.
- Toda animação deve ser desativada com `prefers-reduced-motion`.
- Nenhuma chamada de rede, nenhum segredo, nenhuma API.
- Sem emojis como ícone; usar `lucide-react`.

## Donos por arquivo
- `lib/subjects.ts`, `app/page.tsx`: Líder de Front-end
- `components/hub/**`: dev-layout
- `app/globals.css`, `components/layout/**`: dev-responsividade
- `components/motion/**`, `lib/motion.ts`: dev-animacoes
- `app/[area]/page.tsx`, `not-found.tsx`: dev-layout
