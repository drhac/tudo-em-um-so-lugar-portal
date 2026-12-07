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
  /\b(creditos|fontes|referencias|verifique se entendeu|questoes de vestibular|exercicios|pratique|quadro de formulas|quadro comparativo|obras relacionadas|curiosidades|resumo geral)\b/;

/**
 * Seleciona uma ilustração interativa contextualmente ligada à seção (## / ###)
 * sendo lida pelo aluno — apenas na matéria correta e sem duplicar na mesma página.
 */
export function matchContextualVisual({
  subjectSlug,
  topicSlug,
  headingText,
  sectionBody,
  usedIds,
}: {
  subjectSlug?: string;
  topicSlug?: string;
  headingText: string;
  sectionBody: string;
  usedIds: Set<InlineVisualId>;
}): InlineVisualId | null {
  if (!subjectSlug) return null;

  const h = normalizeMatchText(headingText);
  if (!h || SKIP_HEADING_RE.test(h)) return null;

  const bodySample = normalizeMatchText(sectionBody.slice(0, 650));
  const combined = `${h} ${bodySample}`;

  const pick = (id: InlineVisualId): InlineVisualId | null => {
    if (usedIds.has(id)) return null;
    usedIds.add(id);
    return id;
  };

  if (subjectSlug === "biologia") {
    // 1. Meiose & Crossing-Over & Homólogos vs Cromátides
    if (
      /\bmeiose\b|crossing[\s-]?over|permutacao|cromossomos?\s+homologos?|divisao\s+reducional/.test(
        h,
      ) ||
      (/\bmeiose\b/.test(bodySample) &&
        /homologos?|crossing[\s-]?over|quiasma|cromatides/.test(bodySample))
    ) {
      const id = pick("meiosis-homologues");
      if (id) return id;
    }

    // 2. Mitose & Separação de Cromátides-Irmãs
    if (
      /\bmitose\b|cromatides[\s-]?irmas|divisao\s+equacional/.test(h) ||
      (/\bmitose\b/.test(bodySample) && /cromatides|metafase|anafase/.test(bodySample))
    ) {
      const id = pick("mitosis-chromatids");
      if (id) return id;
    }

    // 3. Transcrição (DNA -> RNA)
    if (
      /\btranscricao\b|do dna a rna|rna\s+polimerase/.test(h) ||
      (/\btranscricao\b/.test(bodySample) && /\brna\b|uracila|polimerase/.test(bodySample))
    ) {
      const id = pick("rna-transcription");
      if (id) return id;
    }

    // 4. Tradução (Ribossomo / Código Genético / Síntese Proteica)
    if (
      /\btraducao\b|cadeia de aminoacidos|codigo genetico|sintese proteica/.test(h) ||
      (/\btraducao\b|ribossomo/.test(bodySample) && /codon|anticodon|aminoacido/.test(bodySample))
    ) {
      const id = pick("translation-ribosome");
      if (id) return id;
    }

    // 5. DNA Dupla-Hélice & Replicação
    if (
      /\bdna\b|replicacao|dupla[\s-]?helice|acidos?\s+nucleicos?/.test(h) ||
      (/\bdna\b/.test(bodySample) &&
        /dupla[\s-]?helice|nucleotideo|adenina|timina|pareamento/.test(bodySample))
    ) {
      const id = pick("dna-helix");
      if (id) return id;
    }

    // 6. Membrana Plasmática, Osmose, Difusão & Bomba Na+/K+
    if (
      /membrana|transporte\s+(passivo|ativo)|osmose|difusao|fronteira\s+dinamica|fosfolipidio/.test(
        h,
      ) ||
      (topicSlug === "membrana-plasmatica-e-transportes" &&
        /bicamada|osmose|bomba|difusao/.test(bodySample))
    ) {
      const id = pick("membrane-transport");
      if (id) return id;
    }

    // 7. Fotossíntese (Cloroplasto) & Respiração Celular (Mitocôndria / ATP)
    if (
      /fotossintese|respiracao\s+celular|cloroplasto|mitocondria|atp\s+e\s+transformacao|energia,\s*suporte/.test(
        h,
      ) ||
      (/fotossintese|ciclo\s+de\s+calvin|ciclo\s+de\s+krebs|cadeia\s+respiratoria/.test(
        combined,
      ) &&
        /\batp\b|glicose|cloroplasto|mitocondria/.test(combined))
    ) {
      const id = pick("photosynthesis-respiration");
      if (id) return id;
    }

    // 8. Alternância de Gerações / Ciclo de Vida Vegetal
    if (
      topicSlug === "botanica-plantas" &&
      /ciclo\s+de\s+vida|reproducao\s+e\s+evolucao|alternancia\s+de\s+geracoes|esporofito|gametofito/.test(
        combined,
      )
    ) {
      const id = pick("plant-life-cycle");
      if (id) return id;
    }
  }

  if (subjectSlug === "quimica") {
    // 9. Isomeria (Plana, Geométrica Cis/Trans, Óptica Quiral)
    if (
      /isomeria|isomero|mesma\s+composicao,\s+estrutura\s+distinta|enantiomero|quiral|cis[\s-]?trans/.test(
        h,
      ) ||
      (topicSlug === "isomeria" && /isomeria|cis|trans|quiral|funcao|cadeia/.test(bodySample))
    ) {
      const id = pick("chemical-isomerism");
      if (id) return id;
    }

    // 10. Hibridização do Carbono (sp3 / sp2 / sp)
    if (
      /hibridizacao|por\s+que\s+o\s+carbono\s+forma|classificar\s+cadeias/.test(h) ||
      (topicSlug === "quimica-do-carbono" && /sp3|sp2|tetraedric|ligacao\s+pi|hibrid/.test(combined))
    ) {
      const id = pick("carbon-hybridization");
      if (id) return id;
    }

    // 11. Equilíbrio Químico & Le Chatelier
    if (
      /le\s+chatelier|equilibrio\s+quimico|um\s+estado\s+dinamico|deslocamento/.test(h) ||
      (topicSlug === "equilibrio-quimico" && /le\s+chatelier|reversivel|constante\s+de\s+equilibrio/.test(combined))
    ) {
      const id = pick("le-chatelier");
      if (id) return id;
    }

    // 12. Eletroquímica / Pilha de Daniell
    if (
      /oxidacao\s+e\s+reducao|pilha|eletroquimica|celula\s+galvanica/.test(h) ||
      (topicSlug === "eletroquimica" && /daniell|ponte\s+salina|anodo|catodo/.test(combined))
    ) {
      const id = pick("daniell-cell");
      if (id) return id;
    }
  }

  if (subjectSlug === "fisica") {
    // 13. Efeito Fotoelétrico / Quantização e Fótons
    if (
      /quantizacao|fotoeletrico|fotons?/.test(h) ||
      (topicSlug === "fisica-moderna-e-radioatividade" &&
        /fotoeletrico|funcao\s+trabalho|foton|planck/.test(combined))
    ) {
      const id = pick("photoelectric-effect");
      if (id) return id;
    }

    // 14. Leis de Newton & Plano Inclinado
    if (
      /segunda\s+lei|plano\s+inclinado|forcas\s+e\s+referenciais|inercia\s+e\s+forca/.test(h) ||
      (topicSlug === "leis-de-newton" && /plano\s+inclinado|atrito|normal|resultante/.test(combined))
    ) {
      const id = pick("newton-inclined-plane");
      if (id) return id;
    }

    // 15. Termodinâmica & Diagrama P×V
    if (
      /modelo\s+de\s+gas\s+ideal|primeira\s+lei|segunda\s+lei\s+e\s+maquinas|transformacoes?\s+gasosas?|isotermica|isobarica|adiabatica/.test(
        h,
      ) ||
      (topicSlug === "gases-e-termodinamica" &&
        /isotermica|isobarica|isocorica|adiabatica|diagrama/.test(combined))
    ) {
      const id = pick("thermodynamics-pv");
      if (id) return id;
    }
  }

  if (subjectSlug === "matematica") {
    // 16. Laboratório de Funções no Plano Cartesiano
    if (
      /parabola|vertice|grafico,\s*raiz|variavel\s+no\s+expoente|funcao\s+logaritmica|logaritmo\s+como\s+expoente|regra\s+que\s+associa|variacao\s+constante/.test(
        h,
      ) ||
      ([
        "funcao-afim",
        "funcao-quadratica",
        "funcao-exponencial",
        "logaritmos",
        "conceito-de-funcao",
      ].includes(topicSlug ?? "") &&
        /grafico|parabola|raiz|exponencial|logaritmo|dominio/.test(bodySample))
    ) {
      const id = pick("math-functions-plot");
      if (id) return id;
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
