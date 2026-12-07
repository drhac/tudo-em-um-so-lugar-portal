"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Dna, Pause, Play, Sparkles } from "lucide-react";
import {
  cardiacPulse,
  cubicBezierPoint,
  useSmoothPhase,
  wrapTextLines,
} from "./use-smooth-animation";

export type ZoologyPhylumId =
  | "poriferos"
  | "cnidarios"
  | "platelmintos"
  | "nematodeos"
  | "anelideos"
  | "moluscos"
  | "artropodes"
  | "equinodermos"
  | "cordados"
  | "vertebrados";

type CladogramStep = {
  id: ZoologyPhylumId;
  short: string;
  milestone: string;
};

const CLADOGRAM_ORDER: CladogramStep[] = [
  { id: "poriferos", short: "Poríferos", milestone: "Multicelularidade" },
  { id: "cnidarios", short: "Cnidários", milestone: "Tecidos · Diblásticos" },
  { id: "platelmintos", short: "Platelmintos", milestone: "Simetria bilateral · 3 folhetos" },
  { id: "nematodeos", short: "Nematódeos", milestone: "Tubo digestório completo · Pseudoceloma" },
  { id: "anelideos", short: "Anelídeos", milestone: "Celoma verdadeiro · Metameria" },
  { id: "moluscos", short: "Moluscos", milestone: "Manto · Rádula · Massa visceral" },
  { id: "artropodes", short: "Artrópodes", milestone: "Exoesqueleto quitina · Patas articuladas" },
  { id: "equinodermos", short: "Equinodermos", milestone: "Deuterostomia · Sistema ambulacrário" },
  { id: "cordados", short: "Cordados", milestone: "Notocorda · Tubo neural dorsal" },
  { id: "vertebrados", short: "Vertebrados", milestone: "Crânio · Coluna · Coração 2→4 câmaras" },
];

type VertebrateStage = "peixes" | "anfibios" | "repteis" | "aves" | "mamiferos";
const VERTEBRATE_ORDER: readonly VertebrateStage[] = [
  "peixes",
  "anfibios",
  "repteis",
  "aves",
  "mamiferos",
];

type PhylumMeta = {
  title: string;
  scientific: string;
  badge: string;
  evolutionNew: string[];
  traits: Array<{ label: string; value: string }>;
  parts: Array<{ id: string; label: string; detail: string }>;
};

