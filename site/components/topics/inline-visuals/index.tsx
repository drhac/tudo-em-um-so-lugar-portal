"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import {
  ApoptosisPathwayInlineVisual,
  DnaHelixInlineVisual,
  LysosomeDigestionInlineVisual,
  MeiosisHomologuesInlineVisual,
  MembraneTransportInlineVisual,
  MitosisChromatidsInlineVisual,
  PhotosynthesisRespirationInlineVisual,
  PlantLifeCycleInlineVisual,
  RnaTranscriptionInlineVisual,
  TranslationRibosomeInlineVisual,
} from "./biology-inline-visuals";
import type { BioStructId } from "./biology-micro-physio-visuals";
import type { ZoologyPhylumId } from "./biology-zoology-visuals";
import type { ChemStructId } from "./chemistry-complete-visuals";
import {
  CarbonHybridizationInlineVisual,
  ChemicalIsomerismInlineVisual,
  DaniellCellInlineVisual,
  LeChatelierInlineVisual,
} from "./chemistry-inline-visuals";
import { GeologicalLandformsInlineVisual } from "./geography-inline-visuals";
import {
  AtmosphereClimateInlineVisual,
  HistoryStructuresInlineVisual,
} from "./geography-history-extra-visuals";
import type { Scene3DId } from "./interactive-3d-viewer";
import { LiterarySchoolsInlineVisual } from "./literature-art-inline-visuals";
import {
  PhilosopherPortraitInlineVisual,
  PhilosophyDiagramsInlineVisual,
  type PhilosopherId,
} from "./philosophy-inline-visuals";
import type { PeVisualId } from "./physical-ed-inline-visuals";
import {
  ElectromagneticSpectrumInlineVisual,
  OpticsMirrorsLensesInlineVisual,
  PeriodicTrendsInlineVisual,
  PhScaleInlineVisual,
} from "./physics-chem-extra-visuals";
import type { PhysStructId } from "./physics-complete-visuals";
import {
  HeatEngineCarnotInlineVisual,
  MathFunctionsInlineVisual,
  NewtonInclinedPlaneInlineVisual,
  PhotoelectricEffectInlineVisual,
  ThermodynamicsPvInlineVisual,
} from "./physics-math-inline-visuals";
import {
  EssayAnatomyInlineVisual,
  GrammarVisualInlineVisual,
} from "./portuguese-redacao-inline-visuals";
import {
  SociologistPortraitInlineVisual,
  type SociologistId,
} from "./sociology-portraits";

const visualSkeleton = () => (
  <div
    aria-hidden="true"
    className="my-5 min-h-[220px] animate-pulse rounded-2xl border border-line bg-surface/60"
  />
);

// Carregamento sob demanda via next/dynamic para manter o First Load JS leve mesmo com 146/146 aulas visuais!
const ZoologyPhylumVisual = dynamic(
  () => import("./biology-zoology-visuals").then((m) => m.ZoologyPhylumVisual),
  { ssr: false, loading: visualSkeleton },
);
const BiologyMicroPhysioVisual = dynamic(
  () => import("./biology-micro-physio-visuals").then((m) => m.BiologyMicroPhysioVisual),
  { ssr: false, loading: visualSkeleton },
);
const PhysicalEdInlineVisual = dynamic(
  () => import("./physical-ed-inline-visuals").then((m) => m.PhysicalEdInlineVisual),
  { ssr: false, loading: visualSkeleton },
);
const ChemistryCompleteVisual = dynamic(
  () => import("./chemistry-complete-visuals").then((m) => m.ChemistryCompleteVisual),
  { ssr: false, loading: visualSkeleton },
);
const PhysicsCompleteVisual = dynamic(
  () => import("./physics-complete-visuals").then((m) => m.PhysicsCompleteVisual),
  { ssr: false, loading: visualSkeleton },
);
const Interactive3DLab = dynamic(
  () => import("./interactive-3d-viewer").then((m) => m.Interactive3DLab),
  { ssr: false, loading: visualSkeleton },
);
const HistoricalGeoArtPlate = dynamic(
  () => import("./historical-geo-art-plates").then((m) => m.HistoricalGeoArtPlate),
  { ssr: false, loading: visualSkeleton },
);

export type InlineVisualId =
  | "dna-helix"
  | "rna-transcription"
  | "translation-ribosome"
  | "mitosis-chromatids"
  | "meiosis-homologues"
  | "membrane-transport"
  | "membrane-transport:simples"
  | "membrane-transport:osmose"
  | "membrane-transport:facilitada"
  | "membrane-transport:ativa"
  | "photosynthesis-respiration"
  | "photosynthesis-respiration:cloroplasto"
  | "photosynthesis-respiration:mitocondria"
  | "lysosome-digestion"
  | "apoptosis-pathway"
  | "plant-life-cycle"
  | "chemical-isomerism"
  | "chemical-isomerism:funcao"
  | "chemical-isomerism:cadeia-posicao"
  | "chemical-isomerism:geometrica"
  | "chemical-isomerism:optica"
  | "carbon-hybridization"
  | "le-chatelier"
  | "daniell-cell"
  | "photoelectric-effect"
  | "newton-inclined-plane"
  | "thermodynamics-pv"
  | "heat-engine-carnot"
  | "math-functions-plot"
  | "geological-landforms:fiorde"
  | "geological-landforms:falesia"
  | "geological-landforms:canion"
  | "geological-landforms:carstico"
  | "geological-landforms:placas"
  | "geo-extra:atmosfera"
  | "geo-extra:hidrologia"
  | "geo-extra:piramide"
  | "history-structure:feudalismo"
  | "history-structure:estamental"
  | "history-structure:guerra-fria"
  | "philosophy-diagram:caverna"
  | "philosophy-diagram:conhecimento"
  | "philosophy-diagram:contrato"
  | "philosophy-diagram:etica"
  | "literary-schools:barroco"
  | "literary-schools:arcadismo"
  | "literary-schools:romantismo"
  | "literary-schools:realismo"
  | "literary-schools:modernismo"
  | "essay-anatomy:intro"
  | "essay-anatomy:d1"
  | "essay-anatomy:d2"
  | "essay-anatomy:conclusao"
  | "grammar-visual:crase"
  | "grammar-visual:funcoes"
  | "grammar-visual:oracoes"
  | "em-spectrum"
  | "optics-lens"
  | "ph-scale"
  | "periodic-trends"
  | `philosopher:${PhilosopherId}`
  | `sociologist:${SociologistId}`
  | `zoology:${ZoologyPhylumId}`
  | `bio-struct:${BioStructId}`
  | `pe-visual:${PeVisualId}`
  | `chem-struct:${ChemStructId}`
  | `phys-struct:${PhysStructId}`
  | `3d:${Scene3DId}`
  | `history-plate:${string}`
  | `geo-plate:${string}`
  | `art-plate:${string}`;

function normalizeMatchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const DISTINCT_PREFIXES = [
  "sociologist:",
  "philosopher:",
  "zoology:",
  "bio-struct:",
  "pe-visual:",
  "chem-struct:",
  "phys-struct:",
  "3d:",
  "history-plate:",
  "geo-plate:",
  "art-plate:",
];

function baseFamilyKey(id: InlineVisualId): string {
  if (DISTINCT_PREFIXES.some((prefix) => id.startsWith(prefix))) return id;
  return id.split(":")[0];
}

const SKIP_HEADING_RE =
  /\b(creditos|fontes|referencias|verifique se entendeu|questoes de vestibular|exercicios|pratique|quadro de formulas|quadro comparativo|quadro-resumo|obras relacionadas|curiosidades|resumo geral|resumo para revisao|exemplo resolvido|exemplos resolvidos|exemplos aplicados|comparacao aplicada|historia da eletroquimica|conexao entre eletroquimica|erros comuns|perfil de cobranca|armadilhas)\b/;

// Mapeamentos diretos 1-para-1 para garantir 100% de cobertura limpa e sem poluição visual
const BIO_TOPIC_DEFAULT: Record<string, BioStructId> = {
  "protistas-e-fungos": "protistas-fungos",
  "sistema-digestorio": "digestorio",
  "circulatorio-e-respiratorio": "circulatorio",
  "nervoso-e-endocrino": "nervoso",
  "sistema-urinario-e-excretor": "urinario",
  "imunologia-e-vacinas": "imunologia",
  "reproducao-e-embriologia": "embriologia",
  "ecossistemas-e-cadeias-alimentares": "cadeia-trofica",
  "ciclos-biogeoquimicos": "ciclos-bio",
  "relacoes-ecologicas": "relacoes-eco",
  "dinamica-populacoes-sucessao-ecologica": "sucessao",
  "sustentabilidade-e-impactos": "impactos",
  "evolucao-e-selecao-natural": "evolucao",
  "origem-da-vida-e-classificacao": "origem-vida",
  "genetica-molecular-e-biotecnologia": "biotec",
};

const PE_TOPIC_DEFAULT: Record<string, PeVisualId> = {
  "corpo-e-movimento": "musculos-planos",
  "fisiologia-do-exercicio": "sarcomero-energia",
  "capacidades-fisicas": "capacidades-alavancas",
  "esportes-coletivos": "quadras-taticas",
  "esportes-individuais": "biomecanica-gesto",
  "ginasticas": "ginastica-equilibrio",
  "lutas-e-artes-marciais": "lutas-alavanca",
  "dancas-e-atividades-ritmicas": "ritmo-espaco",
  "primeiros-socorros-e-prevencao": "rcp-socorros",
  "saude-e-qualidade-de-vida": "postura-saude",
  "jogos-e-brincadeiras": "jogos-cultura",
  "corpo-genero-e-identidade": "corpo-identidade",
  "esporte-e-midia": "esporte-midia",
  "inclusao-e-adaptacao": "inclusao-adaptacao",
};

const CHEM_TOPIC_DEFAULT: Record<string, ChemStructId> = {
  "materia-e-separacao-de-misturas": "separacao",
  "ligacoes-quimicas": "ligacoes",
  "reacoes-quimicas": "reacoes",
  estequiometria: "estequiometria",
  "cinetica-quimica": "cinetica",
  termoquimica: "termoquimica",
  "funcoes-organicas": "funcoes-organicas",
  "reacoes-organicas": "reacoes-organicas",
  "polimeros-e-bioquimica": "polimeros",
  "quimica-ambiental": "ambiental",
};

const PHYS_TOPIC_DEFAULT: Record<string, PhysStructId> = {
  "trabalho-e-energia": "energia",
  "impulso-e-quantidade-de-movimento": "colisoes",
  "estatica-e-hidrostatica": "hidrostatica",
  gravitacao: "gravitacao",
  "termometria-e-calor": "calor",
  eletrostatica: "eletrostatica",
  magnetismo: "magnetismo",
  "fenomenos-luminosos": "luz-prisma",
};

