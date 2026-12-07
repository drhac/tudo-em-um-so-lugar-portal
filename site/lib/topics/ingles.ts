import type { SubjectTopics } from "./types";

export const ingles: SubjectTopics = {
  area: "outros",
  slug: "ingles",
  name: "Inglês",
  tagline: "Vocabulário, leitura e conversação para o dia a dia.",
  intro:
    "Estruturas essenciais, estratégias de leitura e vocabulário para entender textos, provas e o inglês que aparece no trabalho e na tecnologia.",
  keywords: ["inglês", "english", "leitura", "verb tenses", "vocabulário", "ENEM"],
  groups: [
    {
      id: "bases-da-lingua",
      label: "Bases da Língua",
      tagline: "Tempos verbais e estruturas fundamentais.",
      topics: [
        {
          name: "Verb to be e pronomes",
          slug: "verb-to-be-e-pronomes",
          description: "Subject pronouns, possessives e apresentações.",
          icon: "user-round",
          year: 1,
        },
        {
          name: "Presente simples e contínuo",
          slug: "presente-simples-e-continuo",
          description: "Rotinas, verdades gerais e ações em andamento.",
          icon: "clock",
          year: 1,
        },
        {
          name: "Passado simples e contínuo",
          slug: "passado-simples-e-continuo",
          description: "Regulares, irregulares e narrativas no passado.",
          icon: "history",
          year: 1,
        },
        {
          name: "Present perfect",
          slug: "present-perfect",
          description: "Experiências, resultados presentes e since/for.",
          icon: "check",
          year: 2,
        },
        {
          name: "Futuro e modais",
          slug: "futuro-e-modais",
          description: "Will, going to, can, should, must e might.",
          icon: "calendar",
          year: 2,
        },
      ],
    },
    {
      id: "leitura-e-vocabulario",
      label: "Leitura e Vocabulário",
      tagline: "Entender sem traduzir palavra por palavra.",
      topics: [
        {
          name: "Skimming e scanning",
          slug: "skimming-e-scanning",
          description: "Ideia geral e informação específica em segundos.",
          icon: "eye",
          year: 2,
        },
        {
          name: "Vocabulário por contexto",
          slug: "vocabulario-por-contexto",
          description: "Deduzir sentido, prefixos, sufixos e famílias de palavras.",
          icon: "book-marked",
          year: 2,
        },
        {
          name: "Cognatos e falsos cognatos",
          slug: "cognatos-e-falsos-cognatos",
          description: "Palavras transparentes e as armadilhas do português.",
          icon: "spell-check",
          year: 1,
        },
        {
          name: "Conectivos e coesão",
          slug: "conectivos-e-coesao",
          description: "However, therefore, although e o encadeamento do texto.",
          icon: "link",
          year: 2,
        },
        {
          name: "Estratégias de leitura no ENEM",
          slug: "estrategias-de-leitura-no-enem",
          description: "Gêneros, charges, gráficos e títulos que entregam a resposta.",
          icon: "target",
          year: 3,
        },
      ],
    },
    {
      id: "producao-e-cultura",
      label: "Produção e Cultura",
      tagline: "Usar a língua para além da prova.",
      topics: [
        {
          name: "Escrita de e-mails e textos",
          slug: "escrita-de-emails-e-textos",
          description: "Formal e informal, estrutura e fórmulas prontas.",
          icon: "pen-line",
          year: 3,
        },
        {
          name: "Listening e pronúncia",
          slug: "listening-e-pronuncia",
          description: "Sons do inglês, contrações e compreensão oral.",
          icon: "headphones",
          year: 2,
        },
        {
          name: "Cultura dos países anglófonos",
          slug: "cultura-anglofona",
          description: "EUA, Reino Unido, África do Sul, Índia e Austrália.",
          icon: "globe-2",
          year: 3,
        },
        {
          name: "Phrasal verbs e expressões",
          slug: "phrasal-verbs-e-expressoes",
          description: "Verbos com partículas e expressões idiomáticas comuns.",
          icon: "message-square-text",
          year: 3,
        },
        {
          name: "Inglês no trabalho e na tecnologia",
          slug: "ingles-no-trabalho-e-tecnologia",
          description: "Currículo, reuniões, documentação e termos de TI.",
          icon: "briefcase",
          year: 3,
        },
      ],
    },
  ],
};
