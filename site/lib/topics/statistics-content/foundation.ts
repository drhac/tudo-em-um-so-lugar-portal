/** Conteúdo didático dos sete primeiros tópicos do catálogo de Estatística. */
export const statisticsTopicSequences = {
  "populacao-e-amostra": {
    pages: [`# População e amostra

## Quem queremos descrever?

Uma investigação estatística começa com uma pergunta delimitada. **População** é o conjunto de unidades sobre o qual se deseja concluir: pessoas, domicílios, peças ou eventos, definidos por lugar e período. **Amostra** é o subconjunto efetivamente observado. A unidade de análise e o recorte temporal precisam ser explícitos: “estudantes da escola em 2026” é diferente de “jovens do município”. Um censo tenta observar todas as unidades da população-alvo; uma pesquisa amostral observa parte delas para estimar características do todo.

Uma amostra deve ser selecionada de modo compatível com a pergunta. Na **amostragem aleatória simples**, cada unidade tem chance conhecida e igual de seleção. Na **estratificada**, divide-se a população em grupos relevantes (por exemplo, turnos) e sorteiam-se unidades dentro de cada grupo; isso pode assegurar que grupos menores sejam representados. Na amostragem por **conglomerados**, sorteiam-se grupos naturais, como escolas ou bairros, e observam-se unidades dentro deles. A escolha envolve custo, logística e precisão; nenhum método substitui a definição correta da população-alvo.

Uma amostra de conveniência — entrevistar quem está presente, disponível ou segue uma página — pode excluir sistematicamente partes da população. Mais respostas reduzem a variabilidade aleatória em desenhos apropriados, mas não corrigem automaticamente viés de seleção, pergunta mal formulada ou não resposta. Uma amostra pequena bem planejada pode informar mais que milhares de respostas voluntárias enviesadas. Em pesquisas complexas, pesos e ajustes refletem probabilidades distintas de seleção e não resposta; não se deve extrapolar como se todos tivessem sido sorteados igualmente.

O **parâmetro** descreve a população (como a proporção real que usa ônibus); uma **estatística** é calculada na amostra e usada para resumir ou estimar o parâmetro. Amostras diferentes produzem estatísticas diferentes: essa variação amostral é parte da inferência, não necessariamente erro de cálculo. Há também erros não amostrais: cobertura incompleta, respostas imprecisas, instrumento inadequado, registro e processamento.

Fórmula: p̂ = x/n

Onde: x é o número de unidades com a característica e n é o tamanho da amostra; estimar não corrige viés de seleção.

**Exemplo resolvido.** Para estimar o tempo de deslocamento de todos os alunos, sortear estudantes da lista de matrículas e registrar o tempo em uma semana definida é mais defensável que entrevistar apenas quem chega antes do sinal. Se o objetivo for comparar turnos, uma amostra estratificada por turno evita que um turno numeroso apague os demais.

**Exercício respondido.** Uma enquete aberta no site da escola recebe 800 votos sobre a merenda. Ela representa todos os alunos? Não se pode afirmar: responderam voluntariamente usuários que acessaram o site, e a probabilidade de participação não é conhecida. O número elevado, isoladamente, não elimina esse viés.

## Planejamento responsável

Antes de coletar, formule a variável e a forma de medição, teste se a pergunta é compreensível, estabeleça critérios de inclusão e proteção de dados. Uma pergunta que sugere a resposta (“Você concorda que a merenda melhorou?”) introduz efeito de formulação. Não se devem divulgar identificadores pessoais quando resultados agregados bastam. A amostra representa apenas a população e o período para os quais o desenho oferece suporte; mudanças posteriores requerem nova medição.

Fórmula: f = n/N

Onde: n é o número de unidades selecionadas e N é o total da população. A razão descreve a fração observada, não a margem de erro.

Fórmula: p̂ = x/n

Onde: x é o número de ocorrências e n é o tamanho da amostra. A generalização depende do desenho de amostragem.

## Quadro de fórmulas e aplicações

| Conceito | Fórmula ou regra | Aplicação e limite |
|---|---|---|
| Fração amostral | f = n/N | Mostra a parcela selecionada; não é margem de erro. |
| Proporção observada | p̂ = x/n | Resume a proporção na amostra; generalização exige desenho adequado. |
| População e amostra | Alvo vs. unidades observadas | Delimite unidade, lugar e período antes da coleta. |
| Parâmetro e estatística | População vs. resumo amostral | Estatísticas variam entre amostras. |`,
    ],
    credits: "IBGE, Censo Demográfico: metodologia de amostragem, https://www.ibge.gov.br/censo/text_amostragem.shtm; Ministério da Saúde, Pesquisa Nacional de Saúde — perguntas frequentes (amostragem probabilística), https://www.gov.br/saude/pt-br/composicao/svsa/inqueritos-de-saude/pns/perguntas-frequentes; Wikipédia, Amostragem (visão geral), https://pt.wikipedia.org/wiki/Amostragem; síntese original. Consulta: 10 nov. 2026.",
  },
  "variaveis-e-tabelas": {
    pages: [`# Variáveis e tabelas

## O que cada dado mede

Uma **variável** é uma característica registrada para cada unidade. A classificação orienta quais resumos e gráficos fazem sentido. Variáveis **qualitativas nominais** agrupam categorias sem ordem (tipo de transporte); **ordinais** têm ordem (nível de satisfação), mas os intervalos entre categorias não são necessariamente iguais. Variáveis **quantitativas discretas** contam unidades inteiras (número de irmãos); **contínuas** medem grandezas que, em princípio, podem assumir qualquer valor num intervalo (tempo, massa, temperatura).

Um número usado como código de categoria não transforma a variável em quantitativa: codificar ônibus=1, bicicleta=2 e a pé=3 não torna a média 2 uma medida de transporte típico. Da mesma forma, notas ordinais de satisfação não garantem distâncias iguais entre as respostas. Verifique definição, unidade, instrumento e valores ausentes antes de calcular. Uma medida sem unidade ou sem definição operacional é difícil de interpretar.

## Frequências

A **frequência absoluta** fᵢ conta quantas observações pertencem à categoria ou valor; a **relativa** hᵢ = fᵢ/n informa a fração do total. Multiplicando hᵢ por 100 obtém-se porcentagem. Para variáveis ordenáveis, a frequência **acumulada** soma observações até certo valor. As contagens devem totalizar n; proporções totalizam 1 (ou 100%), exceto diferenças de arredondamento. Frequência acumulada não é apropriada para categorias sem ordem.

Fórmula: hᵢ = fᵢ/n

Onde: fᵢ é a frequência absoluta da categoria i e n é o total válido.

**Exemplo resolvido.** Em 25 estudantes, 10 vão de ônibus, 8 a pé, 5 de bicicleta e 2 de carro. A proporção de ônibus é 10/25=0,40=40%; a frequência relativa de carro é 2/25=8%. Somar as contagens (10+8+5+2=25) é uma checagem simples da tabela.

Para dados numéricos com muitos valores, podem-se construir classes. Intervalos devem ser contíguos, não sobrepostos e cobrir a faixa observada. Uma convenção como [10, 15) inclui 10 e exclui 15; explicite os limites para que um dado na fronteira não seja contado duas vezes. Agrupar simplifica a leitura, mas esconde diferenças dentro de cada classe. O ponto médio pode aproximar cálculos, não recuperar os dados originais.

## Tabela bem construída

Uma tabela útil tem título informativo, categorias ou classes claras, unidade, período, total, fonte e notas sobre arredondamento ou dados ausentes. Evite misturar percentuais com denominadores diferentes sem identificá-los. “40%” só é interpretável quando sabemos 40% de quem, em que pergunta e em qual período. Se há respostas múltiplas, as porcentagens podem ultrapassar 100%; isso deve ser indicado, pois cada pessoa pôde marcar mais de uma opção.

**Exercício respondido.** Uma pesquisa registra 18 respostas “sim”, 12 “não” e 5 em branco, num total de 35 pessoas. Entre todas as pessoas, “sim” corresponde a 18/35≈51,4%. Entre apenas as 30 respostas válidas, corresponde a 18/30=60%. Ambos podem ser úteis, mas respondem a denominadores distintos e precisam ser identificados.

Fórmula: hᵢ = fᵢ/n

Onde: fᵢ é a contagem da categoria i e n é o total de observações válidas.

Fórmula: Fₖ = Σᵢ≤ₖ fᵢ

Onde: soma-se a frequência da categoria k e das anteriores; use em categorias ordenadas.

## Quadro de fórmulas e aplicações

| Conceito | Fórmula ou regra | Aplicação e limite |
|---|---|---|
| Frequência relativa | hᵢ=fᵢ/n | Proporção da categoria no total válido. |
| Percentual | 100·hᵢ% | Comunica frequência relativa em porcentagem. |
| Frequência acumulada | Fₖ=Σᵢ≤ₖ fᵢ | Somente para categorias ordenadas. |
| Classes | amplitude=b−a; m=(a+b)/2 | O ponto médio permite aproximação, não recupera valores individuais. |
| Checagem | Σfᵢ=n; Σhᵢ=1 | Diferenças pequenas podem decorrer de arredondamento. |`,
    ],
    credits: "IBGE Educa, Trocar celular? Trabalhando com frequência, moda e mediana, https://educa.ibge.gov.br/professores/educa-atividades/20649-trocar-celular-trabalhando-com-frequencia-moda-mediana.html; OpenStax, Introductory Statistics — data, variables and sampling, https://openstax.org/books/introductory-statistics/pages/1-introduction; Wikipédia, Estatística descritiva, https://pt.wikipedia.org/wiki/Estat%C3%ADstica_descritiva; síntese original. Consulta: 10 nov. 2026.",
  },
  "medidas-de-tendencia-central": {
    pages: [`# Medidas de tendência central

## Três resumos, três perguntas

Média, mediana e moda descrevem aspectos centrais distintos. Uma média pode ser puxada por valores extremos; a mediana usa a ordenação; a moda identifica o valor ou categoria mais frequente. Considere 10, 12, 12, 14, 42: a média é 18, mediana 12 e moda 12. Nenhuma medida é sempre “a melhor”: escolha de acordo com tipo de variável, forma da distribuição e pergunta.

A **média aritmética** divide a soma dos valores pelo número de observações. Leva todos em conta, o que é útil para totais equilibrados, mas sensível a valores extremos. Sua propriedade algébrica é que a soma dos desvios em relação à média é zero. A **média ponderada** atribui pesos: é apropriada quando observações representam quantidades diferentes ou quando se combinam notas com pesos explicitados. Não confunda peso com frequência se o desenho ou interpretação não permitir essa equivalência.

**Exemplo resolvido (ponderada).** Uma nota 6 vale peso 2 e nota 8 vale peso 3. A média é (6·2+8·3)/(2+3)=36/5=7,2. Em uma distribuição de frequências, valores repetidos podem ser calculados por x̄=Σxᵢfᵢ/Σfᵢ.

Fórmula: x̄ = (Σwᵢxᵢ)/(Σwᵢ)

Onde: xᵢ é cada valor e wᵢ seu peso, com soma positiva.

A **mediana** é o elemento central após ordenar os dados. Se n é ímpar, é o valor na posição (n+1)/2; se n é par, é a média dos dois valores centrais. Para 3, 5, 8, 12 a mediana é (5+8)/2=6,5 — pode não ser um valor observado. A mediana é resistente a mudanças em extremos, mas não revela a dispersão sozinha.

A **moda** é o valor ou categoria de maior frequência. Pode haver uma, várias ou nenhuma moda útil se todos os valores ocorrerem uma vez. É a medida central aplicável a categorias nominais: por exemplo, modalidade mais escolhida. Em dados agrupados, fala-se em classe modal; sem os valores originais, não se conhece necessariamente a moda exata.

## Comparar sem reduzir demais

Em distribuições aproximadamente simétricas e sem observações extremas marcantes, média e desvio padrão formam um resumo informativo. Em renda, tempos de espera ou outras distribuições assimétricas, mediana e quartis frequentemente descrevem melhor o centro e a metade central. Se média e mediana diferem bastante, isso pode sinalizar assimetria ou extremos, mas não identifica sozinho a causa. Em dados multimodais, reportar só uma média pode ocultar grupos distintos.

**Exercício respondido.** Para 4, 5, 5, 6, 20, a média é 8, a mediana 5 e a moda 5. O 20 puxa a média. Se a pergunta for “qual é o valor central da lista ordenada?”, a resposta é mediana 5; se for “qual categoria aparece mais?”, moda 5.

Fórmula: x̄ = (Σxᵢ)/n

Onde: xᵢ são os valores observados e n é a quantidade de observações.

Fórmula: x̄ = (Σwᵢxᵢ)/(Σwᵢ)

Onde: xᵢ é cada valor, wᵢ seu peso e a soma dos pesos deve ser positiva.

## Quadro de fórmulas e aplicações

| Medida | Fórmula ou regra | Aplicação e limite |
|---|---|---|
| Média simples | x̄=Σxᵢ/n | Sensível a extremos; unidade dos dados. |
| Média ponderada | x̄=Σwᵢxᵢ/Σwᵢ | Use pesos com interpretação definida. |
| Mediana | Ordenar; centro ou média dos dois centrais | Resume posição e resiste a extremos; não resume dispersão. |
| Moda | Valor/categoria mais frequente | Aplica-se também a categorias nominais. |`,
    ],
    credits: "IBGE Educa, A média aritmética, https://educa.ibge.gov.br/jovens/conheca-o-brasil/populacao/17862-media-pagina-inicial.html; IBGE Educa, A mediana, https://educa.ibge.gov.br/jovens/conheca-o-brasil/populacao/17870-a-mediana.html; Wikipédia, Mediana (estatística), https://pt.wikipedia.org/wiki/Mediana_(estat%C3%ADstica); Wikipédia, Moda (estatística), https://pt.wikipedia.org/wiki/Moda_(estat%C3%ADstica); síntese original. Consulta: 10 nov. 2026.",
  },
  "medidas-de-dispersao": {
    pages: [`# Medidas de dispersão

## Centro não mostra espalhamento

Dois conjuntos podem compartilhar a mesma média e diferir muito na variabilidade. A dispersão descreve o quanto os valores se afastam entre si ou de um centro. Para comparar grupos, primeiro verifique unidade, escala, período e se o centro escolhido faz sentido.

A **amplitude total** é máximo menos mínimo. É simples, mas depende apenas dos extremos e pode mudar muito por um valor atípico. O **desvio absoluto médio** calcula a média das distâncias absolutas à média: não há cancelamento entre desvios positivos e negativos, e a unidade permanece a mesma dos dados.

A **variância** resume desvios quadráticos em torno da média; por elevar ao quadrado, dá maior peso a desvios grandes. Se os dados são a população inteira que se quer descrever, divide-se a soma por N. Se os valores são uma amostra usada para estimar variância populacional, a convenção amostral comum divide por n−1 (correção de Bessel). Explicite qual caso o problema pede; as duas respostas não são intercambiáveis.

Fórmula: σ² = Σ(xᵢ−μ)²/N; s² = Σ(xᵢ−x̄)²/(n−1)

Onde: μ e N se referem à população; x̄ e n à amostra. A fórmula amostral estima a variância populacional.

**Exemplo resolvido.** Dados populacionais 2, 4, 6 têm média 4 e desvios −2, 0, 2. Quadrados: 4, 0, 4. Variância populacional = 8/3; desvio padrão = √(8/3)≈1,63. Se fossem amostra, s²=8/(3−1)=4 e s=2. A variância está em unidades ao quadrado; o **desvio padrão** volta à unidade dos dados e é mais diretamente interpretável.

## Quartis e comparação relativa

Quartis dividem os dados ordenados em quatro partes; Q₁ e Q₃ delimitam a metade central. O intervalo interquartil IIQ=Q₃−Q₁ é menos sensível a extremos que a amplitude. Há mais de uma convenção para obter quartis em amostras pequenas; use a convenção indicada e não compare resultados sem verificar o método.

O **coeficiente de variação** relaciona desvio padrão e média, comumente em porcentagem. Pode comparar dispersões relativas quando os dados estão em escala de razão, a média é positiva e não próxima de zero. Não é adequado para temperaturas Celsius (zero arbitrário) nem para média zero; nesses casos, o quociente perde interpretação.

**Exercício respondido.** Tempos 1, 3, 5 min: amplitude 4 min; média 3 min; DAM=(2+0+2)/3=4/3 min; variância populacional 8/3 min²; desvio padrão≈1,63 min. Uma dispersão não determina se o processo é bom ou ruim: isso depende de tolerâncias e contexto.

Fórmula: DAM = Σ|xᵢ−x̄|/n

Onde: xᵢ é cada dado, x̄ é a média e n é o número de observações.

Fórmula: σ² = Σ(xᵢ−μ)²/N; σ = √σ²

Onde: μ é a média da população e N seu tamanho.

Fórmula: s² = Σ(xᵢ−x̄)²/(n−1); s = √s²

Onde: x̄ é a média amostral e n é o tamanho da amostra; n−1 é a correção usual.

## Quadro de fórmulas e aplicações

| Medida | Fórmula | Aplicação e unidade |
|---|---|---|
| Amplitude | A=xmáx−xmín | Variação total; sensível a extremos. |
| DAM | Σ|xᵢ−x̄|/n | Distância média absoluta; unidade original. |
| Variância populacional | σ²=Σ(xᵢ−μ)²/N | População inteira; unidade ao quadrado. |
| Variância amostral | s²=Σ(xᵢ−x̄)²/(n−1) | Estimativa amostral usual da variância populacional. |
| Desvio padrão | σ=√σ²; s=√s² | Unidade original dos dados. |
| Intervalo interquartil | IIQ=Q₃−Q₁ | Dispersão da metade central. |
| Coeficiente de variação | CV=(s/x̄)·100% | Escala de razão e média positiva. |`,
    ],
    credits: "Universidade Federal de Viçosa, Luiz Alexandre Peternelli, Capítulo 2: Estatística Descritiva, Measure Evaluation, https://www.measureevaluation.org/resources/training/capacity-building-resources/data-quality-portuguese/Estatistica.pdf; Universidade Federal do Paraná, Estatística Básica: medidas de dispersão, https://www.leg.ufpr.br/~ara/teach/ebas/handout_04.html; Wikipédia, Estatística descritiva, https://pt.wikipedia.org/wiki/Estat%C3%ADstica_descritiva; síntese original. Consulta: 10 nov. 2026.",
  },
  "graficos-e-leitura-de-dados": {
    pages: [`# Gráficos e leitura de dados

## Escolher a forma pela pergunta

Gráficos tornam padrões visíveis, mas são representações seletivas. Barras comparam categorias discretas e devem separá-las; em barras de magnitude, base zero evita distorcer visualmente diferenças. Setores mostram composição de um todo, mas são difíceis para comparar partes parecidas e precisam fechar 100%. Linhas podem exibir evolução temporal quando medições sucessivas são comparáveis. Histogramas mostram distribuição de variável quantitativa agrupada em intervalos contíguos, sem espaços entre barras.

Em um histograma, a área de cada barra representa a frequência. Com classes de larguras iguais, a altura pode ser frequência; com larguras diferentes, use densidade (frequência dividida pela largura), para que a área continue proporcional à contagem. Não confunda histograma com gráfico de barras: no primeiro a posição numérica e os intervalos importam.

Fórmula: dᵢ = fᵢ/aᵢ

Onde: fᵢ é a frequência da classe e aᵢ sua amplitude; altura vezes amplitude representa frequência.

Um gráfico de dispersão põe pares de medidas quantitativas em eixos x e y, ajudando a observar associação, forma e pontos incomuns. O padrão pode ser crescente, decrescente, curvo ou inexistente. Tendência visual não prova causalidade; uma terceira variável pode explicar a associação, ou a direção causal pode ser outra.

## Auditoria visual

Leia título, fonte, data, população, período, unidade, denominador e legenda. Verifique se eixo começa em zero, se escala muda ao longo do tempo, se há intervalos omitidos, categorias ausentes, amostra não explicada ou cores sem significado. Um eixo truncado pode ser legítimo para detalhar pequenas mudanças, desde que o corte esteja claramente marcado e não induza a compará-lo com um gráfico de escala completa. Áreas e ícones devem crescer proporcionalmente ao dado; aumentar altura e largura simultaneamente pode exagerar diferenças.

**Exemplo resolvido.** Uma barra sobe de 98 para 100, mas o eixo vertical começa em 97: visualmente pode parecer aumento enorme, embora a diferença seja 2 unidades. Refaça a leitura no valor numérico e compare com eixo a partir de zero; pergunte também se a diferença é relevante para a pergunta.

**Exercício respondido.** Para mostrar a distribuição de alturas em uma turma, use histograma; para comparar meios de transporte categóricos, barras; para acompanhar temperatura diária em uma semana, linha com datas igualmente espaçadas. O gráfico correto depende do tipo de dado, e não de preferência estética.

Fórmula: hᵢ = fᵢ/n

Onde: fᵢ é a frequência da categoria e n o total válido.

Fórmula: dᵢ = fᵢ/amplitudeᵢ

Onde: fᵢ é a frequência da classe; dᵢ é a altura que faz a área da barra representar a frequência.

## Quadro de fórmulas e aplicações

| Conceito | Fórmula ou regra | Aplicação e limite |
|---|---|---|
| Frequência relativa | hᵢ=fᵢ/n | Compare proporções com denominadores explícitos. |
| Percentual | 100·hᵢ% | Expressa a parte de um total. |
| Histograma | altura=fᵢ/amplitudeᵢ | Para classes de larguras diferentes; área representa frequência. |
| Barras | Categorias separadas | Compara categorias discretas. |
| Linhas | Tempo ordenado em x | Exibe séries temporais comparáveis. |
| Leitura crítica | Fonte, unidade, recorte e escala | Verifique cortes, omissões e denominadores. |`,
    ],
    credits: "IBGE Educa, Tipos de gráficos no ensino, https://educa.ibge.gov.br/professores/educa-recursos/20773-tipos-de-graficos-no-ensino.html; NIST/SEMATECH, Engineering Statistics Handbook, https://www.itl.nist.gov/div898/handbook/; Wikipédia, Estatística descritiva, https://pt.wikipedia.org/wiki/Estat%C3%ADstica_descritiva; síntese original. Consulta: 10 nov. 2026.",
  },
  "analise-combinatoria": {
    pages: [`# Análise combinatória

## Contar sem listar tudo

Análise combinatória conta configurações possíveis. Antes da fórmula, defina os objetos, restrições e se a ordem importa. Um diagrama de árvore pode expor escolhas em etapas e impedir omissões. O **princípio aditivo** soma casos que não se sobrepõem; o **princípio multiplicativo** multiplica quantidades de escolhas sucessivas quando cada etapa pode ser combinada com as demais, ajustando a contagem quando há restrições.

**Exemplo.** Uma refeição escolhe 1 entre 3 sanduíches e 1 entre 2 bebidas: 3·2=6 combinações. Se o combo proíbe uma bebida com certo sanduíche, subtraia as combinações proibidas ou conte por casos; não aplique produto cegamente.

O fatorial n! = n(n−1)…2·1 conta ordenações de n objetos distintos. Por convenção 0!=1, pois há uma única ordenação do conjunto vazio, o que mantém fórmulas coerentes. **Permutação simples** ordena todos os n elementos: n!. Se há repetições indistinguíveis, divide-se pelas permutações internas repetidas. **Arranjo** seleciona e ordena k entre n; **combinação** seleciona k sem distinguir ordem.

Fórmula: A(n,k)=n!/(n−k)!; C(n,k)=n!/[k!(n−k)!]

Onde: n é o total de elementos e k a quantidade escolhida; arranjo considera ordem e combinação não.

**Exemplo resolvido.** Quantas senhas de 3 letras distintas se formam com A, B, C, D, E? Para cada posição há 5, depois 4, depois 3 escolhas: 5·4·3=60. A ordem importa (ABC é diferente de BAC), então é arranjo. Já escolher 3 representantes de 5 sem cargos: C(5,3)=5!/(3!2!)=10.

Se uma palavra tem n letras com repetições de frequências a,b,…, o número de anagramas distintos é n!/(a!b!…). Para escolher k elementos de n sem ordem, C(n,k)=n!/[k!(n−k)!]. A relação A(n,k)=C(n,k)·k! evidencia: escolhe-se o grupo e depois se ordena.

## Modelar restrições

Regras como “juntos”, “separados”, “ao menos um” e “sem repetição” alteram a contagem. Para objetos circulares, rotações que só mudam o ponto de início podem ser equivalentes; em mesa redonda, n pessoas distintas têm (n−1)! disposições se reflexos ainda contam como diferentes. Se reflexos também forem equivalentes, a contagem muda e depende de simetrias; explicite o que é considerado a mesma configuração.

**Exercício respondido.** Uma comissão de 2 pessoas é escolhida entre 6. Como os papéis são iguais, ordem não importa: C(6,2)=6·5/2=15. Se uma é presidente e outra vice, ordem/função importa: 6·5=30.

Fórmula: n! = n(n−1)…1; Pₙ=n!

Onde: n é o número de objetos distintos, todos usados na ordenação; por convenção, 0!=1.

Fórmula: A(n,k)=n!/(n−k)!; C(n,k)=n!/[k!(n−k)!]

Onde: n é o total e k o número selecionado; arranjo considera ordem, combinação não.

## Quadro de fórmulas e aplicações

| Situação | Fórmula | Aplicação e limite |
|---|---|---|
| Escolhas sucessivas | m₁·m₂·…·mₖ | Produto quando opções se combinam; trate restrições separadamente. |
| Permutação | Pₙ=n! | Ordena n elementos distintos. |
| Arranjo | A(n,k)=n!/(n−k)! | Seleciona e ordena k de n. |
| Combinação | C(n,k)=n!/[k!(n−k)!] | Seleciona k de n sem considerar ordem. |
| Repetições indistinguíveis | n!/(a!b!…) | Conta ordenações distintas com grupos repetidos. |`,
    ],
    credits: "OpenStax, Contemporary Mathematics, 7.1–7.6 (regra multiplicativa, permutações, combinações e aplicações), https://openstax.org/books/contemporary-mathematics/pages/7-introduction; Wikipédia, Combinatória, https://pt.wikipedia.org/wiki/Combinat%C3%B3ria; síntese original. Consulta: 10 nov. 2026.",
  },
  "probabilidade-classica": {
    pages: [`# Probabilidade clássica

## Espaço amostral e eventos

Um experimento aleatório tem resultados que não se conhecem com certeza antes de realizá-lo, embora suas possibilidades possam ser descritas. O **espaço amostral** Ω reúne resultados elementares; um **evento** A é um subconjunto de Ω. Evento certo é Ω; impossível é ∅; complementar Aᶜ reúne resultados que não pertencem a A.

No modelo clássico finito, os resultados elementares são equiprováveis. A regra de Laplace então define P(A)=n(A)/n(Ω). Essa condição é essencial: contar casos favoráveis e dividir pelo total não serve se os resultados não têm chances iguais. Uma moeda viciada, por exemplo, não pode ser tratada como equiprovável sem justificativa. Probabilidades ficam entre 0 e 1; P(Ω)=1, P(∅)=0 e P(Aᶜ)=1−P(A).

Fórmula: P(A) = n(A)/n(Ω)

Onde: n(A) conta resultados do evento e n(Ω) conta resultados equiprováveis do espaço amostral.

**Exemplo resolvido.** Ao lançar um dado honesto, Ω={1,2,3,4,5,6}. Evento “número par” tem {2,4,6}; probabilidade 3/6=1/2. Evento “resultado maior que 4” tem {5,6}; probabilidade 2/6=1/3. “Par ou maior que 4” corresponde à união {2,4,5,6}, logo 4/6=2/3 — o 6 pertence aos dois eventos, então somar 3+2 sem subtrair a interseção contaria duplicado.

## Combinar eventos e usar contagem

A união A∪B representa “A ou B”, inclusive quando ambos acontecem. A interseção A∩B representa “A e B”. Se A e B são incompatíveis, a interseção é vazia e as probabilidades somam diretamente. Para eventos gerais, subtrai-se P(A∩B). Em amostras sem reposição, o espaço amostral da segunda retirada muda depois da primeira; não trate as etapas como independentes.

Fórmula: P(A∪B)=P(A)+P(B)−P(A∩B)

Onde: P(A∩B) é a chance de ambos ocorrerem e se subtrai para evitar dupla contagem. Se os eventos são incompatíveis, essa parcela é zero.

**Exemplo resolvido.** Uma carta é retirada de um baralho padrão de 52. A = ás (4 cartas); B = copas (13 cartas); interseção = ás de copas (1). P(A∪B)=4/52+13/52−1/52=16/52=4/13. Isso ilustra que eventos podem ocorrer juntos.

Análise combinatória ajuda quando os resultados podem ser contados sem enumeração. Para escolher 2 cartas entre 5 sem ordem, há C(5,2)=10 mãos possíveis; se todas são igualmente prováveis, uma mão específica tem chance 1/10. Em problemas de senha ou sorteio, confirme se cada resultado final é realmente equiprovável: processos de geração podem atribuir chances desiguais mesmo quando a lista de resultados parece simétrica.

**Exercício respondido.** Uma urna tem 3 bolas vermelhas e 2 azuis; retira-se uma ao acaso. P(vermelha)=3/5 e P(não vermelha)=2/5. Se forem retiradas duas sem reposição, P(duas vermelhas)=(3/5)(2/4)=3/10; a segunda probabilidade é 2/4 porque uma vermelha já saiu.

## História e leitura da regra

Blaise Pascal e Pierre de Fermat discutiram problemas de jogos de azar em correspondência no século XVII, desenvolvendo raciocínios que ajudaram a formar o cálculo de probabilidades. Pierre-Simon Laplace sistematizou a concepção clássica e aplicações em sua obra de 1812. A equiprobabilidade é um modelo matemático útil, não uma lei universal da natureza: resultados reais podem exigir frequências experimentais ou modelos probabilísticos mais ricos.

OBRA: Ensaio filosófico sobre as probabilidades — Pierre-Simon Laplace (1814)
Resumo: Texto de divulgação e reflexão que apresenta o raciocínio probabilístico e suas aplicações a eventos físicos e sociais. Laplace expõe a concepção clássica baseada em casos igualmente possíveis e discute limites do conhecimento; é importante lê-la como formulação histórica, pois a probabilidade atual também contempla modelos frequentistas e axiomáticos.

OBRA: Tratado do triângulo aritmético — Blaise Pascal (publicado postumamente, 1665)
Resumo: Estudo do triângulo numérico hoje conhecido como triângulo de Pascal e de suas propriedades combinatórias. As relações entre coeficientes binomiais e contagem ajudam a organizar casos em problemas de jogos e probabilidades. A correspondência de Pascal com Fermat sobre jogos foi decisiva historicamente, mas não deve ser confundida com o conteúdo integral deste tratado.

**Exercício de síntese.** Um dado comum é lançado. Probabilidade de sair 1 ou 6: eventos disjuntos, 1/6+1/6=1/3. Probabilidade de sair número par ou maior que 4: {2,4,5,6}, quatro resultados, 4/6=2/3. Identificar interseção evita dupla contagem.

Fórmula: P(A)=n(A)/n(Ω)

Onde: n(A) conta resultados favoráveis e n(Ω) todos os resultados elementares, equiprováveis.

Fórmula: P(A∪B)=P(A)+P(B)−P(A∩B); P(Aᶜ)=1−P(A)

Onde: subtraímos a interseção para não contar duas vezes os resultados comuns.

## Quadro de fórmulas e aplicações

| Conceito | Fórmula | Aplicação e condição |
|---|---|---|
| Probabilidade clássica | P(A)=n(A)/n(Ω) | Apenas quando os resultados elementares são equiprováveis. |
| Complementar | P(Aᶜ)=1−P(A) | Útil para calcular “pelo menos um” pelo evento contrário. |
| União geral | P(A∪B)=P(A)+P(B)−P(A∩B) | “A ou B”, incluindo ocorrência conjunta. |
| União de incompatíveis | P(A∪B)=P(A)+P(B) | Válida se A∩B=∅. |
| Contagem | Arranjos/combinações para n(A), n(Ω) | Todas as configurações contadas devem ter chance igual. |`,
    ],
    credits: "OpenStax, Introductory Statistics, Probability Topics, https://openstax.org/books/introductory-statistics/pages/3-introduction-to-probability-topics; Wikipédia, Probabilidade, https://pt.wikipedia.org/wiki/Probabilidade; University of York, Fermat and Pascal on Probability (correspondência de 1654), https://www.york.ac.uk/depts/maths/histstat/pascal.htm; Bibliothèque nationale de France, Essai philosophique sur les probabilités (registro da edição de 1814), https://catalogue.bnf.fr/ark:/12148/cb30739024c; síntese original. Consulta: 10 nov. 2026.",
  },
} as const;


