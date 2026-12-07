export type AreaId = "humanas" | "exatas" | "naturezas" | "outros";

export type Subject = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  /** Rota dedicada. Sem isso, o card cai no stub da área com `?materia=slug`. */
  href?: string;
};

export type Area = {
  id: AreaId;
  label: string;
  tagline: string;
  accent: string;
  subjects: Subject[];
};

/** Fonte única de verdade da home. Ordem alfabética dentro de cada grupo. */
export const areas: Area[] = [
  {
    id: "humanas",
    label: "Humanas",
    tagline: "Sociedade, tempo e espaço.",
    accent: "violet",
    subjects: [
      {
        name: "Filosofia",
        slug: "filosofia",
        description: "Perguntas antigas que ainda organizam o pensamento.",
        icon: "brain",
        href: "/humanas/filosofia/",
      },
      {
        name: "Geografia",
        slug: "geografia",
        description: "Espaços, territórios, clima e dinâmicas da população.",
        icon: "globe",
        href: "/humanas/geografia/",
      },
      {
        name: "História",
        slug: "historia",
        description: "Do passado ao presente, com causas e consequências.",
        icon: "landmark",
        href: "/humanas/historia/",
      },
      {
        name: "Sociologia",
        slug: "sociologia",
        description: "Sociedade, trabalho, cultura e desigualdades em análise.",
        icon: "users",
        href: "/humanas/sociologia/",
      },
    ],
  },
  {
    id: "exatas",
    label: "Exatas",
    tagline: "Números, formas e lógica.",
    accent: "sky",
    subjects: [
      {
        name: "Estatística",
        slug: "estatistica",
        description: "Ler dados, gráficos e probabilidades com critério.",
        icon: "chart-column",
        href: "/exatas/estatistica/",
      },
      {
        name: "Geometria",
        slug: "geometria",
        description: "Formas, medidas e relações no plano e no espaço.",
        icon: "shapes",
        href: "/exatas/geometria/",
      },
      {
        name: "Matemática",
        slug: "matematica",
        description: "Números, funções e raciocínio passo a passo.",
        icon: "sigma",
        href: "/exatas/matematica/",
      },
      {
        name: "Matemática Financeira",
        slug: "matematica-financeira",
        description: "Juros, porcentagem e decisões de dinheiro no dia a dia.",
        icon: "wallet",
        href: "/exatas/matematica-financeira/",
      },
    ],
  },
  {
    id: "naturezas",
    label: "Naturezas",
    tagline: "Vida, matéria e fenômenos.",
    accent: "emerald",
    subjects: [
      {
        name: "Biologia",
        slug: "biologia",
        description: "Vida, células, corpos e ecossistemas em conexão.",
        icon: "dna",
        href: "/naturezas/biologia/",
      },
      {
        name: "Física",
        slug: "fisica",
        description: "Movimento, energia e forças explicados com clareza.",
        icon: "atom",
        href: "/naturezas/fisica/",
      },
      {
        name: "Química",
        slug: "quimica",
        description: "Substâncias, reações e o mundo em escala molecular.",
        icon: "flask-conical",
        href: "/naturezas/quimica/",
      },
    ],
  },
  {
    id: "outros",
    label: "Outros",
    tagline: "Línguas, linguagens e corpo.",
    accent: "amber",
    subjects: [
      {
        name: "Artes",
        slug: "artes",
        description: "Linguagens visuais, música, teatro e história da arte.",
        icon: "palette",
        href: "/outros/artes/",
      },
      {
        name: "Educação Física",
        slug: "educacao-fisica",
        description: "Corpo, movimento, esporte e saúde coletiva.",
        icon: "dumbbell",
        href: "/outros/educacao-fisica/",
      },
      {
        name: "Espanhol",
        slug: "espanhol",
        description: "Compreensão e expressão em língua espanhola.",
        icon: "message-square-text",
        href: "/outros/espanhol/",
      },
      {
        name: "Inglês",
        slug: "ingles",
        description: "Vocabulário, leitura e conversação para o dia a dia.",
        icon: "languages",
        href: "/outros/ingles/",
      },
      {
        name: "Literatura",
        slug: "literatura",
        description: "Obras, estilos e autores que formam a leitura brasileira.",
        icon: "feather",
        href: "/outros/literatura/",
      },
      {
        name: "Português",
        slug: "portugues",
        description: "Gramática, leitura e produção de texto em prática.",
        icon: "book-open",
        href: "/outros/portugues/",
      },
      {
        name: "Projeto de Vida",
        slug: "projeto-de-vida",
        description: "Escolhas, objetivos e caminhos após o ensino médio.",
        icon: "compass",
        href: "/outros/projeto-de-vida/",
      },
      {
        name: "Redação",
        slug: "redacao",
        description: "Estrutura, argumento e repertório para escrever melhor.",
        icon: "pen-line",
        href: "/outros/redacao/",
      },
    ],
  },
];

export const allSubjects: Subject[] = areas.flatMap((area) => area.subjects);

export const totalSubjects = allSubjects.length;

export function getArea(id: string): Area | undefined {
  return areas.find((area) => area.id === id);
}

export function getSubject(areaId: AreaId, slug: string): Subject | undefined {
  return getArea(areaId)?.subjects.find((subject) => subject.slug === slug);
}

/** Minúsculas, sem acento e com espaços normalizados (busca). */
export function normalizeTerm(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
