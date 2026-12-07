import type { SubjectTopics } from "./types";

export const educacaoFisica: SubjectTopics = {
  area: "outros",
  slug: "educacao-fisica",
  name: "Educação Física",
  tagline: "Corpo, movimento, esporte e saúde coletiva.",
  intro:
    "O corpo em movimento sob três olhares: a fisiologia que explica o esforço, as práticas corporais que compõem a cultura e as questões sociais do esporte.",
  keywords: ["educação física", "esporte", "saúde", "capacidades físicas", "cultura corporal"],
  groups: [
    {
      id: "movimento-e-saude",
      label: "Movimento e Saúde",
      tagline: "O que acontece no corpo quando ele se move.",
      topics: [
        {
          name: "Corpo e movimento",
          slug: "corpo-e-movimento",
          description: "Postura, coordenação, equilíbrio e consciência corporal.",
          icon: "person-standing",
          year: 1,
        },
        {
          name: "Capacidades físicas",
          slug: "capacidades-fisicas",
          description: "Força, resistência, velocidade, flexibilidade e agilidade.",
          icon: "activity",
          year: 1,
        },
        {
          name: "Fisiologia do exercício",
          slug: "fisiologia-do-exercicio",
          description: "Sistemas energéticos, frequência cardíaca e recuperação.",
          icon: "heart-pulse",
          year: 2,
        },
        {
          name: "Saúde e qualidade de vida",
          slug: "saude-e-qualidade-de-vida",
          description: "Sedentarismo, alimentação, sono e saúde mental.",
          icon: "leaf",
          year: 2,
        },
        {
          name: "Primeiros socorros e prevenção",
          slug: "primeiros-socorros-e-prevencao",
          description: "Lesões, RICE, hidratação e segurança na prática.",
          icon: "shield",
          year: 2,
        },
      ],
    },
    {
      id: "esportes-e-praticas",
      label: "Esportes e Práticas",
      tagline: "A cultura corporal em ação.",
      topics: [
        {
          name: "Esportes coletivos",
          slug: "esportes-coletivos",
          description: "Futebol, vôlei, basquete e handebol: regras e táticas.",
          icon: "users",
          year: 1,
        },
        {
          name: "Esportes individuais",
          slug: "esportes-individuais",
          description: "Atletismo, natação, tênis e modalidades de marca.",
          icon: "timer",
          year: 1,
        },
        {
          name: "Lutas e artes marciais",
          slug: "lutas-e-artes-marciais",
          description: "Judô, capoeira, boxe e respeito às regras.",
          icon: "shield-alert",
          year: 2,
        },
        {
          name: "Ginásticas",
          slug: "ginasticas",
          description: "Artística, rítmica, acrobática e ginástica geral.",
          icon: "accessibility",
          year: 2,
        },
        {
          name: "Danças e atividades rítmicas",
          slug: "dancas-e-atividades-ritmicas",
          description: "Danças populares, urbanas e expressão corporal.",
          icon: "music",
          year: 3,
        },
      ],
    },
    {
      id: "cultura-e-sociedade",
      label: "Cultura e Sociedade",
      tagline: "O esporte para além do placar.",
      topics: [
        {
          name: "Jogos e brincadeiras",
          slug: "jogos-e-brincadeiras",
          description: "Jogos populares, cooperativos e sua transmissão cultural.",
          icon: "gamepad-2",
          year: 1,
        },
        {
          name: "Esporte e mídia",
          slug: "esporte-e-midia",
          description: "Espetáculo, patrocínio e ídolos esportivos.",
          icon: "megaphone",
          year: 3,
        },
        {
          name: "Inclusão e adaptação",
          slug: "inclusao-e-adaptacao",
          description: "Paradesporto, acessibilidade e práticas adaptadas.",
          icon: "accessibility",
          year: 3,
        },
        {
          name: "Corpo, gênero e identidade",
          slug: "corpo-genero-e-identidade",
          description: "Padrões corporais, preconceito e diversidade no esporte.",
          icon: "users-round",
          year: 3,
        },
      ],
    },
  ],
};