const PHYLUM_META: Record<ZoologyPhylumId, PhylumMeta> = {
  poriferos: {
    title: "Poríferos · Esponja (Fluxo de Água e Coanócitos)",
    scientific: "Filo Porifera · Parazoa",
    badge: "Base evolutiva animal",
    evolutionNew: ["Multicelularidade", "Sem tecidos verdadeiros", "Digestão intracelular"],
    traits: [
      { label: "Simetria", value: "Assimétricos / radial" },
      { label: "Folhetos", value: "Sem folhetos (Parazoa)" },
      { label: "Digestão", value: "Intracelular (coanócitos)" },
    ],
    parts: [
      { id: "ostio", label: "Óstios (poros)", detail: "Aberturas laterais por onde a água com O₂ e partículas alimentares entra no corpo." },
      { id: "coanocito", label: "Coanócitos", detail: "Células flageladas exclusivas: batem o flagelo para criar corrente e fagocitam alimento." },
      { id: "espongiocele", label: "Átrio (espongiocele)", detail: "Cavidade interna central por onde a água filtrada sobe até sair." },
      { id: "osculo", label: "Ósculo", detail: "Abertura superior por onde sai a água filtrada com excretas e gametas." },
    ],
  },
  cnidarios: {
    title: "Cnidários · Pólipo ↔ Medusa e Cnidócito",
    scientific: "Filo Cnidaria · Eumetazoa",
    badge: "Primeiros tecidos verdadeiros",
    evolutionNew: ["Tecidos verdadeiros", "Diblásticos", "Simetria radial", "Rede nervosa difusa"],
    traits: [
      { label: "Simetria", value: "Radial" },
      { label: "Folhetos", value: "Diblásticos (ecto + endo)" },
      { label: "Digestão", value: "Incompleta (extra + intracelular)" },
    ],
    parts: [
      { id: "tentaculo", label: "Tentáculos com cnidócitos", detail: "Células urticantes com nematocisto disparado por contato mecânico/químico." },
      { id: "boca", label: "Boca única", detail: "Entrada de alimento e saída de resíduos (tubo digestório incompleto)." },
      { id: "cavidade", label: "Cavidade gastrovascular", detail: "Realiza digestão extracelular inicial e distribui nutrientes pelo corpo." },
      { id: "mesogleia", label: "Mesogleia", detail: "Camada gelatinosa entre epiderme e gastroderme (muito espessa nas medusas)." },
    ],
  },
  platelmintos: {
    title: "Platelmintos · Planária (Cefalização e Acelomado)",
    scientific: "Filo Platyhelminthes",
    badge: "Revolução bilateral",
    evolutionNew: ["Simetria bilateral", "Triblásticos (mesoderma)", "Cefalização", "Protonefrídios"],
    traits: [
      { label: "Cavidade", value: "Acelomados" },
      { label: "Excreção", value: "Células-flama (protonefrídios)" },
      { label: "Digestão", value: "Incompleta (ou ausente na tênia)" },
    ],
    parts: [
      { id: "ocelos", label: "Ocelos e gânglios cerebrais", detail: "Concentração sensorial na região anterior (cefalização) para detectar luz e direção." },
      { id: "faringe", label: "Faringe eversível", detail: "Tubo ventral que se projeta para ingerir alimento (sem ânus)." },
      { id: "intestino", label: "Intestino ramificado", detail: "Leva nutrientes por difusão direta a todo o corpo achatado." },
      { id: "flama", label: "Células-flama", detail: "Excreção e osmorregulação primitiva por batimento ciliar interno." },
    ],
  },
  nematodeos: {
    title: "Nematódeos · Lombriga (Tubo Completo e Pseudoceloma)",
    scientific: "Filo Nematoda",
    badge: "1º tubo digestório completo",
    evolutionNew: ["Tubo digestório completo (boca → ânus)", "Pseudoceloma (esqueleto hidrostático)", "Cutícula resistente"],
    traits: [
      { label: "Cavidade", value: "Pseudocelomados" },
      { label: "Corpo", value: "Cilíndrico, não segmentado" },
      { label: "Digestão", value: "Completa (unidirecional)" },
    ],
    parts: [
      { id: "boca", label: "Boca anterior", detail: "Ingestão contínua sem misturar alimento novo com fezes." },
      { id: "pseudoceloma", label: "Pseudoceloma", detail: "Cavidade cheia de líquido sob pressão que funciona como esqueleto hidrostático e transporta nutrientes." },
      { id: "intestino", label: "Tubo intestinal reto", detail: "Digestão sequencial eficiente ao longo de todo o eixo corporal." },
      { id: "anus", label: "Ânus posterior", detail: "Novidade evolutiva que permite fluxo alimentar contínuo em sentido único." },
    ],
  },
  anelideos: {
    title: "Anelídeos · Minhoca (Celoma Verdadeiro e Metameria)",
    scientific: "Filo Annelida",
    badge: "Celoma + Segmentação",
    evolutionNew: ["Celoma verdadeiro (eucelomados)", "Metameria (anéis repetidos)", "Circulação fechada com hemoglobina"],
    traits: [
      { label: "Circulação", value: "Fechada (vasos dorsal/ventral)" },
      { label: "Respiração", value: "Cutânea (ou branquial em poliquetas)" },
      { label: "Excreção", value: "1 par de metanefrídios por anel" },
    ],
    parts: [
      { id: "metameros", label: "Metâmeros (anéis)", detail: "Segmentos internos separados por septos que permitem contração peristáltica independente." },
      { id: "clitelo", label: "Clitelo", detail: "Anel espessado que secreta o casulo mucoso na reprodução das minhocas." },
      { id: "coracoes", label: "Arcos aórticos (corações laterais)", detail: "Bombeiam sangue em circuito fechado com hemoglobina dissolvida no plasma." },
      { id: "celoma", label: "Celoma revestido por mesoderma", detail: "Acomoda órgãos internos com proteção e independência dos movimentos da parede." },
    ],
  },
  moluscos: {
    title: "Moluscos · Plano Tripartido (Cabeça-Pé, Manto e Rádula)",
    scientific: "Filo Mollusca",
    badge: "Diversidade morfológica",
    evolutionNew: ["Manto secretor de concha", "Rádula raspadora", "Massa visceral protegida"],
    traits: [
      { label: "Classes-chave", value: "Gastrópodes · Bivalves · Cefalópodes" },
      { label: "Circulação", value: "Aberta (fechada em cefalópodes)" },
      { label: "Respiração", value: "Branquial ou pulmonar (cavidade paleal)" },
    ],
    parts: [
      { id: "manto", label: "Manto (pálio)", detail: "Dobra dorsal que secreta a concha calcária e delimita a cavidade respiratória." },
      { id: "visceral", label: "Massa visceral", detail: "Concentra órgãos digestórios, circulatórios, excretores e reprodutores." },
      { id: "pe", label: "Pé muscular", detail: "Especializado em rastejar (caracol), cavar (bivalve) ou virar tentáculos/sifão (lula)." },
      { id: "radula", label: "Rádula", detail: "Língua quitinosa denticulada usada para raspar algas ou perfurar presas (ausente em bivalves)." },
    ],
  },
  artropodes: {
    title: "Artrópodes · Exoesqueleto Quitinoso e Apêndices Articulados",
    scientific: "Filo Arthropoda (~80% das espécies animais)",
    badge: "Campeões da conquista terrestre",
    evolutionNew: ["Exoesqueleto de quitina (impermeável)", "Patas articuladas", "Ecdise (muda)", "Traqueias e asas"],
    traits: [
      { label: "Subgrupos", value: "Insetos (6) · Aracnídeos (8) · Crustáceos (10+)" },
      { label: "Crescimento", value: "Em degraus por ecdise (muda)" },
      { label: "Circulação", value: "Aberta (hemolinfa, sem transporte de O₂ em insetos)" },
    ],
    parts: [
      { id: "cabeca", label: "Cabeça / Cefalotórax", detail: "Olhos compostos, antenas (ausentes em aracnídeos) e peças bucais especializadas." },
      { id: "torax", label: "Tórax motor", detail: "Ancora os pares de patas articuladas e, nos insetos, as asas." },
      { id: "exoesqueleto", label: "Exoesqueleto de quitina", detail: "Protege contra desidratação e predadores; exige troca periódica (ecdise) para crescer." },
      { id: "traqueias", label: "Sistema traqueal (espiráculos)", detail: "Leva O₂ diretamente aos tecidos em insetos, dispensando pigmentos respiratórios." },
    ],
  },
  equinodermos: {
    title: "Equinodermos · Estrela-do-Mar e Sistema Ambulacrário",
    scientific: "Filo Echinodermata · Deuterostomia",
    badge: "Parentes mais próximos dos Cordados",
    evolutionNew: ["Deuterostomia (blastóporo → ânus)", "Endoesqueleto calcário mesodérmico", "Sistema ambulacrário"],
    traits: [
      { label: "Simetria", value: "Larva bilateral → adulto pentarradial" },
      { label: "Habitat", value: "100% marinhos" },
      { label: "Locomoção", value: "Pés ambulacrários hidráulicos" },
    ],
    parts: [
      { id: "madreporo", label: "Placa madrepórica", detail: "Poro dorsal por onde a água do mar entra no sistema hidráulico." },
      { id: "anelar", label: "Canal anelar e canais radiais", detail: "Distribuem a pressão hídrica simetricamente pelos 5 braços." },
      { id: "pes", label: "Ampolas e pés ambulacrários", detail: "Tubos hidráulicos usados para locomoção, fixação, captura de presas e trocas gasosas." },
      { id: "endoesqueleto", label: "Placas calcárias sob a epiderme", detail: "Endoesqueleto de origem mesodérmica (como nos vertebrados!)." },
    ],
  },
  cordados: {
    title: "Cordados · As 4 Sinapomorfias Fundamentais (Anfioxo)",
    scientific: "Filo Chordata · Deuterostomia",
    badge: "Plano corporal dos vertebrados",
    evolutionNew: ["Notocorda", "Tubo neural dorsal oco", "Fendas faringianas", "Cauda pós-anal muscular"],
    traits: [
      { label: "Subfilos", value: "Urocordados · Cefalocordados · Craniados/Vertebrados" },
      { label: "Sistema nervoso", value: "Dorsal e oco (≠ ventral dos invertebrados)" },
      { label: "Notocorda", value: "Substituída pela coluna vertebral na maioria dos vertebrados" },
    ],
    parts: [
      { id: "tubo", label: "1. Tubo neural dorsal", detail: "Origina o encéfalo e a medula espinal nos vertebrados; fica acima da notocorda." },
      { id: "notocorda", label: "2. Notocorda", detail: "Bastão flexível de sustentação longitudinal presente ao menos na fase embrionária." },
      { id: "fendas", label: "3. Fendas faringianas", detail: "Estruturas filtradoras/branquiais em aquáticos e moldes de estruturas da cabeça/pescoço em tetrápodes." },
      { id: "cauda", label: "4. Cauda pós-anal", detail: "Prolongamento muscular posterior ao ânus, crucial para propulsão aquática e equilíbrio." },
    ],
  },
  vertebrados: {
    title: "Vertebrados · Evolução do Coração (2 → 4 Câmaras) e Conquista da Terra",
    scientific: "Subfilo Vertebrata · Peixes → Anfíbios → Répteis → Aves → Mamíferos",
    badge: "Escada evolutiva completa",
    evolutionNew: ["Coluna vertebral e crânio", "Mandíbulas e pulmões", "Ovo amniótico", "Endotermia e coração tetracavitário"],
    traits: [
      { label: "Circulação", value: "Simples (2) → Dupla incompleta (3) → Dupla completa (4)" },
      { label: "Termorregulação", value: "Ectotérmicos → Endotérmicos (Aves/Mamíferos)" },
      { label: "Independência da água", value: "Alcançada com ovo amniótico e fecundação interna (Répteis)" },
    ],
    // 1-para-1 sincronizado com VERTEBRATE_ORDER!
    parts: [
      {
        id: "peixes",
        label: "Peixes (2 câmaras)",
        detail: "1 átrio + 1 ventrículo; circulação simples e completa (apenas sangue venoso passa pelo coração em direção às brânquias).",
      },
      {
        id: "anfibios",
        label: "Anfíbios (3 câmaras)",
        detail: "2 átrios + 1 ventrículo sem septo; circulação dupla e incompleta com mistura parcial; respiração cutânea + pulmonar.",
      },
      {
        id: "repteis",
        label: "Répteis (3½ / 4 câmaras)",
        detail: "Septo ventricular parcial (completo em crocodilianos), pele queratinizada seca e ovo amniótico com casca (independência da água!).",
      },
      {
        id: "aves",
        label: "Aves (4 câmaras · arco direito)",
        detail: "Separação total sangue venoso × arterial com arco aórtico voltado para a direita, sacos aéreos, ossos pneumáticos e endotermia.",
      },
      {
        id: "mamiferos",
        label: "Mamíferos (4 câmaras · arco esquerdo)",
        detail: "Separação total em 4 câmaras com arco aórtico voltado para a esquerda, diafragma muscular, pelos, glândulas mamárias e endotermia.",
      },
    ],
  },
};

