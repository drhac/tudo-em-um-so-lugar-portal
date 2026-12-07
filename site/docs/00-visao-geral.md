# 00 — Visão geral

Status: **v1 entregue e em expansão — 19 matérias com página própria**.

## Escopo
- Tipo de site: hub/painel de acesso + páginas internas por matéria.
- Nome: Tudo em um só lugar
- Tema: estudos gerais do ensino médio
- Público: estudantes do ensino médio
- Estrutura da home: 4 grupos — Humanas, Exatas, Naturezas, Outros — com todas as matérias em botões/cards
- Páginas: home (painel), índice de tópicos por matéria, página de cada tópico, calculadoras de Matemática Financeira
- Funcionalidades: navegação animada, filtro/busca client-side, filtro por ano escolar, feedback visual em cada botão
- Prazo: curto — acabamento profissional, elegante, com animações e microinterações
- Referência visual: https://senecalearning.com/pt-br/

## Conteúdo
- Textos fornecidos pelo cliente.
- Hoje: 19 matérias, 257 tópicos nas 17 matérias novas + 41 tópicos de História + 8 calculadoras financeiras.
- Conteúdo detalhado dos tópicos virá do banco de dados; as rotas já existem com placeholder estruturado.

## Stack
- Next.js (App Router) + Tailwind CSS, exportação estática (SSG)
- Sem back-end: sem login, comentários ou newsletter
- Deploy: local nesta rodada (`npm run dev` / `npm run build`)

## Áreas ativas
- Produto e Conteúdo
- Design (UX/UI)
- Front-end
- Qualidade (QA)

## Áreas removidas
- Back-end e Dados — blog somente leitura
- Deploy e Infra — execução local

## Regras do projeto
- `docs/` é a fonte de verdade; agentes leem os docs, não a conversa.
- Nenhuma fase avança sem relatório do líder + revisão do arquiteto.
- Um arquivo, um dono por fase. Sem edições concorrentes.
- Segredos só em `.env` (com `.env.example` versionado e `.env` no `.gitignore`).
