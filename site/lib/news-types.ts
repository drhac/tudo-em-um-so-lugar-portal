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

export const TOTAL_MONITORED_FEEDS = 33;

export const OFFICIAL_AGENCIES_LIST = [
  { name: "Agência Brasil (EBC)", domain: "agenciabrasil.ebc.com.br", category: "Oficial", scope: "10 editorias: Educação, Meio Ambiente, Saúde, Direitos Humanos, Economia, Política, Justiça, Cultura, Geral e Internacional" },
  { name: "Agência IBGE Notícias", domain: "agenciadenoticias.ibge.gov.br", category: "Oficial", scope: "Dados oficiais de demografia, censo, inflação, renda e geografia" },
  { name: "ONU News Português", domain: "news.un.org", category: "Oficial", scope: "Organização das Nações Unidas — clima, direitos humanos e geopolítica" },
  { name: "OPAS / OMS Brasil", domain: "www.paho.org", category: "Oficial", scope: "Organização Pan-Americana da Saúde / OMS — saúde pública global" },
  { name: "Agência Fiocruz", domain: "agencia.fiocruz.br", category: "Universidade & Ciência", scope: "Pesquisa científica, SUS, vacinação e epidemiologia" },
  { name: "Agência Senado", domain: "www12.senado.leg.br", category: "Oficial", scope: "Legislação federal, políticas públicas e debates constitucionais" },
  { name: "Agência Câmara", domain: "www.camara.leg.br", category: "Oficial", scope: "Projetos de lei, direitos sociais, educação e cidadania" },
  { name: "UFPR Notícias", domain: "ufpr.br", category: "Universidade & Ciência", scope: "Pesquisas e pautas da Universidade Federal do Paraná" },
  { name: "O Perobal (UEL)", domain: "operobal.uel.br", category: "Universidade & Ciência", scope: "Portal jornalístico oficial da Universidade Estadual de Londrina" },
  { name: "UEM Notícias", domain: "noticias.uem.br", category: "Universidade & Ciência", scope: "Pesquisas científicas e extensão da Universidade Estadual de Maringá" },
  { name: "Jornal da USP", domain: "jornal.usp.br", category: "Universidade & Ciência", scope: "Ciência, saúde, meio ambiente e sociedade pela USP" },
  { name: "Jornal da Unicamp", domain: "jornal.unicamp.br", category: "Universidade & Ciência", scope: "Divulgação científica, tecnologia e humanidades pela Unicamp" },
  { name: "Pesquisa FAPESP", domain: "revistapesquisa.fapesp.br", category: "Universidade & Ciência", scope: "Referência em divulgação científica brasileira para Biologia, Química e Física" },
  { name: "The Conversation Brasil", domain: "theconversation.com", category: "Universidade & Ciência", scope: "Análises abertas escritas por professores e pesquisadores universitários" },
  { name: "Mongabay Brasil", domain: "brasil.mongabay.com", category: "Socioambiental", scope: "Jornalismo ambiental independente — Amazônia, Cerrado, Pantanal e clima" },
  { name: "((o))eco", domain: "oeco.org.br", category: "Socioambiental", scope: "Cobertura aprofundada de conservação, biomas e política ambiental" },
  { name: "Agência Pública", domain: "apublica.org", category: "Socioambiental", scope: "Jornalismo investigativo aberto sobre direitos humanos e políticas públicas" },
  { name: "BBC News Brasil", domain: "www.bbc.com", category: "Jornalismo Aberto", scope: "Reportagens de geopolítica, ciência, história e atualidades globais" },
  { name: "DW Brasil", domain: "www.dw.com", category: "Jornalismo Aberto", scope: "Análises internacionais de clima, economia e relações internacionais" },
  { name: "G1 (5 editorias abertas)", domain: "g1.globo.com", category: "Jornalismo Aberto", scope: "Educação, Meio Ambiente, Ciência e Saúde, Mundo e Economia (sem paywall)" },
] as const;
