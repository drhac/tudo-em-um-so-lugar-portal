"use client";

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
import {
  CarbonHybridizationInlineVisual,
  ChemicalIsomerismInlineVisual,
  DaniellCellInlineVisual,
  LeChatelierInlineVisual,
} from "./chemistry-inline-visuals";
import { GeologicalLandformsInlineVisual } from "./geography-inline-visuals";
import {
  HeatEngineCarnotInlineVisual,
  MathFunctionsInlineVisual,
  NewtonInclinedPlaneInlineVisual,
  PhotoelectricEffectInlineVisual,
  ThermodynamicsPvInlineVisual,
} from "./physics-math-inline-visuals";
import {
  SociologistPortraitInlineVisual,
  type SociologistId,
} from "./sociology-portraits";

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
  | `sociologist:${SociologistId}`;

function normalizeMatchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function baseFamilyKey(id: InlineVisualId): string {
  if (id.startsWith("sociologist:")) return id;
  return id.split(":")[0];
}

const SKIP_HEADING_RE =
  /\b(creditos|fontes|referencias|verifique se entendeu|questoes de vestibular|exercicios|pratique|quadro de formulas|quadro comparativo|quadro-resumo|obras relacionadas|curiosidades|resumo geral|exemplo resolvido|comparacao aplicada|historia da eletroquimica|conexao entre eletroquimica)\b/;

