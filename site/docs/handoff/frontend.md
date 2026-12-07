# Handoff — frontend

Atualizado: 2026-11-09 16:20 · branch master · commit 71e97f1

## Estado atual
Ciclo 5 concluido: 17 materias com indice de topicos (257 topicos) em lib/topics, rotas /[area]/[materia]/ e /[area]/[materia]/[topico]/ estaticas. Total: 19 materias, 298 paginas de topico, 328 paginas no build. Lighthouse 100/100/100. Commit 71e97f1.

## O que foi feito
 app/[area]/[materia]/[topico]/page.tsx |  29 ++++
 app/[area]/[materia]/page.tsx          |  29 ++++
 app/sitemap.ts                         |  12 +-
 components/topics/subject-page.tsx     | 131 ++++++++++++++++++
 components/topics/topic-browser.tsx    | 121 ++++++++++++++++
 components/topics/topic-card.tsx       |  13 +-
 components/topics/topic-icon.tsx       | 243 +++++++++++++++++++++++++++++----
 components/topics/topic-page.tsx       | 228 +++++++++++++++++++++++++++++++
 docs/00-visao-geral.md                 |  11 +-
 docs/03-decisoes.md                    |   3 +-
 docs/entrega.md                        |  31 +++--
 docs/relatorios/frontend.md            |  12 ++
 lib/subjects.ts                        |  17 +++
 lib/topics/artes.ts                    | 132 ++++++++++++++++++
 lib/topics/biologia.ts                 | 153 +++++++++++++++++++++
 lib/topics/educacao-fisica.ts          | 132 ++++++++++++++++++
 lib/topics/espanhol.ts                 | 139 +++++++++++++++++++
 lib/topics/estatistica.ts              | 125 +++++++++++++++++
 lib/topics/filosofia.ts                | 132 ++++++++++++++++++
 lib/topics/fisica.ts                   | 146 ++++++++++++++++++++
 lib/topics/geografia.ts                | 153 +++++++++++++++++++++
 lib/topics/geometria.ts                | 153 +++++++++++++++++++++
 lib/topics/index.ts                    |  99 ++++++++++++++
 lib/topics/ingles.ts                   | 139 +++++++++++++++++++
 lib/topics/literatura.ts               | 139 +++++++++++++++++++
 lib/topics/matematica.ts               | 146 ++++++++++++++++++++
 lib/topics/portugues.ts                | 146 ++++++++++++++++++++
 lib/topics/projeto-de-vida.ts          | 125 +++++++++++++++++
 lib/topics/quimica.ts                  | 153 +++++++++++++++++++++
 lib/topics/redacao.ts                  | 132 ++++++++++++++++++
 lib/topics/sociologia.ts               | 132 ++++++++++++++++++
 lib/topics/types.ts                    |  30 ++++
 tools/gen-topic-icons.cjs              |  50 +++++++
 33 files changed, 3386 insertions(+), 50 deletions(-)

## Últimos commits
```
71e97f1 feat: topicos das 17 materias restantes com rotas estaticas por materia e topico
7c8e6c8 docs: handoffs apos ciclo 4 (historia)
124055c feat: pagina de historia com 41 topicos e rotas estaticas por topico
33ca934 docs: handoffs apos ciclo 3
ece258f feat: pagina de matematica financeira com 8 ferramentas de calculo
```

## Próximo passo
Sem pendencia. Proximo passo e conectar o banco de dados para preencher as paginas de topico; a estrutura e o placeholder ja estao prontos.

## Não fazer
- Não reler a conversa anterior.
- Não reimplementar o que já está commitado.
- Não editar arquivos de outra área sem autorização do arquiteto.

## Como retomar
1. Ler docs/00-visao-geral.md, docs/01-plano.md, docs/03-decisoes.md.
2. Ler este handoff inteiro (máx. 40 linhas).
3. Confirmar o estado em 3 linhas antes de agir.

## Serviços
- Build estático servido em http://localhost:8080 (node serve.mjs)
- Dev server em http://localhost:3000 (npm.cmd run dev)