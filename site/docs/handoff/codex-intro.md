# Handoff — Codex / animação de entrada

- Projeto ativo: diretório raiz do portal.
- Pedido: refazer SOMENTE a intro; referência de linhas prateadas sobre fundo escuro, trajetórias ordenadas, formando livro, sem luz exagerada.
- Implementado: curvas analíticas em feixes paralelos, partículas presas às mesmas curvas, morph para livro aberto, folha virando, capas e lombada, fade suave. Sem física aleatória ou flash.
- Arquivos: `components/intro/engine/intro.ts`, `config.ts`, `intro.css`, `intro-overlay.tsx`; `app/layout.tsx` só aceita classe HTML intencionalmente alterada pelo boot.
- Mantido: uma vez por sessão; `/?intro` força replay; skip, Escape, reduced motion; motor carregado sob demanda.
- Acessibilidade: conteúdo atrás fica inert/aria-hidden durante a entrada; botão recebe foco; atributos restaurados ao sair.
- Documentação técnica atualizada: `docs/intro.md`.
- TypeScript passou. Testes Edge/Playwright em 1440x900 e 390x844: fim automático, sessão, skip, Escape, reduced motion e ausência de overflow passaram; console sem erros, ~75fps observado (não é garantia em outros aparelhos).
- QA corrigiu aviso de hidratação causado por intro-boot no HTML. Corrigiu também intervalo preto na saída mantendo livro visível durante o fade do overlay.
- Ferramentas e screenshots de QA estão em diretório local externo ao repositório.
- Chrome DevTools indisponível por falta do Chrome; Playwright usa Edge instalado. Nenhuma dependência adicionada ao package.json do site.
- Concluído: npm run build passou; 328 páginas geradas e exportadas em out. Smoke de produção na porta 8081 passou: foco no skip, conteúdo atrás inert, restauração completa, heading e busca Biologia funcionais, console sem erros. Prévia estática ativa em http://localhost:8081/?intro (node serve.mjs, PORT=8081). Nenhuma pendência conhecida neste escopo; aguardar avaliação visual do usuário.
- Retomada: ler este arquivo + `docs/intro.md`; não reler toda a conversa. Não fazer mudanças em outras páginas.
- Reciclagem: antes de limite/troca, atualizar feito/pendente/evidência neste arquivo e fornecer só estes ponteiros ao sucessor. A disponibilidade de outro agente depende da plataforma.

