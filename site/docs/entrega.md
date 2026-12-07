# Entrega — "Tudo em um só lugar"

## O que é
Painel de acesso às matérias do ensino médio, com 19 matérias em 4 grupos (Humanas, Exatas, Naturezas, Outros), busca, filtro por área e páginas internas por matéria.

## Como rodar
```powershell
cd "<DIRETORIO_DO_PROJETO>"
npm.cmd install      # (npm.ps1 está bloqueado nesta máquina)
npm.cmd run dev      # http://localhost:3000
npm.cmd run build    # gera ./out (export estático)
node serve.mjs       # serve ./out em http://localhost:8080
```

## Estrutura
- `app/` — `/`, `/[area]/`, `/[area]/[materia]/` e `/[area]/[materia]/[topico]/`, 404, `robots.txt`, `sitemap.xml`
- `app/exatas/matematica-financeira/` — página de ferramentas (rota estática própria)
- `app/humanas/historia/` — índice e páginas de tópico de História
- `components/hub|layout|topics|tools|stub|ui` — componentes
- `lib/subjects.ts` — **fonte de verdade da home** (matérias, ícones, `href`)
- `lib/topics/` — **fonte de verdade dos tópicos** (17 matérias, 257 tópicos)
- `lib/historia.ts` — tópicos de História (41, com ano escolar)
- `lib/finance.ts` — cálculo financeiro puro
- `docs/` — escopo, design system, arquitetura, QA e relatórios

## Conteúdo atual
- **19 matérias** com página própria: 17 índices de tópicos (`/[area]/[materia]/`), Matemática Financeira (8 calculadoras) e História (41 tópicos).
- **298 páginas de tópico** estáticas, prontas para receber o conteúdo do banco de dados.
- Cards de tópico reutilizam o visual da home (tilt, glow, atalho de teclado/foco visível).
- Filtro por ano escolar quando a matéria tem série definida.

## Como alterar conteúdo
- Hub: editar `lib/subjects.ts` (nome, slug, descrição, ícone `lucide`, `href`).
- Matéria nova: criar `lib/topics/<slug>.ts` e registrar em `lib/topics/index.ts`; as rotas são geradas por `generateStaticParams`.
- Tópico novo: adicionar ao grupo correspondente; a rota e o sitemap são gerados no build.

## Como publicar
O build gera `out/` estático. Basta hospedar essa pasta (Netlify, Vercel, GitHub Pages, Nginx).
Definir `NEXT_PUBLIC_SITE_URL` com a URL final antes do build, para canonical/OG/sitemap corretos.

## Pendências
- **Domínio**: não definido; metadados usam `http://localhost:3000` por padrão.
- **Conteúdo dos tópicos**: páginas existem com placeholder estruturado; falta conectar a base de dados.
- **Textos reais**: aguardando material do cliente.
- **`npm run lint`**: removido; ESLint não está configurado.
