# Automação 24h de Conteúdo + Deploy Cloudflare Pages

Este projeto já está configurado com um pipeline 100% automatizado, seguro e gratuito:
- **Hospedagem:** Cloudflare Pages (`https://tudo-em-um-so-lugar.pages.dev`, configurado via secret `CLOUDFLARE_ACCOUNT_ID`).
- **Robô 24h:** `.github/workflows/auto-enrich.yml` (roda a cada 6 horas, 1 aula por ciclo, fila finita de 99 aulas mais curtas nas 11 matérias anteriores).
- **Travas anti-bagunça e anti-design:**
  1. Só pode editar arquivos dentro de `site/lib/topics/*-content/*.ts` e `site/scripts/auto-enrich/state.json` — qualquer alteração em `app/`, `components/` ou `globals.css` é **bloqueada automaticamente**.
  2. Preserva 100% da Página 1 e dos `credits` originais, adicionando uma **Página 2** aprofundada (mecanismos, tabela comparativa, pegadinhas de vestibular e 3 exemplos resolvidos).
  3. Valida sintaxe estrita do `LessonReader` (`validate-lesson.mjs`) e executa `npm run build` completo (346 páginas) — se algo falhar, reverte na hora.
  4. Abre um **Pull Request** com resumo (para você aprovar em 1 clique — ou habilite `AUTO_MERGE = true` nas Variables do GitHub para publicação 100% automática após build verde).

---

## Como ativar em 3 passos (2 minutos)

### 1. Subir o repositório para o seu GitHub
Crie um repositório novo no GitHub (ex.: `tudo-em-um-so-lugar`) e rode no PowerShell na raiz do projeto:

```powershell
git remote add origin https://github.com/SEU_USUARIO/tudo-em-um-so-lugar.git
git push -u origin main
```

### 2. Adicionar os Secrets no GitHub
No repositório criado, vá em **Settings → Secrets and variables → Actions → New repository secret** e crie:

| Secret | Valor |
|---|---|
| `AI_API_KEY` | Sua chave gratuita da API OpenAI-compatível (NVIDIA / Google AI Studio / Groq) |
| `CLOUDFLARE_API_TOKEN` | Token da API Cloudflare com permissão *Cloudflare Pages: Edit* (criado em `dash.cloudflare.com/profile/api-tokens`) |
| `CLOUDFLARE_ACCOUNT_ID` | Seu Account ID da Cloudflare |

### 3. (Opcional) Personalizar modelo ou auto-merge em *Variables*
Em **Settings → Secrets and variables → Actions → Variables**:
- `AI_MODEL`: padrão `nvidia/nemotron-3.5-super-vl-120b-a12b`.
- `AI_BASE_URL`: padrão `https://integrate.api.nvidia.com/v1`.
- `AUTO_MERGE`: `false` (abre PR para revisão) ou `true` (publica automaticamente na `main` e no Cloudflare Pages).

### Teste local rápido (opcional)
```powershell
cd site
$env:AI_API_KEY = '<SUA_CHAVE_API>'
node scripts/auto-enrich/run.mjs
```