export function matchContextualVisual({
  subjectSlug,
  topicSlug,
  pageIndex = 0,
  headingText,
  sectionBody,
  usedIds,
  matchMode = "both",
}: {
  subjectSlug?: string;
  topicSlug?: string;
  pageIndex?: number;
  headingText: string;
  sectionBody: string;
  usedIds: Set<InlineVisualId>;
  matchMode?: "heading" | "body" | "both";
}): InlineVisualId | null {
  if (!subjectSlug || !topicSlug) return null;

  const isFirstPage = pageIndex === 0;
  const h = normalizeMatchText(headingText);
  if (!h || SKIP_HEADING_RE.test(h)) return null;

  const bodySample = normalizeMatchText(sectionBody.slice(0, 650));
  const checkHeading = matchMode === "heading" || matchMode === "both";
  const checkBody = matchMode === "body" || matchMode === "both";

  const familyUsed = (id: InlineVisualId): boolean => {
    const fam = baseFamilyKey(id);
    for (const existing of usedIds) {
      if (baseFamilyKey(existing) === fam) return true;
    }
    return false;
  };

  const pick = (id: InlineVisualId): InlineVisualId | null => {
    if (familyUsed(id)) return null;
    usedIds.add(id);
    return id;
  };

  // =========================================================================
  // BIOLOGIA (23/23 aulas cobertas — Zoologia evolutiva + Bactérias/Vírus + 3D + Fisiologia)
  // =========================================================================
  if (subjectSlug === "biologia") {
    if (checkHeading) {
      // 0A. Zoologia Evolutiva: TODOS os 10 grupos sob "Classificações, grupos e aprofundamento técnico"!
      if (topicSlug === "zoologia-animais") {
        if (/poriferos?\b|porifera/.test(h)) return pick("zoology:poriferos");
        if (/cnidarios?\b|cnidaria/.test(h)) return pick("zoology:cnidarios");
        if (/platelmintos?\b|platyhelminthes/.test(h)) return pick("zoology:platelmintos");
        if (/nematodeos?\b|nematelmintos?\b|nematoda/.test(h)) return pick("zoology:nematodeos");
        if (/anelideos?\b|annelida/.test(h)) return pick("zoology:anelideos");
        if (/moluscos?\b|mollusca/.test(h)) return pick("zoology:moluscos");
        if (/artropodes?\b|arthropoda/.test(h)) return pick("zoology:artropodes");
        if (/equinodermos?\b|echinodermata/.test(h)) return pick("zoology:equinodermos");
        if (/subdivisoes\s+dos\s+vertebrados|vertebrados\s+mais\s+cobradas/.test(h)) {
          return pick("zoology:vertebrados");
        }
        if (/cordados?\b|chordata/.test(h)) return pick("zoology:cordados");
        if (/planos?\s+corporais|o\s+que\s+caracteriza\s+animais/.test(h)) {
          return pick("zoology:vertebrados");
        }
      }

      // 0B. Vírus, Bactérias e Arqueas (estrutura da bactéria + bacteriófago + Capsídeo 3D!)
      if (topicSlug === "virus-bacterias-e-arqueas") {
        if (/bacterias?\s+e\s+arqueas|bacterias:\s*grupos|morfologia\s+e\s+fisiologia/.test(h)) {
          return pick("bio-struct:bacteria");
        }
        if (/virus:\s*material\s+genetico|virus\s+fagicos/.test(h)) {
          return pick("bio-struct:virus");
        }
        if (/virus:\s*classificacao|sistema\s+de\s+baltimore|criterios\s+de\s+classificacao\s+viral/.test(h)) {
          return pick("3d:virus-dna");
        }
      }

      // 1. Apoptose (morte celular programada)
      if (
        ["bioquimica-celular", "celulas-e-organelas", "divisao-celular"].includes(topicSlug) &&
        /\bapoptose\b|corpo\s+apoptotico|caspase|morte\s+celular\s+programada/.test(h)
      ) {
        return pick("apoptosis-pathway");
      }

      // 2. Lisossomo e digestão intracelular
      if (
        ["celulas-e-organelas", "membrana-plasmatica-e-transportes", "bioquimica-celular"].includes(
          topicSlug,
        ) &&
        /lisossomo|digestao\s+intracelular|fagocitose|autofagia|sistema\s+de\s+endomembranas/.test(h)
      ) {
        return pick("lysosome-digestion");
      }

      // 3. Meiose & Crossing-Over
      if (
        ["divisao-celular", "bioquimica-celular", "reproducao-e-embriologia"].includes(topicSlug) &&
        /\bmeiose\b|crossing[\s-]?over|permutacao|cromossomos?\s+homologos?|divisao\s+reducional/.test(h)
      ) {
        return pick("meiosis-homologues");
      }

      // 4. Mitose & Cromátides-Irmãs
      if (
        ["divisao-celular", "bioquimica-celular"].includes(topicSlug) &&
        /\bmitose\b|cromatides[\s-]?irmas|divisao\s+equacional/.test(h) &&
        !/preparacao\s+para\s+a\s+mitose/.test(h)
      ) {
        return pick("mitosis-chromatids");
      }

      // 5. Transcrição (DNA -> RNA)
      if (
        ["dna-e-sintese-proteica", "genetica-molecular-e-biotecnologia"].includes(topicSlug) &&
        /\btranscricao\b|do\s+dna\s+a\s+rna|rna\s+polimerase|operon\s+lac/.test(h)
      ) {
        return pick("rna-transcription");
      }

      // 6. Tradução (Ribossomo / Código Genético)
      if (
        topicSlug === "dna-e-sintese-proteica" &&
        /\btraducao\b|cadeia\s+de\s+aminoacidos|codigo\s+genetico|sintese\s+proteica/.test(h)
      ) {
        return pick("translation-ribosome");
      }

      // 7. DNA Dupla-Hélice + Modelo 3D girável em 360°
      if (
        ["dna-e-sintese-proteica", "bioquimica-celular"].includes(topicSlug) &&
        /\bdna\b|dupla[\s-]?helice|acidos?\s+nucleicos?/.test(h) &&
        !/dano|reparo|checkpoint|metilacao|recombinante|vetores/.test(h)
      ) {
        return pick("dna-helix") ?? (topicSlug === "dna-e-sintese-proteica" ? pick("3d:virus-dna") : null);
      }

      // 8. Membrana Plasmática e Transportes
      if (
        ["membrana-plasmatica-e-transportes", "bioquimica-celular"].includes(topicSlug) &&
        /transporte\s+passivo|transporte\s+ativo|osmose|difusao|fronteira\s+dinamica|membrana\s+e\s+fosfolipidios/.test(h) &&
        !/eletrons|intracelulares|nuclear|mams|cilios|esqueleto|evolucao|receptores|rafts/.test(h)
      ) {
        if (/transporte\s+ativo|bomba/.test(h)) return pick("membrane-transport:ativa");
        if (/osmose/.test(h)) return pick("membrane-transport:osmose");
        if (/facilitada/.test(h)) return pick("membrane-transport:facilitada");
        return pick("membrane-transport:simples");
      }

      // 9. Bioenergética: Fotossíntese / Respiração Celular
      if (
        ["bioquimica-celular", "celulas-e-organelas", "botanica-plantas"].includes(topicSlug) &&
        /fotossintese|ciclo\s+de\s+calvin|respiracao\s+celular|cadeia\s+de\s+transporte\s+de\s+eletrons|atp\s+e\s+transformacao|energia,\s*suporte/.test(h) &&
        !/apoptose|fissao|fusao|endossimbiose|secundarios|quimiossintese|via\s+intrinseca/.test(h)
      ) {
        if (/fotossintese|calvin|cloroplasto/.test(h) && !/respiracao|mitocondria|atp/.test(h)) {
          return pick("photosynthesis-respiration:cloroplasto");
        }
        if (/respiracao|eletrons|mitocondria|atp\s+e\s+transformacao/.test(h) && !/fotossintese/.test(h)) {
          return pick("photosynthesis-respiration:mitocondria");
        }
        return pick("photosynthesis-respiration");
      }

      // 10. Alternância de Gerações (Botânica)
      if (
        topicSlug === "botanica-plantas" &&
        /ciclo\s+de\s+vida|reproducao\s+e\s+evolucao|alternancia\s+de\s+geracoes|esporofito|gametofito/.test(h)
      ) {
        return pick("plant-life-cycle");
      }

      // 11. Fisiologia, Ecologia, Microbiologia e Evolução (apenas na abertura da Página 1 para não poluir páginas seguintes)
      const defaultBio = BIO_TOPIC_DEFAULT[topicSlug];
      if (isFirstPage && defaultBio && usedIds.size === 0) {
        return pick(`bio-struct:${defaultBio}`);
      }
    }

    if (checkBody) {
      if (
        topicSlug === "celulas-e-organelas" &&
        /lisossomo/.test(bodySample) &&
        /digestao|fagocitose|autofagia/.test(bodySample)
      ) {
        return pick("lysosome-digestion");
      }
      if (
        topicSlug === "botanica-plantas" &&
        /alternancia\s+de\s+geracoes|esporofito|gametofito/.test(bodySample)
      ) {
        return pick("plant-life-cycle");
      }
      if (isFirstPage && topicSlug === "virus-bacterias-e-arqueas") {
        if (!familyUsed("bio-struct:bacteria") && /procariot|peptideoglicano|nucleoide|plasmideo/.test(bodySample)) {
          return pick("bio-struct:bacteria");
        }
        if (!familyUsed("bio-struct:virus") && /capsideo|litico|lisogenico|bacteriofago/.test(bodySample)) {
          return pick("bio-struct:virus");
        }
        if (!familyUsed("3d:virus-dna") && /icosaedr|capsideo|baltimore|virus/.test(bodySample)) {
          return pick("3d:virus-dna");
        }
      }
      const defaultBio = BIO_TOPIC_DEFAULT[topicSlug];
      if (isFirstPage && defaultBio && usedIds.size === 0) {
        return pick(`bio-struct:${defaultBio}`);
      }
    }
  }

  // =========================================================================
  // EDUCAÇÃO FÍSICA (14/14 aulas cobertas — Músculos, Sarcômero, Alavancas, RCP)
  // =========================================================================
  if (subjectSlug === "educacao-fisica") {
    const defaultPe = PE_TOPIC_DEFAULT[topicSlug];
    if (checkHeading && isFirstPage) {
      if (
        topicSlug === "corpo-e-movimento" &&
        /planos\s+e\s+eixos|sistema\s+musculo|tipos\s+de\s+contracao|cultura\s+corporal/.test(h)
      ) {
        return pick("pe-visual:musculos-planos");
      }
      if (
        topicSlug === "fisiologia-do-exercicio" &&
        /sistemas\s+energeticos|fibras\s+musculares|tipos\s+de\s+contracao|sarcomero/.test(h)
      ) {
        return pick("pe-visual:sarcomero-energia");
      }
      if (defaultPe && usedIds.size === 0) {
        return pick(`pe-visual:${defaultPe}`);
      }
    }
    if (checkBody && isFirstPage && defaultPe && usedIds.size === 0) {
      return pick(`pe-visual:${defaultPe}`);
    }
  }

  // =========================================================================
  // QUÍMICA (18/18 aulas cobertas — + Estúdio 3D de Geometria Molecular!)
  // =========================================================================
  if (subjectSlug === "quimica") {
    if (checkHeading) {
      if (
        ["isomeria", "funcoes-organicas", "reacoes-organicas"].includes(topicSlug) &&
        /isomeria|isomero|mesma\s+composicao,\s+estrutura\s+distinta|enantiomero|quiral|cis[\s-]?trans/.test(h) &&
        !/conformacional|proteinas|acidos\s+nucleicos|resolucao\s+de\s+misturas/.test(h)
      ) {
        if (/quiral|enantiomer|optica|talidomida|meso|le\s+bel/.test(h)) return pick("chemical-isomerism:optica");
        if (/cis|trans|geometric|espacial/.test(h)) return pick("chemical-isomerism:geometrica");
        if (/cadeia|posicao/.test(h)) return pick("chemical-isomerism:cadeia-posicao");
        return pick("chemical-isomerism:funcao");
      }
      if (
        ["quimica-do-carbono", "ligacoes-quimicas"].includes(topicSlug) &&
        /hibridizacao\s+de\s+orbitais|por\s+que\s+o\s+carbono\s+forma/.test(h)
      ) {
        return pick("carbon-hybridization");
      }
      if (
        ["ligacoes-quimicas", "quimica-do-carbono"].includes(topicSlug) &&
        /geometria\s+molecular|polaridade|vsepr|rpecv|ligacao\s+covalente|cadeias\s+carbonicas/.test(h)
      ) {
        return pick("3d:molecules");
      }
      if (
        ["equilibrio-quimico", "reacoes-quimicas"].includes(topicSlug) &&
        /le\s+chatelier|equilibrio\s+quimico|um\s+estado\s+dinamico|deslocamento/.test(h)
      ) {
        return pick("le-chatelier");
      }
      if (
        topicSlug === "eletroquimica" &&
        /oxidacao\s+e\s+reducao|pilhas?\s+galvanicas?|celula\s+galvanica\s+convencional/.test(h)
      ) {
        return pick("daniell-cell");
      }
      if (
        (topicSlug === "equilibrio-quimico" || topicSlug === "funcoes-inorganicas") &&
        /\bph\b|\bpoh\b|acidez|basicidade|equilibrio\s+ionico/.test(h)
      ) {
        return pick("ph-scale");
      }
      if (
        topicSlug === "tabela-periodica" &&
        /propriedades\s+periodicas|raio\s+atomico|eletronegatividade|energia\s+de\s+ionizacao/.test(h)
      ) {
        return pick("periodic-trends");
      }
      const defaultChem = CHEM_TOPIC_DEFAULT[topicSlug];
      if (isFirstPage && defaultChem && usedIds.size === 0) {
        return pick(`chem-struct:${defaultChem}`);
      }
    }
    if (checkBody) {
      if (isFirstPage && topicSlug === "ligacoes-quimicas" && !familyUsed("3d:molecules")) {
        return pick("3d:molecules");
      }
      if (
        (topicSlug === "equilibrio-quimico" || topicSlug === "funcoes-inorganicas") &&
        /escala\s+de\s+ph|poh/.test(bodySample)
      ) {
        return pick("ph-scale");
      }
      if (
        topicSlug === "tabela-periodica" &&
        /eletronegatividade|raio\s+atomico/.test(bodySample)
      ) {
        return pick("periodic-trends");
      }
      const defaultChem = CHEM_TOPIC_DEFAULT[topicSlug];
      if (isFirstPage && defaultChem && usedIds.size === 0) {
        return pick(`chem-struct:${defaultChem}`);
      }
    }
  }

  // =========================================================================
  // FÍSICA (16/16 aulas cobertas — + Estúdio 3D Órbita de Kepler & Campo Magnético!)
  // =========================================================================
  if (subjectSlug === "fisica") {
    if (checkHeading) {
      if (
        topicSlug === "fisica-moderna-e-radioatividade" &&
        /quantizacao|fotoeletrico|fotons?/.test(h)
      ) {
        return pick("photoelectric-effect");
      }
      if (
        topicSlug === "gases-e-termodinamica" &&
        /maquinas?\s+termicas?|refrigerador|bomba\s+de\s+calor|carnot|entropia|segunda\s+lei/.test(h)
      ) {
        return pick("heat-engine-carnot");
      }
      if (
        ["gases-e-termodinamica", "trabalho-e-energia"].includes(topicSlug) &&
        /modelo\s+de\s+gas\s+ideal|primeira\s+lei|transformacoes?\s+gasosas?|isotermica|isobarica|adiabatica/.test(h)
      ) {
        return pick("thermodynamics-pv");
      }
      if (
        topicSlug === "leis-de-newton" &&
        /segunda\s+lei|plano\s+inclinado|forcas\s+e\s+referenciais|inercia\s+e\s+forca/.test(h) &&
        !/massa\s+variavel/.test(h)
      ) {
        return pick("newton-inclined-plane");
      }
      if (
        (topicSlug === "inducao-e-ondas-eletromagneticas" || topicSlug === "ondulatoria") &&
        /espectro\s+eletromagnetico|ondas\s+eletromagneticas|frequencia|comprimento\s+de\s+onda/.test(h)
      ) {
        return pick("em-spectrum");
      }
      if (
        topicSlug === "optica-geometrica" &&
        /lente|espelho\s+esferico|equacao\s+de\s+gauss|formacao\s+de\s+imagens/.test(h)
      ) {
        return pick("optics-lens");
      }
      if (
        (topicSlug === "gravitacao" || topicSlug === "magnetismo") &&
        /kepler|orbita|gravitacao|campo\s+magnetico|ima|polos/.test(h)
      ) {
        return pick("3d:kepler-orbit");
      }
      const defaultPhys = PHYS_TOPIC_DEFAULT[topicSlug];
      if (isFirstPage && defaultPhys && usedIds.size === 0) {
        return pick(`phys-struct:${defaultPhys}`);
      }
    }
    if (checkBody) {
      if (
        (topicSlug === "inducao-e-ondas-eletromagneticas" || topicSlug === "ondulatoria") &&
        /espectro\s+eletromagnetico/.test(bodySample)
      ) {
        return pick("em-spectrum");
      }
      if (
        topicSlug === "optica-geometrica" &&
        /equacao\s+de\s+gauss|lente\s+convergente/.test(bodySample)
      ) {
        return pick("optics-lens");
      }
      if (isFirstPage && (topicSlug === "gravitacao" || topicSlug === "magnetismo") && !familyUsed("3d:kepler-orbit")) {
        return pick("3d:kepler-orbit");
      }
      const defaultPhys = PHYS_TOPIC_DEFAULT[topicSlug];
      if (isFirstPage && defaultPhys && usedIds.size === 0) {
        return pick(`phys-struct:${defaultPhys}`);
      }
    }
  }

  // =========================================================================
  // GEOGRAFIA (17/17 aulas cobertas — Diagramas + Globo 3D + Pranchas Reais Wikimedia!)
  // =========================================================================
  if (subjectSlug === "geografia") {
    if (checkHeading) {
      if (topicSlug === "geomorfologia-e-relevo") {
        if (/fiorde/.test(h)) return pick("geological-landforms:fiorde");
        if (/falesia|relevo\s+litoraneo/.test(h)) return pick("geological-landforms:falesia");
        if (/canion|vales?\s+em\s+v|perfil\s+longitudinal/.test(h)) return pick("geological-landforms:canion");
        if (/carstico|dolina/.test(h)) return pick("geological-landforms:carstico");
        if (/estrutura\s+da\s+terra|tectonica/.test(h)) return pick("3d:earth-layers") ?? pick("geological-landforms:placas");
      }
      if (topicSlug === "climatologia" && /camadas\s+da\s+atmosfera|atmosfera|troposfera|estratosfera|exosfera/.test(h)) {
        return pick("geo-extra:atmosfera");
      }
      if (topicSlug === "hidrografia" && /ciclo\s+hidrologico|ciclo\s+da\s+agua|evaporacao/.test(h)) {
        return pick("geo-extra:hidrologia");
      }
      if (topicSlug === "demografia" && /piramide\s+etaria|transicao\s+demografica|estrutura\s+etaria/.test(h)) {
        return pick("geo-extra:piramide");
      }
      if (isFirstPage && usedIds.size === 0) {
        return pick(`geo-plate:${topicSlug}`);
      }
    }
    if (checkBody) {
      if (isFirstPage && topicSlug === "climatologia" && !familyUsed("geo-extra:atmosfera") && /troposfera|exosfera/.test(bodySample)) {
        return pick("geo-extra:atmosfera");
      }
      if (isFirstPage && topicSlug === "climatologia" && !familyUsed("3d:earth-layers") && /exosfera|estratosfera|ozonio/.test(bodySample)) {
        return pick("3d:earth-layers");
      }
      if (isFirstPage && usedIds.size === 0) {
        return pick(`geo-plate:${topicSlug}`);
      }
    }
  }

  // =========================================================================
  // HISTÓRIA (44/44 aulas cobertas — Pranchas Reais HTTP 200 incluindo Senzalas + Estruturas)
  // =========================================================================
  if (subjectSlug === "historia") {
    if (checkHeading) {
      if (topicSlug === "acucar-e-escravidao") {
        if (/agencia\s+e\s+resistencia|divisao\s+do\s+trabalho\s+escravo|senzala|quilombo/.test(h)) {
          return pick("history-plate:senzala-estrutura");
        }
        if (/engenho\s+e\s+mercado|ler\s+o\s+engenho|tipos\s+de\s+engenho/.test(h)) {
          return pick("history-plate:acucar-e-escravidao");
        }
      }
      if (topicSlug === "feudalismo" && /feudal|suserania|vassalagem|sociedade|estament/.test(h)) {
        return pick("history-structure:feudalismo");
      }
      if (topicSlug === "revolucao-francesa" && /estados|antigo\s+regime|clero|nobreza|terceiro\s+estado/.test(h)) {
        return pick("history-structure:estamental");
      }
      if (topicSlug === "guerra-fria" && /bipolar|otan|varsovia|marshall|truman|blocos/.test(h)) {
        return pick("history-structure:guerra-fria");
      }
      if (isFirstPage && usedIds.size === 0) {
        return pick(`history-plate:${topicSlug}`);
      }
    }
    if (checkBody) {
      if (isFirstPage && topicSlug === "acucar-e-escravidao" && !familyUsed("history-plate:acucar-e-escravidao")) {
        return pick("history-plate:acucar-e-escravidao");
      }
      if (isFirstPage && usedIds.size === 0) {
        return pick(`history-plate:${topicSlug}`);
      }
    }
  }

  // =========================================================================
  // MATEMÁTICA
  // =========================================================================
  if (subjectSlug === "matematica") {
    if (
      checkHeading &&
      ["funcao-afim", "funcao-quadratica", "funcao-exponencial", "logaritmos", "conceito-de-funcao"].includes(topicSlug) &&
      /parabola|vertice|grafico,\s*raiz|variavel\s+no\s+expoente|funcao\s+logaritmica|logaritmo\s+como\s+expoente|regra\s+que\s+associa|variacao\s+constante/.test(h)
    ) {
      return pick("math-functions-plot");
    }
  }

  // =========================================================================
  // SOCIOLOGIA — Retratos dos Pensadores
  // =========================================================================
  if (subjectSlug === "sociologia") {
    if (checkHeading) {
      if (/\bengels\b/.test(h)) return pick("sociologist:engels");
      if (/\bmax\s+weber\b|\bweber\b/.test(h)) return pick("sociologist:weber");
      if (/\bkarl\s+marx\b|\bmarx\b/.test(h)) return pick("sociologist:marx");
      if (/\bdurkheim\b/.test(h)) return pick("sociologist:durkheim");
      if (/\bcomte\b|positivismo/.test(h)) return pick("sociologist:comte");
      if (/\bbourdieu\b/.test(h)) return pick("sociologist:bourdieu");
      if (/\bfoucault/.test(h)) return pick("sociologist:foucault");
      if (/\bbauman\b/.test(h)) return pick("sociologist:bauman");
      if (/levi[\s-]?strauss/.test(h)) return pick("sociologist:levistrauss");
      if (/gilberto\s+freyre|\bfreyre\b/.test(h)) return pick("sociologist:freyre");
      if (/sergio\s+buarque|buarque\s+de\s+holanda/.test(h)) return pick("sociologist:buarque");
      if (/florestan\s+fernandes|\bflorestan\b/.test(h)) return pick("sociologist:florestan");
      if (/darcy\s+ribeiro/.test(h)) return pick("sociologist:darcy");
      if (topicSlug === "comte-e-o-positivismo" && /ciencia\s+para\s+uma\s+sociedade/.test(h)) return pick("sociologist:comte");
      if (topicSlug === "durkheim" && /sociedade\s+como\s+realidade/.test(h)) return pick("sociologist:durkheim");
      if (topicSlug === "marx" && /historia,\s*producao\s+e\s+conflito/.test(h)) return pick("sociologist:marx");
      if (topicSlug === "weber" && /acao\s+social/.test(h)) return pick("sociologist:weber");
    }
    if (checkBody) {
      if (topicSlug === "formacao-social-brasileira") {
        if (/gilberto\s+freyre|casa[\s-]?grande/.test(bodySample)) return pick("sociologist:freyre");
        if (/sergio\s+buarque|raizes\s+do\s+brasil/.test(bodySample)) return pick("sociologist:buarque");
        if (/florestan\s+fernandes/.test(bodySample)) return pick("sociologist:florestan");
        if (/darcy\s+ribeiro|povo\s+brasileiro/.test(bodySample)) return pick("sociologist:darcy");
      }
      if (topicSlug === "desigualdade-e-estratificacao" && /pierre\s+bourdieu|capital\s+cultural/.test(bodySample)) {
        return pick("sociologist:bourdieu");
      }
      if (topicSlug === "racismo-e-desigualdade-racial" && /florestan\s+fernandes/.test(bodySample)) {
        return pick("sociologist:florestan");
      }
      if (topicSlug === "midia-e-sociedade-em-rede" && /zygmunt\s+bauman|modernidade\s+liquida/.test(bodySample)) {
        return pick("sociologist:bauman");
      }
    }
  }

  // =========================================================================
  // FILOSOFIA (Retratos + Diagramas)
  // =========================================================================
  if (subjectSlug === "filosofia") {
    if (checkHeading) {
      if (topicSlug === "socrates-e-platao") {
        if (/\bsocrates\b|maieutica|ironia/.test(h)) return pick("philosopher:socrates");
        if (/\bplatao\b|teoria\s+das\s+ideias/.test(h)) return pick("philosopher:platao");
        if (/caverna|mundo\s+sensivel|mundo\s+inteligivel/.test(h)) return pick("philosophy-diagram:caverna");
      }
      if (topicSlug === "aristoteles") {
        if (/aristoteles|liceu|metafisica|etica/.test(h)) return pick("philosopher:aristoteles");
        if (/virtude|eudaimonia|justa\s+medida/.test(h)) return pick("philosophy-diagram:etica");
      }
      if (topicSlug === "racionalismo") {
        if (/descartes|cogito|duvida\s+metodica/.test(h)) return pick("philosopher:descartes");
        if (/racionalismo|conhecimento|ideias\s+inatas/.test(h)) return pick("philosophy-diagram:conhecimento");
      }
      if (topicSlug === "empirismo" && /empirismo|locke|hume|experiencia|tabula/.test(h)) {
        return pick("philosophy-diagram:conhecimento");
      }
      if (topicSlug === "kant-e-o-criticismo") {
        if (/\bkant\b|criticismo|esclarecimento/.test(h)) return pick("philosopher:kant");
        if (/imperativo\s+categorico|dever|autonomia/.test(h)) return pick("philosophy-diagram:etica");
      }
      if (topicSlug === "nietzsche" && /nietzsche|moral|niilismo|apolineo|dionisiaco/.test(h)) {
        return pick("philosopher:nietzsche");
      }
      if (topicSlug === "existencialismo" && /sartre|existencialismo|liberdade|angustia/.test(h)) {
        return pick("philosopher:sartre");
      }
      if (topicSlug === "etica-e-politica-contemporanea") {
        if (/arendt|banalidade\s+do\s+mal|totalitarismo/.test(h)) return pick("philosopher:arendt");
        if (/contratualis|hobbes|locke|rousseau|estado/.test(h)) return pick("philosophy-diagram:contrato");
      }
    }
    if (checkBody) {
      if (topicSlug === "socrates-e-platao" && /caverna/.test(bodySample)) return pick("philosophy-diagram:caverna");
      if (topicSlug === "socrates-e-platao" && /\bsocrates\b/.test(bodySample)) return pick("philosopher:socrates");
      if (topicSlug === "aristoteles" && /aristoteles/.test(bodySample)) return pick("philosopher:aristoteles");
      if (topicSlug === "racionalismo" && /descartes/.test(bodySample)) return pick("philosopher:descartes");
      if (topicSlug === "kant-e-o-criticismo" && /\bkant\b/.test(bodySample)) return pick("philosopher:kant");
      if (topicSlug === "nietzsche" && /nietzsche/.test(bodySample)) return pick("philosopher:nietzsche");
      if (topicSlug === "existencialismo" && /sartre/.test(bodySample)) return pick("philosopher:sartre");
      if (topicSlug === "etica-e-politica-contemporanea" && /arendt/.test(bodySample)) return pick("philosopher:arendt");
      if (topicSlug === "escolas-filosoficas" && /hobbes|locke|rousseau/.test(bodySample)) return pick("philosophy-diagram:contrato");
    }
  }

  // =========================================================================
  // ARTES (14/14 aulas cobertas com pranchas verificadas — apenas na Página 1) & LITERATURA
  // =========================================================================
  if (subjectSlug === "artes") {
    if (checkHeading && isFirstPage && usedIds.size === 0) {
      return pick(`art-plate:${topicSlug}`);
    }
    if (checkBody && isFirstPage && usedIds.size === 0) {
      return pick(`art-plate:${topicSlug}`);
    }
  }

  if (subjectSlug === "literatura") {
    if (checkHeading || checkBody) {
      if (topicSlug === "barroco-e-arcadismo") {
        if (/arcadismo|neoclassicismo/.test(h)) return pick("literary-schools:arcadismo");
        if (/barroco|cultismo|conceptismo|claro[\s-]?escuro/.test(h) || /barroco/.test(bodySample)) {
          return pick("literary-schools:barroco");
        }
      }
      if (topicSlug === "romantismo-brasileiro" || topicSlug === "poesia-romantica") {
        if (/romantismo|geracao|indianis|condoreir/.test(h) || /romantismo/.test(bodySample)) {
          return pick("literary-schools:romantismo");
        }
      }
      if (topicSlug === "realismo-e-naturalismo") {
        if (/realismo|naturalismo|machado/.test(h) || /realismo/.test(bodySample)) {
          return pick("literary-schools:realismo");
        }
      }
      if (
        topicSlug === "modernismo-primeira-fase" ||
        topicSlug === "modernismo-segunda-e-terceira-fases"
      ) {
        if (/modernismo|semana\s+de\s+22|vanguarda|antropofagia/.test(h) || /modernismo/.test(bodySample)) {
          return pick("literary-schools:modernismo");
        }
      }
    }
  }

  // =========================================================================
  // REDAÇÃO & PORTUGUÊS
  // =========================================================================
  if (subjectSlug === "redacao") {
    if (checkHeading || checkBody) {
      if (topicSlug === "introducao" || topicSlug === "tese-e-argumentacao") {
        if (/introducao|tese|estrutura|contextualizacao/.test(h) || /tese/.test(bodySample)) {
          return pick("essay-anatomy:intro");
        }
      }
      if (topicSlug === "desenvolvimento") {
        if (/desenvolvimento|topico\s+frasal|argument/.test(h) || /topico\s+frasal/.test(bodySample)) {
          return pick("essay-anatomy:d1");
        }
      }
      if (
        topicSlug === "conclusao-e-proposta-de-intervencao" ||
        topicSlug === "competencias-do-enem" ||
        topicSlug === "redacoes-nota-1000"
      ) {
        if (/proposta|intervencao|conclusao|competencia\s*5|elementos/.test(h) || /proposta\s+de\s+intervencao/.test(bodySample)) {
          return pick("essay-anatomy:conclusao");
        }
      }
    }
  }

  if (subjectSlug === "portugues") {
    if (checkHeading || checkBody) {
      if (topicSlug === "crase-e-pontuacao" && (/crase/.test(h) || /crase/.test(bodySample))) {
        return pick("grammar-visual:crase");
      }
      if (topicSlug === "funcoes-da-linguagem" && (/funcao|funcoes|jakobson|referencial|poetica/.test(h) || /jakobson/.test(bodySample))) {
        return pick("grammar-visual:funcoes");
      }
      if (topicSlug === "sintaxe-do-periodo-composto" && (/coordenad|subordinad|periodo\s+composto/.test(h) || /subordinad/.test(bodySample))) {
        return pick("grammar-visual:oracoes");
      }
    }
  }

  return null;
}

