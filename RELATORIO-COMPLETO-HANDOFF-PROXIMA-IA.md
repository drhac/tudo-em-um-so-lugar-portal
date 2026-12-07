# Relatório Completo de Handoff — Tudo em um só lugar

> **Data do relatório:** 2026-12-03 (BRT)
> **Objetivo deste documento:** Reunir **todos os arquivos, infraestrutura, regras, decisões e próximos passos** para que a próxima IA possa assumir o projeto imediatamente com 100% de contexto, sem perder nada do que foi construído.
> **Leia também na raiz:** [LEIA-PRIMEIRO.md](LEIA-PRIMEIRO.md), [COBERTURA.md](COBERTURA.md), [GUIA-HANDOFF-IA.md](GUIA-HANDOFF-IA.md), [INSTRUCOES-DESIGN-OUTRA-IA.md](INSTRUCOES-DESIGN-OUTRA-IA.md) e [AUTOMACAO-24H-CLOUDFLARE.md](AUTOMACAO-24H-CLOUDFLARE.md).

---

## 1. Visão Geral e Links Ativos

- **Diretório do projeto:** raiz do repositório (aplicação Next.js 15 em `site/`, export estático `output: "export"` para `site/out/`).
- **Site em produção (Cloudflare Pages):** `https://tudo-em-um-so-lugar.pages.dev/`
- **Painel público de logs da automação:** `https://tudo-em-um-so-lugar.pages.dev/controle-de-logs/` (acessível pelo botão **Logs** no cabeçalho superior e pelo rodapé).
- **Central de Revisão (Flashcards SM-2):** `https://tudo-em-um-so-lugar.pages.dev/revisao/`
- **Escala atual:** **19 matérias**, **348+ páginas estáticas** exportadas (`316` aulas + `/controle-de-logs/` + `/revisao/` + hubs de área + ferramentas financeiras), **zero** páginas em `"Conteúdo em breve"`.

---

## 2. Infraestrutura, GitHub Actions e Cloudflare

### 2.1 Cloudflare Pages
- **Projeto:** `tudo-em-um-so-lugar` (`tudo-em-um-so-lugar.pages.dev`) — Direct Uploads via GitHub Actions (Account ID e API Token armazenados exclusivamente em GitHub Secrets).

### 2.2 GitHub Actions (`.github/workflows/`)
| Arquivo | Função | Gatilho / Estado |
|---|---|---|
| `.github/workflows/auto-enrich.yml` | Robô 24h de aprofundamento sequencial | `schedule: "0 * * * *"` (Fase 1: 1h → Fase 2 automática: 2h) + `workflow_dispatch`; `state: active` |
| `.github/workflows/deploy-cloudflare.yml` | Compila `site/` e publica `site/out` no Cloudflare Pages | `push` na `main` + `workflow_dispatch`; `state: active` |

### 2.3 Secrets e Variables configurados no repositório `drhac/tudo-em-um-so-lugar`
*(Nunca expor ou commitar valores de secrets em arquivos — estão armazenados apenas no GitHub Secrets/Variables)*:
- **Secrets:** `AI_API_KEY` (chave NVIDIA NIM), `CLOUDFLARE_API_TOKEN` (token escopado *Pages Write*), `CLOUDFLARE_ACCOUNT_ID`.
- **Variables:**
  - `AI_MODEL = nvidia/nemotron-3.5-super-vl-120b-a12b`
  - `AI_BASE_URL = https://integrate.api.nvidia.com/v1`
  - `AUTO_MERGE = true` (faz merge automático do PR após build + validações verdes e já dispara o deploy na Cloudflare Pages).

> **Observação operacional importante sobre o Cron no GitHub Actions:**
> O workflow `auto-enrich.yml` está `active`, porém o horário exato `0 * * * *` (minuto `:00`) costuma sofrer atrasos ou descartes na fila global do GitHub em repositórios recém-criados. Se o usuário notar que o cron não disparou no horário cheio, recomenda-se alterar o minuto no cron (ex.: `17 * * * *`) ou validar os disparos manuais via `gh workflow run auto-enrich.yml`.

---

## 3. Mapa Completo dos Arquivos do Projeto

