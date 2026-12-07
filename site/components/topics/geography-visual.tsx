"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Clock,
  Compass,
  Globe,
  GraduationCap,
  Layers,
  Map as MapIcon,
  Ruler,
  Trees,
} from "lucide-react";

type GeographyVisualProps = {
  slug: string;
  className?: string;
};

/* ============================================================================
 * 1. PAINEL INTERATIVO DE BIOMAS & DOMÍNIOS MORFOCLIMÁTICOS DO BRASIL
 * ========================================================================== */

type BiomeId =
  | "amazonia"
  | "cerrado"
  | "caatinga"
  | "pantanal"
  | "mata-atlantica"
  | "araucarias"
  | "pampa";

type BiomeInfo = {
  id: BiomeId;
  name: string;
  domain: string;
  color: string;
  climate: string;
  soil: string;
  vegetation: string;
  threats: string;
  examFocus: string;
  areaShare: string;
};

const BIOMES: Record<BiomeId, BiomeInfo> = {
  amazonia: {
    id: "amazonia",
    name: "Amazônia",
    domain: "Domínio Amazônico (Aziz Ab’Sáber)",
    color: "#10B981",
    climate:
      "Equatorial úmido: temperaturas elevadas o ano todo (25–28 °C), baixa amplitude térmica e chuvas abundantes (> 2.000 mm/ano) com atuação da mEc.",
    soil:
      "Em geral latossolos profundos, ácidos e pobres em nutrientes minerais — a fertilidade depende da reciclagem rápida da serapilheira (húmus superficial).",
    vegetation:
      "Floresta latifoliada, perene, higrófila e heterogênea, estratificada em mata de igapó (alagada), mata de várzea e mata de terra firme.",
    threats:
      "Arco do Desmatamento, expansão agropecuária ilegal, grilagem, garimpo com mercúrio e queimadas que enfraquecem os rios voadores.",
    examFocus:
      "ENEM e UFPR cobram os 'rios voadores' (umidade amazônica irrigando o Centro-Oeste/Sudeste/Sul) e o paradoxo floresta exuberante × solo pobre.",
    areaShare: "~49% do território",
  },
  cerrado: {
    id: "cerrado",
    name: "Cerrado",
    domain: "Domínio dos Cerrados",
    color: "#F59E0B",
    climate:
      "Tropical típico (semiúmido): duas estações bem definidas — verão quente e chuvoso e inverno seco.",
    soil:
      "Latossolos antigos, profundos, ácidos e ricos em alumínio; corrigidos com calagem (calcário) para agricultura intensiva.",
    vegetation:
      "Savana brasileira: árvores baixas de troncos retorcidos, casca grossa (proteção ao fogo natural), raízes profundas (xilopódios) e estrato herbáceo.",
    threats:
      "Fronteira agrícola (MATOPIBA), monoculturas de soja/milho, pecuária extensiva e perda de nascentes (é o 'berço das águas' do Brasil).",
    examFocus:
      "Hotspot de biodiversidade, calagem do solo ácido e papel hidrológico (abastece 8 das 12 grandes bacias hidrográficas brasileiras).",
    areaShare: "~24% do território",
  },
  caatinga: {
    id: "caatinga",
    name: "Caatinga",
    domain: "Domínio das Caatingas (Depressão Sertaneja)",
    color: "#FB923C",
    climate:
      "Semiárido: altas temperaturas, chuvas escassas e irregulares (< 800 mm/ano) devido ao bloqueio orográfico da Borborema e atuação de massas secas.",
    soil:
      "Solos rasos, pedregosos e pouco intemperizados, porém relativamente férteis em minerais quando recebem irrigação adequada.",
    vegetation:
      "Exclusivamente brasileira: xerófila, caducifólia (perde folhas na seca), com espinhos e cactáceas (mandacaru, xique-xique, juazeiro).",
    threats:
      "Desertificação (núcleos de Cabrobó, Gilbués, Irauçuba e Seridó), salinização por irrigação mal manejada e extração de lenha.",
    examFocus:
      "Indústria da seca vs. convivência com o semiárido (cisternas de placas), rios intermitentes e o rio São Francisco como rio perene.",
    areaShare: "~10% do território",
  },
  pantanal: {
    id: "pantanal",
    name: "Pantanal",
    domain: "Faixa de Transição / Planície Pantaneira",
    color: "#0EA5E9",
    climate:
      "Tropical continental com cheias sazonais: verão chuvoso alaga até 80% da planície sedimentar do rio Paraguai; inverno seco.",
    soil:
      "Solos aluviais e hidromórficos em planície sedimentar de baixíssima declividade, com renovação periódica de sedimentos.",
    vegetation:
      "Mosaico complexo (ecótono) combinando espécies do Cerrado, Amazônia, Chaco e Mata Atlântica, com plantas aquáticas e campos inundáveis.",
    threats:
      "Incêndios de grande escala em períodos de estiagem severa, assoreamento das nascentes no planalto vizinho e pecuária extensiva.",
    examFocus:
      "Maior planície alagável contínua do planeta; destaque para a dependência das chuvas no planalto (Cerrado) para manter o pulso de inundação.",
    areaShare: "~1,8% do território",
  },
  "mata-atlantica": {
    id: "mata-atlantica",
    name: "Mata Atlântica",
    domain: "Domínio dos Mares de Morros",
    color: "#34D399",
    climate:
      "Tropical litorâneo úmido e subtropical úmido: chuvas orográficas abundantes na Serra do Mar pela massa Tropical Atlântica (mTa).",
    soil:
      "Solos profundos (massapê no Nordeste, latossolos no Sudeste), muito suscetíveis a deslizamentos e voçorocas sem cobertura vegetal.",
    vegetation:
      "Floresta ombrófila densa, latifoliada, perene e riquíssima em epífitas (bromélias, orquídeas), pau-brasil, ipês e manguezais costeiros.",
    threats:
      "Bioma historicamente mais devastado (resta ~12% da cobertura original em fragmentos) por urbanização costeira, especulação e ciclos agrícolas.",
    examFocus:
      "Hotspot mundial, corredores ecológicos, deslizamentos em encostas urbanas (Mares de Morros) e importância da Serra do Mar no PR/SP/RJ.",
    areaShare: "~13% original",
  },
  araucarias: {
    id: "araucarias",
    name: "Mata de Araucárias (Paraná)",
    domain: "Domínio das Araucárias (Planalto Meridional)",
    color: "#8B5CF6",
    climate:
      "Subtropical úmido (Cfa/Cfb): verões amenos a quentes, invernos frios com geadas frequentes e chuvas bem distribuídas o ano todo.",
    soil:
      "Terra roxa (nitossolo férteis de decomposição do basalto no Norte/Oeste do PR) e cambissolos/latossolos nos Campos Gerais.",
    vegetation:
      "Floresta Ombrófila Mista: aciculifoliada (folhas em agulha), aberta e homogênea, dominada pela Araucaria angustifolia (pinheiro-do-paraná), erva-mate e imbuia.",
    threats:
      "Ciclo madeireiro histórico do século XX, expansão agrícola e urbana reduziram a floresta original a menos de 3% de remanescentes preservados.",
    examFocus:
      "Clássico em UFPR e UEM! Relação entre altitude dos planaltos paranaenses, clima subtropical, terra roxa e preservação da Araucária.",
    areaShare: "Planalto Sul / PR",
  },
  pampa: {
    id: "pampa",
    name: "Pampa (Campos Sulinos)",
    domain: "Domínio das Pradarias / Coxilhas",
    color: "#38BDF8",
    climate:
      "Subtropical úmido com as quatro estações bem definidas, invernos rigorosos sob ação da massa Polar Atlântica (mPa) e alta amplitude térmica anual.",
    soil:
      "Solos férteis em relevo suavemente ondulado (coxilhas), porém arenosos e frágeis em setores do sudoeste gaúcho.",
    vegetation:
      "Formação campestre herbácea (gramíneas), com matas ciliares acompanhando cursos d'água.",
    threats:
      "Arenização (processo distinto da desertificação, ligado a solos arenosos + chuvas + sobrepastoreio), monocultura de soja e silvicultura.",
    examFocus:
      "Pegadinha recorrente no ENEM: no Pampa ocorre ARENIZAÇÃO (clima úmido), enquanto na Caatinga ocorre DESERTIFICAÇÃO (clima semiárido).",
    areaShare: "~2,1% do território",
  },
};

