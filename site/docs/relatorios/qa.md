# QA funcional — relatório

Feito: 29 casos em desktop 1280/1000 e mobile 390 (iframe same-origin), cobrindo home, 4 filtros, busca, estados vazio/limpar, 19 stubs, voltar, âncoras, 404 e console.
Falta: 320 px real e screenshot visual (aba do navegador não visível); sem teste em build `export` estático servido por host.
Riscos: BUG-01 (P2) rota inexistente de 1 segmento responde HTTP 500 com erro no servidor em vez de 404; BUG-02 (P3) lista antiga visível ~400–700 ms após buscar/filtrar; BUG-03 (P3) estado vazio sem "Ver todas as matérias"; BUG-04 (P3) chips quebram linha no mobile.
Arquivos: docs/qa/funcional.md (detalhe e passos).
