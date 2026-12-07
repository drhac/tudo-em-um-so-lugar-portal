# Relatório de Entrega — Inglês

- **Data:** 2026-12-01
- **Matéria:** Inglês (`/outros/ingles/`)
- **Cobertura:** **15/15 aulas publicadas** (antes: 0/15 — apenas tópicos cadastrados).

## 1. Diagnóstico Inicial
Todas as 15 rotas de Inglês listadas em `COBERTURA.md` e `site/lib/topics/ingles.ts` exibiam apenas o cartão de tópico sem conteúdo (`Conteúdo em breve`).

## 2. Alterações Realizadas
- Criados **15 módulos de aula** em `site/lib/topics/english-content/*.ts`:
  - **Bases da Língua (5):** `verb-to-be-e-pronomes`, `presente-simples-e-continuo`, `passado-simples-e-continuo`, `present-perfect`, `futuro-e-modais`.
  - **Leitura e Vocabulário (5):** `skimming-e-scanning`, `vocabulario-por-contexto`, `cognatos-e-falsos-cognatos`, `conectivos-e-coesao`, `estrategias-de-leitura-no-enem`.
  - **Produção e Cultura (5):** `escrita-de-emails-e-textos`, `listening-e-pronuncia`, `cultura-anglofona`, `phrasal-verbs-e-expressoes`, `ingles-no-trabalho-e-tecnologia`.
- Criado agregador `site/lib/topics/english-content.ts`.
- Integrado em `site/components/topics/topic-page.tsx` e `site/lib/topics/article-search-index.ts`.
- Atualizados `COBERTURA.md`, `site/docs/03-decisoes.md` (`D-025`) e `GUIA-HANDOFF-IA.md`.

## 3. Padrão Pedagógico e Bancas Cobertas
- Cobertura completa em nível cursinho de elite voltada para **ENEM** (Competência de Área 2: leitura de gêneros autênticos, cartuns, campanhas, letras de música, diversidade cultural/World Englishes), **FUVEST**, **UNICAMP**, **ITA/IME** (gramática fina, stative verbs, modais no passado, phrasal verbs separáveis, condicionais invertidas) e **Paraná (UFPR, UEM — questões somatórias, UEL e UNIOESTE)**.
- Todos os 15 módulos incluem tabelas comparativas, erros comuns e pegadinhas, **3 exemplos resolvidos passo a passo** (básico, vestibular padrão, vestibular difícil), perfil de cobrança, resumo para revisão e créditos verificados (CC BY-SA 4.0 + fontes acadêmicas/oficiais).

## 4. Verificação
- Validação de sintaxe dos 15 arquivos (zero `*itálico*`, zero artefatos fora do parser `LessonReader`).
- `npm.cmd run build`: 346/346 páginas estáticas exportadas com exit code 0.
- Auditoria HTML em `site/out/outros/ingles/` e QA visual em `http://localhost:8080/outros/ingles/`.