const VERTEBRATE_STAGES: Record<
  VertebrateStage,
  {
    label: string;
    chambers: string;
    circ: string;
    innovation: string;
    resp: string;
    temp: string;
    color: string;
  }
> = {
  peixes: {
    label: "Peixes",
    chambers: "2 câmaras (1A + 1V)",
    circ: "Simples e completa",
    innovation: "Coluna vertebral, crânio, mandíbulas e nadadeiras",
    resp: "Branquial",
    temp: "Ectotérmicos",
    color: "#38bdf8",
  },
  anfibios: {
    label: "Anfíbios",
    chambers: "3 câmaras (2A + 1V)",
    circ: "Dupla e incompleta",
    innovation: "Tetrápodes com patas e pulmões (reprodução ligada à água)",
    resp: "Cutânea + pulmonar",
    temp: "Ectotérmicos",
    color: "#34d399",
  },
  repteis: {
    label: "Répteis",
    chambers: "3½ câmaras (septo parcial) · 4 em crocodilos",
    circ: "Dupla incompleta",
    innovation: "Ovo amniótico com casca e pele queratinizada (terra seca)",
    resp: "Pulmonar eficiente",
    temp: "Ectotérmicos",
    color: "#f59e0b",
  },
  aves: {
    label: "Aves",
    chambers: "4 câmaras (2A + 2V)",
    circ: "Dupla e completa (arco direito)",
    innovation: "Penas, ossos pneumáticos, sacos aéreos e endotermia",
    resp: "Pulmonar + sacos aéreos",
    temp: "Endotérmicos",
    color: "#a78bfa",
  },
  mamiferos: {
    label: "Mamíferos",
    chambers: "4 câmaras (2A + 2V)",
    circ: "Dupla e completa (arco esquerdo)",
    innovation: "Pelos, glândulas mamárias, diafragma, hemácias anucleadas e placenta",
    resp: "Pulmonar alveolar + diafragma",
    temp: "Endotérmicos",
    color: "#f472b6",
  },
};

