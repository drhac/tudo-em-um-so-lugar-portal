# Relatório de Entrega — Espanhol

- **Data:** 2026-12-01
- **Matéria:** Espanhol (`/outros/espanhol/`)
- **Cobertura:** **15/15 aulas publicadas** (antes: 0/15 — apenas tópicos cadastrados).

## 1. Diagnóstico Inicial
Todas as 15 rotas de Espanhol listadas em `COBERTURA.md` e `site/lib/topics/espanhol.ts` exibiam apenas o cartão de tópico sem conteúdo (`Conteúdo em breve`).

## 2. Alterações Realizadas
- Criados **15 módulos de aula** em `site/lib/topics/spanish-content/*.ts`:
  - **Língua e Comunicação (5):** `saludos-y-presentaciones`, `alfabeto-e-pronuncia`, `artigos-genero-e-numero`, `presente-do-indicativo`, `verbos-reflexivos-e-cotidiano`.
  - **Tempos e Estruturas (5):** `preterito-perfecto`, `preterito-indefinido-e-imperfecto`, `futuro-e-condicional`, `subjuntivo`, `comparativos-e-superlativos`.
  - **Textos e Cultura (5):** `compreensao-de-textos`, `producao-escrita`, `cultura-hispano-americana`, `falsos-amigos-e-vocabulario`, `espanhol-no-enem`.
- Criado agregador `site/lib/topics/spanish-content.ts`.
- Integrado em `site/components/topics/topic-page.tsx` e `site/lib/topics/article-search-index.ts`.
- Atualizados `COBERTURA.md`, `site/docs/03-decisoes.md` (`D-026`) e `GUIA-HANDOFF-IA.md`.

## 3. Padrão Pedagógico e Bancas Cobertas
- Cobertura em nível cursinho de elite voltada para **ENEM**, **FUVEST**, **UNICAMP**, **UFPR**, **UEM** (questões somatórias), **UEL** e **UNIOESTE**: foco em falsos amigos (30 heterosemánticos), heterogenéricos, heterotônicos, tilde diacrítica, artigo neutro *lo*, eufonia (*el agua*, *y → e*, *o → u*), *voseo*, *gustar*, *haber*, *Pretérito Perfecto* vs. *Indefinido/Imperfecto*, divergência do Subjuntivo frente ao português, *muy/mucho*, *por/para*, conectivos (*sin embargo, sino, aunque, pese a*) e diversidade cultural hispano-americana.
- Todos os 15 módulos incluem tabelas comparativas, erros comuns e pegadinhas, **3 exemplos resolvidos passo a passo**, perfil de cobrança, resumo para revisão e créditos verificados (RAE/ASALE, Instituto Cervantes, INEP, CC BY-SA 4.0).

## 4. Verificação
- Limpeza automática de sintaxe (zero `*itálico*` solto, zero artefatos fora do parser `LessonReader`).
- `npm.cmd run build`: 346/346 páginas estáticas exportadas com exit code 0.
- Auditoria HTML em `site/out/outros/espanhol/` e QA visual em `http://localhost:8080/outros/espanhol/`.
