"use client";

import type { ReactNode } from "react";
import {
  DnaHelixInlineVisual,
  MeiosisHomologuesInlineVisual,
  MembraneTransportInlineVisual,
  MitosisChromatidsInlineVisual,
  PhotosynthesisRespirationInlineVisual,
  PlantLifeCycleInlineVisual,
  RnaTranscriptionInlineVisual,
  TranslationRibosomeInlineVisual,
} from "./biology-inline-visuals";
import {
  CarbonHybridizationInlineVisual,
  ChemicalIsomerismInlineVisual,
  DaniellCellInlineVisual,
  LeChatelierInlineVisual,
} from "./chemistry-inline-visuals";
import {
  MathFunctionsInlineVisual,
  NewtonInclinedPlaneInlineVisual,
  PhotoelectricEffectInlineVisual,
  ThermodynamicsPvInlineVisual,
} from "./physics-math-inline-visuals";

export type InlineVisualId =
  | "dna-helix"
  | "rna-transcription"
  | "translation-ribosome"
  | "mitosis-chromatids"
  | "meiosis-homologues"
  | "membrane-transport"
  | "photosynthesis-respiration"
  | "plant-life-cycle"
  | "chemical-isomerism"
  | "carbon-hybridization"
  | "le-chatelier"
  | "daniell-cell"
  | "photoelectric-effect"
  | "newton-inclined-plane"
  | "thermodynamics-pv"
  | "math-functions-plot";

function normalizeMatchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const SKIP_HEADING_RE =
  /\b(creditos|fontes|referencias|verifique se entendeu|questoes de vestibular|exercicios|pratique|quadro de formulas|quadro comparativo|obras relacionadas|curiosidades|resumo geral|exemplo resolvido|comparacao aplicada)\b/;

/**
 * Seleciona uma ilustração interativa contextualmente ligada à seção (## / ###)
 * usando estratégia em 2 passos:
 *   Passo 1: Prioridade absoluta ao título da seção (garante que "Mitose" receba Mitose,
 *            "Meiose" receba Meiose, "DNA" receba DNA, "Transcrição" receba Transcrição e
 *            "Tradução" receba Ribossomo — mesmo se o parágrafo citar os outros temas).
 *   Passo 2: Fallback pelo corpo do parágrafo apenas quando o título for genérico.
 */