### 3.1 Documentação e Handoff (Raiz e `site/docs/`)
- `LEIA-PRIMEIRO.md` — regras inegociáveis de arquitetura, design system, anti-invenção e sintaxe.
- `COBERTURA.md` — matriz das 19 matérias (100% publicadas).
- `GUIA-HANDOFF-IA.md` — guia contínuo de preferências do usuário, regras técnicas e checklist.
- `INSTRUCOES-DESIGN-OUTRA-IA.md` — guia exclusivo para alterações de UI/UX sem tocar no conteúdo.
- `AUTOMACAO-24H-CLOUDFLARE.md` — manual da automação 24h e deploy.
- `site/docs/02-design-system.md` — tokens, cores por área, tipografia e contraste WCAG 2.2 AA.
- `site/docs/03-decisoes.md` — log de decisões arquiteturais até **`D-031`**.
- `site/docs/relatorios/` — relatórios individuais por matéria/frente.

### 3.2 Sistema de Automação 24h (`site/scripts/auto-enrich/` + Logs)
| Arquivo | Papel |
|---|---|
| `site/scripts/auto-enrich/run.mjs` | Orquestrador principal (Fase 1 Base → transição automática para **Fase 2 Modo Enciclopédia**): lê a fila matéria por matéria, coleta base técnica na Wikipédia PT/EN (`wikipedia-deep.mjs`), gera um Blueprint JSON sem sobreposição e escreve **3 capítulos inéditos por ciclo** com pausa obrigatória de **40s** + backoff anti-`429` (`25s → 55s → 95s`), sanitiza, valida anti-duplicação, executa 1 único `npm run build` (com rollback automático da aula e dos logs se falhar) e atualiza `state.json` e `auto-enrich-logs.json`. |
| `site/scripts/auto-enrich/wikipedia-deep.mjs` | Coletor profundo da Wikipédia PT + EN (licença CC BY-SA 4.0) com orçamento rígido de caracteres (`<= 3.200` chars/capítulo) para fornecer densidade enciclopédica sem estourar o contexto nem disparar HTTP `429`. |
| `site/scripts/auto-enrich/editorial-memory.md` | Memória editorial compacta da Fase 1 enviada como `system` prompt. |
| `site/scripts/auto-enrich/encyclopedia-memory.md` | Memória editorial da **Fase 2 (Modo Enciclopédia)**: exige profundidade de obra de referência, proíbe repetir títulos `##`, definições, fórmulas ou tabelas já existentes e elimina preenchimento genérico. |
| `site/scripts/auto-enrich/sources.json` | Catálogo deduplicado com **28 fontes oficiais autorizadas** (NC/UFPR, COPS/UEL, CVU/UEM, CPS/UEPG, UNIOESTE, UNICENTRO, IPARDES, AEN-PR, Agência Brasil, INEP, FUVEST, COMVEST, SciELO, Domínio Público, Wikipédia PT/EN, Brasil Escola, Toda Matéria, Mundo Educação, InfoEscola, PrePara ENEM, Khan Academy, OBMEP, Só Matemática, Só Física, Manual da Química, Biologia Net, Norma Culta, História do Mundo). |
| `site/scripts/auto-enrich/validate-lesson.mjs` | Sanitizador (`<think>`, cercas, `#` extra, `####`, `---`, crases, `*itálico*`), `buildExistingInventory` e validador rigoroso + **bloqueio anti-duplicação** (impede títulos `##` duplicados por Jaccard `>= 0.72` e parágrafos repetidos `>= 0.58` contra páginas anteriores). |
| `site/scripts/auto-enrich/state.json` | Estado persistente da fila (`phase`, `enriched`, `phase2Enriched`, `lastRunAt`). |
| `site/lib/auto-enrich-logs.json` | Base JSON consumida pela página pública `/controle-de-logs/`. |
| `site/app/controle-de-logs/page.tsx` | Página **Controle de Logs** exibindo progresso separado de Fase 1 e **Fase 2 Enciclopédia**, volume adicionado, capítulos gerados (com badges/chips de títulos), ordem das 15 matérias e histórico com link direto para cada aula. |