export function ZoologyPhylumVisual({
  phylum,
  className = "",
}: {
  phylum: ZoologyPhylumId;
  className?: string;
}): ReactNode {
  const uid = useId().replace(/:/g, "");
  const figureRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false); // Sempre inicia pausado por padrão!
  const [activePart, setActivePart] = useState(0);
  const [cnidariaForm, setCnidariaForm] = useState<"polipo" | "medusa">("polipo");
  const [arthropodGroup, setArthropodGroup] = useState<"inseto" | "aracnideo" | "crustaceo">("inseto");
  const [vertStage, setVertStage] = useState<VertebrateStage>("mamiferos");

  const { phase } = useSmoothPhase(playing, 3.4, figureRef);

  const meta = PHYLUM_META[phylum];
  // Em Vertebrados, activePart e vertStage estão 100% sincronizados!
  const syncedVertIndex = VERTEBRATE_ORDER.indexOf(vertStage);
  const effectivePartIdx = phylum === "vertebrados" ? syncedVertIndex : activePart;
  const currentPart = meta.parts[effectivePartIdx] ?? meta.parts[0];

  const selectVertebrate = (stKey: VertebrateStage) => {
    setVertStage(stKey);
    const idx = VERTEBRATE_ORDER.indexOf(stKey);
    if (idx >= 0) setActivePart(idx);
  };

  const handlePartSelect = (idx: number) => {
    setActivePart(idx);
    if (phylum === "vertebrados") {
      const stage = VERTEBRATE_ORDER[idx];
      if (stage) setVertStage(stage);
    }
  };

  const wave = Math.sin(phase * Math.PI * 2);
  const cladoIdx = CLADOGRAM_ORDER.findIndex((s) => s.id === phylum);

  const renderSvg = (): ReactNode => {
    switch (phylum) {
      case "poriferos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia interativa de um Porífero (esponja)">
            <defs>
              <radialGradient id={`${uid}-bg`} cx="50%" cy="40%" r="70%">
                <stop offset="0%" stopColor="#122138" />
                <stop offset="100%" stopColor="#070d18" />
              </radialGradient>
              <linearGradient id={`${uid}-sp`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#d97706" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id={`${uid}-atrium`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.92" />
              </linearGradient>
              <filter id={`${uid}-glow`} x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="2.4" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <rect width="460" height="226" rx="14" fill={`url(#${uid}-bg)`} />
            <path d="M0 194 Q115 185 230 194 T460 192 L460 226 L0 226 Z" fill="#132238" />
            {/* Parede orgânica da esponja */}
            <path
              d="M174 192 C146 160 144 96 170 46 L195 46 C183 96 185 150 200 176 L260 176 C275 150 277 96 265 46 L290 46 C316 96 314 160 286 192 Z"
              fill={`url(#${uid}-sp)`}
              stroke="#fbbf24"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Espongiocele (átrio) */}
            <path
              d="M195 50 C186 98 188 150 202 175 L258 175 C272 150 274 98 265 50 Z"
              fill={`url(#${uid}-atrium)`}
              stroke={activePart === 2 ? "#7dd3fc" : "#38bdf8"}
              strokeWidth={activePart === 2 ? "2.4" : "1.2"}
              strokeDasharray="4 3"
            />
            {/* Óstios laterais */}
            {[86, 122, 156].map((y, idx) => (
              <g key={y}>
                <rect
                  x="154"
                  y={y - 5}
                  width="34"
                  height="10"
                  rx="5"
                  fill="#0ea5e9"
                  fillOpacity={activePart === 0 ? "0.85" : "0.52"}
                />
                <rect
                  x="272"
                  y={y - 5}
                  width="34"
                  height="10"
                  rx="5"
                  fill="#0ea5e9"
                  fillOpacity={activePart === 0 ? "0.85" : "0.52"}
                />
                <circle
                  cx={126 + ((phase * 66 + idx * 20) % 66)}
                  cy={y}
                  r="3.2"
                  fill="#bae6fd"
                  filter={`url(#${uid}-glow)`}
                />
                <circle
                  cx={334 - ((phase * 66 + idx * 20) % 66)}
                  cy={y}
                  r="3.2"
                  fill="#bae6fd"
                  filter={`url(#${uid}-glow)`}
                />
              </g>
            ))}
            {/* Corrente subindo e saindo pelo ósculo */}
            {[0, 1, 2, 3].map((i) => {
              const u = (phase + i * 0.25) % 1;
              const py = 170 - u * 144;
              return (
                <circle
                  key={i}
                  cx={230 + Math.sin(u * Math.PI * 3) * 9}
                  cy={py}
                  r="3.8"
                  fill="#38bdf8"
                  opacity={1 - Math.max(0, (u - 0.85) / 0.15)}
                  filter={`url(#${uid}-glow)`}
                />
              );
            })}
            {/* Coanócitos flagelados */}
            {[94, 128, 158].map((y) => (
              <g key={`c-${y}`}>
                <circle
                  cx="196"
                  cy={y}
                  r={activePart === 1 ? "5.2" : "4.2"}
                  fill="#34d399"
                  stroke="#a7f3d0"
                  strokeWidth="1.2"
                />
                <path
                  d={`M200 ${y} Q211 ${y + wave * 6.5} 220 ${y - wave * 5}`}
                  stroke="#6ee7b7"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle
                  cx="264"
                  cy={y}
                  r={activePart === 1 ? "5.2" : "4.2"}
                  fill="#34d399"
                  stroke="#a7f3d0"
                  strokeWidth="1.2"
                />
                <path
                  d={`M260 ${y} Q249 ${y - wave * 6.5} 240 ${y + wave * 5}`}
                  stroke="#6ee7b7"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            ))}
            {/* Rótulos limpos */}
            <text x="230" y="24" textAnchor="middle" fill={activePart === 3 ? "#ffffff" : "#7dd3fc"} fontSize="11.5" fontWeight="700">
              Ósculo (saída de água ↑)
            </text>
            <text x="72" y="124" textAnchor="middle" fill={activePart === 0 ? "#ffffff" : "#bae6fd"} fontSize="10.5" fontWeight="600">
              Óstios (entrada →)
            </text>
            <text x="386" y="106" textAnchor="middle" fill={activePart === 1 ? "#ffffff" : "#6ee7b7"} fontSize="10.5" fontWeight="700">
              Coanócitos
            </text>
            <text x="386" y="121" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              (flagelo + fagocitose)
            </text>
            <text x="230" y="212" textAnchor="middle" fill="#fde68a" fontSize="10.2">
              Átrio (espongiocele) · Animal séssil filtrador
            </text>
          </svg>
        );

      case "cnidarios":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia de Cnidários: pólipo e medusa">
            <defs>
              <radialGradient id={`${uid}-cbg`} cx="50%" cy="35%" r="72%">
                <stop offset="0%" stopColor="#1b1436" />
                <stop offset="100%" stopColor="#070a14" />
              </radialGradient>
              <linearGradient id={`${uid}-bell`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#c084fc" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#6d28d9" stopOpacity="0.22" />
              </linearGradient>
            </defs>
            <rect width="460" height="226" rx="14" fill={`url(#${uid}-cbg)`} />
            {cnidariaForm === "polipo" ? (
              <g>
                <path d="M0 194 L460 194 L460 226 L0 226 Z" fill="#132238" />
                <path
                  d="M196 194 L196 106 C196 90 264 90 264 106 L264 194 Z"
                  fill={`url(#${uid}-bell)`}
                  stroke="#c4b5fd"
                  strokeWidth="2.2"
                />
                <path
                  d="M210 186 L210 112 L250 112 L250 186 Z"
                  fill="#1e1b4b"
                  stroke={activePart === 2 ? "#f8fafc" : "#a78bfa"}
                  strokeWidth={activePart === 2 ? "2.2" : "1.3"}
                  strokeDasharray="4 3"
                />
                {[-36, -18, 0, 18, 36].map((dx, i) => (
                  <path
                    key={dx}
                    d={`M${230 + dx * 0.72} 98 Q${230 + dx * 1.45 + wave * (8 + i)} 64 ${230 + dx * 1.75 + wave * 12} 36`}
                    stroke={activePart === 0 ? "#fbcfe8" : "#f472b6"}
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                <ellipse cx="230" cy="100" rx="14" ry="5" fill="#fb7185" />
                <text x="230" y="22" textAnchor="middle" fill="#f9a8d4" fontSize="11.5" fontWeight="700">
                  Forma PÓLIPO (séssil · ex.: anêmona, coral, hidra)
                </text>
                <text x="92" y="142" textAnchor="middle" fill="#c4b5fd" fontSize="10.2">Cavidade gastrovascular</text>
                <text x="368" y="72" textAnchor="middle" fill="#f9a8d4" fontSize="10.2">Tentáculos + cnidócitos</text>
                <text x="230" y="213" textAnchor="middle" fill="#94a3b8" fontSize="10">Boca voltada para cima · Reprodução assexuada/sexuada</text>
              </g>
            ) : (
              <g>
                <g transform={`translate(0, ${wave * 8})`}>
                  <path
                    d="M148 112 C148 44 312 44 312 112 Q272 98 230 112 Q188 98 148 112 Z"
                    fill={`url(#${uid}-bell)`}
                    stroke="#d8b4fe"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M180 104 C188 72 272 72 280 104 Z"
                    fill="#312e81"
                    stroke="#a78bfa"
                    strokeDasharray="3 3"
                  />
                  {[-50, -25, 0, 25, 50].map((dx, i) => (
                    <path
                      key={dx}
                      d={`M${230 + dx} 112 Q${230 + dx + wave * 10} 148 ${230 + dx - wave * (8 + i)} 184`}
                      stroke="#f472b6"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      fill="none"
                    />
                  ))}
                  <ellipse cx="230" cy="112" rx="14" ry="5" fill="#fb7185" />
                </g>
                <text x="230" y="24" textAnchor="middle" fill="#e9d5ff" fontSize="11.5" fontWeight="700">
                  Forma MEDUSA (livre-natante · ex.: água-viva)
                </text>
                <text x="372" y="88" textAnchor="middle" fill="#c4b5fd" fontSize="10.2">Mesogleia espessa</text>
                <text x="90" y="158" textAnchor="middle" fill="#f9a8d4" fontSize="10.2">Cnidócitos urticantes</text>
                <text x="230" y="212" textAnchor="middle" fill="#94a3b8" fontSize="10">Boca voltada para baixo · Jato-propulsão muscular</text>
              </g>
            )}
          </svg>
        );

      case "platelmintos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia de uma Planária (Platelminto)">
            <defs>
              <linearGradient id={`${uid}-plan`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0.18" />
              </linearGradient>
            </defs>
            <rect width="460" height="226" rx="14" fill="#08111f" />
            <g transform={`translate(${wave * 8}, 0)`}>
              <path
                d="M70 112 C90 72 132 76 175 82 C250 86 335 88 396 112 C335 136 250 138 175 142 C132 148 90 152 70 112 Z"
                fill={`url(#${uid}-plan)`}
                stroke="#34d399"
                strokeWidth="2.3"
              />
              <path
                d="M132 112 L218 112 M218 112 L352 100 M218 112 L352 124 M170 112 L170 92 M170 112 L170 132 M265 106 L265 94 M265 118 L265 130"
                stroke="#fbbf24"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="106" cy="102" r="6" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
              <circle cx="106" cy="122" r="6" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
              <circle cx="104" cy="102" r="2.2" fill="#38bdf8" />
              <circle cx="104" cy="122" r="2.2" fill="#38bdf8" />
              <rect x="206" y="106" width="26" height="12" rx="6" fill="#fb7185" />
              <path d="M114 104 L340 107 M114 120 L340 117" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="4 3" />
            </g>
            <g transform="translate(358, 152)">
              <ellipse cx="44" cy="28" rx="38" ry="17" fill="#10b981" fillOpacity="0.28" stroke="#34d399" strokeWidth="2" />
              <ellipse cx="44" cy="28" rx="25" ry="10.5" fill="#f59e0b" fillOpacity="0.38" stroke="#fbbf24" strokeWidth="1.4" />
              <ellipse cx="44" cy="28" rx="10" ry="5" fill="#08111f" stroke="#fb7185" strokeWidth="1.5" />
              <text x="44" y="58" textAnchor="middle" fill="#a7f3d0" fontSize="9.5" fontWeight="600">Corte: Acelomado</text>
            </g>
            <text x="115" y="50" textAnchor="middle" fill="#7dd3fc" fontSize="10.8" fontWeight="700">Cefalização (ocelos + gânglios)</text>
            <text x="225" y="176" textAnchor="middle" fill="#fda4af" fontSize="10.5">Boca/faringe ventral (sem ânus)</text>
            <text x="230" y="24" textAnchor="middle" fill="#6ee7b7" fontSize="11.5" fontWeight="700">Simetria Bilateral + Triblásticos (ecto · meso · endo)</text>
          </svg>
        );

      case "nematodeos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia de Nematódeo com tubo digestório completo e pseudoceloma">
            <rect width="460" height="226" rx="14" fill="#08111f" />
            <path d="M54 112 C54 78 90 74 230 74 C370 74 406 78 406 112 C406 146 370 150 230 150 C90 150 54 146 54 112 Z" fill="#38bdf8" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="2.5" />
            <rect x="78" y="86" width="304" height="52" rx="22" fill="#0ea5e9" fillOpacity="0.2" stroke="#7dd3fc" strokeDasharray="4 3" />
            <rect x="54" y="104" width="352" height="16" rx="8" fill="#f59e0b" fillOpacity="0.42" stroke="#fbbf24" strokeWidth="2" />
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={66 + ((phase * 326 + i * 82) % 326)} cy="112" r="4.5" fill="#fde047" />
            ))}
            <text x="64" y="64" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">BOCA →</text>
            <text x="396" y="64" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700">→ ÂNUS</text>
            <text x="230" y="32" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontWeight="700">Fluxo Unidirecional (1º Tubo Digestório Completo)</text>
            <text x="230" y="180" textAnchor="middle" fill="#7dd3fc" fontSize="10.5">Pseudoceloma = esqueleto hidrostático (entre mesoderma e endoderma)</text>
            <text x="230" y="202" textAnchor="middle" fill="#94a3b8" fontSize="10">Cutícula protetora · Sem sistema circulatório nem respiratório</text>
          </svg>
        );

      case "anelideos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia de Anelídeo (minhoca) com metameria e circulação fechada">
            <rect width="460" height="226" rx="14" fill="#08111f" />
            {Array.from({ length: 12 }).map((_, i) => {
              const x = 56 + i * 29;
              const pinch = Math.sin(phase * Math.PI * 2 - i * 0.65) * 4.2;
              const isClitelo = i === 3 || i === 4;
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={84 - pinch * 0.5}
                    width="27"
                    height={56 + pinch}
                    rx="11"
                    fill={isClitelo ? "#fb7185" : "#f43f5e"}
                    fillOpacity={isClitelo ? 0.5 : 0.25}
                    stroke={isClitelo ? "#fda4af" : "#fb7185"}
                    strokeWidth="2"
                  />
                  <line x1={x + 27} y1={88} x2={x + 27} y2={136} stroke="#fda4af" strokeOpacity="0.4" strokeDasharray="3 2" />
                </g>
              );
            })}
            <line x1="66" y1="98" x2="394" y2="98" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="66" y1="126" x2="394" y2="126" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
            {[94, 107, 120, 133].map((x) => (
              <line key={x} x1={x} y1="98" x2={x} y2="126" stroke="#fca5a5" strokeWidth="3" />
            ))}
            {[0, 1].map((k) => (
              <g key={k}>
                <circle cx={392 - ((phase * 320 + k * 160) % 320)} cy="98" r="4" fill="#fecaca" />
                <circle cx={72 + ((phase * 320 + k * 160) % 320)} cy="126" r="4" fill="#fecaca" />
              </g>
            ))}
            <text x="171" y="64" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">Clitelo</text>
            <text x="118" y="164" textAnchor="middle" fill="#fca5a5" fontSize="10">Arcos aórticos (circulação fechada)</text>
            <text x="320" y="164" textAnchor="middle" fill="#fde68a" fontSize="10">Metâmeros (anéis + celoma)</text>
            <text x="230" y="28" textAnchor="middle" fill="#fda4af" fontSize="11.5" fontWeight="700">Eucelomados · Metameria · Respiração Cutânea</text>
            <text x="230" y="202" textAnchor="middle" fill="#94a3b8" fontSize="10">Cada segmento possui par de metanefrídios e cavidade celômica própria</text>
          </svg>
        );

      case "moluscos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Plano corporal tripartido de um Molusco (caracol)">
            <defs>
              <radialGradient id={`${uid}-shell`} cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#b45309" stopOpacity="0.22" />
              </radialGradient>
            </defs>
            <rect width="460" height="226" rx="14" fill="#08111f" />
            <g transform={`translate(${wave * 7}, 0)`}>
              <path d="M88 166 Q120 142 185 144 L340 152 Q358 166 335 170 L94 170 Q78 170 88 166 Z" fill="#34d399" fillOpacity="0.34" stroke="#6ee7b7" strokeWidth="2.4" />
              <path d="M108 146 Q92 116 82 98" stroke="#6ee7b7" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M126 144 Q122 114 128 98" stroke="#6ee7b7" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <circle cx="81" cy="96" r="4" fill="#fde047" />
              <circle cx="128" cy="96" r="4" fill="#fde047" />
              <path d="M98 158 L112 154 L116 160 Z" fill="#fb7185" />
              <circle cx="238" cy="109" r="54" fill={`url(#${uid}-shell)`} stroke="#fbbf24" strokeWidth="2.8" />
              <circle cx="242" cy="109" r="38" fill="#8b5cf6" fillOpacity="0.26" stroke="#c4b5fd" strokeWidth="2" strokeDasharray="4 3" />
              <path d="M242 109 m-18 0 a18 18 0 1 1 36 0 a12 12 0 1 1 -24 0" fill="none" stroke="#fde68a" strokeWidth="2.2" />
            </g>
            <text x="230" y="26" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">Plano Tripartido: Cabeça-Pé · Massa Visceral · Manto</text>
            <text x="366" y="88" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontWeight="600">Concha calcária</text>
            <text x="366" y="104" textAnchor="middle" fill="#c4b5fd" fontSize="10">(secretada pelo Manto)</text>
            <text x="90" y="192" textAnchor="middle" fill="#fda4af" fontSize="10">Rádula (língua raspadora)</text>
            <text x="260" y="202" textAnchor="middle" fill="#6ee7b7" fontSize="10.5">Pé muscular locomotor</text>
          </svg>
        );

      case "artropodes":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia comparada de Artrópodes">
            <rect width="460" height="226" rx="14" fill="#08111f" />
            {arthropodGroup === "inseto" ? (
              <g>
                <ellipse cx="136" cy="118" rx="22" ry="18" fill="#f59e0b" fillOpacity="0.34" stroke="#fbbf24" strokeWidth="2.4" />
                <ellipse cx="198" cy="118" rx="34" ry="22" fill="#10b981" fillOpacity="0.32" stroke="#34d399" strokeWidth="2.4" />
                <ellipse cx="296" cy="120" rx="64" ry="24" fill="#38bdf8" fillOpacity="0.24" stroke="#7dd3fc" strokeWidth="2.4" />
                <path d={`M190 98 Q230 ${42 + wave * 14} 290 80 Q242 96 198 100 Z`} fill="#e0f2fe" fillOpacity="0.28" stroke="#bae6fd" strokeWidth="1.8" />
                {[178, 198, 218].map((x, idx) => (
                  <path key={x} d={`M${x} 138 L${x - 10 + idx * 8} 164 L${x - 18 + idx * 14} ${182 + wave * (idx === 1 ? -4 : 4)}`} stroke="#fde68a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                ))}
                <path d="M118 108 Q92 86 74 90 M120 114 Q92 102 72 110" stroke="#fbbf24" strokeWidth="2.2" fill="none" />
                <text x="230" y="26" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">INSETOS · Cabeça · Tórax · Abdome · 6 patas · 1 par de antenas</text>
                <text x="136" y="156" textAnchor="middle" fill="#fbbf24" fontSize="9.5">Cabeça</text>
                <text x="198" y="206" textAnchor="middle" fill="#6ee7b7" fontSize="10">Tórax (3 pares patas articuladas)</text>
                <text x="306" y="164" textAnchor="middle" fill="#7dd3fc" fontSize="10">Abdome (traqueias)</text>
              </g>
            ) : arthropodGroup === "aracnideo" ? (
              <g>
                <ellipse cx="182" cy="118" rx="38" ry="24" fill="#a855f7" fillOpacity="0.32" stroke="#c4b5fd" strokeWidth="2.4" />
                <ellipse cx="274" cy="118" rx="54" ry="34" fill="#8b5cf6" fillOpacity="0.24" stroke="#a78bfa" strokeWidth="2.4" />
                {[156, 172, 188, 204].map((x, i) => (
                  <g key={x}>
                    <path d={`M${x} 97 L${x - 16 + i * 8} 62 L${x - 32 + i * 16} ${50 + wave * 3}`} stroke="#e9d5ff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                    <path d={`M${x} 139 L${x - 16 + i * 8} 174 L${x - 32 + i * 16} ${186 - wave * 3}`} stroke="#e9d5ff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  </g>
                ))}
                <path d="M144 112 L126 106 M144 124 L126 130" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
                <text x="230" y="26" textAnchor="middle" fill="#e9d5ff" fontSize="11.2" fontWeight="700">ARACNÍDEOS · Cefalotórax + Abdome · 8 patas · SEM antenas</text>
                <text x="230" y="210" textAnchor="middle" fill="#94a3b8" fontSize="10">Respiração filotraqueal (pulmões foliáceos) · Quelíceras</text>
              </g>
            ) : (
              <g>
                <ellipse cx="195" cy="116" rx="54" ry="26" fill="#0ea5e9" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="2.5" />
                <path d="M248 104 L348 110 L368 96 L374 116 L368 136 L348 124 L248 130 Z" fill="#0284c7" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="2.2" />
                <path d="M142 106 Q100 74 64 80 M142 112 Q106 96 82 98 M142 120 Q106 132 82 136 M142 126 Q100 154 64 150" stroke="#7dd3fc" strokeWidth="2" fill="none" />
                {[166, 180, 194, 208, 222].map((x, idx) => (
                  <path key={x} d={`M${x} 140 L${x - 6} 168 L${x - 14} ${184 + wave * (idx % 2 === 0 ? 3 : -3)}`} stroke="#bae6fd" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                ))}
                <text x="230" y="26" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">CRUSTÁCEOS · Cefalotórax + Abdome · 10+ patas · 2 pares de antenas</text>
                <text x="230" y="210" textAnchor="middle" fill="#94a3b8" fontSize="10">Exoesqueleto quitinoso calcificado (CaCO₃) · Respiração branquial</text>
              </g>
            )}
          </svg>
        );

      case "equinodermos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Estrela-do-mar e Sistema Ambulacrário (Equinodermo)">
            <rect width="460" height="226" rx="14" fill="#08111f" />
            <polygon
              points="230,36 250,90 308,92 262,126 278,182 230,148 182,182 198,126 152,92 210,90"
              fill="#f97316"
              fillOpacity="0.28"
              stroke="#fb923c"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="230" cy="114" r="18" fill="none" stroke="#38bdf8" strokeWidth="3.2" />
            {[
              [230, 50],
              [294, 96],
              [270, 168],
              [190, 168],
              [166, 96],
            ].map(([x2, y2], idx) => {
              const u = (phase + idx * 0.2) % 1;
              const px = 230 + (x2 - 230) * u;
              const py = 114 + (y2 - 114) * u;
              return (
                <g key={idx}>
                  <line x1="230" y1="114" x2={x2} y2={y2} stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx={px} cy={py} r="4" fill="#bae6fd" />
                </g>
              );
            })}
            <circle cx="242" cy="102" r="6" fill="#fde047" stroke="#08111f" strokeWidth="1.4" />
            <text x="86" y="64" textAnchor="middle" fill="#fdba74" fontSize="10.5" fontWeight="600">Simetria pentarradial</text>
            <text x="86" y="79" textAnchor="middle" fill="#94a3b8" fontSize="9.5">(larva bilateral!)</text>
            <text x="376" y="66" textAnchor="middle" fill="#fde047" fontSize="10.5" fontWeight="600">Placa madrepórica</text>
            <text x="376" y="138" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="600">Sistema Ambulacrário</text>
            <text x="376" y="153" textAnchor="middle" fill="#94a3b8" fontSize="9.5">(pressão de água → pés)</text>
            <text x="230" y="210" textAnchor="middle" fill="#fed7aa" fontSize="10.5">Deuterostômios + Endoesqueleto calcário mesodérmico · 100% marinhos</text>
          </svg>
        );

      case "cordados":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="As 4 sinapomorfias dos Cordados no plano corporal do Anfioxo">
            <rect width="460" height="226" rx="14" fill="#08111f" />
            <path d="M52 120 C82 74 240 68 392 108 L422 120 L392 132 C240 168 82 160 52 120 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.2" />
            <path d="M74 98 Q220 84 378 112" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M64 110 Q220 98 396 118" stroke="#fbbf24" strokeWidth="6.5" strokeLinecap="round" fill="none" />
            {[114, 128, 142, 156, 170].map((x) => (
              <rect key={x} x={x} y="120" width="6" height="20" rx="2.5" fill="#34d399" />
            ))}
            <path d="M180 130 L334 130" stroke="#f472b6" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="336" cy="132" r="4.5" fill="#fb7185" />
            <path d={`M340 118 L418 ${120 + wave * 6}`} stroke="#a78bfa" strokeWidth="4" strokeDasharray="5 3" strokeLinecap="round" />
            <text x="195" y="40" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">1. Tubo neural dorsal oco</text>
            <line x1="195" y1="47" x2="195" y2="86" stroke="#38bdf8" strokeWidth="1.2" />
            <text x="330" y="64" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">2. Notocorda</text>
            <line x1="312" y1="69" x2="294" y2="102" stroke="#fbbf24" strokeWidth="1.2" />
            <text x="142" y="182" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">3. Fendas faringianas</text>
            <line x1="142" y1="168" x2="142" y2="142" stroke="#34d399" strokeWidth="1.2" />
            <text x="382" y="178" textAnchor="middle" fill="#c4b5fd" fontSize="11" fontWeight="700">4. Cauda pós-anal</text>
            <line x1="382" y1="164" x2="382" y2="130" stroke="#a78bfa" strokeWidth="1.2" />
            <text x="230" y="212" textAnchor="middle" fill="#94a3b8" fontSize="10">Todas presentes ao menos na fase embrionária de qualquer Cordado</text>
          </svg>
        );

      case "vertebrados": {
        const st = VERTEBRATE_STAGES[vertStage];
        const pulse = playing ? cardiacPulse(phase * 2) : { atrial: 0, ventricular: 0 };
        const heartScale = 1 + pulse.ventricular * 0.055 + pulse.atrial * 0.02;
        const valveGap = playing ? (pulse.ventricular > 0.25 ? 0 : 4.5) : 3;
        const innovationLines = wrapTextLines(st.innovation, 32, 3);

        // Smooth blood-cell points strictly along anatomical heart curves
        const venPt1 = cubicBezierPoint(
          phase,
          { x: 86, y: 66 },
          { x: 88, y: 92 },
          { x: 96, y: 122 },
          { x: 106, y: 152 },
        );
        const venPt2 = cubicBezierPoint(
          (phase + 0.5) % 1,
          { x: 102, y: 148 },
          { x: 106, y: 112 },
          { x: 110, y: 80 },
          { x: 106, y: 48 },
        );
        const artPt1 = cubicBezierPoint(
          phase,
          { x: 148, y: 82 },
          { x: 146, y: 114 },
          { x: 138, y: 142 },
          { x: 128, y: 162 },
        );
        const artPt2 = cubicBezierPoint(
          (phase + 0.45) % 1,
          { x: 134, y: 148 },
          { x: 132, y: 112 },
          { x: 126, y: 74 },
          { x: vertStage === "aves" ? 156 : 94, y: 46 },
        );

        return (
          <svg
            viewBox="0 0 460 236"
            className="h-auto w-full"
            role="img"
            aria-label={`Coração anatômico interativo e fisiologia de ${st.label}`}
          >
            <defs>
              <radialGradient id={`${uid}-hbg`} cx="30%" cy="50%" r="70%">
                <stop offset="0%" stopColor="#141e35" />
                <stop offset="100%" stopColor="#070c17" />
              </radialGradient>
              <linearGradient id={`${uid}-ven`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id={`${uid}-art`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#991b1b" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id={`${uid}-mix`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.82" />
                <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#e11d48" stopOpacity="0.84" />
              </linearGradient>
              <filter id={`${uid}-hglow`} x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="2.8" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            <rect width="460" height="236" rx="14" fill={`url(#${uid}-hbg)`} />

            {/* Título superior colorido pelo grupo selecionado */}
            <text x="230" y="24" textAnchor="middle" fill={st.color} fontSize="12" fontWeight="700">
              {st.label} · {st.chambers} · {st.circ}
            </text>

            {/* CORAÇÃO ANATÔMICO ORGÂNICO À ESQUERDA (sem blocos quadrados!) */}
            <g transform={`translate(116, 126) scale(${heartScale}) translate(-116, -126)`}>
              {/* Aura suave pulsando com a sístole */}
              <ellipse
                cx="116"
                cy="126"
                rx="64"
                ry="62"
                fill={st.color}
                fillOpacity={0.07 + pulse.ventricular * 0.08}
              />

              {vertStage === "peixes" ? (
                /* PEIXES: Coração anatômico em S (2 câmaras venosas: Átrio + Ventrículo muscular + Cone arterial) */
                <g>
                  {/* Veia hepática / Seio venoso entrando por baixo-esquerda */}
                  <path d="M74 148 C68 122 72 94 94 84" stroke="#60a5fa" strokeWidth="10" strokeLinecap="round" fill="none" />
                  {/* Artéria aorta ventral saindo para brânquias no topo */}
                  <path d="M128 84 C132 62 126 52 116 44" stroke="#93c5fd" strokeWidth="10" strokeLinecap="round" fill="none" />
                  {/* Átrio orgânico (saco arredondado) */}
                  <path
                    d="M78 108 C64 88 76 62 104 66 C122 68 126 88 114 106 C102 118 86 118 78 108 Z"
                    fill={`url(#${uid}-ven)`}
                    stroke="#93c5fd"
                    strokeWidth="2.2"
                  />
                  {/* Ventrículo muscular piriforme */}
                  <path
                    d="M90 116 C80 132 88 164 114 176 C140 166 154 138 144 112 C136 92 108 98 90 116 Z"
                    fill={`url(#${uid}-ven)`}
                    stroke="#60a5fa"
                    strokeWidth="2.5"
                  />
                  {/* Fluxo venoso puro (azul) */}
                  <circle cx={venPt1.x} cy={venPt1.y} r="4" fill="#bae6fd" filter={`url(#${uid}-hglow)`} />
                  <circle cx={venPt2.x + 12} cy={venPt2.y} r="3.8" fill="#7dd3fc" filter={`url(#${uid}-hglow)`} />
                  <text x="95" y="92" textAnchor="middle" fill="#eff6ff" fontSize="10" fontWeight="800">1 Átrio</text>
                  <text x="118" y="144" textAnchor="middle" fill="#eff6ff" fontSize="10" fontWeight="800">1 Ventrículo</text>
                  <text x="118" y="157" textAnchor="middle" fill="#bae6fd" fontSize="8.5">(só CO₂)</text>
                </g>
              ) : (
                /* ANFÍBIOS, RÉPTEIS, AVES E MAMÍFEROS: Silhueta anatômica verdadeira de coração! */
                <g>
                  {/* Grandes vasos no topo do coração */}
                  {/* Veia Cava Superior (azul, entra no AD) */}
                  <path d="M84 50 L84 82" stroke="#3b82f6" strokeWidth="11" strokeLinecap="round" />
                  <path d="M84 50 L84 82" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
                  {/* Artéria Pulmonar (sai do VD em direção aos pulmões) */}
                  <path d="M106 86 C106 60 112 52 132 48" stroke="#60a5fa" strokeWidth="9" strokeLinecap="round" fill="none" />
                  {/* Arco Aórtico (Direito em Aves · Esquerdo em Mamíferos/Répteis/Anfíbios!) */}
                  <path
                    d={
                      vertStage === "aves"
                        ? "M124 88 C124 52 152 44 162 66"
                        : "M122 88 C122 50 96 42 84 64"
                    }
                    stroke="#ef4444"
                    strokeWidth="10.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Veias Pulmonares (vermelho, entram no AE) */}
                  <path d="M168 86 L146 92" stroke="#f87171" strokeWidth="7.5" strokeLinecap="round" />

                  {/* Silhueta externa do miocárdio (forma anatômica real com ápice inclinado à esquerda!) */}
                  <path
                    d="M116 86 C104 66 72 68 68 98 C64 134 94 166 122 184 C150 166 168 134 164 98 C160 68 128 66 116 86 Z"
                    fill="#0f172a"
                    stroke="#334155"
                    strokeWidth="4"
                  />

                  {/* Metade Direita do Átrio (AD - Venoso Azul) */}
                  <path
                    d="M115 86 C104 68 74 70 70 98 C69 108 72 114 78 118 L114 118 Z"
                    fill={`url(#${uid}-ven)`}
                    stroke="#93c5fd"
                    strokeWidth="1.6"
                  />
                  {/* Metade Esquerda do Átrio (AE - Arterial Vermelho) */}
                  <path
                    d="M117 86 C128 68 158 70 162 98 C163 108 160 114 154 118 L118 118 Z"
                    fill={`url(#${uid}-art)`}
                    stroke="#fda4af"
                    strokeWidth="1.6"
                  />

                  {vertStage === "anfibios" || vertStage === "repteis" ? (
                    /* Ventrículo único orgânico (roxo mesclado em anfíbios; com septo parcial dourado em répteis) */
                    <g>
                      <path
                        d="M78 120 L154 120 C158 142 144 166 122 182 C98 166 74 142 78 120 Z"
                        fill={`url(#${uid}-mix)`}
                        stroke="#c4b5fd"
                        strokeWidth="1.9"
                      />
                      {vertStage === "repteis" ? (
                        /* Septo ventricular incompleto (Sabatier) */
                        <path
                          d="M120 181 C118 164 117 152 116 140"
                          stroke="#fde047"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                          fill="none"
                        />
                      ) : null}
                      <text x="118" y="140" textAnchor="middle" fill="#faf5ff" fontSize="9.5" fontWeight="800">
                        {vertStage === "repteis" ? "V (septo parcial)" : "1 Ventrículo"}
                      </text>
                      {vertStage === "anfibios" ? (
                        <text x="118" y="153" textAnchor="middle" fill="#e9d5ff" fontSize="8.5">(mistura parcial)</text>
                      ) : null}
                    </g>
                  ) : (
                    /* 2 Ventrículos totalmente separados por septo muscular completo (Aves e Mamíferos!) */
                    <g>
                      {/* VD (Venoso Azul) */}
                      <path
                        d="M78 120 L114 120 L116 178 C95 162 74 142 78 120 Z"
                        fill={`url(#${uid}-ven)`}
                        stroke="#60a5fa"
                        strokeWidth="1.7"
                      />
                      {/* VE (Arterial Vermelho - parede mais espessa!) */}
                      <path
                        d="M118 120 L154 120 C158 144 144 168 122 182 L119 178 Z"
                        fill={`url(#${uid}-art)`}
                        stroke="#fb7185"
                        strokeWidth="2.4"
                      />
                      {/* Septo interventricular muscular completo */}
                      <line x1="116" y1="88" x2="118" y2="179" stroke="#e2e8f0" strokeWidth="3.2" strokeLinecap="round" />
                      <text x="97" y="148" textAnchor="middle" fill="#eff6ff" fontSize="10" fontWeight="800">VD</text>
                      <text x="137" y="148" textAnchor="middle" fill="#fff1f2" fontSize="10" fontWeight="800">VE</text>
                    </g>
                  )}

                  {/* Valvas atrioventriculares animadas (tricúspide e mitral) */}
                  <line x1="88" y1="119" x2={98} y2={119 + valveGap} stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="144" y1="119" x2={134} y2={119 + valveGap} stroke="#ffe4e6" strokeWidth="2.2" strokeLinecap="round" />

                  {/* Rótulos limpos dos átrios */}
                  <text x="93" y="102" textAnchor="middle" fill="#eff6ff" fontSize="10" fontWeight="800">AD</text>
                  <text x="140" y="102" textAnchor="middle" fill="#fff1f2" fontSize="10" fontWeight="800">AE</text>

                  {/* Hemácias fluindo suavemente pelas curvas internas */}
                  <circle cx={venPt1.x} cy={venPt1.y} r="3.4" fill="#bae6fd" filter={`url(#${uid}-hglow)`} />
                  <circle cx={artPt1.x} cy={artPt1.y} r="3.4" fill="#fecdd3" filter={`url(#${uid}-hglow)`} />
                  {vertStage === "aves" || vertStage === "mamiferos" ? (
                    <circle cx={artPt2.x} cy={artPt2.y} r="3.2" fill="#fda4af" filter={`url(#${uid}-hglow)`} />
                  ) : null}
                </g>
              )}
            </g>

            {/* Ficha fisiológica e evolutiva à direita (com quebra de palavra limpa!) */}
            <rect
              x="198"
              y="52"
              width="244"
              height="140"
              rx="13"
              fill="#0f182a"
              stroke={st.color}
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
            <text x="214" y="74" fill="#94a3b8" fontSize="9.8" fontWeight="700" letterSpacing="0.06em">
              SALTO EVOLUTIVO · {st.label.toUpperCase()}
            </text>
            {innovationLines.map((line, i) => (
              <text key={i} x="214" y={94 + i * 15} fill="#f8fafc" fontSize="10.8" fontWeight="600">
                {line}
              </text>
            ))}
            <line x1="214" y1="142" x2="426" y2="142" stroke="#1e293b" strokeWidth="1" />
            <text x="214" y="160" fill="#7dd3fc" fontSize="10.5" fontWeight="600">
              Respiração: {st.resp}
            </text>
            <text x="214" y="179" fill="#fde68a" fontSize="10.5" fontWeight="600">
              Termorregulação: {st.temp}
            </text>

            {/* Legenda cromática limpa */}
            <text x="116" y="216" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              Azul = venoso (CO₂) · Vermelho = arterial (O₂)
            </text>
            <text x="320" y="216" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
              {vertStage === "aves"
                ? "Arco aórtico → Direita"
                : vertStage === "mamiferos"
                  ? "Arco aórtico → Esquerda"
                  : "Clique acima ou abaixo para sincronizar"}
            </text>
          </svg>
        );
      }
    }
  };

  return (
    <figure
      ref={figureRef}
      className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border border-line-strong/80 bg-[#080e1a] p-4 shadow-card sm:p-5 ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a7f3d0]">
            <Dna size={13} aria-hidden="true" />
            Atlas Evolutivo · {meta.scientific}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{meta.title}</h4>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
        >
          {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {/* Sub-controles específicos (100% sincronizados com os chips de baixo em Vertebrados!) */}
      {phylum === "cnidarios" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(["polipo", "medusa"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setCnidariaForm(f)}
              aria-pressed={cnidariaForm === f}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                cnidariaForm === f
                  ? "border-fuchsia-400/65 bg-fuchsia-500/20 text-fuchsia-100"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {f === "polipo" ? "Pólipo (séssil)" : "Medusa (livre-natante)"}
            </button>
          ))}
        </div>
      ) : null}

      {phylum === "artropodes" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ["inseto", "Insetos (6 patas)"],
              ["aracnideo", "Aracnídeos (8 patas)"],
              ["crustaceo", "Crustáceos (10+ patas)"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setArthropodGroup(id)}
              aria-pressed={arthropodGroup === id}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                arthropodGroup === id
                  ? "border-amber-400/65 bg-amber-500/20 text-amber-100"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {phylum === "vertebrados" ? (
        <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Selecionar classe de Vertebrados">
          {VERTEBRATE_ORDER.map((stKey) => {
            const active = vertStage === stKey;
            return (
              <button
                key={stKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectVertebrate(stKey)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                    : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {VERTEBRATE_STAGES[stKey].label}
              </button>
            );
          })}
        </div>
      ) : null}

      {renderSvg()}

      {/* Novidades evolutivas (Sinapomorfias) */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-amber-300">
          <Sparkles size={12} aria-hidden="true" />
          Evolução adquirida:
        </span>
        {meta.evolutionNew.map((evo) => (
          <span
            key={evo}
            className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200"
          >
            {evo}
          </span>
        ))}
      </div>

      {/* Partes anatômicas / grupos clicáveis (sincronizados bidirecionalmente em Vertebrados!) */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {meta.parts.map((part, idx) => (
          <button
            key={part.id}
            type="button"
            onClick={() => handlePartSelect(idx)}
            aria-pressed={idx === effectivePartIdx}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === effectivePartIdx
                ? "border-sky-400/65 bg-sky-500/20 text-sky-100"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {part.label}
          </button>
        ))}
      </div>

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-sky-300">{currentPart.label}:</strong> {currentPart.detail}
      </figcaption>

      {/* Mini trilha evolutiva (Cladograma compacto e limpo, sem quebra órfã) */}
      <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1.5 border-t border-white/10 pt-2.5 text-[10px]">
        {CLADOGRAM_ORDER.map((step, i) => {
          const isCurrent = i === cladoIdx;
          const isPassed = i < cladoIdx;
          return (
            <span key={step.id} className="inline-flex items-center gap-1">
              <span
                title={step.milestone}
                className={`rounded px-1.5 py-0.5 whitespace-nowrap ${
                  isCurrent
                    ? "bg-emerald-500/25 font-bold text-emerald-200 ring-1 ring-emerald-400/50"
                    : isPassed
                      ? "bg-white/5 text-slate-300"
                      : "text-slate-500"
                }`}
              >
                {step.short}
              </span>
              {i < CLADOGRAM_ORDER.length - 1 ? (
                <span aria-hidden="true" className="text-slate-600">→</span>
              ) : null}
            </span>
          );
        })}
      </div>
    </figure>
  );
}