export function matchContextualVisual({
  subjectSlug,
  topicSlug,
  headingText,
  sectionBody,
  usedIds,
  matchMode = "both",
}: {
  subjectSlug?: string;
  topicSlug?: string;
  headingText: string;
  sectionBody: string;
  usedIds: Set<InlineVisualId>;
  matchMode?: "heading" | "body" | "both";
}): InlineVisualId | null {
  if (!subjectSlug) return null;

  const h = normalizeMatchText(headingText);
  if (!h || SKIP_HEADING_RE.test(h)) return null;

  const bodySample = normalizeMatchText(sectionBody.slice(0, 650));
  const combined = `${h} ${bodySample}`;
  const checkHeading = matchMode === "heading" || matchMode === "both";
  const checkBody = matchMode === "body" || matchMode === "both";

  const pick = (id: InlineVisualId): InlineVisualId | null => {
    if (usedIds.has(id)) return null;
    usedIds.add(id);
    return id;
  };

  if (subjectSlug === "biologia") {
    // PASSO 1: Correspondência exata pelo TÍTULO DA SEÇÃO
    if (checkHeading) {
      if (/\bmeiose\b|crossing[\s-]?over|permutacao|cromossomos?\s+homologos?|divisao\s+reducional/.test(h)) {
        return pick("meiosis-homologues");
      }
      if (/\bmitose\b|cromatides[\s-]?irmas|divisao\s+equacional/.test(h)) {
        return pick("mitosis-chromatids");
      }
      if (/\btranscricao\b|do dna a rna|rna\s+polimerase/.test(h)) {
        return pick("rna-transcription");
      }
      if (/\btraducao\b|cadeia de aminoacidos|codigo genetico|sintese proteica/.test(h)) {
        return pick("translation-ribosome");
      }
      if (/\bdna\b|dupla[\s-]?helice|acidos?\s+nucleicos?/.test(h)) {
        return pick("dna-helix");
      }
      if (/membrana|transporte\s+(passivo|ativo)|osmose|difusao|fronteira\s+dinamica|fosfolipidio/.test(h)) {
        return pick("membrane-transport");
      }
      if (/fotossintese|respiracao\s+celular|cloroplasto|mitocondria|atp\s+e\s+transformacao|energia,\s*suporte/.test(h)) {
        return pick("photosynthesis-respiration");
      }
      if (
        topicSlug === "botanica-plantas" &&
        /ciclo\s+de\s+vida|reproducao\s+e\s+evolucao|alternancia\s+de\s+geracoes|esporofito|gametofito/.test(h)
      ) {
        return pick("plant-life-cycle");
      }
    }

    // PASSO 2: Fallback pelo corpo (apenas quando o título não apontou outro conceito específico)
    if (checkBody) {
      if (/\breplicacao\b/.test(h)) return null;
      if (
        topicSlug === "membrana-plasmatica-e-transportes" &&
        /bicamada|osmose|bomba|difusao/.test(bodySample)
      ) {
        return pick("membrane-transport");
      }
      if (
        /fotossintese|ciclo\s+de\s+calvin|ciclo\s+de\s+krebs|cadeia\s+respiratoria/.test(bodySample) &&
        /\batp\b|glicose|cloroplasto|mitocondria/.test(bodySample)
      ) {
        return pick("photosynthesis-respiration");
      }
      if (
        topicSlug === "botanica-plantas" &&
        /alternancia\s+de\s+geracoes|esporofito|gametofito/.test(bodySample)
      ) {
        return pick("plant-life-cycle");
      }
    }
  }

  if (subjectSlug === "quimica") {
    // PASSO 1: Título
    if (checkHeading) {
      if (/isomeria|isomero|mesma\s+composicao,\s+estrutura\s+distinta|enantiomero|quiral|cis[\s-]?trans/.test(h)) {
        return pick("chemical-isomerism");
      }
      if (/hibridizacao|por\s+que\s+o\s+carbono\s+forma|classificar\s+cadeias/.test(h)) {
        return pick("carbon-hybridization");
      }
      if (/le\s+chatelier|equilibrio\s+quimico|um\s+estado\s+dinamico|deslocamento/.test(h)) {
        return pick("le-chatelier");
      }
      if (/oxidacao\s+e\s+reducao|pilha|eletroquimica|celula\s+galvanica/.test(h)) {
        return pick("daniell-cell");
      }
    }

    // PASSO 2: Fallback pelo corpo
    if (checkBody) {
      if (topicSlug === "isomeria" && /isomeria|cis|trans|quiral|funcao|cadeia/.test(bodySample)) {
        return pick("chemical-isomerism");
      }
      if (topicSlug === "quimica-do-carbono" && /sp3|sp2|tetraedric|ligacao\s+pi|hibrid/.test(combined)) {
        return pick("carbon-hybridization");
      }
      if (topicSlug === "equilibrio-quimico" && /le\s+chatelier|reversivel|constante\s+de\s+equilibrio/.test(combined)) {
        return pick("le-chatelier");
      }
      if (topicSlug === "eletroquimica" && /daniell|ponte\s+salina|anodo|catodo/.test(combined)) {
        return pick("daniell-cell");
      }
    }
  }

  if (subjectSlug === "fisica") {
    // PASSO 1: Título
    if (checkHeading) {
      if (/quantizacao|fotoeletrico|fotons?/.test(h)) {
        return pick("photoelectric-effect");
      }
      if (/segunda\s+lei|plano\s+inclinado|forcas\s+e\s+referenciais|inercia\s+e\s+forca/.test(h)) {
        return pick("newton-inclined-plane");
      }
      if (
        /modelo\s+de\s+gas\s+ideal|primeira\s+lei|segunda\s+lei\s+e\s+maquinas|transformacoes?\s+gasosas?|isotermica|isobarica|adiabatica/.test(
          h,
        )
      ) {
        return pick("thermodynamics-pv");
      }
    }

    // PASSO 2: Fallback pelo corpo
    if (checkBody) {
      if (
        topicSlug === "fisica-moderna-e-radioatividade" &&
        /fotoeletrico|funcao\s+trabalho|foton|planck/.test(combined)
      ) {
        return pick("photoelectric-effect");
      }
      if (topicSlug === "leis-de-newton" && /plano\s+inclinado|atrito|normal|resultante/.test(combined)) {
        return pick("newton-inclined-plane");
      }
      if (
        topicSlug === "gases-e-termodinamica" &&
        /isotermica|isobarica|isocorica|adiabatica|diagrama/.test(combined)
      ) {
        return pick("thermodynamics-pv");
      }
    }
  }

  if (subjectSlug === "matematica") {
    if (
      checkHeading &&
      /parabola|vertice|grafico,\s*raiz|variavel\s+no\s+expoente|funcao\s+logaritmica|logaritmo\s+como\s+expoente|regra\s+que\s+associa|variacao\s+constante/.test(
        h,
      )
    ) {
      return pick("math-functions-plot");
    }
    if (
      checkBody &&
      [
        "funcao-afim",
        "funcao-quadratica",
        "funcao-exponencial",
        "logaritmos",
        "conceito-de-funcao",
      ].includes(topicSlug ?? "") &&
      /grafico|parabola|raiz|exponencial|logaritmo|dominio/.test(bodySample)
    ) {
      return pick("math-functions-plot");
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
      return <MembraneTransportInlineVisual className={className} />;
    case "photosynthesis-respiration":
      return <PhotosynthesisRespirationInlineVisual className={className} />;
    case "plant-life-cycle":
      return <PlantLifeCycleInlineVisual className={className} />;
    case "chemical-isomerism":
      return <ChemicalIsomerismInlineVisual className={className} />;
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
    case "math-functions-plot":
      return <MathFunctionsInlineVisual className={className} />;
    default:
      return null;
  }
}
