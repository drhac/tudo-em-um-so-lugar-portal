# Introdução — linhas que se tornam um livro

Escopo: apenas a animação de entrada do portal.
O site original da porta 8080 permanece intacto.

## Coreografia

- 0–1,9 s: feixes prateados entram pelas bordas, em curvas paralelas.
- 1,9–3 s: órbita elíptica com pontos sutis que seguem as próprias linhas.
- 3–6,3 s: as curvas se transformam continuamente nas páginas do livro.
- 5,4–7 s: uma folha vira sobre a lombada; capas e bordas se definem.
- 7–8,2 s: breve pausa no livro, seguida da transição do overlay para o painel.

Sem forças aleatórias, molas, faíscas, bloom, clarão ou acúmulo aditivo.
Canvas 2D é a arte procedural: as mesmas curvas são linhas e páginas.
O desenho é refeito a cada frame; geometria e tempo são determinísticos.

## Arquivos

- `components/intro/engine/intro.ts`: curvas, livro, timeline e renderização.
- `components/intro/config.ts`: duração, DPR e política de sessão.
- `components/intro/intro-overlay.tsx`: ciclo de vida, skip, Escape e acessibilidade.
- `components/intro/intro.css`: sobreposição e saída.
- `components/intro/boot.ts`: proteção contra flash da home.
- `app/layout.tsx`: aceita a alteração intencional da classe HTML pelo boot.
- `engine/notebook-paths.ts`: geometria antiga, mantida sem uso pelo novo motor.

## Operação

`npm run dev -- --port 8081` para prévia separada do original.
Abra `http://localhost:8081/?intro` para repetir mesmo após assistir.
Entrada normal: uma vez por sessão. Pular ou Escape encerra com fade.
`prefers-reduced-motion: reduce` abre o painel diretamente.
`window.__introStats` mostra FPS e número de pontos móveis, por compatibilidade.
`npm run build` recompila `out`; `node serve.mjs` serve esse diretório.
Use uma porta livre (`$env:PORT=8081`) pois 8080 pertence ao original.

## Continuidade compacta

Estado e próximos passos em `docs/handoff/codex-intro.md`.
Para outra pessoa ou agente: fornecer esse handoff e este guia, sem a conversa inteira.
Uma troca depende da disponibilidade de agentes e dos limites da plataforma.
