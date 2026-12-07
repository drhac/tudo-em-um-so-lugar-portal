import type { SubjectTopics } from "./types";

export const sociologia: SubjectTopics = {
  area: "humanas",
  slug: "sociologia",
  name: "Sociologia",
  tagline: "Sociedade, trabalho, cultura e desigualdades em análise.",
  intro:
    "Os clássicos que fundaram a sociologia e as chaves para ler o Brasil de hoje: trabalho, desigualdade, identidade e poder.",
  keywords: ["sociologia", "durkheim", "weber", "marx", "desigualdade", "movimentos sociais"],
  groups: [
    {
      id: "classicos",
      label: "Os Clássicos",
      tagline: "As teorias que inventaram a sociologia.",
      topics: [
        {
          name: "Comte e o positivismo",
          slug: "comte-e-o-positivismo",
          description: "A ciência da sociedade e a ordem como projeto.",
          icon: "compass",
          year: 1,
        },
        {
          name: "Durkheim",
          slug: "durkheim",
          description: "Fatos sociais, coesão, anomia e o método sociológico.",
          icon: "users",
          year: 1,
        },
        {
          name: "Weber",
          slug: "weber",
          description: "Ação social, tipos de dominação e o desencantamento do mundo.",
          icon: "scale",
          year: 1,
        },
        {
          name: "Marx",
          slug: "marx",
          description: "Classes, mais-valia, alienação e materialismo histórico.",
          icon: "hammer",
          year: 1,
        },
      ],
    },
    {
      id: "temas-estruturantes",
      label: "Temas Estruturantes",
      tagline: "Categorias para entender qualquer sociedade.",
      topics: [
        {
          name: "Cultura e identidade",
          slug: "cultura-e-identidade",
          description: "Etnocentrismo, relativismo cultural e identidades.",
          icon: "palette",
          year: 2,
        },
        {
          name: "Trabalho e capitalismo",
          slug: "trabalho-e-capitalismo",
          description: "Taylorismo, fordismo, toyotismo e trabalho precarizado.",
          icon: "briefcase",
          year: 2,
        },
        {
          name: "Desigualdade e estratificação",
          slug: "desigualdade-e-estratificacao",
          description: "Classes, castas, mobilidade social e concentração de renda.",
          icon: "chart-pie",
          year: 2,
        },
        {
          name: "Poder, Estado e cidadania",
          slug: "poder-estado-e-cidadania",
          description: "Formas de Estado, democracia, direitos e participação.",
          icon: "landmark",
          year: 2,
        },
        {
          name: "Movimentos sociais",
          slug: "movimentos-sociais",
          description: "Ação coletiva, sindicatos e lutas por reconhecimento.",
          icon: "megaphone",
          year: 2,
        },
      ],
    },
    {
      id: "brasil-e-contemporaneidade",
      label: "Brasil e Contemporaneidade",
      tagline: "As estruturas que atravessam a sociedade brasileira.",
      topics: [
        {
          name: "Formação social brasileira",
          slug: "formacao-social-brasileira",
          description: "Colonização, escravidão e a herança das desigualdades.",
          icon: "anchor",
          year: 3,
        },
        {
          name: "Racismo e desigualdade racial",
          slug: "racismo-e-desigualdade-racial",
          description: "Mito da democracia racial, cotas e movimento negro.",
          icon: "handshake",
          year: 3,
        },
        {
          name: "Gênero e sexualidade",
          slug: "genero-e-sexualidade",
          description: "Papéis de gênero, feminismos e diversidade.",
          icon: "heart-handshake",
          year: 3,
        },
        {
          name: "Mídia e sociedade em rede",
          slug: "midia-e-sociedade-em-rede",
          description: "Indústria cultural, redes sociais e desinformação.",
          icon: "network",
          year: 3,
        },
        {
          name: "Violência e segurança pública",
          slug: "violencia-e-seguranca-publica",
          description: "Criminalidade, encarceramento e políticas de segurança.",
          icon: "shield-alert",
          year: 3,
        },
      ],
    },
  ],
};
