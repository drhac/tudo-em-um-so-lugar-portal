import type { SubjectTopics } from "./types";

export const matematica: SubjectTopics = {
  area: "exatas",
  slug: "matematica",
  name: "Matemática",
  tagline: "Números, funções e raciocínio passo a passo.",
  intro:
    "Álgebra, funções, sequências e números complexos: a estrutura que sustenta o cálculo e o raciocínio do ensino médio.",
  keywords: ["matemática", "funções", "logaritmo", "progressão", "matrizes", "números complexos"],
  groups: [
    {
      id: "algebra-e-funcoes",
      label: "Álgebra e Funções",
      tagline: "O comportamento das grandezas que variam.",
      topics: [
        {
          name: "Conceito de função",
          slug: "conceito-de-funcao",
          description: "Domínio, contradomínio, imagem, gráficos e propriedades das funções.",
          icon: "function-square",
          year: 1,
        },
        {
          name: "Conjuntos e intervalos",
          slug: "conjuntos-e-intervalos",
          description: "Operações com conjuntos, domínio e notação de intervalos.",
          icon: "brackets",
          year: 1,
        },
        {
          name: "Função afim",
          slug: "funcao-afim",
          description: "Retas, coeficiente angular e problemas de proporção.",
          icon: "chart-line",
          year: 1,
        },
        {
          name: "Função quadrática",
          slug: "funcao-quadratica",
          description: "Parábola, vértice, raízes e máximo ou mínimo.",
          icon: "chart-column",
          year: 1,
        },
        {
          name: "Função modular",
          slug: "funcao-modular",
          description: "Módulo, gráficos em V e equações modulares.",
          icon: "brackets",
          year: 2,
        },
        {
          name: "Função exponencial",
          slug: "funcao-exponencial",
          description: "Crescimento exponencial, juros e meia-vida.",
          icon: "trending-up",
          year: 2,
        },
        {
          name: "Logaritmos",
          slug: "logaritmos",
          description: "Definição, propriedades e equações logarítmicas.",
          icon: "function-square",
          year: 2,
        },
      ],
    },
    {
      id: "sequencias-e-contagem",
      label: "Sequências e Contagem",
      tagline: "Padrões, agrupamentos e sistemas.",
      topics: [
        {
          name: "Progressões aritméticas",
          slug: "progressoes-aritmeticas",
          description: "Termo geral, soma dos termos e aplicações.",
          icon: "plus",
          year: 2,
        },
        {
          name: "Progressões geométricas",
          slug: "progressoes-geometricas",
          description: "Razão, termo geral e soma de PG infinita.",
          icon: "infinity",
          year: 2,
        },
        {
          name: "Análise combinatória",
          slug: "analise-combinatoria",
          description: "Princípio multiplicativo, arranjos, permutações e combinações.",
          icon: "grid-3x3",
          year: 2,
        },
        {
          name: "Binômio de Newton",
          slug: "binomio-de-newton",
          description: "Triângulo de Pascal e termo geral do binômio.",
          icon: "superscript",
          year: 3,
        },
        {
          name: "Matrizes e determinantes",
          slug: "matrizes-e-determinantes",
          description: "Operações, matriz inversa e determinantes 2x2 e 3x3.",
          icon: "table",
          year: 3,
        },
        {
          name: "Sistemas lineares",
          slug: "sistemas-lineares",
          description: "Escalonamento, discussão e interpretação geométrica.",
          icon: "equal",
          year: 3,
        },
      ],
    },
    {
      id: "numeros-e-polinomios",
      label: "Números e Polinômios",
      tagline: "A aritmética por dentro.",
      topics: [
        {
          name: "Conjuntos numéricos",
          slug: "conjuntos-numericos",
          description: "Naturais, inteiros, racionais, irracionais e reais.",
          icon: "hash",
          year: 1,
        },
        {
          name: "Polinômios e equações",
          slug: "polinomios-e-equacoes",
          description: "Grau, divisão, teorema do resto e relações de Girard.",
          icon: "function-square",
          year: 3,
        },
        {
          name: "Números complexos",
          slug: "numeros-complexos",
          description: "Unidade imaginária, forma algébrica e trigonométrica.",
          icon: "radical",
          year: 3,
        },
        {
          name: "Porcentagem e proporção",
          slug: "porcentagem-e-proporcao",
          description: "Razão, regra de três, acréscimos e descontos sucessivos.",
          icon: "percent",
          year: 1,
        },
      ],
    },
  ],
};

