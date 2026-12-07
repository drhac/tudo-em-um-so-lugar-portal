import type { SubjectTopics } from "./types";

export const literatura: SubjectTopics = {
  area: "outros",
  slug: "literatura",
  name: "Literatura",
  tagline: "Obras, estilos e autores que formam a leitura brasileira.",
  intro:
    "Um percurso pela literatura em língua portuguesa: escolas literárias, obras centrais e as chaves de leitura que a prova pede.",
  keywords: ["literatura", "barroco", "romantismo", "modernismo", "análise literária"],
  groups: [
    {
      id: "do-medieval-ao-romantismo",
      label: "Do Medieval ao Romantismo",
      tagline: "Quando a literatura brasileira começa.",
      topics: [
        {
          name: "Trovadorismo e humanismo",
          slug: "trovadorismo-e-humanismo",
          description: "Cantigas, novelas de cavalaria e o teatro de Gil Vicente.",
          icon: "music",
          year: 1,
        },
        {
          name: "Classicismo e Camões",
          slug: "classicismo-e-camoes",
          description: "Camões, medida nova e Os Lusíadas.",
          icon: "ship",
          year: 1,
        },
        {
          name: "Barroco e Arcadismo",
          slug: "barroco-e-arcadismo",
          description: "Gregório de Matos, contradição e o bucolismo árcade.",
          icon: "scale",
          year: 1,
        },
        {
          name: "Romantismo brasileiro",
          slug: "romantismo-brasileiro",
          description: "Indianismo, idealização e a prosa de Alencar.",
          icon: "feather",
          year: 2,
        },
        {
          name: "Poesia romântica",
          slug: "poesia-romantica",
          description: "Gonçalves Dias, Álvares de Azevedo e Castro Alves.",
          icon: "quote",
          year: 2,
        },
      ],
    },
    {
      id: "realismo-e-modernismo",
      label: "Realismo e Modernismo",
      tagline: "Crítica social e ruptura estética.",
      topics: [
        {
          name: "Realismo e Naturalismo",
          slug: "realismo-e-naturalismo",
          description: "Machado de Assis, Aluísio Azevedo e o determinismo.",
          icon: "book-open",
          year: 2,
        },
        {
          name: "Parnasianismo e Simbolismo",
          slug: "parnasianismo-e-simbolismo",
          description: "Culto à forma, sinestesia e linguagem sugestiva.",
          icon: "gem",
          year: 2,
        },
        {
          name: "Pré-modernismo",
          slug: "pre-modernismo",
          description: "Euclides da Cunha, Lima Barreto e o Brasil real.",
          icon: "flag",
          year: 3,
        },
        {
          name: "Modernismo: primeira fase",
          slug: "modernismo-primeira-fase",
          description: "Semana de 22, Macunaíma e a liberdade formal.",
          icon: "zap",
          year: 3,
        },
        {
          name: "Modernismo: segunda e terceira fases",
          slug: "modernismo-segunda-e-terceira-fases",
          description: "Drummond, Clarice, Guimarães Rosa e a geração de 45.",
          icon: "layers",
          year: 3,
        },
      ],
    },
    {
      id: "contemporaneo-e-analise",
      label: "Contemporâneo e Análise",
      tagline: "Novas vozes e ferramentas de leitura.",
      topics: [
        {
          name: "Literatura contemporânea",
          slug: "literatura-contemporanea",
          description: "Autores pós-1960, autoficção e literatura urbana.",
          icon: "book-marked",
          year: 3,
        },
        {
          name: "Poesia marginal e concretismo",
          slug: "poesia-marginal-e-concretismo",
          description: "Geração mimeógrafo, concretos e poesia visual.",
          icon: "type",
          year: 3,
        },
        {
          name: "Literatura afro-brasileira e indígena",
          slug: "literatura-afro-brasileira-e-indigena",
          description: "Vozes, resistência e a lei 11.645 no currículo.",
          icon: "users",
          year: 3,
        },
        {
          name: "Análise literária e figuras de linguagem",
          slug: "analise-literaria-e-figuras-de-linguagem",
          description: "Narrador, tempo, espaço, intertextualidade e figuras.",
          icon: "microscope",
          year: 2,
        },
        {
          name: "Literatura no ENEM",
          slug: "literatura-no-enem",
          description: "Como a prova cobra obras, contexto e interpretação.",
          icon: "target",
          year: 3,
        },
      ],
    },
  ],
};
