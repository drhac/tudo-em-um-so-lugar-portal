import type { SubjectTopics } from "./types";

export const projetoDeVida: SubjectTopics = {
  area: "outros",
  slug: "projeto-de-vida",
  name: "Projeto de Vida",
  tagline: "Escolhas, objetivos e caminhos após o ensino médio.",
  intro:
    "Um espaço para pensar com método: quem você é, o que quer construir e quais passos tornam esse plano possível — inclusive financeiramente.",
  keywords: ["projeto de vida", "carreira", "autoconhecimento", "ENEM", "finanças pessoais"],
  groups: [
    {
      id: "autoconhecimento",
      label: "Autoconhecimento",
      tagline: "Entender o ponto de partida.",
      topics: [
        {
          name: "Identidade e valores",
          slug: "identidade-e-valores",
          description: "O que importa para você e como isso orienta escolhas.",
          icon: "user-round",
          year: 1,
        },
        {
          name: "Habilidades e interesses",
          slug: "habilidades-e-interesses",
          description: "Mapear forças, preferências e áreas de curiosidade.",
          icon: "compass",
          year: 1,
        },
        {
          name: "Hábitos e rotina de estudo",
          slug: "habitos-e-rotina-de-estudo",
          description: "Métodos, metas semanais e organização do tempo.",
          icon: "calendar",
          year: 1,
        },
        {
          name: "Inteligência emocional",
          slug: "inteligencia-emocional",
          description: "Autoconsciência, ansiedade e decisões sob pressão.",
          icon: "heart-handshake",
          year: 2,
        },
      ],
    },
    {
      id: "escolhas-e-futuro",
      label: "Escolhas e Futuro",
      tagline: "Transformar interesse em caminho concreto.",
      topics: [
        {
          name: "Mundo do trabalho",
          slug: "mundo-do-trabalho",
          description: "Profissões, competências e novas formas de trabalho.",
          icon: "briefcase",
          year: 2,
        },
        {
          name: "Carreiras e profissões",
          slug: "carreiras-e-profissoes",
          description: "Conhecer cursos, rotinas e mercado de cada área.",
          icon: "graduation-cap",
          year: 3,
        },
        {
          name: "Ensino superior e cursos técnicos",
          slug: "ensino-superior-e-cursos-tecnicos",
          description: "Sisu, Prouni, Fies, institutos federais e tecnólogos.",
          icon: "library",
          year: 3,
        },
        {
          name: "ENEM e vestibulares",
          slug: "enem-e-vestibulares",
          description: "Como funcionam, o que cobram e como se preparar.",
          icon: "target",
          year: 3,
        },
        {
          name: "Empreendedorismo e renda",
          slug: "empreendedorismo-e-renda",
          description: "Ideias, custos, precificação e renda extra com responsabilidade.",
          icon: "rocket",
          year: 3,
        },
      ],
    },
    {
      id: "cidadania-e-planejamento",
      label: "Cidadania e Planejamento",
      tagline: "Plano que se sustenta no mundo real.",
      topics: [
        {
          name: "Cidadania e participação",
          slug: "cidadania-e-participacao",
          description: "Direitos, deveres, voto e ação na comunidade.",
          icon: "landmark",
          year: 3,
        },
        {
          name: "Finanças pessoais",
          slug: "financas-pessoais",
          description: "Orçamento, poupança, cartão e dívidas.",
          icon: "piggy-bank",
          year: 2,
        },
        {
          name: "Metas e plano de ação",
          slug: "metas-e-plano-de-acao",
          description: "Objetivos de curto e longo prazo com passos mensuráveis.",
          icon: "flag",
          year: 1,
        },
        {
          name: "Saúde mental e bem-estar",
          slug: "saude-mental-e-bem-estar",
          description: "Sono, redes sociais, apoio e busca de ajuda.",
          icon: "heart-pulse",
          year: 2,
        },
      ],
    },
  ],
};