**Estado atual da fila automática:**
- **Disparador 24h (Cloudflare Cron Worker):** Worker **`tudo-em-um-cron`** configurado na Cloudflare com o secret criptografado `GITHUB_DISPATCH_TOKEN` e `observability` (logs + traces) ativado. Não alterar outros recursos da conta.
- **Arquitetura de 2 Robôs em Paralelo (`--dual` via `Promise.allSettled`, zero conflito + build único):**
  - **Enquanto a Fase 1 tem pendentes:** **Robô 1** (`AI_API_KEY`) conclui a Fase 1 em paralelo com o **Robô 2** (`AI_API_KEY_ENCYCLOPEDIA`) na Fase 2 Enciclopédia.
  - **Transição automática quando Fase 1 zera (`243 / 243`):** **Robô 2** continua pela frente da fila da Fase 2 enquanto o **Robô 1** entra automaticamente pelo **verso da fila da Fase 2** (extremidades opostas, zero colisão), entregando **2 aulas enciclopédicas (+6 capítulos)** em ~5 min com 1 único `npm run build` offline, merge semântico direto (`sync-commit-push.mjs`) e deploy resiliente (3 tentativas) no Cloudflare Pages.
- **Ordem da fila:** termina 100% de Biologia, depois Geografia → História → Sociologia → Química → Física → Filosofia → Artes → Matemática → Geometria → Estatística → Português → Literatura → Redação → Educação Física.
- **Excluídas da fila automática:** **Inglês**, **Espanhol**, **Matemática Financeira** e **Projeto de Vida** (além de `banco-de-repertorios` e `foundation`).

### 3.3 Design System, UI/UX e Laboratórios Visuais (`D-028` a `D-031`)
- `site/app/globals.css` e `site/tailwind.config.ts` — base `#0B0D12`, superfícies `#12151C`/`#171B24`/`#1E232E`, acentos por área (`humanas` `#8B5CF6`, `exatas` `#0EA5E9`, `naturezas` `#10B981`, `outros` `#F59E0B`), `.bg-grid-subtle`, `.hero-shimmer-word`, `.hero-aurora-float`, `.hero-cta-sheen`, `.lesson-table`, `.reward-pop`, respeito integral a `prefers-reduced-motion`.
- `site/components/hub/hero-dashboard.tsx` + `site/app/page.tsx` — Hero de 2 colunas com título metálico, atmosfera que muda de cor conforme a área em foco, anel circular SVG de domínio, sequência diária, Bento de 3 abas (`Domínio · Roleta · Destaques`).
- `site/components/layout/header.tsx`, `command-palette.tsx` e `footer.tsx` — Header com barra de scroll da área, sequência, contador de conclusão, botão **Buscar aula (`Ctrl K`)** e botão **Logs**; Command Palette buscando nas 19 matérias, 316 aulas e 8 calculadoras (`lib/catalog-index.ts`); Footer com atalhos das 4 áreas e link para `/controle-de-logs/`.
- `site/lib/study-progress.ts` — `localStorage` sincronizando aulas concluídas, última aula visitada e sequência diária entre `Header`, `HeroDashboard`, `TopicCard`, `SubjectCard`, `TopicBrowser` e `HistoryBrowser`.
- `site/components/topics/lesson-reader.tsx` e `spark-burst.tsx` — Parser estrito (incluindo links internos `[rótulo](/caminho/)`), **Índice Enciclopédico pesquisável** (`Subtópicos deste tema` com filtro rápido e badge de profundidade para aulas com 3+ páginas), painel estilo Wikipédia **"Ver também nesta enciclopédia"** com aulas relacionadas automáticas, barra segmentada clicável por página, botão `Concluir aula` com explosão de partículas, toast flutuante de conquista e dock flutuante no canto inferior direito.
- `site/components/topics/solid-3d.tsx` e `geometry-visual.tsx` — Motor 3D SVG com iluminação Lambert, ordenação de profundidade, modo **Raio-X**, cotas `h`/`r`/`s` e auto-rotação; 17 laboratórios 2D blueprint com presets, cards de métricas ao vivo e animação `Play/Pause` em 60fps.
- `site/components/topics/literature-works-panel.tsx` — Catálogo deduplicado de **137 obras** do Paraná (`UEM`, `UEL`, `UFPR`, `UNIOESTE`) com filtro por banca, badge de escola literária em cada obra e todos os autores recolhíveis + `Expandir todas` / `Recolher todas`.

