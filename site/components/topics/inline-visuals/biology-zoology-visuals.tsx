"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Dna, Pause, Play, Sparkles } from "lucide-react";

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
    parts: [
      { id: "peixes", label: "Peixes (2 câmaras)", detail: "1 átrio + 1 ventrículo; circulação simples e completa (só sangue venoso passa pelo coração)." },
      { id: "anfibios", label: "Anfíbios (3 câmaras)", detail: "2 átrios + 1 ventrículo; circulação dupla incompleta; respiração pulmonar + cutânea." },
      { id: "repteis", label: "Répteis (3½ / 4 câmaras)", detail: "Ovo amniótico com casca, pele queratinizada seca; septo ventricular parcial (completo em crocodilianos)." },
      { id: "aves-mamiferos", label: "Aves & Mamíferos (4 câmaras)", detail: "Separação total sangue venoso × arterial sustentando alto metabolismo e endotermia." },
    ],
  },
};

type VertebrateStage = "peixes" | "anfibios" | "repteis" | "aves" | "mamiferos";
const VERTEBRATE_STAGES: Record<
  VertebrateStage,
  { label: string; chambers: string; circ: string; innovation: string; resp: string; temp: string; color: string }
> = {
  peixes: {
    label: "Peixes",
    chambers: "2 câmaras (1A + 1V)",
    circ: "Simples e completa",
    innovation: "Coluna vertebral, mandíbulas e nadadeiras",
    resp: "Branquial",
    temp: "Ectotérmicos",
    color: "#38bdf8",
  },
  anfibios: {
    label: "Anfíbios",
    chambers: "3 câmaras (2A + 1V)",
    circ: "Dupla e incompleta",
    innovation: "Tetrápodes (patas) e pulmões simples (ainda dependem da água p/ reprodução)",
    resp: "Cutânea + pulmonar",
    temp: "Ectotérmicos",
    color: "#34d399",
  },
  repteis: {
    label: "Répteis",
    chambers: "3 câmaras (septo parcial) · 4 em crocodilos",
    circ: "Dupla incompleta (completa em crocodilianos)",
    innovation: "Ovo amniótico + pele queratinizada → conquista definitiva da terra seca",
    resp: "Pulmonar eficiente",
    temp: "Ectotérmicos",
    color: "#f59e0b",
  },
  aves: {
    label: "Aves",
    chambers: "4 câmaras (2A + 2V)",
    circ: "Dupla e completa (arco aórtico direito)",
    innovation: "Penas, ossos pneumáticos, sacos aéreos e endotermia",
    resp: "Pulmonar + sacos aéreos",
    temp: "Endotérmicos",
    color: "#a78bfa",
  },
  mamiferos: {
    label: "Mamíferos",
    chambers: "4 câmaras (2A + 2V)",
    circ: "Dupla e completa (arco aórtico esquerdo)",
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
  const [playing, setPlaying] = useState(false); // Sempre inicia pausado por padrão!
  const [tick, setTick] = useState(0);
  const [activePart, setActivePart] = useState(0);
  const [cnidariaForm, setCnidariaForm] = useState<"polipo" | "medusa">("polipo");
  const [arthropodGroup, setArthropodGroup] = useState<"inseto" | "aracnideo" | "crustaceo">("inseto");
  const [vertStage, setVertStage] = useState<VertebrateStage>("peixes");

  useEffect(() => {
    if (!playing) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 120);
    }, 65);
    return () => window.clearInterval(id);
  }, [playing]);

  const meta = PHYLUM_META[phylum];
  const currentPart = meta.parts[activePart] ?? meta.parts[0];
  const phase = (tick % 40) / 40; // 0..1 loop suave
  const wave = Math.sin(phase * Math.PI * 2);
  const cladoIdx = CLADOGRAM_ORDER.findIndex((s) => s.id === phylum);

  const renderSvg = (): ReactNode => {
    switch (phylum) {
      case "poriferos":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia interativa de um Porífero (esponja)">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Fundo marinho */}
            <path d="M0 192 Q115 184 230 192 T460 190 L460 220 L0 220 Z" fill="#132238" />
            {/* Corpo da esponja em corte */}
            <path
              d="M178 190 C152 162 150 96 172 48 L194 48 C182 96 184 148 198 176 L262 176 C276 148 278 96 266 48 L288 48 C310 96 308 162 282 190 Z"
              fill="#f59e0b"
              fillOpacity="0.28"
              stroke="#fbbf24"
              strokeWidth="2.4"
            />
            {/* Espongiocele (átrio) */}
            <path d="M194 52 C186 98 188 148 202 174 L258 174 C272 148 274 98 266 52 Z" fill="#0f2942" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="4 3" />
            {/* Óstios laterais */}
            {[86, 122, 156].map((y, idx) => (
              <g key={y}>
                <rect x="155" y={y - 5} width="32" height="10" rx="4" fill="#0ea5e9" fillOpacity="0.65" />
                <rect x="273" y={y - 5} width="32" height="10" rx="4" fill="#0ea5e9" fillOpacity="0.65" />
                {/* Partículas de água entrando */}
                <circle cx={128 + ((phase * 62 + idx * 14) % 62)} cy={y} r="3.4" fill="#7dd3fc" />
                <circle cx={332 - ((phase * 62 + idx * 14) % 62)} cy={y} r="3.4" fill="#7dd3fc" />
              </g>
            ))}
            {/* Fluxo subindo e saindo pelo ósculo */}
            {[0, 1, 2].map((i) => {
              const py = 168 - ((phase * 145 + i * 48) % 145);
              return <circle key={i} cx={230 + Math.sin(py * 0.08) * 10} cy={py} r="4" fill="#38bdf8" />;
            })}
            {/* Coanócitos batendo flagelo na parede interna */}
            {[95, 130, 160].map((y) => (
              <g key={`c-${y}`}>
                <circle cx="195" cy={y} r="4.5" fill="#34d399" />
                <path d={`M199 ${y} Q210 ${y + wave * 6} 219 ${y - wave * 5}`} stroke="#6ee7b7" strokeWidth="1.8" fill="none" />
                <circle cx="265" cy={y} r="4.5" fill="#34d399" />
                <path d={`M261 ${y} Q250 ${y - wave * 6} 241 ${y + wave * 5}`} stroke="#6ee7b7" strokeWidth="1.8" fill="none" />
              </g>
            ))}
            {/* Rótulos */}
            <text x="230" y="28" textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontWeight="700">Ósculo (saída de água ↑)</text>
            <text x="78" y="122" textAnchor="middle" fill="#bae6fd" fontSize="10.5" fontWeight="600">Óstios (entrada →)</text>
            <text x="382" y="102" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="600">Coanócitos</text>
            <text x="382" y="116" textAnchor="middle" fill="#94a3b8" fontSize="9.5">(flagelo + fagocitose)</text>
            <text x="230" y="208" textAnchor="middle" fill="#fde68a" fontSize="10.5">Átrio (espongiocele) · Fixo no substrato (séssil)</text>
          </svg>
        );

      case "cnidarios":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia de Cnidários: pólipo e medusa">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {cnidariaForm === "polipo" ? (
              <g>
                <path d="M0 194 L460 194 L460 220 L0 220 Z" fill="#132238" />
                {/* Corpo do pólipo */}
                <path d="M196 194 L196 105 C196 90 264 90 264 105 L264 194 Z" fill="#8b5cf6" fillOpacity="0.28" stroke="#c4b5fd" strokeWidth="2.4" />
                <path d="M210 186 L210 110 L250 110 L250 186 Z" fill="#1e1b4b" stroke="#a78bfa" strokeDasharray="4 3" />
                {/* Tentáculos ondulando */}
                {[-36, -18, 0, 18, 36].map((dx, i) => (
                  <path
                    key={dx}
                    d={`M${230 + dx * 0.7} 98 Q${230 + dx * 1.4 + wave * (8 + i)} 62 ${230 + dx * 1.7 + wave * 12} 34`}
                    stroke="#f472b6"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                <ellipse cx="230" cy="99" rx="14" ry="5" fill="#fb7185" />
                <text x="230" y="22" textAnchor="middle" fill="#f9a8d4" fontSize="11.5" fontWeight="700">Forma PÓLIPO (séssil · ex.: anêmona, coral, hidra)</text>
                <text x="92" y="138" textAnchor="middle" fill="#c4b5fd" fontSize="10.5">Cavidade gastrovascular</text>
                <text x="366" y="70" textAnchor="middle" fill="#f9a8d4" fontSize="10.5">Tentáculos + cnidócitos</text>
                <text x="230" y="210" textAnchor="middle" fill="#94a3b8" fontSize="10">Boca voltada para cima · Reprodução assexuada/sexuada</text>
              </g>
            ) : (
              <g>
                {/* Medusa nadando */}
                <g transform={`translate(0, ${wave * 8})`}>
                  <path d="M150 112 C150 48 310 48 310 112 Q270 100 230 112 Q190 100 150 112 Z" fill="#a855f7" fillOpacity="0.34" stroke="#d8b4fe" strokeWidth="2.5" />
                  <path d="M180 104 C188 74 272 74 280 104 Z" fill="#312e81" stroke="#a78bfa" strokeDasharray="3 3" />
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
                <text x="230" y="24" textAnchor="middle" fill="#e9d5ff" fontSize="11.5" fontWeight="700">Forma MEDUSA (livre-natante · ex.: água-viva)</text>
                <text x="368" y="88" textAnchor="middle" fill="#c4b5fd" fontSize="10.5">Mesogleia espessa</text>
                <text x="95" y="156" textAnchor="middle" fill="#f9a8d4" fontSize="10.5">Cnidócitos urticantes</text>
                <text x="230" y="208" textAnchor="middle" fill="#94a3b8" fontSize="10">Boca voltada para baixo · Jato-propulsão muscular</text>
              </g>
            )}
          </svg>
        );

      case "platelmintos":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia de uma Planária (Platelminto)">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            <g transform={`translate(${wave * 10}, 0)`}>
              {/* Corpo achatado dorsoventralmente da planária */}
              <path
                d="M72 110 C92 72 132 76 175 82 C250 86 335 88 394 110 C335 132 250 134 175 138 C132 144 92 148 72 110 Z"
                fill="#10b981"
                fillOpacity="0.25"
                stroke="#34d399"
                strokeWidth="2.4"
              />
              {/* Intestino ramificado (3 ramos) */}
              <path d="M132 110 L218 110 M218 110 L352 98 M218 110 L352 122 M170 110 L170 90 M170 110 L170 130 M265 104 L265 92 M265 116 L265 128" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" fill="none" />
              {/* Ocelos e gânglios cerebrais (cefalização) */}
              <circle cx="106" cy="100" r="6" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
              <circle cx="106" cy="120" r="6" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
              <circle cx="104" cy="100" r="2.2" fill="#38bdf8" />
              <circle cx="104" cy="120" r="2.2" fill="#38bdf8" />
              {/* Faringe ventral */}
              <rect x="206" y="104" width="26" height="12" rx="6" fill="#fb7185" />
              {/* Cordões nervosos longitudinais */}
              <path d="M114 102 L340 105 M114 118 L340 115" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="4 3" />
            </g>
            {/* Corte transversal mostrando acelomado (3 folhetos preenchidos) */}
            <g transform="translate(362, 146)">
              <ellipse cx="44" cy="30" rx="38" ry="18" fill="#10b981" fillOpacity="0.28" stroke="#34d399" strokeWidth="2" />
              <ellipse cx="44" cy="30" rx="26" ry="11" fill="#f59e0b" fillOpacity="0.35" stroke="#fbbf24" strokeWidth="1.4" />
              <ellipse cx="44" cy="30" rx="10" ry="5" fill="#0b1220" stroke="#fb7185" strokeWidth="1.5" />
              <text x="44" y="60" textAnchor="middle" fill="#a7f3d0" fontSize="9.5" fontWeight="600">Corte: Acelomado</text>
            </g>
            <text x="112" y="48" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">Cefalização (ocelos + gânglios)</text>
            <text x="235" y="168" textAnchor="middle" fill="#fda4af" fontSize="10.5">Boca/faringe ventral (sem ânus)</text>
            <text x="230" y="26" textAnchor="middle" fill="#6ee7b7" fontSize="11.5" fontWeight="700">Simetria Bilateral + Triblásticos (ecto · meso · endo)</text>
          </svg>
        );

      case "nematodeos":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia de Nematódeo com tubo digestório completo e pseudoceloma">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Corpo cilíndrico */}
            <path d="M54 110 C54 78 90 74 230 74 C370 74 406 78 406 110 C406 142 370 146 230 146 C90 146 54 142 54 110 Z" fill="#38bdf8" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="2.6" />
            {/* Pseudoceloma preenchido por fluido */}
            <rect x="78" y="84" width="304" height="52" rx="22" fill="#0ea5e9" fillOpacity="0.18" stroke="#7dd3fc" strokeDasharray="4 3" />
            {/* Tubo digestório completo reto (boca -> ânus) */}
            <rect x="54" y="102" width="352" height="16" rx="8" fill="#f59e0b" fillOpacity="0.4" stroke="#fbbf24" strokeWidth="2" />
            {/* Alimento percorrendo em sentido único */}
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={66 + ((phase * 320 + i * 82) % 326)} cy="110" r="4.5" fill="#fde047" />
            ))}
            <text x="64" y="64" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">BOCA →</text>
            <text x="396" y="64" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700">→ ÂNUS</text>
            <text x="230" y="34" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontWeight="700">Fluxo Unidirecional (1º Tubo Digestório Completo)</text>
            <text x="230" y="176" textAnchor="middle" fill="#7dd3fc" fontSize="10.5">Pseudoceloma = esqueleto hidrostático (entre mesoderma e endoderma)</text>
            <text x="230" y="196" textAnchor="middle" fill="#94a3b8" fontSize="10">Cutícula protetora · Sem sistema circulatório nem respiratório</text>
          </svg>
        );

      case "anelideos":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia de Anelídeo (minhoca) com metameria e circulação fechada">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Segmentos metamerizados com contração peristáltica */}
            {Array.from({ length: 12 }).map((_, i) => {
              const x = 58 + i * 29;
              const pinch = Math.sin(phase * Math.PI * 2 - i * 0.65) * 4;
              const isClitelo = i === 3 || i === 4;
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={82 - pinch * 0.5}
                    width="27"
                    height={56 + pinch}
                    rx="11"
                    fill={isClitelo ? "#fb7185" : "#f43f5e"}
                    fillOpacity={isClitelo ? 0.45 : 0.25}
                    stroke={isClitelo ? "#fda4af" : "#fb7185"}
                    strokeWidth="2"
                  />
                  {/* Septo interno */}
                  <line x1={x + 27} y1={85} x2={x + 27} y2={135} stroke="#fda4af" strokeOpacity="0.45" strokeDasharray="3 2" />
                </g>
              );
            })}
            {/* Vaso dorsal e ventral (circulação fechada) + 5 corações laterais */}
            <line x1="68" y1="96" x2="394" y2="96" stroke="#ef4444" strokeWidth="3.2" />
            <line x1="68" y1="124" x2="394" y2="124" stroke="#dc2626" strokeWidth="2.6" />
            {[95, 108, 121, 134].map((x) => (
              <line key={x} x1={x} y1="96" x2={x} y2="124" stroke="#fca5a5" strokeWidth="3" />
            ))}
            {/* Fluxo sanguíneo fechado */}
            <circle cx={390 - ((phase * 310) % 310)} cy="96" r="3.8" fill="#fecaca" />
            <circle cx={75 + ((phase * 310) % 310)} cy="124" r="3.8" fill="#fecaca" />
            <text x="172" y="64" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">Clitelo</text>
            <text x="115" y="160" textAnchor="middle" fill="#fca5a5" fontSize="10">Arcos aórticos (circulação fechada)</text>
            <text x="315" y="160" textAnchor="middle" fill="#fde68a" fontSize="10">Metâmeros (anéis + celoma verdadeiro)</text>
            <text x="230" y="30" textAnchor="middle" fill="#fda4af" fontSize="11.5" fontWeight="700">Eucelomados · Metameria · Respiração Cutânea</text>
            <text x="230" y="196" textAnchor="middle" fill="#94a3b8" fontSize="10">Cada segmento possui par de metanefrídios e cavidade celômica própria</text>
          </svg>
        );

      case "moluscos":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Plano corporal tripartido de um Molusco (caracol)">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            <g transform={`translate(${wave * 8}, 0)`}>
              {/* Pé muscular */}
              <path d="M88 164 Q120 140 185 142 L340 150 Q358 164 335 168 L94 168 Q78 168 88 164 Z" fill="#34d399" fillOpacity="0.32" stroke="#6ee7b7" strokeWidth="2.4" />
              {/* Cabeça + tentáculos oculares */}
              <path d="M108 144 Q92 114 82 96" stroke="#6ee7b7" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M126 142 Q122 112 128 96" stroke="#6ee7b7" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <circle cx="81" cy="94" r="4" fill="#fde047" />
              <circle cx="128" cy="94" r="4" fill="#fde047" />
              {/* Rádula na boca */}
              <path d="M98 156 L112 152 L116 158 Z" fill="#fb7185" />
              {/* Concha espiral + Manto + Massa visceral */}
              <circle cx="238" cy="108" r="54" fill="#f59e0b" fillOpacity="0.22" stroke="#fbbf24" strokeWidth="3" />
              <circle cx="242" cy="108" r="38" fill="#8b5cf6" fillOpacity="0.26" stroke="#c4b5fd" strokeWidth="2" strokeDasharray="4 3" />
              <path d="M242 108 m-18 0 a18 18 0 1 1 36 0 a12 12 0 1 1 -24 0" fill="none" stroke="#fde68a" strokeWidth="2.2" />
            </g>
            <text x="230" y="28" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">Plano Tripartido: Cabeça-Pé · Massa Visceral · Manto</text>
            <text x="366" y="88" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontWeight="600">Concha calcária</text>
            <text x="366" y="104" textAnchor="middle" fill="#c4b5fd" fontSize="10">(secretada pelo Manto)</text>
            <text x="88" y="186" textAnchor="middle" fill="#fda4af" fontSize="10">Rádula (língua raspadora)</text>
            <text x="255" y="196" textAnchor="middle" fill="#6ee7b7" fontSize="10.5">Pé muscular locomotor</text>
          </svg>
        );

      case "artropodes":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia comparada de Artrópodes">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {arthropodGroup === "inseto" ? (
              <g>
                {/* Cabeça, Tórax, Abdome */}
                <ellipse cx="136" cy="116" rx="22" ry="18" fill="#f59e0b" fillOpacity="0.34" stroke="#fbbf24" strokeWidth="2.4" />
                <ellipse cx="198" cy="116" rx="34" ry="22" fill="#10b981" fillOpacity="0.32" stroke="#34d399" strokeWidth="2.4" />
                <ellipse cx="296" cy="118" rx="64" ry="24" fill="#38bdf8" fillOpacity="0.24" stroke="#7dd3fc" strokeWidth="2.4" />
                {/* Asas batendo */}
                <path d={`M190 96 Q230 ${42 + wave * 14} 290 78 Q242 94 198 98 Z`} fill="#e0f2fe" fillOpacity="0.28" stroke="#bae6fd" strokeWidth="1.8" />
                {/* 3 pares de patas articuladas no tórax */}
                {[178, 198, 218].map((x, idx) => (
                  <path key={x} d={`M${x} 136 L${x - 10 + idx * 8} 162 L${x - 18 + idx * 14} ${180 + wave * (idx === 1 ? -4 : 4)}`} stroke="#fde68a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                ))}
                {/* Antenas */}
                <path d="M118 106 Q92 84 74 88 M120 112 Q92 100 72 108" stroke="#fbbf24" strokeWidth="2.2" fill="none" />
                <text x="230" y="26" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">INSETOS · 3 tagmas (Cabeça · Tórax · Abdome) · 6 patas · 1 par de antenas</text>
                <text x="136" y="152" textAnchor="middle" fill="#fbbf24" fontSize="9.5">Cabeça</text>
                <text x="198" y="200" textAnchor="middle" fill="#6ee7b7" fontSize="10">Tórax (3 pares patas articuladas)</text>
                <text x="304" y="160" textAnchor="middle" fill="#7dd3fc" fontSize="10">Abdome (espiráculos/traqueias)</text>
              </g>
            ) : arthropodGroup === "aracnideo" ? (
              <g>
                {/* Cefalotórax + Abdome */}
                <ellipse cx="182" cy="116" rx="38" ry="24" fill="#a855f7" fillOpacity="0.32" stroke="#c4b5fd" strokeWidth="2.4" />
                <ellipse cx="274" cy="116" rx="54" ry="34" fill="#8b5cf6" fillOpacity="0.24" stroke="#a78bfa" strokeWidth="2.4" />
                {/* 4 pares de patas articuladas */}
                {[156, 172, 188, 204].map((x, i) => (
                  <g key={x}>
                    <path d={`M${x} 95 L${x - 16 + i * 8} 60 L${x - 32 + i * 16} ${48 + wave * 3}`} stroke="#e9d5ff" strokeWidth="2.4" fill="none" />
                    <path d={`M${x} 137 L${x - 16 + i * 8} 172 L${x - 32 + i * 16} ${184 - wave * 3}`} stroke="#e9d5ff" strokeWidth="2.4" fill="none" />
                  </g>
                ))}
                {/* Quelíceras */}
                <path d="M144 110 L126 104 M144 122 L126 128" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
                <text x="230" y="26" textAnchor="middle" fill="#e9d5ff" fontSize="11.5" fontWeight="700">ARACNÍDEOS · Cefalotórax + Abdome · 8 patas · Quelíceras · SEM antenas</text>
                <text x="230" y="206" textAnchor="middle" fill="#94a3b8" fontSize="10">Respiração filotraqueal (pulmões foliáceos) · Exoesqueleto quitinoso</text>
              </g>
            ) : (
              <g>
                {/* Crustáceo: Cefalotórax calcificado + Abdome + 2 pares antenas + 5 pares patas */}
                <ellipse cx="195" cy="114" rx="54" ry="26" fill="#0ea5e9" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="2.5" />
                <path d="M248 102 L348 108 L368 94 L374 114 L368 134 L348 122 L248 128 Z" fill="#0284c7" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="2.2" />
                {/* 2 pares de antenas */}
                <path d="M142 104 Q100 72 64 78 M142 110 Q106 94 82 96 M142 118 Q106 130 82 134 M142 124 Q100 152 64 148" stroke="#7dd3fc" strokeWidth="2" fill="none" />
                {[166, 180, 194, 208, 222].map((x, idx) => (
                  <path key={x} d={`M${x} 138 L${x - 6} 166 L${x - 14} ${182 + wave * (idx % 2 === 0 ? 3 : -3)}`} stroke="#bae6fd" strokeWidth="2.4" fill="none" />
                ))}
                <text x="230" y="26" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontWeight="700">CRUSTÁCEOS · Cefalotórax + Abdome · 10+ patas · 2 pares de antenas</text>
                <text x="230" y="206" textAnchor="middle" fill="#94a3b8" fontSize="10">Exoesqueleto quitinoso impregnado com CaCO₃ · Respiração branquial</text>
              </g>
            )}
          </svg>
        );

      case "equinodermos":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Estrela-do-mar e Sistema Ambulacrário (Equinodermo)">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Estrela pentarradial */}
            <polygon
              points="230,36 250,90 308,92 262,126 278,182 230,148 182,182 198,126 152,92 210,90"
              fill="#f97316"
              fillOpacity="0.26"
              stroke="#fb923c"
              strokeWidth="2.6"
            />
            {/* Canal anelar central + 5 canais radiais (Sistema Ambulacrário) */}
            <circle cx="230" cy="114" r="18" fill="none" stroke="#38bdf8" strokeWidth="3.2" />
            {[
              [230, 50],
              [294, 96],
              [270, 168],
              [190, 168],
              [166, 96],
            ].map(([x2, y2], idx) => {
              const px = 230 + (x2 - 230) * ((phase + idx * 0.2) % 1);
              const py = 114 + (y2 - 114) * ((phase + idx * 0.2) % 1);
              return (
                <g key={idx}>
                  <line x1="230" y1="114" x2={x2} y2={y2} stroke="#38bdf8" strokeWidth="2.4" />
                  <circle cx={px} cy={py} r="3.8" fill="#bae6fd" />
                </g>
              );
            })}
            {/* Placa madrepórica */}
            <circle cx="242" cy="102" r="6" fill="#fde047" stroke="#0b1220" strokeWidth="1.4" />
            <text x="92" y="64" textAnchor="middle" fill="#fdba74" fontSize="10.5" fontWeight="600">Simetria pentarradial</text>
            <text x="92" y="78" textAnchor="middle" fill="#94a3b8" fontSize="9.5">(larva bilateral!)</text>
            <text x="372" y="66" textAnchor="middle" fill="#fde047" fontSize="10.5" fontWeight="600">Placa madrepórica</text>
            <text x="372" y="138" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="600">Sistema Ambulacrário</text>
            <text x="372" y="152" textAnchor="middle" fill="#94a3b8" fontSize="9.5">(pressão de água → pés)</text>
            <text x="230" y="206" textAnchor="middle" fill="#fed7aa" fontSize="10.5">Deuterostômios + Endoesqueleto calcário mesodérmico · 100% marinhos</text>
          </svg>
        );

      case "cordados":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="As 4 sinapomorfias dos Cordados no plano corporal do Anfioxo">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Silhueta do anfioxo */}
            <path d="M52 118 C82 72 240 66 392 106 L422 118 L392 130 C240 166 82 158 52 118 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.2" />
            {/* 1. Tubo neural dorsal oco */}
            <path d="M74 96 Q220 82 378 110" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            {/* 2. Notocorda logo abaixo */}
            <path d="M64 108 Q220 96 396 116" stroke="#fbbf24" strokeWidth="6.5" strokeLinecap="round" fill="none" />
            {/* 3. Fendas faringianas */}
            {[114, 128, 142, 156, 170].map((x) => (
              <rect key={x} x={x} y="118" width="6" height="20" rx="2.5" fill="#34d399" />
            ))}
            {/* Intestino até o ânus */}
            <path d="M180 128 L334 128" stroke="#f472b6" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="336" cy="130" r="4.5" fill="#fb7185" />
            {/* 4. Cauda pós-anal destacada */}
            <path d={`M340 116 L418 ${118 + wave * 6}`} stroke="#a78bfa" strokeWidth="4" strokeDasharray="5 3" />
            {/* Rótulos das 4 sinapomorfias */}
            <text x="195" y="42" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">1. Tubo neural dorsal oco</text>
            <line x1="195" y1="48" x2="195" y2="85" stroke="#38bdf8" strokeWidth="1.2" />
            <text x="328" y="64" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">2. Notocorda</text>
            <line x1="312" y1="69" x2="294" y2="100" stroke="#fbbf24" strokeWidth="1.2" />
            <text x="142" y="180" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">3. Fendas faringianas</text>
            <line x1="142" y1="166" x2="142" y2="140" stroke="#34d399" strokeWidth="1.2" />
            <text x="382" y="176" textAnchor="middle" fill="#c4b5fd" fontSize="11" fontWeight="700">4. Cauda pós-anal</text>
            <line x1="382" y1="162" x2="382" y2="128" stroke="#a78bfa" strokeWidth="1.2" />
            <text x="230" y="208" textAnchor="middle" fill="#94a3b8" fontSize="10">Todas presentes ao menos na fase embrionária de qualquer Cordado</text>
          </svg>
        );

      case "vertebrados": {
        const st = VERTEBRATE_STAGES[vertStage];
        const beat = playing ? 1 + Math.sin(phase * Math.PI * 4) * 0.055 : 1;
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label={`Evolução do coração e fisiologia de ${st.label}`}>
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            <text x="230" y="26" textAnchor="middle" fill={st.color} fontSize="12" fontWeight="700">
              {st.label} · {st.chambers} · {st.circ}
            </text>
            {/* Diagrama esquemático do coração à esquerda */}
            <g transform={`translate(115, 118) scale(${beat}) translate(-115, -118)`}>
              {vertStage === "peixes" ? (
                <>
                  <rect x="74" y="64" width="82" height="44" rx="14" fill="#1d4ed8" fillOpacity="0.55" stroke="#60a5fa" strokeWidth="2.4" />
                  <rect x="74" y="114" width="82" height="50" rx="16" fill="#1e40af" fillOpacity="0.7" stroke="#93c5fd" strokeWidth="2.4" />
                  <text x="115" y="90" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">1 Átrio (CO₂)</text>
                  <text x="115" y="143" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">1 Ventrículo</text>
                </>
              ) : vertStage === "anfibios" || vertStage === "repteis" ? (
                <>
                  <rect x="64" y="62" width="48" height="44" rx="12" fill="#1d4ed8" fillOpacity="0.6" stroke="#60a5fa" strokeWidth="2.2" />
                  <rect x="118" y="62" width="48" height="44" rx="12" fill="#dc2626" fillOpacity="0.6" stroke="#fca5a5" strokeWidth="2.2" />
                  <rect x="64" y="112" width="102" height="52" rx="16" fill="#7c3aed" fillOpacity="0.5" stroke="#c4b5fd" strokeWidth="2.4" />
                  {vertStage === "repteis" ? (
                    <line x1="115" y1="132" x2="115" y2="164" stroke="#fde68a" strokeWidth="3" />
                  ) : null}
                  <text x="88" y="88" textAnchor="middle" fill="#dbeafe" fontSize="10" fontWeight="700">AD</text>
                  <text x="142" y="88" textAnchor="middle" fill="#fee2e2" fontSize="10" fontWeight="700">AE</text>
                  <text x="115" y="138" textAnchor="middle" fill="#f3e8ff" fontSize="10" fontWeight="700">
                    {vertStage === "repteis" ? "V (septo parcial)" : "1 Ventrículo (mistura)"}
                  </text>
                </>
              ) : (
                <>
                  <rect x="64" y="62" width="48" height="44" rx="12" fill="#1d4ed8" fillOpacity="0.65" stroke="#60a5fa" strokeWidth="2.2" />
                  <rect x="118" y="62" width="48" height="44" rx="12" fill="#dc2626" fillOpacity="0.65" stroke="#fca5a5" strokeWidth="2.2" />
                  <rect x="64" y="112" width="48" height="52" rx="12" fill="#1e3a8a" fillOpacity="0.78" stroke="#60a5fa" strokeWidth="2.2" />
                  <rect x="118" y="112" width="48" height="52" rx="12" fill="#991b1b" fillOpacity="0.78" stroke="#fca5a5" strokeWidth="2.2" />
                  <text x="88" y="88" textAnchor="middle" fill="#dbeafe" fontSize="10" fontWeight="700">AD</text>
                  <text x="142" y="88" textAnchor="middle" fill="#fee2e2" fontSize="10" fontWeight="700">AE</text>
                  <text x="88" y="142" textAnchor="middle" fill="#dbeafe" fontSize="10" fontWeight="700">VD</text>
                  <text x="142" y="142" textAnchor="middle" fill="#fee2e2" fontSize="10" fontWeight="700">VE</text>
                </>
              )}
            </g>
            {/* Ficha evolutiva à direita */}
            <rect x="200" y="54" width="242" height="122" rx="12" fill="#111b2e" stroke="#334155" strokeWidth="1.4" />
            <text x="214" y="76" fill="#94a3b8" fontSize="10" fontWeight="700">SALTO EVOLUTIVO:</text>
            <text x="214" y="94" fill="#f8fafc" fontSize="10.5" fontWeight="600">{st.innovation.slice(0, 38)}</text>
            {st.innovation.length > 38 ? (
              <text x="214" y="109" fill="#f8fafc" fontSize="10.5" fontWeight="600">{st.innovation.slice(38)}</text>
            ) : null}
            <text x="214" y="134" fill="#7dd3fc" fontSize="10.5">Respiração: {st.resp}</text>
            <text x="214" y="154" fill="#fde68a" fontSize="10.5">Termorregulação: {st.temp}</text>
            <text x="115" y="192" textAnchor="middle" fill="#94a3b8" fontSize="9.5">Azul = venoso (CO₂) · Vermelho = arterial (O₂)</text>
          </svg>
        );
      }
    }
  };

  return (
    <figure
      className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border border-line-strong/80 bg-[#0b1220] p-4 shadow-card sm:p-5 ${className}`}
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
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {/* Sub-controles específicos de Cnidários, Artrópodes e Vertebrados */}
      {phylum === "cnidarios" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(["polipo", "medusa"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setCnidariaForm(f)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                cnidariaForm === f
                  ? "border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-200"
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
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                arthropodGroup === id
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {phylum === "vertebrados" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(Object.keys(VERTEBRATE_STAGES) as VertebrateStage[]).map((stKey) => (
            <button
              key={stKey}
              type="button"
              onClick={() => setVertStage(stKey)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                vertStage === stKey
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {VERTEBRATE_STAGES[stKey].label}
            </button>
          ))}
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

      {/* Partes anatômicas clicáveis */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {meta.parts.map((part, idx) => (
          <button
            key={part.id}
            type="button"
            onClick={() => setActivePart(idx)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === activePart
                ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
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

      {/* Mini trilha evolutiva (Cladograma de posição) */}
      <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-white/10 pt-2.5 text-[10px]">
        {CLADOGRAM_ORDER.map((step, i) => {
          const isCurrent = i === cladoIdx;
          const isPassed = i < cladoIdx;
          return (
            <span
              key={step.id}
              title={step.milestone}
              className={`rounded px-1.5 py-0.5 ${
                isCurrent
                  ? "bg-emerald-500/25 font-bold text-emerald-200 ring-1 ring-emerald-400/50"
                  : isPassed
                    ? "bg-white/5 text-slate-300"
                    : "text-slate-500"
              }`}
            >
              {step.short}
              {i < CLADOGRAM_ORDER.length - 1 ? " →" : ""}
            </span>
          );
        })}
      </div>
    </figure>
  );
}
