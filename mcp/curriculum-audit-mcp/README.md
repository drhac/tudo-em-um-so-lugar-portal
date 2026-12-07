# curriculum-audit-mcp

Servidor **MCP (Model Context Protocol)** local em Node.js puro (zero dependências externas) que atua como o **Radar de Lacunas Curriculares** do portal *Tudo em um só lugar* (Ensino Médio + ENEM + UFPR + UEM + UEL + UNIOESTE + FUVEST + UNICAMP).

## Ferramentas MCP expostas
- `list_disciplines` — placar de cobertura (`%`, cobertos, rasos, ausentes) por matéria.
- `audit_subject_gaps(subject, statusFilter?)` — lista granular de cada microassunto e arquivo `.ts` alvo.
- `get_top_gaps(limit?, area?)` — ranking das maiores lacunas em todo o site agrupadas por aula.
- `find_term(query, subject?)` — busca sem acento em todas as aulas com páginas e trechos.
- `add_custom_topics(subjectSlug, topics)` — inclui microassuntos personalizados em `taxonomy/custom-topics.json`.
- `export_gaps_queue()` — gera `site/scripts/auto-enrich/curriculum-gaps.json` para os 2 Nemotrons (Fase 3B).

## Uso via CLI
```bash
node mcp/curriculum-audit-mcp/audit-cli.mjs
node mcp/curriculum-audit-mcp/audit-cli.mjs --subject geografia
node mcp/curriculum-audit-mcp/audit-cli.mjs --find fiorde
```
