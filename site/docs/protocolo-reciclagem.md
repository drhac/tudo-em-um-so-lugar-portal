# Protocolo de reciclagem de agentes

Objetivo: quando um agente (ou eu, arquiteto) chega ao limite de contexto/tokens, outro assume o trabalho sem reler a conversa e sem gastar tokens.

## Princípio
A memória do projeto **não** está na conversa. Está em:
1. `docs/` (escopo, plano, design, arquitetura, QA, entrega)
2. `docs/relatorios/*.md` (o que cada líder fez)
3. `git log` (histórico real do que mudou)
4. `docs/handoff/<papel>.md` (estado vivo do agente, ≤ 40 linhas)

## Gatilhos de reciclagem
- Contexto acima de ~75% ou aviso de limite do modelo.
- Agente começa a repetir trabalho, esquecer decisões ou reler arquivos já lidos.
- Troca de área/fase (ex.: fim do front, início do QA).

## Procedimento (5 passos)
1. **Exportar**: o agente escreve `docs/handoff/<papel>.md` respondendo: onde estou, o que fiz, o que falta, o que não fazer, como continuar.
2. **Commitar**: `git add -A && git commit -m "handoff: <papel>"`. O estado vira imutável.
3. **Encerrar**: o agente atual para de trabalhar.
4. **Reciclar**: novo agente recebe apenas:
   - `docs/handoff/<papel>.md`
   - os 3 docs que o handoff indicar
   - o comando de retomada (ex.: `npm.cmd run build`)
5. **Validar**: novo agente confirma o estado em 3 linhas antes de agir. Se divergir, lê o doc citado; se persistir, escala ao arquiteto.

## Regra de ouro
Nunca repassar a conversa. Repassar **ponteiros** (caminhos de arquivo) e **estado** (feito/pendente).

## Custo esperado
Handoff típico: 300–600 tokens. Releitura de docs indicados: 1–2k tokens. Muito abaixo de recarregar uma conversa inteira.

## Papéis com handoff
- `arquiteto` — estado das fases, decisões abertas, pendências do cliente
- `produto`, `design`, `frontend`, `qa` — conforme a fase

## Ferramenta
```powershell
powershell -ExecutionPolicy Bypass -File tools/handoff.ps1 -Role arquiteto -Status "..." -Next "..."
```
Gera o handoff com commit atual, últimos commits e arquivos alterados. Preencher as seções manuais.
