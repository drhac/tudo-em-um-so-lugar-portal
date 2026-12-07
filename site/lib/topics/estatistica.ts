import type { SubjectTopics } from "./types";

export const estatistica: SubjectTopics = {
  area: "exatas",
  slug: "estatistica",
  name: "Estatística",
  tagline: "Ler dados, gráficos e probabilidades com critério.",
  intro:
    "Das tabelas do dia a dia à interpretação de pesquisas: organizar dados, resumir padrões, calcular chances e desconfiar de números mal apresentados.",
  keywords: ["estatística", "probabilidade", "média", "desvio padrão", "gráficos", "amostragem"],
  groups: [
    {
      id: "estatistica-descritiva",
      label: "Estatística Descritiva",
      tagline: "Transformar dados brutos em informação.",
      topics: [
        {
          name: "População e amostra",
          slug: "populacao-e-amostra",
          description: "O que é amostrar bem e por que isso muda a conclusão.",
          icon: "users",
          year: 1,
        },
        {
          name: "Variáveis e tabelas",
          slug: "variaveis-e-tabelas",
          description: "Variáveis qualitativas, quantitativas e distribuição de frequência.",
          icon: "table",
          year: 1,
        },
        {
          name: "Medidas de tendência central",
          slug: "medidas-de-tendencia-central",
          description: "Média, mediana e moda — quando cada uma representa melhor.",
          icon: "chart-column",
          year: 1,
        },
        {
          name: "Medidas de dispersão",
          slug: "medidas-de-dispersao",
          description: "Amplitude, variância e desvio padrão na prática.",
          icon: "activity",
          year: 2,
        },
        {
          name: "Gráficos e leitura de dados",
          slug: "graficos-e-leitura-de-dados",
          description: "Barras, setores, histogramas e gráficos que enganam.",
          icon: "chart-line",
          year: 1,
        },
      ],
    },
    {
      id: "probabilidade",
      label: "Probabilidade",
      tagline: "Medir a incerteza com rigor.",
      topics: [
        {
          name: "Análise combinatória",
          slug: "analise-combinatoria",
          description: "Princípio multiplicativo, permutações e combinações.",
          icon: "grid-3x3",
          year: 2,
        },
        {
          name: "Probabilidade clássica",
          slug: "probabilidade-classica",
          description: "Espaço amostral, eventos e a regra de Laplace.",
          icon: "percent",
          year: 2,
        },
        {
          name: "Probabilidade condicional",
          slug: "probabilidade-condicional",
          description: "Eventos dependentes, árvores de decisão e independência.",
          icon: "git-branch",
          year: 3,
        },
        {
          name: "Distribuições e esperança",
          slug: "distribuicoes-e-esperanca",
          description: "Variável aleatória, valor esperado e distribuição binomial.",
          icon: "chart-pie",
          year: 3,
        },
      ],
    },
    {
      id: "inferencia-e-interpretacao",
      label: "Inferência e Interpretação",
      tagline: "Do dado à conclusão — com honestidade.",
      topics: [
        {
          name: "Amostragem e viés",
          slug: "amostragem-e-vies",
          description: "Amostra aleatória, margem de erro e vieses comuns.",
          icon: "target",
          year: 3,
        },
        {
          name: "Intervalo de confiança",
          slug: "intervalo-de-confianca",
          description: "O que significa dizer “95% de confiança”.",
          icon: "brackets",
          year: 3,
        },
        {
          name: "Correlação e regressão",
          slug: "correlacao-e-regressao",
          description: "Reta de ajuste, coeficiente de correlação e causalidade.",
          icon: "trending-up",
          year: 3,
        },
        {
          name: "Interpretação crítica de pesquisas",
          slug: "interpretacao-critica-de-pesquisas",
          description: "Recortes, percentuais e conclusões apressadas na mídia.",
          icon: "newspaper",
          year: 3,
        },
      ],
    },
  ],
};