### 3.4 Conteúdo Pedagógico (`site/lib/topics/`)
- **7 matérias revisadas ao nível cursinho de elite (`Outras / Outros`):** Português (16), Literatura (15 + 137 obras PR), Redação (19 — inclui UEM com 5 mapas mentais individuais + correlação, UEL, UFPR 2027, UNIOESTE e 60 repertórios por tema), Inglês (15), Espanhol (15), Projeto de Vida (13) e Educação Física (14).
- **11 matérias anteriores (em fila automática de aprofundamento via `run.mjs`):** Biologia (24), Geografia, História (44 em `lib/historia.ts` + `history-content`), Sociologia, Química, Física, Filosofia, Artes, Matemática, Geometria (17 com visual interativo) e Estatística.
- **1 matéria de ferramentas interativas:** Matemática Financeira (`app/exatas/matematica-financeira/` + `components/tools/` com 8 calculadoras).

---

## 4. Regras Técnicas Críticas para a Próxima IA

1. **Ambiente Windows PowerShell:**
   - Sempre usar **`npm.cmd`** (nunca `npm`) para rodar scripts localmente.
   - GitHub CLI instalado em `C:\Program Files\GitHub CLI\gh.exe` (logado na conta `drhac`).
   - Sempre conferir `git pull --rebase origin main` antes de editar ou dar `push`, pois o robô 24h faz commits automáticos na `main`!
2. **Parser `LessonReader` (`site/components/topics/lesson-reader.tsx`):**
   - Permitido: `# ` (pág. 1), `## `, `### `, `**negrito**`, `[rótulo](https://...)`, listas `- ` e `1. `, tabelas `|...|`, `Fórmula: ` e `OBRA: ...\nResumo: ...`.
   - **PROIBIDO:** `####`, `*itálico*`, `_itálico_`, crases (backticks), `> `, `---`, tags HTML.
3. **Trava de segurança do robô (`auto-enrich.yml`):**
   - O workflow falha propositalmente se qualquer arquivo fora de `site/lib/topics/*-content/*.ts`, `site/scripts/auto-enrich/state.json` ou `site/lib/auto-enrich-logs.json` for alterado durante a execução automática.
4. **Regra anti-invenção e contraste:**
   - Nunca inventar datas, editais, citações ou dados; respeitar WCAG 2.2 AA (nunca texto branco sobre `--accent`) e `prefers-reduced-motion`.

---

## 5. Próximos Passos Sugeridos para Continuar o Projeto

1. **Acompanhar o Worker `tudo-em-um-cron` e o Controle de Logs:** o agendamento oficial roda via Cloudflare Cron Trigger (`5,20,35,50 * * * *`, de 15 em 15 minutos, nos minutos `:05`, `:20`, `:35` e `:50` de cada hora), muito mais confiável que o `schedule` nativo do GitHub Actions. Acompanhe o progresso da Fase 1 e da Fase 2 (Modo Enciclopédia) em `https://tudo-em-um-so-lugar.pages.dev/controle-de-logs/` ou `gh run list --repo drhac/tudo-em-um-so-lugar`.
3. **Rotacionar a chave `AI_API_KEY` (boa prática):** como a chave inicial da NVIDIA foi compartilhada em chat durante a configuração, recomenda-se gerar uma nova em `build.nvidia.com` e atualizar apenas o secret `AI_API_KEY` no GitHub (`gh secret set AI_API_KEY --repo drhac/tudo-em-um-so-lugar`).
4. **Expansões futuras opcionais (sob demanda do usuário):**
   - Enriquecer também tópicos de História que usam estrutura específica em `history-content` (se aplicável);
   - Adicionar simulados cronometrados ou filtros por vestibular (ENEM / UFPR / UEM / UEL / UNIOESTE) nas demais disciplinas além de Literatura e Redação.