const BIOME_ORDER: BiomeId[] = [
  "amazonia",
  "cerrado",
  "caatinga",
  "pantanal",
  "mata-atlantica",
  "araucarias",
  "pampa",
];

function BiomasVisual({ className }: { className: string }) {
  const [selected, setSelected] = useState<BiomeId>("amazonia");
  const current = BIOMES[selected];

  return (
    <section
      aria-labelledby="geo-biomas-title"
      className={`rounded-xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
    >
      <div className="flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/12 px-3 py-1 text-xs font-medium text-[var(--accent-text)]">
            <Trees className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Laboratório de Geografia Física</span>
          </div>
          <h2
            id="geo-biomas-title"
            className="mt-2 font-display text-xl font-semibold tracking-tight text-text sm:text-2xl"
          >
            Biomas & Domínios Morfoclimáticos do Brasil
          </h2>
          <p className="mt-1 text-sm text-text-soft">
            Clique em uma região no mapa esquemático ou nos botões abaixo para explorar clima,
            solo, vegetação e cobranças de vestibular.
          </p>
        </div>
        <span className="text-xs font-medium text-text-muted">
          7 regiões · inclui Mata de Araucárias (PR)
        </span>
      </div>

      {/* Seletor rápido acessível */}
      <div
        role="tablist"
        aria-label="Selecionar bioma brasileiro"
        className="mt-4 flex flex-wrap gap-1.5"
      >
        {BIOME_ORDER.map((id) => {
          const item = BIOMES[id];
          const active = selected === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${
                active
                  ? "border-[var(--accent)]/55 bg-[var(--accent)]/18 text-[var(--accent-text)]"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* Grid Mapa SVG + Ficha Técnica */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Mapa Esquemático SVG Clicável */}
        <div className="flex flex-col items-center justify-center rounded-lg border border-line bg-bg/70 p-4 lg:col-span-5">
          <svg
            viewBox="0 0 360 370"
            role="img"
            aria-label="Mapa esquemático interativo dos biomas e domínios morfoclimáticos do Brasil"
            className="h-auto w-full max-w-[340px]"
          >
            {/* Linhas imaginárias de referência */}
            <line
              x1="12"
              y1="66"
              x2="348"
              y2="66"
              stroke="#262B36"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <text x="16" y="61" fill="#8A93A6" fontSize="9">
              Equador (0°)
            </text>
            <line
              x1="12"
              y1="262"
              x2="348"
              y2="262"
              stroke="#262B36"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <text x="16" y="257" fill="#8A93A6" fontSize="9">
              Trópico de Capricórnio (23°27&apos;S)
            </text>

            {/* Amazônia */}
            <path
              d="M42,88 L95,40 L165,36 L222,62 L214,132 L154,158 L112,164 L54,148 L26,120 Z"
              fill={BIOMES.amazonia.color}
              fillOpacity={selected === "amazonia" ? 0.78 : 0.28}
              stroke={selected === "amazonia" ? "#F2F4F8" : BIOMES.amazonia.color}
              strokeWidth={selected === "amazonia" ? 2.5 : 1.25}
              className="cursor-pointer transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none"
              onClick={() => setSelected("amazonia")}
            >
              <title>Amazônia — clique para inspecionar</title>
            </path>
            <text
              x="122"
              y="104"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="11"
              fontWeight="600"
              className="pointer-events-none select-none"
            >
              Amazônia
            </text>

            {/* Caatinga */}
            <path
              d="M222,68 L286,76 L320,104 L310,148 L278,162 L246,144 L236,104 Z"
              fill={BIOMES.caatinga.color}
              fillOpacity={selected === "caatinga" ? 0.8 : 0.3}
              stroke={selected === "caatinga" ? "#F2F4F8" : BIOMES.caatinga.color}
              strokeWidth={selected === "caatinga" ? 2.5 : 1.25}
              className="cursor-pointer transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none"
              onClick={() => setSelected("caatinga")}
            >
              <title>Caatinga — clique para inspecionar</title>
            </path>
            <text
              x="278"
              y="118"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="10.5"
              fontWeight="600"
              className="pointer-events-none select-none"
            >
              Caatinga
            </text>

            {/* Cerrado */}
            <path
              d="M154,158 L214,132 L246,144 L274,168 L254,226 L204,242 L152,218 L142,186 Z"
              fill={BIOMES.cerrado.color}
              fillOpacity={selected === "cerrado" ? 0.78 : 0.28}
              stroke={selected === "cerrado" ? "#F2F4F8" : BIOMES.cerrado.color}
              strokeWidth={selected === "cerrado" ? 2.5 : 1.25}
              className="cursor-pointer transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none"
              onClick={() => setSelected("cerrado")}
            >
              <title>Cerrado — clique para inspecionar</title>
            </path>
            <text
              x="206"
              y="192"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="11"
              fontWeight="600"
              className="pointer-events-none select-none"
            >
              Cerrado
            </text>

            {/* Pantanal */}
            <path
              d="M114,174 L146,174 L154,218 L140,242 L116,232 L106,200 Z"
              fill={BIOMES.pantanal.color}
              fillOpacity={selected === "pantanal" ? 0.85 : 0.34}
              stroke={selected === "pantanal" ? "#F2F4F8" : BIOMES.pantanal.color}
              strokeWidth={selected === "pantanal" ? 2.5 : 1.25}
              className="cursor-pointer transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none"
              onClick={() => setSelected("pantanal")}
            >
              <title>Pantanal — clique para inspecionar</title>
            </path>
            <text
              x="130"
              y="210"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="9.5"
              fontWeight="600"
              className="pointer-events-none select-none"
            >
              Pantanal
            </text>

            {/* Mata Atlântica (faixa litorânea) */}
            <path
              d="M310,104 L334,116 L326,162 L292,228 L244,274 L222,272 L254,226 L278,162 L310,148 Z"
              fill={BIOMES["mata-atlantica"].color}
              fillOpacity={selected === "mata-atlantica" ? 0.8 : 0.3}
              stroke={
                selected === "mata-atlantica" ? "#F2F4F8" : BIOMES["mata-atlantica"].color
              }
              strokeWidth={selected === "mata-atlantica" ? 2.5 : 1.25}
              className="cursor-pointer transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none"
              onClick={() => setSelected("mata-atlantica")}
            >
              <title>Mata Atlântica — clique para inspecionar</title>
            </path>
            <text
              x="294"
              y="206"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="9.5"
              fontWeight="600"
              className="pointer-events-none select-none"
              transform="rotate(-55 294 206)"
            >
              Mata Atlântica
            </text>

            {/* Mata de Araucárias / Paraná */}
            <path
              d="M168,246 L224,246 L236,282 L198,302 L162,286 Z"
              fill={BIOMES.araucarias.color}
              fillOpacity={selected === "araucarias" ? 0.85 : 0.35}
              stroke={selected === "araucarias" ? "#F2F4F8" : BIOMES.araucarias.color}
              strokeWidth={selected === "araucarias" ? 2.5 : 1.25}
              className="cursor-pointer transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none"
              onClick={() => setSelected("araucarias")}
            >
              <title>Mata de Araucárias / Paraná — clique para inspecionar</title>
            </path>
            <text
              x="198"
              y="273"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="9.5"
              fontWeight="600"
              className="pointer-events-none select-none"
            >
              Araucárias
            </text>
            <text
              x="198"
              y="285"
              textAnchor="middle"
              fill="#E0E7FF"
              fontSize="8.5"
              className="pointer-events-none select-none"
            >
              (PR / Sul)
            </text>

            {/* Pampa */}
            <path
              d="M158,292 L206,304 L216,336 L176,352 L144,328 Z"
              fill={BIOMES.pampa.color}
              fillOpacity={selected === "pampa" ? 0.82 : 0.32}
              stroke={selected === "pampa" ? "#F2F4F8" : BIOMES.pampa.color}
              strokeWidth={selected === "pampa" ? 2.5 : 1.25}
              className="cursor-pointer transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none"
              onClick={() => setSelected("pampa")}
            >
              <title>Pampa — clique para inspecionar</title>
            </path>
            <text
              x="180"
              y="328"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="10"
              fontWeight="600"
              className="pointer-events-none select-none"
            >
              Pampa
            </text>
          </svg>
          <p className="mt-2 text-center text-[11px] text-text-muted">
            Representação esquemática didática · clique sobre qualquer área
          </p>
        </div>

        {/* Painel de Detalhes do Bioma Selecionado */}
        <div className="flex flex-col justify-between rounded-lg border border-line bg-surface-2 p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: current.color }}
                  />
                  <h3 className="font-display text-lg font-semibold text-text">
                    {current.name}
                  </h3>
                </div>
                <p className="mt-0.5 text-xs text-text-muted">{current.domain}</p>
              </div>
              <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-text-soft">
                {current.areaShare}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line/80 bg-surface p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                  Clima predominante
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-text-soft">
                  {current.climate}
                </dd>
              </div>

              <div className="rounded-md border border-line/80 bg-surface p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                  Solo & Relevo
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-text-soft">
                  {current.soil}
                </dd>
              </div>

              <div className="rounded-md border border-line/80 bg-surface p-3 sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                  Vegetação típica
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-text-soft">
                  {current.vegetation}
                </dd>
              </div>

              <div className="rounded-md border border-danger/30 bg-danger/10 p-3 sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-danger">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ameaças atuais</span>
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-text-soft">
                  {current.threats}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 rounded-md border border-[var(--accent)]/35 bg-[var(--accent)]/10 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Foco de Vestibular (ENEM · UFPR · UEM)</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-text">
              {current.examFocus}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 2. LABORATÓRIO DE ESCALA CARTOGRÁFICA & FUSOS HORÁRIOS
 * ========================================================================== */

const SCALE_PRESETS = [
  { denominator: 50_000, label: "1 : 50.000", desc: "Carta topográfica urbana" },
  { denominator: 250_000, label: "1 : 250.000", desc: "Mapa regional / metropolitano" },
  { denominator: 1_000_000, label: "1 : 1.000.000", desc: "Mapa estadual" },
  { denominator: 5_000_000, label: "1 : 5.000.000", desc: "Mapa nacional / continental" },
];

type TimezoneCity = {
  id: string;
  label: string;
  region: "Brasil" | "Mundo";
  utcOffset: number;
  meridian: string;
};

const TIMEZONE_CITIES: TimezoneCity[] = [
  { id: "acre", label: "Acre / AM Oeste", region: "Brasil", utcOffset: -5, meridian: "75°W" },
  { id: "amazonas", label: "Amazonas / MT / MS", region: "Brasil", utcOffset: -4, meridian: "60°W" },
  { id: "brasilia", label: "Brasília / Paraná", region: "Brasil", utcOffset: -3, meridian: "45°W" },
  { id: "noronha", label: "Fernando de Noronha", region: "Brasil", utcOffset: -2, meridian: "30°W" },
  { id: "ny", label: "Nova York (EST)", region: "Mundo", utcOffset: -5, meridian: "75°W" },
  { id: "londres", label: "Londres (GMT)", region: "Mundo", utcOffset: 0, meridian: "0°" },
  { id: "toquio", label: "Tóquio (JST)", region: "Mundo", utcOffset: 9, meridian: "135°E" },
];

function formatHourAndDayShift(brasiliaHour: number, targetUtc: number): {
  timeText: string;
  dayShift: string | null;
  hour24: number;
} {
  const diffFromBrasilia = targetUtc - -3;
  const raw = brasiliaHour + diffFromBrasilia;
  let dayShift: string | null = null;
  let normalized = raw;
  if (raw < 0) {
    normalized = raw + 24;
    dayShift = "dia anterior";
  } else if (raw >= 24) {
    normalized = raw - 24;
    dayShift = "dia seguinte";
  }
  return {
    timeText: `${String(normalized).padStart(2, "0")}:00`,
    dayShift,
    hour24: normalized,
  };
}

function CartografiaVisual({ className }: { className: string }) {
  const [activeTab, setActiveTab] = useState<"escala" | "fusos">("escala");
  const [denominator, setDenominator] = useState<number>(250_000);
  const [mapCm, setMapCm] = useState<number>(6);
  const [brasiliaHour, setBrasiliaHour] = useState<number>(14);

  const scaleMetrics = useMemo(() => {
    const realCm = mapCm * denominator;
    const realMeters = realCm / 100;
    const realKm = realCm / 100_000;
    const kmPerCm = denominator / 100_000;

    let classification: {
      badge: string;
      detail: string;
      tone: string;
    };

    if (denominator <= 100_000) {
      classification = {
        badge: "Grande Escala (denominador pequeno)",
        detail:
          "Mostra uma área menor com ALTO nível de detalhamento (plantas urbanas, bairros, cartas topográficas).",
        tone: "border-naturezas/40 bg-naturezas/12 text-[#A7F3D0]",
      };
    } else if (denominator <= 1_000_000) {
      classification = {
        badge: "Escala Média / Intermediária",
        detail:
          "Equilíbrio entre abrangência territorial e detalhes — comum em mapas regionais e estaduais.",
        tone: "border-exatas/40 bg-exatas/12 text-[#BAE6FD]",
      };
    } else {
      classification = {
        badge: "Pequena Escala (denominador grande)",
        detail:
          "Abrange uma área enorme com BAIXO nível de detalhamento (mapas de países, continentes e planisférios).",
        tone: "border-outros/40 bg-outros/12 text-[#FDE68A]",
      };
    }

    return { realCm, realMeters, realKm, kmPerCm, classification };
  }, [denominator, mapCm]);

  const meridianOffsets = useMemo(
    () => Array.from({ length: 25 }, (_, i) => i - 12),
    [],
  );

  return (
    <section
      aria-labelledby="geo-cartografia-title"
      className={`rounded-xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
    >
      <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/12 px-3 py-1 text-xs font-medium text-[var(--accent-text)]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Laboratório de Cartografia</span>
          </div>
          <h2
            id="geo-cartografia-title"
            className="mt-2 font-display text-xl font-semibold tracking-tight text-text sm:text-2xl"
          >
            Escala Cartográfica & Fusos Horários
          </h2>
        </div>

        {/* Abas */}
        <div
          role="tablist"
          aria-label="Ferramentas de Cartografia"
          className="inline-flex rounded-lg border border-line bg-surface-2 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "escala"}
            onClick={() => setActiveTab("escala")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${
              activeTab === "escala"
                ? "bg-[var(--accent)]/20 text-[var(--accent-text)]"
                : "text-text-soft hover:text-text"
            }`}
          >
            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Escala (E = d / D)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "fusos"}
            onClick={() => setActiveTab("fusos")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${
              activeTab === "fusos"
                ? "bg-[var(--accent)]/20 text-[var(--accent-text)]"
                : "text-text-soft hover:text-text"
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fusos Horários</span>
          </button>
        </div>
      </div>

      {activeTab === "escala" ? (
        <div className="mt-5 space-y-5">
          {/* Presets de escala */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">
              1. Escolha a escala numérica (1 : E)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SCALE_PRESETS.map((preset) => {
                const active = denominator === preset.denominator;
                return (
                  <button
                    key={preset.denominator}
                    type="button"
                    onClick={() => setDenominator(preset.denominator)}
                    className={`rounded-md border p-3 text-left transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${
                      active
                        ? "border-[var(--accent)]/60 bg-[var(--accent)]/15 text-[var(--accent-text)]"
                        : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                    }`}
                  >
                    <div className="font-mono text-sm font-semibold">{preset.label}</div>
                    <div className="mt-0.5 text-[11px] text-text-muted">{preset.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controles + Resultado */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-4 rounded-lg border border-line bg-surface-2 p-4 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="geo-map-cm" className="font-medium text-text">
                    Distância no mapa (d)
                  </label>
                  <span className="font-mono font-semibold text-[var(--accent-text)]">
                    {mapCm.toFixed(1)} cm
                  </span>
                </div>
                <input
                  id="geo-map-cm"
                  type="range"
                  min={0.5}
                  max={30}
                  step={0.5}
                  value={mapCm}
                  onChange={(e) => setMapCm(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-text-muted">
                  <span>0,5 cm</span>
                  <span>15 cm</span>
                  <span>30 cm</span>
                </div>
              </div>

              <div className="border-t border-line pt-3">
                <label
                  htmlFor="geo-custom-denom"
                  className="block text-xs font-medium text-text"
                >
                  Denominador personalizado (1 : N)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="font-mono text-sm text-text-muted">1 :</span>
                  <input
                    id="geo-custom-denom"
                    type="number"
                    min={1000}
                    max={50_000_000}
                    step={10_000}
                    value={denominator}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val) && val >= 1000) {
                        setDenominator(Math.min(50_000_000, Math.round(val)));
                      }
                    }}
                    className="w-full rounded-md border border-line bg-surface px-3 py-1.5 font-mono text-sm text-text focus-visible:outline-none focus-visible:shadow-focus"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-text-muted">
                  Atalho de prova: corte <strong>5 zeros</strong> do denominador para converter{" "}
                  <span className="font-mono">cm → km</span> (1 cm ={" "}
                  <strong className="text-text">
                    {scaleMetrics.kmPerCm.toLocaleString("pt-BR", {
                      maximumFractionDigits: 2,
                    })}{" "}
                    km
                  </strong>
                  ).
                </p>
              </div>
            </div>

            {/* Resultado ao vivo */}
            <div className="flex flex-col justify-between rounded-lg border border-line bg-bg/70 p-4 lg:col-span-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                  Distância real calculada (D)
                </p>
                <div className="mt-2 flex flex-wrap items-baseline gap-3">
                  <span className="font-display text-3xl font-semibold text-text">
                    {scaleMetrics.realKm.toLocaleString("pt-BR", {
                      maximumFractionDigits: 2,
                    })}{" "}
                    km
                  </span>
                  <span className="font-mono text-xs text-text-muted">
                    ({scaleMetrics.realMeters.toLocaleString("pt-BR")} m)
                  </span>
                </div>

                <div className="mt-3 rounded-md border border-line bg-surface px-3 py-2 font-mono text-xs text-text-soft">
                  D = d × E = {mapCm} cm × {denominator.toLocaleString("pt-BR")} ={" "}
                  {scaleMetrics.realCm.toLocaleString("pt-BR")} cm ={" "}
                  <strong className="text-[var(--accent-text)]">
                    {scaleMetrics.realKm.toLocaleString("pt-BR", {
                      maximumFractionDigits: 2,
                    })}{" "}
                    km
                  </strong>
                </div>
              </div>

              {/* Classificação Grande vs. Pequena Escala */}
              <div
                className={`mt-4 rounded-md border p-3 text-xs ${scaleMetrics.classification.tone}`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{scaleMetrics.classification.badge}</span>
                </div>
                <p className="mt-1 leading-relaxed text-text-soft">
                  {scaleMetrics.classification.detail}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-md border border-line bg-surface-2/70 p-3 text-xs text-text-soft">
            <strong className="text-text">Pegadinha clássica de vestibular:</strong>{" "}
            <span className="font-mono text-[var(--accent-text)]">1:50.000</span> é uma escala{" "}
            <strong className="text-text">MAIOR</strong> do que{" "}
            <span className="font-mono text-[var(--accent-text)]">1:5.000.000</span> porque{" "}
            <span className="font-mono">1/50.000 &gt; 1/5.000.000</span>. Quanto menor o
            denominador, menos vezes o terreno foi reduzido — logo, mais detalhes aparecem!
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {/* Controle de horário de Brasília */}
          <div className="rounded-lg border border-line bg-surface-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="geo-brasilia-hour" className="text-sm font-medium text-text">
                Horário de referência em Brasília / Paraná (UTC-3)
              </label>
              <span className="rounded-md border border-[var(--accent)]/45 bg-[var(--accent)]/15 px-3 py-1 font-mono text-base font-semibold text-[var(--accent-text)]">
                {String(brasiliaHour).padStart(2, "0")}:00
              </span>
            </div>

            <input
              id="geo-brasilia-hour"
              type="range"
              min={0}
              max={23}
              step={1}
              value={brasiliaHour}
              onChange={(e) => setBrasiliaHour(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--accent)]"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-text-muted">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>

          {/* Faixa Visual de Meridianos SVG */}
          <div className="overflow-x-auto rounded-lg border border-line bg-bg/70 p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                <span>Faixa de Meridianos (1 fuso = 15° de longitude = 1 hora)</span>
              </span>
              <span>Oeste (−) ← Greenwich (0°) → Leste (+)</span>
            </div>

            <svg
              viewBox="0 0 750 132"
              role="img"
              aria-label="Faixa de fusos horários de UTC-12 a UTC+12 destacando os quatro fusos do Brasil, Londres, Nova York e Tóquio"
              className="h-auto min-w-[620px] w-full"
            >
              {meridianOffsets.map((utc, idx) => {
                const x = idx * 30;
                const isBrazil = utc >= -5 && utc <= -2;
                const isGreenwich = utc === 0;
                const isTokyo = utc === 9;
                const { hour24 } = formatHourAndDayShift(brasiliaHour, utc);
                const isDaytime = hour24 >= 6 && hour24 < 18;

                let fill = isDaytime ? "#171B24" : "#0D1017";
                if (isBrazil) fill = "rgba(16, 185, 129, 0.22)";
                if (utc === -3) fill = "rgba(139, 92, 246, 0.30)";
                if (isGreenwich) fill = "rgba(14, 165, 233, 0.22)";
                if (isTokyo) fill = "rgba(245, 158, 11, 0.22)";

                return (
                  <g key={utc}>
                    <rect
                      x={x}
                      y={18}
                      width={30}
                      height={78}
                      fill={fill}
                      stroke="#262B36"
                      strokeWidth="1"
                    />
                    <text
                      x={x + 15}
                      y={34}
                      textAnchor="middle"
                      fill={utc === -3 || isGreenwich || isTokyo ? "#F2F4F8" : "#8A93A6"}
                      fontSize="9"
                      fontWeight={utc === -3 || isGreenwich ? "600" : "400"}
                    >
                      {utc > 0 ? `+${utc}` : `${utc}`}
                    </text>
                    <text
                      x={x + 15}
                      y={60}
                      textAnchor="middle"
                      fill="#F2F4F8"
                      fontSize="9.5"
                      fontWeight="600"
                    >
                      {String(hour24).padStart(2, "0")}h
                    </text>
                    <text
                      x={x + 15}
                      y={84}
                      textAnchor="middle"
                      fill="#8A93A6"
                      fontSize="7.5"
                    >
                      {utc === 0 ? "0°" : `${Math.abs(utc * 15)}°${utc < 0 ? "W" : "E"}`}
                    </text>
                  </g>
                );
              })}

              {/* Marcadores de referência na base */}
              <text x={240} y={114} textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="600">
                4 Fusos do Brasil (UTC-5 a UTC-2)
              </text>
              <text x={375} y={114} textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontWeight="600">
                Londres (0°)
              </text>
              <text x={645} y={114} textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="600">
                Tóquio (+9)
              </text>
            </svg>
          </div>

          {/* Cards dos 4 fusos do Brasil + Mundo */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-line bg-surface-2 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Os 4 Fusos Horários do Brasil</span>
              </h3>
              <ul className="mt-3 space-y-2">
                {TIMEZONE_CITIES.filter((c) => c.region === "Brasil").map((city) => {
                  const info = formatHourAndDayShift(brasiliaHour, city.utcOffset);
                  const isBrasilia = city.id === "brasilia";
                  return (
                    <li
                      key={city.id}
                      className={`flex items-center justify-between rounded-md border px-3 py-2 text-xs ${
                        isBrasilia
                          ? "border-[var(--accent)]/50 bg-[var(--accent)]/12"
                          : "border-line bg-surface"
                      }`}
                    >
                      <div>
                        <span className="font-semibold text-text">{city.label}</span>
                        <span className="ml-2 font-mono text-[11px] text-text-muted">
                          UTC{city.utcOffset} · {city.meridian}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-sm font-semibold text-text">
                          {info.timeText}
                        </span>
                        {info.dayShift && (
                          <span className="ml-1.5 text-[10px] text-text-muted">
                            ({info.dayShift})
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-lg border border-line bg-surface-2 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Referências Internacionais</span>
              </h3>
              <ul className="mt-3 space-y-2">
                {TIMEZONE_CITIES.filter((c) => c.region === "Mundo").map((city) => {
                  const info = formatHourAndDayShift(brasiliaHour, city.utcOffset);
                  return (
                    <li
                      key={city.id}
                      className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-text">{city.label}</span>
                        <span className="ml-2 font-mono text-[11px] text-text-muted">
                          UTC{city.utcOffset >= 0 ? `+${city.utcOffset}` : city.utcOffset} ·{" "}
                          {city.meridian}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-sm font-semibold text-text">
                          {info.timeText}
                        </span>
                        {info.dayShift && (
                          <span className="ml-1.5 rounded-xs bg-surface-3 px-1.5 py-0.5 text-[10px] font-medium text-[#FDE68A]">
                            {info.dayShift}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-3 rounded-md border border-line bg-surface p-2.5 text-[11px] leading-relaxed text-text-soft">
                <strong className="text-text">Regra prática:</strong> para{" "}
                <strong className="text-text">Leste</strong> as horas{" "}
                <strong className="text-[#A7F3D0]">aumentam (+)</strong>; para{" "}
                <strong className="text-text">Oeste</strong> as horas{" "}
                <strong className="text-[#FDE68A]">diminuem (−)</strong>. Tóquio (UTC+9) está{" "}
                <strong>12 horas</strong> à frente de Brasília (UTC-3).
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function GeographyVisual({ slug, className = "" }: GeographyVisualProps) {
  if (slug === "biomas-e-dominios") {
    return <BiomasVisual className={className} />;
  }
  if (slug === "cartografia") {
    return <CartografiaVisual className={className} />;
  }
  return null;
}
