import type { SubjectTopics } from "./types";

export const espanhol: SubjectTopics = {
  area: "outros",
  slug: "espanhol",
  name: "Espanhol",
  tagline: "Compreensão e expressão em língua espanhola.",
  intro:
    "Do primeiro “hola” à interpretação de textos: estruturas essenciais do espanhol, tempos verbais e leitura crítica de textos em língua espanhola.",
  keywords: ["espanhol", "língua espanhola", "verbos", "leitura", "cultura hispânica"],
  groups: [
    {
      id: "lingua-e-comunicacao",
      label: "Língua e Comunicação",
      tagline: "As bases para se apresentar e interagir.",
      topics: [
        {
          name: "Saludos y presentaciones",
          slug: "saludos-y-presentaciones",
          description: "Cumprimentos, apresentações e fórmulas de cortesia.",
          icon: "message-circle",
          year: 1,
        },
        {
          name: "Alfabeto e pronúncia",
          slug: "alfabeto-e-pronuncia",
          description: "Sons, acentuação e diferenças em relação ao português.",
          icon: "languages",
          year: 1,
        },
        {
          name: "Artigos, gênero e número",
          slug: "artigos-genero-e-numero",
          description: "El/la, substantivos, adjetivos e plural.",
          icon: "type",
          year: 1,
        },
        {
          name: "Presente do indicativo",
          slug: "presente-do-indicativo",
          description: "Verbos regulares, irregulares e rotina.",
          icon: "clock",
          year: 1,
        },
        {
          name: "Verbos reflexivos e cotidiano",
          slug: "verbos-reflexivos-e-cotidiano",
          description: "Levantarse, ducharse e a descrição do dia a dia.",
          icon: "sun",
          year: 1,
        },
      ],
    },
    {
      id: "tempos-e-estruturas",
      label: "Tempos e Estruturas",
      tagline: "Narrar o passado e projetar o futuro.",
      topics: [
        {
          name: "Pretérito perfecto",
          slug: "preterito-perfecto",
          description: "He hablado: ações recentes e experiências de vida.",
          icon: "check",
          year: 2,
        },
        {
          name: "Pretérito indefinido e imperfecto",
          slug: "preterito-indefinido-e-imperfecto",
          description: "Ações pontuais x cenário e hábitos no passado.",
          icon: "history",
          year: 2,
        },
        {
          name: "Futuro e condicional",
          slug: "futuro-e-condicional",
          description: "Planos, hipóteses e fórmulas de educação.",
          icon: "calendar",
          year: 2,
        },
        {
          name: "Subjuntivo",
          slug: "subjuntivo",
          description: "Desejo, dúvida e opinião nas orações subordinadas.",
          icon: "scale",
          year: 3,
        },
        {
          name: "Comparativos e superlativos",
          slug: "comparativos-e-superlativos",
          description: "Más que, menos que, tan como e formas irregulares.",
          icon: "arrow-left-right",
          year: 2,
        },
      ],
    },
    {
      id: "textos-e-cultura",
      label: "Textos e Cultura",
      tagline: "Ler o mundo em espanhol.",
      topics: [
        {
          name: "Compreensão de textos",
          slug: "compreensao-de-textos",
          description: "Ideia central, inferência e vocabulário pelo contexto.",
          icon: "book-open",
          year: 3,
        },
        {
          name: "Produção escrita",
          slug: "producao-escrita",
          description: "E-mails, mensagens e pequenos textos argumentativos.",
          icon: "pen-line",
          year: 3,
        },
        {
          name: "Cultura hispano-americana",
          slug: "cultura-hispano-americana",
          description: "Países, costumes, música e diversidade linguística.",
          icon: "globe",
          year: 3,
        },
        {
          name: "Falsos amigos e vocabulário",
          slug: "falsos-amigos-e-vocabulario",
          description: "Palavras que enganam e campos semânticos frequentes.",
          icon: "spell-check",
          year: 2,
        },
        {
          name: "Espanhol no ENEM",
          slug: "espanhol-no-enem",
          description: "Estratégias de prova, gêneros textuais e pegadinhas.",
          icon: "target",
          year: 3,
        },
      ],
    },
  ],
};
