export type HistoryYear = 1 | 2 | 3;

export type HistoryTopic = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  year: HistoryYear;
};

export type HistoryGroup = {
  id: string;
  label: string;
  tagline: string;
  topics: HistoryTopic[];
};

/**
 * Fonte única dos tópicos de História do ensino médio.
 * O conteúdo de cada tópico virá do banco de dados na próxima etapa;
 * aqui ficam apenas identidade, rota e agrupamento.
 */
export const historyGroups: HistoryGroup[] = [
  {
    id: "antiguidade-medievo",
    label: "Antiguidade e Medievo",
    tagline: "Das primeiras sociedades ao mundo feudal.",
    topics: [
      {
        name: "Pré-História",
        slug: "pre-historia",
        description: "Primeiros humanos, agricultura e formação das primeiras sociedades.",
        icon: "flame",
        year: 1,
      },
      {
        name: "Mesopotâmia",
        slug: "mesopotamia",
        description: "Cidades-Estado, escrita cuneiforme e os primeiros códigos.",
        icon: "landmark",
        year: 1,
      },
      {
        name: "Egito Antigo",
        slug: "egito-antigo",
        description: "Nilo, faraós, pirâmides e uma civilização de milênios.",
        icon: "pyramid",
        year: 1,
      },
      {
        name: "Grécia Antiga",
        slug: "grecia-antiga",
        description: "Pólis, democracia ateniense, filosofia e cultura clássica.",
        icon: "columns-3",
        year: 1,
      },
      {
        name: "Imperadores romanos e legado",
        slug: "imperadores-romanos",
        description: "Governantes, instituições e legados do Império Romano e de Bizâncio.",
        icon: "landmark",
        year: 1,
      },
      {
        name: "Roma Antiga",
        slug: "roma-antiga",
        description: "República, Império, direito romano e expansão mediterrânea.",
        icon: "landmark",
        year: 1,
      },
      {
        name: "Feudalismo",
        slug: "feudalismo",
        description: "Senhores, servos, Igreja e a organização do mundo medieval.",
        icon: "castle",
        year: 1,
      },
      {
        name: "Islã e Bizâncio",
        slug: "isla-e-bizancio",
        description: "Expansão islâmica, Império Bizantino e rotas comerciais.",
        icon: "moon",
        year: 1,
      },
      {
        name: "Reinos africanos",
        slug: "reinos-africanos",
        description: "Impérios de Gana, Mali e Axum e o comércio transaariano.",
        icon: "gem",
        year: 1,
      },
      {
        name: "América pré-colombiana",
        slug: "america-pre-colombiana",
        description: "Maias, astecas e incas antes da chegada europeia.",
        icon: "building-2",
        year: 1,
      },
    ],
  },
  {
    id: "modernidade-revolucoes",
    label: "Modernidade e Revoluções",
    tagline: "Novas ideias, novos mundos e a queda do Antigo Regime.",
    topics: [
      {
        name: "Renascimento",
        slug: "renascimento",
        description: "Humanismo, arte, ciência e a nova visão de mundo.",
        icon: "palette",
        year: 2,
      },
      {
        name: "Reformas religiosas",
        slug: "reformas-religiosas",
        description: "Lutero, Calvino, Contrarreforma e as guerras de religião.",
        icon: "book-open",
        year: 2,
      },
      {
        name: "Espanhóis na América",
        slug: "espanhois-na-america",
        description: "Primeiras expedições, conquista, povos originários e resistência.",
        icon: "globe",
        year: 1,
      },
      {
        name: "Grandes Navegações",
        slug: "grandes-navegacoes",
        description: "Expansão marítima, comércio colonial e encontro de mundos.",
        icon: "ship",
        year: 2,
      },
      {
        name: "Iluminismo",
        slug: "iluminismo",
        description: "Razão, direitos naturais e crítica ao Antigo Regime.",
        icon: "lightbulb",
        year: 2,
      },
      {
        name: "Revolução Industrial",
        slug: "revolucao-industrial",
        description: "Máquina a vapor, fábricas e a nova sociedade do trabalho.",
        icon: "factory",
        year: 2,
      },
      {
        name: "Revolução Francesa",
        slug: "revolucao-francesa",
        description: "Queda do Antigo Regime, jacobinos e a era napoleônica.",
        icon: "flag",
        year: 2,
      },
      {
        name: "Independências da América",
        slug: "independencias-da-america",
        description: "Processos de ruptura colonial nos EUA e na América Latina.",
        icon: "map",
        year: 2,
      },
    ],
  },
  {
    id: "brasil-colonia-imperio",
    label: "Brasil: Colônia e Império",
    tagline: "Do encontro de povos à construção do Estado nacional.",
    topics: [
      {
        name: "Povos originários",
        slug: "povos-originarios",
        description: "Diversidade indígena antes e depois da colonização.",
        icon: "users",
        year: 1,
      },
      {
        name: "Colonização portuguesa",
        slug: "colonizacao-portuguesa",
        description: "Capitanias, governo-geral e a montagem da colônia.",
        icon: "anchor",
        year: 1,
      },
      {
        name: "Açúcar e escravidão",
        slug: "acucar-e-escravidao",
        description: "Engenhos, tráfico atlântico e resistência negra.",
        icon: "wheat",
        year: 1,
      },
      {
        name: "Mineração e interiorização",
        slug: "mineracao-e-interiorizacao",
        description: "Ouro em Minas, urbanização e deslocamento populacional.",
        icon: "gem",
        year: 1,
      },
      {
        name: "Revoltas coloniais",
        slug: "revoltas-coloniais",
        description: "Conjurações e movimentos contra o domínio português.",
        icon: "flame",
        year: 1,
      },
      {
        name: "Independência do Brasil",
        slug: "independencia-do-brasil",
        description: "Da corte no Rio ao 7 de setembro e ao Primeiro Reinado.",
        icon: "flag",
        year: 2,
      },
      {
        name: "Primeiro Reinado",
        slug: "primeiro-reinado",
        description: "D. Pedro I, Constituição de 1824 e crise política.",
        icon: "crown",
        year: 2,
      },
      {
        name: "Período Regencial",
        slug: "periodo-regencial",
        description: "Regências, revoltas provinciais e centralização.",
        icon: "scale",
        year: 2,
      },
      {
        name: "Segundo Reinado",
        slug: "segundo-reinado",
        description: "Café, imigração, Guerra do Paraguai e abolicionismo.",
        icon: "landmark",
        year: 2,
      },
      {
        name: "Abolição e imigração",
        slug: "abolicao-e-imigracao",
        description: "Lei Áurea, movimento abolicionista e mão de obra livre.",
        icon: "handshake",
        year: 2,
      },
    ],
  },
  {
    id: "brasil-republica",
    label: "Brasil República",
    tagline: "Do coronelismo à democracia contemporânea.",
    topics: [
      {
        name: "República Velha",
        slug: "republica-velha",
        description: "Coronelismo, café com leite e a política dos governadores.",
        icon: "vote",
        year: 2,
      },
      {
        name: "Era Vargas",
        slug: "era-vargas",
        description: "Revolução de 1930, Estado Novo e legislação trabalhista.",
        icon: "megaphone",
        year: 3,
      },
      {
        name: "Populismo e desenvolvimentismo",
        slug: "populismo-e-desenvolvimentismo",
        description: "JK, Brasília e os anos 1950–1964.",
        icon: "rocket",
        year: 3,
      },
      {
        name: "Ditadura Militar",
        slug: "ditadura-militar",
        description: "1964, AI-5, milagre econômico e resistência.",
        icon: "shield-alert",
        year: 3,
      },
      {
        name: "Redemocratização",
        slug: "redemocratizacao",
        description: "Diretas Já, Constituição de 1988 e nova cidadania.",
        icon: "flag",
        year: 3,
      },
      {
        name: "Presidentes do Brasil",
        slug: "presidentes-do-brasil",
        description: "Governantes da República, governos e transformações desde 1889.",
        icon: "landmark",
        year: 3,
      },
      {
        name: "Nova República",
        slug: "nova-republica",
        description: "Planos econômicos, estabilização e Brasil recente.",
        icon: "landmark",
        year: 3,
      },
    ],
  },
  {
    id: "mundo-contemporaneo",
    label: "Mundo Contemporâneo",
    tagline: "Guerras, totalitarismos e a ordem global.",
    topics: [
      {
        name: "Imperialismo",
        slug: "imperialismo",
        description: "Partilha da África, Ásia e a corrida colonial.",
        icon: "globe",
        year: 3,
      },
      {
        name: "Primeira Guerra Mundial",
        slug: "primeira-guerra-mundial",
        description: "Trincheiras, alianças e o fim dos grandes impérios.",
        icon: "swords",
        year: 3,
      },
      {
        name: "Revolução Russa",
        slug: "revolucao-russa",
        description: "1917, bolcheviques e a construção da URSS.",
        icon: "hammer",
        year: 3,
      },
      {
        name: "Entreguerras e nazifascismo",
        slug: "entreguerras-e-nazifascismo",
        description: "Crise de 1929, totalitarismos e caminho para a guerra.",
        icon: "megaphone",
        year: 3,
      },
      {
        name: "Segunda Guerra Mundial",
        slug: "segunda-guerra-mundial",
        description: "Conflito global, Holocausto e reordenamento mundial.",
        icon: "shield",
        year: 3,
      },
      {
        name: "Guerra Fria",
        slug: "guerra-fria",
        description: "EUA x URSS, corrida armamentista e disputas por influência.",
        icon: "rocket",
        year: 3,
      },
      {
        name: "Descolonização da África e Ásia",
        slug: "descolonizacao-da-africa-e-asia",
        description: "Independências, pan-africanismo e novos Estados.",
        icon: "map-pin",
        year: 3,
      },
      {
        name: "América Latina no século XX",
        slug: "america-latina-no-seculo-xx",
        description: "Revoluções, ditaduras e redemocratizações.",
        icon: "users",
        year: 3,
      },
      {
        name: "Globalização e mundo atual",
        slug: "globalizacao-e-mundo-atual",
        description: "Redes, tecnologia, migrações e desafios globais.",
        icon: "network",
        year: 3,
      },
    ],
  },
];

export const allHistoryTopics: HistoryTopic[] = historyGroups.flatMap((group) => group.topics);

export const totalHistoryTopics = allHistoryTopics.length;

export function getHistoryTopic(slug: string): HistoryTopic | undefined {
  return allHistoryTopics.find((topic) => topic.slug === slug);
}

export function getHistoryGroupOf(slug: string): HistoryGroup | undefined {
  return historyGroups.find((group) => group.topics.some((topic) => topic.slug === slug));
}

export const yearLabels: Record<HistoryYear, string> = {
  1: "1º ano",
  2: "2º ano",
  3: "3º ano",
};


