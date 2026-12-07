import type { SubjectTopics } from "./types";

export const artes: SubjectTopics = {
  area: "outros",
  slug: "artes",
  name: "Artes",
  tagline: "Linguagens visuais, música, teatro e história da arte.",
  intro:
    "Ver, ouvir e interpretar: as linguagens artísticas, os períodos que moldaram a arte ocidental e brasileira e as relações entre arte, política e patrimônio.",
  keywords: ["artes", "história da arte", "modernismo", "patrimônio", "arte contemporânea"],
  groups: [
    {
      id: "linguagens-artisticas",
      label: "Linguagens Artísticas",
      tagline: "Os materiais e códigos de cada expressão.",
      topics: [
        {
          name: "Elementos das artes visuais",
          slug: "elementos-das-artes-visuais",
          description: "Linha, forma, cor, luz, textura e composição.",
          icon: "palette",
          year: 1,
        },
        {
          name: "Música e som",
          slug: "musica-e-som",
          description: "Ritmo, melodia, harmonia, timbre e notação.",
          icon: "music",
          year: 1,
        },
        {
          name: "Teatro e performance",
          slug: "teatro-e-performance",
          description: "Corpo, espaço cênico, personagem e dramaturgia.",
          icon: "theater",
          year: 1,
        },
        {
          name: "Dança e corpo",
          slug: "danca-e-corpo",
          description: "Movimento, coreografia e danças tradicionais.",
          icon: "person-standing",
          year: 1,
        },
        {
          name: "Fotografia e audiovisual",
          slug: "fotografia-e-audiovisual",
          description: "Enquadramento, luz, edição e narrativa visual.",
          icon: "camera",
          year: 2,
        },
      ],
    },
    {
      id: "historia-da-arte",
      label: "História da Arte",
      tagline: "Como o olhar mudou ao longo do tempo.",
      topics: [
        {
          name: "Arte antiga e medieval",
          slug: "arte-antiga-e-medieval",
          description: "Egito, Grécia, Roma, arte bizantina e gótica.",
          icon: "pyramid",
          year: 1,
        },
        {
          name: "Renascimento e barroco",
          slug: "renascimento-e-barroco",
          description: "Perspectiva, humanismo, claro-escuro e o barroco mineiro.",
          icon: "frame",
          year: 2,
        },
        {
          name: "Modernismo europeu",
          slug: "modernismo-europeu",
          description: "Impressionismo, cubismo, expressionismo e surrealismo.",
          icon: "brush",
          year: 2,
        },
        {
          name: "Arte brasileira",
          slug: "arte-brasileira",
          description: "Barroco, academicismo, Semana de 22 e modernismo.",
          icon: "flag",
          year: 2,
        },
        {
          name: "Vanguardas e arte contemporânea",
          slug: "vanguardas-e-arte-contemporanea",
          description: "Dadaísmo, pop art, instalação e arte digital.",
          icon: "gem",
          year: 3,
        },
      ],
    },
    {
      id: "arte-e-sociedade",
      label: "Arte e Sociedade",
      tagline: "Quem produz, quem consome e o que fica.",
      topics: [
        {
          name: "Patrimônio cultural",
          slug: "patrimonio-cultural",
          description: "Patrimônio material, imaterial e políticas de preservação.",
          icon: "landmark",
          year: 3,
        },
        {
          name: "Arte e política",
          slug: "arte-e-politica",
          description: "Censura, protesto, propaganda e arte engajada.",
          icon: "megaphone",
          year: 3,
        },
        {
          name: "Leitura de obras",
          slug: "leitura-de-obras",
          description: "Análise formal, contextual e iconográfica.",
          icon: "eye",
          year: 2,
        },
        {
          name: "Artes integradas e tecnologia",
          slug: "artes-integradas-e-tecnologia",
          description: "Instalações, videoarte, arte generativa e games.",
          icon: "monitor",
          year: 3,
        },
      ],
    },
  ],
};