/**
 * Seleciona uma ilustração interativa ESTRITAMENTE ligada ao tópico e à seção (## / ###),
 * sem falsos positivos fora de contexto (ex.: apoptose nunca puxa cloroplasto; 2ª lei da
 * termodinâmica nunca puxa plano inclinado; quantização de carga nunca puxa efeito fotoelétrico).
 *
 * Também direciona a sub-aba exata do laboratório (ex.: apenas mitocôndria ou apenas cloroplasto,
 * isomeria óptica vs. cis/trans, transporte passivo vs. ativo, fiordes vs. placas tectônicas).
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
  if (!subjectSlug || !topicSlug) return null;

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
  // BIOLOGIA
  // =========================================================================
  if (subjectSlug === "biologia") {
    if (checkHeading) {
      // 1. Apoptose (morte celular programada) — ANTES de qualquer regra de mitocôndria!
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
        /lisossomo|digestao\s+intracelular|fagocitose|autofagia|sistema\s+de\s+endomembranas/.test(
          h,
        )
      ) {
        return pick("lysosome-digestion");
      }

      // 3. Meiose & Crossing-Over & Homólogos
      if (
        ["divisao-celular", "bioquimica-celular", "reproducao-e-embriologia"].includes(topicSlug) &&
        /\bmeiose\b|crossing[\s-]?over|permutacao|cromossomos?\s+homologos?|divisao\s+reducional/.test(
          h,
        )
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

      // 7. DNA Dupla-Hélice (estritamente em aulas de DNA/Bioquímica/Genética introdutória)
      if (
        ["dna-e-sintese-proteica", "bioquimica-celular"].includes(topicSlug) &&
        (/\bdna\b|dupla[\s-]?helice|acidos?\s+nucleicos?/.test(h) &&
          !/dano|reparo|checkpoint|metilacao|recombinante|vetores/.test(h))
      ) {
        return pick("dna-helix");
      }

      // 8. Membrana Plasmática e Transportes (com seleção da aba exata!)
      if (
        ["membrana-plasmatica-e-transportes", "bioquimica-celular"].includes(topicSlug) &&
        /transporte\s+passivo|transporte\s+ativo|osmose|difusao|fronteira\s+dinamica|membrana\s+e\s+fosfolipidios/.test(
          h,
        ) &&
        !/eletrons|intracelulares|nuclear|mams|cilios|esqueleto|evolucao|receptores|rafts/.test(h)
      ) {
        if (/transporte\s+ativo|bomba/.test(h)) return pick("membrane-transport:ativa");
        if (/osmose/.test(h)) return pick("membrane-transport:osmose");
        if (/facilitada/.test(h)) return pick("membrane-transport:facilitada");
        return pick("membrane-transport:simples");
      }

      // 9. Bioenergética: Fotossíntese / Respiração Celular (focando na vertente exata!)
      if (
        ["bioquimica-celular", "celulas-e-organelas", "botanica-plantas"].includes(topicSlug) &&
        /fotossintese|ciclo\s+de\s+calvin|respiracao\s+celular|cadeia\s+de\s+transporte\s+de\s+eletrons|atp\s+e\s+transformacao|energia,\s*suporte/.test(
          h,
        ) &&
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
        /ciclo\s+de\s+vida|reproducao\s+e\s+evolucao|alternancia\s+de\s+geracoes|esporofito|gametofito/.test(
          h,
        )
      ) {
        return pick("plant-life-cycle");
      }
    }

    // Fallback conservador de corpo (apenas dentro do tópico específico)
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
    }
  }

  // =========================================================================
  // QUÍMICA
  // =========================================================================
  if (subjectSlug === "quimica") {
    if (checkHeading) {
      // Isomeria (SOMENTE em aulas orgânicas — nunca isômeros nucleares ou complexos inorgânicos!)
      if (
        ["isomeria", "funcoes-organicas", "reacoes-organicas"].includes(topicSlug) &&
        /isomeria|isomero|mesma\s+composicao,\s+estrutura\s+distinta|enantiomero|quiral|cis[\s-]?trans/.test(
          h,
        ) &&
        !/conformacional|proteinas|acidos\s+nucleicos|resolucao\s+de\s+misturas/.test(h)
      ) {
        if (/quiral|enantiomer|optica|talidomida|meso|le\s+bel/.test(h)) {
          return pick("chemical-isomerism:optica");
        }
        if (/cis|trans|geometric|espacial/.test(h)) {
          return pick("chemical-isomerism:geometrica");
        }
        if (/cadeia|posicao/.test(h)) {
          return pick("chemical-isomerism:cadeia-posicao");
        }
        return pick("chemical-isomerism:funcao");
      }

      // Hibridização do Carbono (sp3, sp2, sp)
      if (
        ["quimica-do-carbono", "ligacoes-quimicas"].includes(topicSlug) &&
        /hibridizacao\s+de\s+orbitais|por\s+que\s+o\s+carbono\s+forma/.test(h)
      ) {
        return pick("carbon-hybridization");
      }

      // Equilíbrio Químico & Le Chatelier
      if (
        ["equilibrio-quimico", "reacoes-quimicas"].includes(topicSlug) &&
        /le\s+chatelier|equilibrio\s+quimico|um\s+estado\s+dinamico|deslocamento/.test(h)
      ) {
        return pick("le-chatelier");
      }

      // Pilha de Daniell (Eletroquímica — nunca em Cinética Química ou seção histórica!)
      if (
        topicSlug === "eletroquimica" &&
        /oxidacao\s+e\s+reducao|pilhas?\s+galvanicas?|celula\s+galvanica\s+convencional/.test(h)
      ) {
        return pick("daniell-cell");
      }
    }
  }

  // =========================================================================
  // FÍSICA
  // =========================================================================
  if (subjectSlug === "fisica") {
    if (checkHeading) {
      // 1. Efeito Fotoelétrico — SOMENTE em Física Moderna (nunca em Eletrostática!)
      if (
        topicSlug === "fisica-moderna-e-radioatividade" &&
        /quantizacao|fotoeletrico|fotons?/.test(h)
      ) {
        return pick("photoelectric-effect");
      }

      // 2. Máquinas Térmicas, Refrigeradores, Carnot e 2ª Lei da Termodinâmica — SOMENTE em Gases e Termodinâmica!
      if (
        topicSlug === "gases-e-termodinamica" &&
        /maquinas?\s+termicas?|refrigerador|bomba\s+de\s+calor|carnot|entropia|segunda\s+lei/.test(
          h,
        )
      ) {
        return pick("heat-engine-carnot");
      }

      // 3. Diagrama P×V e 1ª Lei — SOMENTE em Gases/Termodinâmica e Trabalho/Energia
      if (
        ["gases-e-termodinamica", "trabalho-e-energia"].includes(topicSlug) &&
        /modelo\s+de\s+gas\s+ideal|primeira\s+lei|transformacoes?\s+gasosas?|isotermica|isobarica|adiabatica/.test(
          h,
        )
      ) {
        return pick("thermodynamics-pv");
      }

      // 4. Plano Inclinado e Leis de Newton — SOMENTE em Leis de Newton!
      if (
        topicSlug === "leis-de-newton" &&
        /segunda\s+lei|plano\s+inclinado|forcas\s+e\s+referenciais|inercia\s+e\s+forca/.test(h) &&
        !/massa\s+variavel/.test(h)
      ) {
        return pick("newton-inclined-plane");
      }
    }
  }

  // =========================================================================
  // GEOGRAFIA — Formações Geológicas e Relevo
  // =========================================================================
  if (subjectSlug === "geografia") {
    if (checkHeading) {
      if (topicSlug === "geomorfologia-e-relevo") {
        if (/fiorde/.test(h)) return pick("geological-landforms:fiorde");
        if (/falesia|relevo\s+litoraneo/.test(h)) return pick("geological-landforms:falesia");
        if (/canion|vales?\s+em\s+v|perfil\s+longitudinal/.test(h)) {
          return pick("geological-landforms:canion");
        }
        if (/carstico|dolina/.test(h)) return pick("geological-landforms:carstico");
        if (/estrutura\s+da\s+terra|tectonica/.test(h)) return pick("geological-landforms:placas");
      }
      if (topicSlug === "hidrografia" && /bacias?\s+hidrograficas?|rede\s+de\s+drenagem|vales?/.test(h)) {
        return pick("geological-landforms:canion");
      }
    }
  }

  // =========================================================================
  // MATEMÁTICA
  // =========================================================================
  if (subjectSlug === "matematica") {
    if (
      checkHeading &&
      [
        "funcao-afim",
        "funcao-quadratica",
        "funcao-exponencial",
        "logaritmos",
        "conceito-de-funcao",
      ].includes(topicSlug) &&
      /parabola|vertice|grafico,\s*raiz|variavel\s+no\s+expoente|funcao\s+logaritmica|logaritmo\s+como\s+expoente|regra\s+que\s+associa|variacao\s+constante/.test(
        h,
      )
    ) {
      return pick("math-functions-plot");
    }
  }

  // =========================================================================
  // SOCIOLOGIA — Retratos dos Pensadores
  // =========================================================================
  if (subjectSlug === "sociologia") {
    // 1. Menções explícitas em títulos de seções (em qualquer aula de Sociologia)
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

      // Aulas dedicadas aos 4 clássicos: exibe o retrato logo na abertura (1ª seção do tópico)
      if (topicSlug === "comte-e-o-positivismo" && /ciencia\s+para\s+uma\s+sociedade/.test(h)) {
        return pick("sociologist:comte");
      }
      if (topicSlug === "durkheim" && /sociedade\s+como\s+realidade/.test(h)) {
        return pick("sociologist:durkheim");
      }
      if (topicSlug === "marx" && /historia,\s*producao\s+e\s+conflito/.test(h)) {
        return pick("sociologist:marx");
      }
      if (topicSlug === "weber" && /acao\s+social/.test(h)) {
        return pick("sociologist:weber");
      }
    }

    // 2. Fallback no corpo para autores brasileiros e contemporâneos quando a seção trata deles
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
      return (
        <PhotosynthesisRespirationInlineVisual initialFocus="cloroplasto" className={className} />
      );
    case "photosynthesis-respiration:mitocondria":
      return (
        <PhotosynthesisRespirationInlineVisual initialFocus="mitocondria" className={className} />
      );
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
    default:
      return null;
  }
}
