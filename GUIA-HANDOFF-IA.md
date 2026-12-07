# Guia de Handoff e Instruções para Continuidade (Outra IA)

> **Propósito:** Este é o arquivo único de referência contínua do projeto. Sempre que uma matéria for concluída ou uma preferência nova do usuário surgir, atualize este documento imediatamente para que qualquer outra IA possa assumir o trabalho do ponto exato em que parou, sem perder rigor, contexto ou decisões já aprovadas.
> **Relatório consolidado completo (infraestrutura, GitHub, Cloudflare e automação 24h):** Leia também `RELATORIO-COMPLETO-HANDOFF-PROXIMA-IA.md` na mesma pasta raiz.
> **Handoff exclusivo de Design:** Para uma IA que for atuar **somente no design/UI/UX** (sem mexer no conteúdo), envie também `INSTRUCOES-DESIGN-OUTRA-IA.md` na mesma pasta raiz.

---

## 1. Identidade, Missão e Preferências Inegociáveis do Usuário

- **Diretório do projeto:** raiz do repositório (site Next.js em `site/`).
- **Fonte de verdade primária:** Leia sempre `LEIA-PRIMEIRO.md` e `COBERTURA.md` antes de qualquer ação. As regras de `LEIA-PRIMEIRO.md` prevalecem sobre qualquer conflito.
- **Nível editorial exigido:** **Cursinho pré-vestibular de elite** (profundidade, mecanismos, causas, condições de validade, demonstrações/deduções quando cabíveis, erros comuns e pegadinhas de prova, conexões interdisciplinares, aplicações reais e **3 exemplos resolvidos passo a passo** em dificuldade crescente: básico, vestibular padrão e vestibular difícil).
- **Proibição absoluta de superficialidade ou omissão:** O usuário cobrou explicitamente **completude real por autor, obra, escola e conceito de vestibular** — nunca deixar de fora manifestos, obras clássicas, contos/crônicas de edital ou nuances cobradas em prova.
- **Regra anti-invenção (inegociável):** Nunca inventar fatos, datas, citações, obras, personagens, fórmulas, estatísticas, editais ou padrões de prova. Confirmar dados, datas e editais em **no mínimo duas fontes confiáveis** (sites oficiais de universidades, INEP, legislação, obras de referência, Wikipédia PT como ponto de partida). Sempre indicar o ano da consulta de editais e orientar a conferir o edital vigente. Se um texto não puder ser verificado (ex.: poema #67 *Sinais* de Elisa Lucinda na UEM), sinalizar honestamente como pendente sem inventar análise.
- **Vestibulares-alvo:**
  - **Nacionais de alta exigência:** ENEM, FUVEST, UNICAMP, UNESP, UERJ, ITA, IME, UFRGS, UFMG e Medicina.
  - **Paraná (prioridade adicional):** **UFPR**, **UEL**, **UEM** (Vestibular + PAS), **UNIOESTE**, além de UEPG, UNICENTRO, UENP, UNESPAR e UTFPR quando aplicável.
- **Modo de trabalho:**
  - **Uma matéria por vez.** Concluir integralmente, rodar build, auditar HTML, validar visualmente no navegador, atualizar este arquivo + `COBERTURA.md` + `site/docs/03-decisoes.md` + relatório em `site/docs/relatorios/<materia>.md`, entregar relatório curto e **esperar a aprovação do usuário** antes de avançar.
  - **Economia de tokens:** Evitar spawnar múltiplos subagentes redundantes quando edições diretas em lote entregam a mesma qualidade com muito menos custo. Usar o subagente de navegador apenas para QA visual objetivo.
  - **Design System intacto:** Preservar rigorosamente a estética escura do site (`#0b0d12`, superfícies `#12151c`/`#171b24`, cores por área: Humanas `#8b5cf6`, Exatas `#0ea5e9`, Naturezas `#10b981`, Outros `#f59e0b`, fontes Fraunces + Inter, inclinação 3D dos cards, livro animado, atalhos de teclado). Nunca mexer em CSS global ou componentes compartilhados sem necessidade real.

---

## 2. Preferências Específicas Já Definidas pelo Usuário

1. **Literatura (regras consolidadas):**
   - Catálogo único sem duplicatas em `site/lib/topics/literature-works.ts` + `site/lib/topics/literature-uem-poems.ts` (**137 obras** verificadas para **UEM, UEL, UFPR e UNIOESTE**).
   - **Filtro por vestibular** (`Todas · UEM · UEL · UFPR · UNIOESTE`) dentro da página de cada escola literária (`site/components/topics/literature-works-panel.tsx`).
   - **Classificação de escola literária obrigatória** (`school`) exibida como badge em **cada poema e obra** e no cabeçalho de cada autor.
   - **Todos os grupos de autores/obras devem ser recolhíveis** — inclusive autores com apenas 1 obra (`Ver obra` / `Recolher`, iniciando recolhidos) — além do botão global `Expandir todas` / `Recolher todas`.
   - **Completude de autores:** Incluir sempre todos os manifestos, livros, contos, crônicas e peças relevantes para o vestibular (ex.: Oswald de Andrade com *Manifesto da Poesia Pau-Brasil*, *Pau-Brasil*, *Manifesto Antropófago*, *João Miramar*, *Serafim Ponte Grande*, *O Rei da Vela*; Clarice Lispector com os 6 contos de *A Legião Estrangeira* na UEM; Dalton Trevisan com *Vozes do Retrato*; Rubem Braga com *50 Crônicas Escolhidas*; Conceição Evaristo com *Olhos d’Água*).
2. **Redação (regras aplicadas):**
   - Cobrir integralmente o **ENEM** (Cartilha do Participante INEP — 5 competências, critérios de nota zero, C5 com 5 elementos válidos e detalhamento, repertório legitimado, pertinente e produtivo, combate a modelos engessados).
   - **Seção exclusiva de Vestibulares do Paraná e Banco de Repertórios (`Vestibulares do Paraná e Banco de Repertórios`):** páginas dedicadas com estrutura completa, gêneros, limites de linhas e critérios oficiais de **UEM** (CVU, 15–22 linhas, **5 mapas mentais individuais** para *Artigo de opinião*, *Carta de solicitação*, *Carta aberta*, *Comentário de postagem* e *Resposta argumentativa* + tabela e regra de correlação entre eles), **UEL** (COPS, dissertação unificada 20–25 linhas), **UFPR** (NC-UFPR, Compreensão e Produção de Textos, Fase Única 2027: 15 + 5 linhas), **UNIOESTE** (BPR, dissertação clássica vigente) e o botão **`Repertórios por tema (60+)`**.
   - **Mapas mentais estruturais em tabela:** Todas as 5 redações principais (**ENEM**, **UEM** com 5 mapas individuais, **UEL**, **UFPR** e **UNIOESTE**) trazem tabelas amplas estilo mapa mental separando **Introdução · Desenvolvimento · Conclusão** (meta de linhas, passo a passo, conectivos-chave e alertas da banca).
   - **Página dedicada apenas a Repertórios (`banco-de-repertorios`):** **60 repertórios verificados** — **10 por tema** em 6 páginas independentes (**Educação**, **Saúde**, **Meio Ambiente**, **Tecnologia**, **Social** e **Leis**), com acadêmicos, citações com autor, filmes com diretor e ano exato, e marcos legais.

---

## 3. Regras Técnicas Críticas do Site

- **Ambiente:** Windows PowerShell. Usar sempre `npm.cmd run build` (não `npm`, pois `npm.ps1` pode estar bloqueado). Não há diretório `.git` em `site/`.
- **Servidor local:** Rodar `node serve.mjs` dentro de `site/` e acessar `http://localhost:8080/` (encerrar instâncias anteriores na porta 8080 antes, se necessário).
- **Mapa de edição:**
  - `site/lib/subjects.ts` — lista as 19 matérias.
  - `site/lib/topics/<materia>.ts` — define grupos, slugs, títulos, descrições e ícones.
  - `site/lib/topics/<materia>-content/*.ts` + `site/lib/topics/<materia>-content.ts` — módulos de aulas e créditos.
  - `site/components/topics/topic-page.tsx` — conecta o conteúdo da matéria ao componente `LessonReader`.
  - `site/lib/topics/article-search-index.ts` — indexa aulas (e obras) na busca global.
- **Sintaxe estrita do parser `LessonReader` (`site/components/topics/lesson-reader.tsx`):**
  - **Permitido:** `# ` (título na página 1), `## ` e `### ` (alimentam o painel `Subtópicos deste tema`), `**negrito**` (usar apenas em termos-chave curtos), `[rótulo](https://...)`, listas `- ` (todas as linhas do bloco começam com `- `), listas `1. ` (todas as linhas começam com `\d+. `), tabelas `|...|`, `Fórmula: ` e blocos `OBRA: Título — Autor\nResumo: ...` (exatamente 2 linhas cercadas por linhas em branco).
  - **PROIBIDO (quebra ou renderiza literal):** `####`, `*itálico*`, `_itálico_`, `___` (underscore após letra vira `<sub>`), `` `código` ``, `> `, `---`, tags HTML ou múltiplos `Passo 1:\nPasso 2:` sem numeração `1. `. Usar **aspas tipográficas `“...”`** para títulos de obras, palavras citadas e exemplos.
  - **Créditos:** Concentrar fontes, links oficiais e atribuições **CC BY-SA 4.0** (com link da licença e aviso para conferir histórico de autores) no campo `credits` do módulo, para aparecerem no modal **Créditos**.

---

## 4. Estado Atual das 19 Matérias (Atualizado em 2026-12-01)

| Status | Matérias | Observações |
|---|---|---|
| **Concluídas nesta revisão (todas as 7 matérias de `Outros` + Upgrade de UI/UX `D-028` a `D-031` + Automação 24h!)** | **Português** (16/16), **Literatura** (15/15 + 137 obras PR), **Redação** (19/19: 14 ENEM/base + 4 bancas PR com 5 mapas na UEM + 60 Repertórios por tema), **Inglês** (15/15), **Espanhol** (15/15), **Projeto de Vida** (13/13), **Educação Física** (14/14) + **Hero Bento (`D-031`), Geometria 2D/3D (`D-030`), Command Palette `Ctrl+K`, Controle de Logs (`/controle-de-logs/`) e Robô 24h (`auto-enrich.yml`)** | **100% das 19 matérias do site possuem aulas publicadas** (`347` páginas estáticas no ar em `https://tudo-em-um-so-lugar.pages.dev/`). Repositório privado `drhac/tudo-em-um-so-lugar` com robô 24h ativo (`1h` na Fase 1 → `2h` na Fase 2, `AUTO_MERGE=true`), memória editorial compacta (`editorial-memory.md`) e 28 fontes deduplicadas (`sources.json`). |
| **Ainda sem aula publicada (`COBERTURA.md`)** | **Nenhuma (0)** | Todas as 19 matérias estão com 100% dos tópicos publicados! Próxima fase (se o usuário solicitar): auditar e aprofundar para nível cursinho de elite as matérias já publicadas anteriormente (História, Biologia, Química, Matemática, Geometria, Geografia, Física, Filosofia, Sociologia, Artes, Estatística). |
| **Já publicadas anteriormente (revisão futura sob demanda)** | História, Biologia, Química, Matemática, Geometria, Geografia, Física, Filosofia, Sociologia, Artes, Estatística | Podem ser auditadas e aprofundadas ao nível cursinho de elite quando o usuário solicitar. |

---

## 5. Checklist Obrigatório Antes de Entregar Qualquer Matéria

1. Conferir sintaxe de todos os módulos (zero `*itálico*`, zero backticks, zero `####`, zero `Conteúdo em breve`).
2. Integrar em `topic-page.tsx` e `article-search-index.ts`.
3. Rodar `npm.cmd run build` em `site/` com **exit code 0** e todas as páginas estáticas exportadas.
4. Auditar HTML gerado em `site/out/<area>/<materia>/`: todas as páginas devem conter `Subtópicos deste tema` e `Créditos`, e zero `Conteúdo em breve`.
5. Validar visualmente no navegador em `http://localhost:8080/<area>/<materia>/` (índice, páginas 1 e 2 de aulas, painel de subtópicos, modal de Créditos, busca).
6. Atualizar `COBERTURA.md`, `site/docs/03-decisoes.md`, `site/docs/relatorios/<materia>.md` e **este arquivo (`GUIA-HANDOFF-IA.md`)**.
7. Entregar relatório curto ao usuário e **aguardar aprovação** antes de iniciar a próxima matéria.
