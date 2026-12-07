import type { SubjectTopics } from "./types";

export const filosofia: SubjectTopics = {
  area: "humanas",
  slug: "filosofia",
  name: "Filosofia",
  tagline: "Perguntas antigas que ainda organizam o pensamento.",
  intro:
    "Do espanto dos primeiros gregos à ética contemporânea: os filósofos, as perguntas e os conceitos que estruturam o modo como pensamos.",
  keywords: ["filosofia", "filosofia antiga", "ética", "política", "existencialismo"],
  groups: [
    {
      id: "origem-e-antiguidade",
      label: "Origem e Antiguidade",
      tagline: "Do mito ao logos: as primeiras perguntas racionais.",
      topics: [
        {
          name: "Escolas e correntes filosóficas",
          slug: "escolas-filosoficas",
          description: "Principais escolas, autores, obras e debates filosóficos.",
          icon: "book-open",
          year: 1,
        },
        {
          name: "Pré-socráticos",
          slug: "pre-socraticos",
          description: "Tales, Heráclito e Parmênides: a busca pelo princípio de tudo.",
          icon: "waves",
          year: 1,
        },
        {
          name: "Sócrates e Platão",
          slug: "socrates-e-platao",
          description: "Método socrático, mundo das ideias e o nascimento da dialética.",
          icon: "message-circle",
          year: 1,
        },
        {
          name: "Aristóteles",
          slug: "aristoteles",
          description: "Lógica, virtude e a classificação do conhecimento.",
          icon: "scale",
          year: 1,
        },
        {
          name: "Helenismo e estoicismo",
          slug: "helenismo-e-estoicismo",
          description: "Epicurismo, estoicismo e a arte de viver bem.",
          icon: "leaf",
          year: 1,
        },
      ],
    },
    {
      id: "medievo-e-modernidade",
      label: "Medievo e Modernidade",
      tagline: "Fé e razão, depois dúvida e método.",
      topics: [
        {
          name: "Patrística e Agostinho",
          slug: "patristica-e-agostinho",
          description: "Fé cristã encontra a filosofia grega e nasce a teologia.",
          icon: "book-open",
          year: 1,
        },
        {
          name: "Escolástica e Tomás de Aquino",
          slug: "escolastica-e-tomas-de-aquino",
          description: "Aristóteles na universidade medieval e a síntese tomista.",
          icon: "building-2",
          year: 1,
        },
        {
          name: "Racionalismo",
          slug: "racionalismo",
          description: "Descartes, dúvida metódica e a razão como fundamento.",
          icon: "lightbulb",
          year: 2,
        },
        {
          name: "Empirismo",
          slug: "empirismo",
          description: "Locke e Hume: conhecer começa na experiência.",
          icon: "eye",
          year: 2,
        },
        {
          name: "Kant e o criticismo",
          slug: "kant-e-o-criticismo",
          description: "A revolução copernicana do conhecimento e o dever moral.",
          icon: "compass",
          year: 2,
        },
      ],
    },
    {
      id: "contemporanea-e-temas",
      label: "Contemporânea e Temas",
      tagline: "Sistema, existência e crítica da sociedade.",
      topics: [
        {
          name: "Hegel e a dialética",
          slug: "hegel-e-a-dialetica",
          description: "História como movimento do espírito e a lógica dos opostos.",
          icon: "circle",
          year: 3,
        },
        {
          name: "Nietzsche",
          slug: "nietzsche",
          description: "Crítica da moral, niilismo e a afirmação da vida.",
          icon: "hammer",
          year: 3,
        },
        {
          name: "Existencialismo",
          slug: "existencialismo",
          description: "Sartre, liberdade e a existência que precede a essência.",
          icon: "person-standing",
          year: 3,
        },
        {
          name: "Escola de Frankfurt",
          slug: "escola-de-frankfurt",
          description: "Indústria cultural, razão instrumental e crítica da modernidade.",
          icon: "factory",
          year: 3,
        },
        {
          name: "Ética e política contemporânea",
          slug: "etica-e-politica-contemporanea",
          description: "Justiça, direitos humanos e os dilemas da vida em comum.",
          icon: "landmark",
          year: 3,
        },
      ],
    },
  ],
};

