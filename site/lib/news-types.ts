export type RepertoryAxisId =
  | "educacao"
  | "ambiental"
  | "geografico"
  | "social"
  | "historico"
  | "saude";

export type RepertoryAxisMeta = {
  id: RepertoryAxisId;
  label: string;
  shortLabel: string;
  description: string;
  accentHex: string;
  badgeClass: string;
  activeTabClass: string;
  dotClass: string;
};

export const REPERTORY_AXES: ReadonlyArray<RepertoryAxisMeta> = [
  {
    id: "educacao",
    label: "Educação",
    shortLabel: "Educação",
    description: "ENEM, ensino público, alfabetização, tecnologia educacional e ciência escolar.",
    accentHex: "#38bdf8",
    badgeClass: "border-exatas/45 bg-exatas/12 text-text",
    activeTabClass: "border-exatas/70 bg-exatas/16 text-text shadow-card",
    dotClass: "bg-exatas",
  },
  {
    id: "ambiental",
    label: "Ambiental",
    shortLabel: "Ambiental",
    description: "Clima, Amazônia, biomas, energia limpa, desmatamento e conferências climáticas.",
    accentHex: "#34d399",
    badgeClass: "border-naturezas/45 bg-naturezas/12 text-text",
    activeTabClass: "border-naturezas/70 bg-naturezas/16 text-text shadow-card",
    dotClass: "bg-naturezas",
  },
  {
    id: "geografico",
    label: "Geográfico",
    shortLabel: "Geográfico",
    description: "Geopolítica, urbanização, demografia IBGE, economia global, migrações e território.",
    accentHex: "#2dd4bf",
    badgeClass: "border-teal-400/45 bg-teal-400/12 text-text",
    activeTabClass: "border-teal-400/70 bg-teal-400/16 text-text shadow-card",
    dotClass: "bg-teal-400",
  },
  {
    id: "social",
    label: "Nível Social",
    shortLabel: "Social",
    description: "Desigualdade, direitos humanos, trabalho, renda, cidadania e inclusão social.",
    accentHex: "#a78bfa",
    badgeClass: "border-humanas/45 bg-humanas/12 text-text",
    activeTabClass: "border-humanas/70 bg-humanas/16 text-text shadow-card",
    dotClass: "bg-humanas",
  },
  {
    id: "historico",
    label: "Histórico",
    shortLabel: "Histórico",
    description: "Democracia, legislação, marcos históricos, patrimônio cultural e relações internacionais.",
    accentHex: "#facc15",
    badgeClass: "border-outros/45 bg-outros/12 text-text",
    activeTabClass: "border-outros/70 bg-outros/16 text-text shadow-card",
    dotClass: "bg-outros",
  },
  {
    id: "saude",
    label: "Saúde",
    shortLabel: "Saúde",
    description: "Saúde pública, SUS, vacinação, epidemiologia, pesquisa Fiocruz e saúde mental.",
    accentHex: "#fb7185",
    badgeClass: "border-rose-400/45 bg-rose-400/12 text-text",
    activeTabClass: "border-rose-400/70 bg-rose-400/16 text-text shadow-card",
    dotClass: "bg-rose-400",
  },
];

export const REPERTORY_AXIS_MAP: Record<RepertoryAxisId, RepertoryAxisMeta> =
  REPERTORY_AXES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<RepertoryAxisId, RepertoryAxisMeta>,
  );

export const VALID_REPERTORY_AXES = new Set<RepertoryAxisId>(
  REPERTORY_AXES.map((a) => a.id),
);

export type CuratedNewsItem = {
  id: string;
  title: string;
  summary: string;
  repertoryTip: string;
  axis: RepertoryAxisId;
  secondaryAxes: RepertoryAxisId[];
  topics: string[];
  subjects: string[];
  sourceName: string;
  sourceDomain: string;
  sourceUrl: string;
  publishedAt: string;
  publishedDate: string;
  curatedAt: string;
  relevanceScore: number;
};

export type NewsSyncRunSummary = {
  id: number;
  checkedAt: string;
  sourcesChecked: number;
  candidatesFound: number;
  itemsAdded: number;
  status: string;
  storageMode?: string;
};

export type PublicNewsPayload = {
  items: CuratedNewsItem[];
  total: number;
  totalCatalog: number;
  axisCounts: Record<RepertoryAxisId, number>;
  topTopics: Array<{ topic: string; count: number }>;
  sources: Array<{ name: string; count: number }>;
  availableDates: string[];
  lastSync: NewsSyncRunSummary | null;
  syncRuns: NewsSyncRunSummary[];
  intervalMinutes: number;
  storageSource: "d1" | "static_fallback";
};

export const OFFICIAL_AGENCIES_LIST = [
  { name: "Agência Brasil (EBC)", domain: "agenciabrasil.ebc.com.br", scope: "Educação, Meio Ambiente, Saúde, Direitos Humanos, Geral e Internacional" },
  { name: "Agência IBGE Notícias", domain: "agenciadenoticias.ibge.gov.br", scope: "Dados oficiais de demografia, economia, inflação e geografia" },
  { name: "ONU News Português", domain: "news.un.org", scope: "Organização das Nações Unidas — clima, direitos humanos e geopolítica" },
  { name: "Agência Fiocruz", domain: "agencia.fiocruz.br", scope: "Pesquisa científica, saúde pública, SUS e epidemiologia" },
  { name: "Agência Senado", domain: "www12.senado.leg.br", scope: "Legislação federal, políticas públicas e debates constitucionais" },
  { name: "Agência Câmara", domain: "www.camara.leg.br", scope: "Projetos de lei, direitos sociais, educação e cidadania" },
  { name: "BBC News Brasil", domain: "www.bbc.com", scope: "Reportagens aprofundadas de geopolítica, ciência e atualidades" },
  { name: "DW Brasil", domain: "www.dw.com", scope: "Análises internacionais de clima, história, economia e Europa/América Latina" },
] as const;