export function InlineConceptVisual({
  id,
  className = "",
}: {
  id: InlineVisualId;
  className?: string;
}): ReactNode {
  if (id.startsWith("sociologist:")) {
    const authorId = id.slice("sociologist:".length) as SociologistId;
    return <SociologistPortraitInlineVisual authorId={authorId} className={className} />;
  }
  if (id.startsWith("philosopher:")) {
    const philId = id.slice("philosopher:".length) as PhilosopherId;
    return <PhilosopherPortraitInlineVisual id={philId} className={className} />;
  }
  if (id.startsWith("zoology:")) {
    const phylum = id.slice("zoology:".length) as ZoologyPhylumId;
    return <ZoologyPhylumVisual phylum={phylum} className={className} />;
  }
  if (id.startsWith("bio-struct:")) {
    const kind = id.slice("bio-struct:".length) as BioStructId;
    return <BiologyMicroPhysioVisual kind={kind} className={className} />;
  }
  if (id.startsWith("pe-visual:")) {
    const kind = id.slice("pe-visual:".length) as PeVisualId;
    return <PhysicalEdInlineVisual kind={kind} className={className} />;
  }
  if (id.startsWith("chem-struct:")) {
    const kind = id.slice("chem-struct:".length) as ChemStructId;
    return <ChemistryCompleteVisual kind={kind} className={className} />;
  }
  if (id.startsWith("phys-struct:")) {
    const kind = id.slice("phys-struct:".length) as PhysStructId;
    return <PhysicsCompleteVisual kind={kind} className={className} />;
  }
  if (id.startsWith("3d:")) {
    const scene = id.slice("3d:".length) as Scene3DId;
    return <Interactive3DLab scene={scene} className={className} />;
  }
  if (id.startsWith("history-plate:") || id.startsWith("geo-plate:") || id.startsWith("art-plate:")) {
    return <HistoricalGeoArtPlate plateId={id} className={className} />;
  }

  switch (id) {
    case "dna-helix":
      return <DnaHelixInlineVisual className={className} />;
    case "rna-transcription":
      return <RnaTranscriptionInlineVisual className={className} />;
    case "translation-ribosome":
      return <TranslationRibosomeInlineVisual className={className} />;
    case "mitosis-chromatids":
      return <MitosisChromatidsInlineVisual className={className} />;
    case "meiosis-homologues":
      return <MeiosisHomologuesInlineVisual className={className} />;
    case "membrane-transport":
    case "membrane-transport:simples":
      return <MembraneTransportInlineVisual initialTab="simples" className={className} />;
    case "membrane-transport:osmose":
      return <MembraneTransportInlineVisual initialTab="osmose" className={className} />;
    case "membrane-transport:facilitada":
      return <MembraneTransportInlineVisual initialTab="facilitada" className={className} />;
    case "membrane-transport:ativa":
      return <MembraneTransportInlineVisual initialTab="ativa" className={className} />;
    case "photosynthesis-respiration":
      return <PhotosynthesisRespirationInlineVisual initialFocus="ciclo" className={className} />;
    case "photosynthesis-respiration:cloroplasto":
      return <PhotosynthesisRespirationInlineVisual initialFocus="cloroplasto" className={className} />;
    case "photosynthesis-respiration:mitocondria":
      return <PhotosynthesisRespirationInlineVisual initialFocus="mitocondria" className={className} />;
    case "lysosome-digestion":
      return <LysosomeDigestionInlineVisual className={className} />;
    case "apoptosis-pathway":
      return <ApoptosisPathwayInlineVisual className={className} />;
    case "plant-life-cycle":
      return <PlantLifeCycleInlineVisual className={className} />;
    case "chemical-isomerism":
    case "chemical-isomerism:funcao":
      return <ChemicalIsomerismInlineVisual initialTab="funcao" className={className} />;
    case "chemical-isomerism:cadeia-posicao":
      return <ChemicalIsomerismInlineVisual initialTab="cadeia-posicao" className={className} />;
    case "chemical-isomerism:geometrica":
      return <ChemicalIsomerismInlineVisual initialTab="geometrica" className={className} />;
    case "chemical-isomerism:optica":
      return <ChemicalIsomerismInlineVisual initialTab="optica" className={className} />;
    case "carbon-hybridization":
      return <CarbonHybridizationInlineVisual className={className} />;
    case "le-chatelier":
      return <LeChatelierInlineVisual className={className} />;
    case "daniell-cell":
      return <DaniellCellInlineVisual className={className} />;
    case "photoelectric-effect":
      return <PhotoelectricEffectInlineVisual className={className} />;
    case "newton-inclined-plane":
      return <NewtonInclinedPlaneInlineVisual className={className} />;
    case "thermodynamics-pv":
      return <ThermodynamicsPvInlineVisual className={className} />;
    case "heat-engine-carnot":
      return <HeatEngineCarnotInlineVisual className={className} />;
    case "math-functions-plot":
      return <MathFunctionsInlineVisual className={className} />;
    case "geological-landforms:fiorde":
      return <GeologicalLandformsInlineVisual initialTab="fiorde" className={className} />;
    case "geological-landforms:falesia":
      return <GeologicalLandformsInlineVisual initialTab="falesia" className={className} />;
    case "geological-landforms:canion":
      return <GeologicalLandformsInlineVisual initialTab="canion" className={className} />;
    case "geological-landforms:carstico":
      return <GeologicalLandformsInlineVisual initialTab="carstico" className={className} />;
    case "geological-landforms:placas":
      return <GeologicalLandformsInlineVisual initialTab="placas" className={className} />;
    case "geo-extra:atmosfera":
      return <AtmosphereClimateInlineVisual initialTab="atmosfera" className={className} />;
    case "geo-extra:hidrologia":
      return <AtmosphereClimateInlineVisual initialTab="hidrologia" className={className} />;
    case "geo-extra:piramide":
      return <AtmosphereClimateInlineVisual initialTab="piramide" className={className} />;
    case "history-structure:feudalismo":
      return <HistoryStructuresInlineVisual initialTab="feudalismo" className={className} />;
    case "history-structure:estamental":
      return <HistoryStructuresInlineVisual initialTab="estamental" className={className} />;
    case "history-structure:guerra-fria":
      return <HistoryStructuresInlineVisual initialTab="guerra-fria" className={className} />;
    case "philosophy-diagram:caverna":
      return <PhilosophyDiagramsInlineVisual initialTab="caverna" className={className} />;
    case "philosophy-diagram:conhecimento":
      return <PhilosophyDiagramsInlineVisual initialTab="conhecimento" className={className} />;
    case "philosophy-diagram:contrato":
      return <PhilosophyDiagramsInlineVisual initialTab="contrato" className={className} />;
    case "philosophy-diagram:etica":
      return <PhilosophyDiagramsInlineVisual initialTab="etica" className={className} />;
    case "literary-schools:barroco":
      return <LiterarySchoolsInlineVisual initialSchool="barroco" className={className} />;
    case "literary-schools:arcadismo":
      return <LiterarySchoolsInlineVisual initialSchool="arcadismo" className={className} />;
    case "literary-schools:romantismo":
      return <LiterarySchoolsInlineVisual initialSchool="romantismo" className={className} />;
    case "literary-schools:realismo":
      return <LiterarySchoolsInlineVisual initialSchool="realismo" className={className} />;
    case "literary-schools:modernismo":
      return <LiterarySchoolsInlineVisual initialSchool="modernismo" className={className} />;
    case "essay-anatomy:intro":
      return <EssayAnatomyInlineVisual initialPart="intro" className={className} />;
    case "essay-anatomy:d1":
      return <EssayAnatomyInlineVisual initialPart="d1" className={className} />;
    case "essay-anatomy:d2":
      return <EssayAnatomyInlineVisual initialPart="d2" className={className} />;
    case "essay-anatomy:conclusao":
      return <EssayAnatomyInlineVisual initialPart="conclusao" className={className} />;
    case "grammar-visual:crase":
      return <GrammarVisualInlineVisual initialTab="crase" className={className} />;
    case "grammar-visual:funcoes":
      return <GrammarVisualInlineVisual initialTab="funcoes" className={className} />;
    case "grammar-visual:oracoes":
      return <GrammarVisualInlineVisual initialTab="oracoes" className={className} />;
    case "em-spectrum":
      return <ElectromagneticSpectrumInlineVisual className={className} />;
    case "optics-lens":
      return <OpticsMirrorsLensesInlineVisual className={className} />;
    case "ph-scale":
      return <PhScaleInlineVisual className={className} />;
    case "periodic-trends":
      return <PeriodicTrendsInlineVisual className={className} />;
    default:
      return null;
  }
}
