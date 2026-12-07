"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Microscope, Pause, Play } from "lucide-react";
import {
  cardiacPulse,
  cubicBezierPoint,
  useSmoothPhase,
} from "./use-smooth-animation";

export type BioStructId =
  | "bacteria"
  | "virus"
  | "protistas-fungos"
  | "digestorio"
  | "circulatorio"
  | "nervoso"
  | "urinario"
  | "imunologia"
  | "embriologia"
  | "cadeia-trofica"
  | "ciclos-bio"
  | "relacoes-eco"
  | "sucessao"
  | "impactos"
  | "evolucao"
  | "origem-vida"
  | "biotec";

type BioMeta = {
  tag: string;
  title: string;
  subtitle: string;
  parts: Array<{ label: string; detail: string }>;
};

const BIO_META: Record<BioStructId, BioMeta> = {
  bacteria: {
    tag: "Microbiologia · Procarionte",
    title: "Estrutura da Bactéria (Célula Procariótica)",
    subtitle: "Sem núcleo delimitado por carioteca, mas com DNA circular (nucleoide), plasmídeos, ribossomos 70S e parede de peptideoglicano.",
    parts: [
      { label: "Nucleoide (DNA circular)", detail: "Cromossomo único e circular disperso no citoplasma, sem carioteca nem histonas." },
      { label: "Plasmídeo", detail: "Pequeno anel de DNA extracromossômico que pode carregar genes de resistência a antibióticos (trocado por conjugação)." },
      { label: "Parede de peptideoglicano", detail: "Confere forma e proteção osmótica; Gram+ tem camada espessa, Gram− tem camada fina + membrana externa." },
      { label: "Ribossomos 70S e Flagelo", detail: "Ribossomos realizam síntese proteica (alvo de antibióticos); flagelo rotativo impulsiona a locomoção." },
    ],
  },
  virus: {
    tag: "Virologia · Acelular",
    title: "Vírus e Bacteriófago · Anatomia e Ciclo Lítico × Lisogênico",
    subtitle: "Parasitas intracelulares obrigatórios sem metabolismo próprio: ácido nucleico (DNA ou RNA) envolto por capsídeo proteico.",
    parts: [
      { label: "Capsídeo proteico", detail: "Envoltório de proteínas (capsômeros) que protege o DNA ou RNA viral." },
      { label: "Envelope lipídico (alguns vírus)", detail: "Bicamada lipídica roubada da célula hospedeira (ex.: HIV, Coronavírus, Influenza) com espículas glicoproteicas." },
      { label: "Ciclo Lítico", detail: "Vírus sequestra a célula, multiplica-se rapidamente e provoca lise (rompimento celular) liberando novos vírions." },
      { label: "Ciclo Lisogênico", detail: "DNA viral integra-se ao cromossomo hospedeiro (profago) e replica-se silenciosamente sem destruir a célula de imediato." },
    ],
  },
  "protistas-fungos": {
    tag: "Reinos Protista & Fungi",
    title: "Protozoários (Locomoção) e Fungos (Hifas, Micélio e Esporos)",
    subtitle: "Eucariontes diversos: protozoários heterótrofos móveis × fungos com parede de quitina e digestão extracorpórea.",
    parts: [
      { label: "Pseudópodes / Cílios / Flagelos", detail: "Critério clássico dos protozoários: rizópodes (ameba), ciliados (paramécio) e flagelados (Trypanosoma)." },
      { label: "Hifas e Micélio", detail: "Filamentos celulares que formam o corpo do fungo (micélio), liberando enzimas para digestão extracorpórea." },
      { label: "Corpo de frutificação", detail: "Estrutura reprodutiva (cogumelo) que libera esporos haploides no ambiente." },
    ],
  },
  digestorio: {
    tag: "Fisiologia Humana · Nutrição",
    title: "Sistema Digestório · Etapas Mecânicas, Químicas e Absorção",
    subtitle: "Transformação sequencial de macromoléculas em monômeros absorvíveis (glicose, aminoácidos, ácidos graxos).",
    parts: [
      { label: "Boca (pH ~7)", detail: "Mastigação + amilase salivar (ptialina) inicia a quebra do amido em maltose." },
      { label: "Estômago (pH ~2)", detail: "HCl ativa pepsinogênio em pepsina para digerir proteínas em peptídeos." },
      { label: "Duodeno (pH ~8)", detail: "Bile (fígado) emulsifica gorduras; suco pancreático (tripsina, lipase, amilase) e entérico completam a digestão." },
      { label: "Vilosidades intestinais", detail: "Microvilosidades do intestino delgado ampliam enormemente a área de absorção para o sangue e linfa." },
    ],
  },
  circulatorio: {
    tag: "Fisiologia Humana · Transporte & Trocas",
    title: "Circulação Dupla Completa e Hematose Alveolar",
    subtitle: "O coração tetracavitário impulsiona dois circuitos independentes: pequena circulação (pulmonar) e grande circulação (sistêmica).",
    parts: [
      { label: "Pequena circulação (VD → Pulmões → AE)", detail: "Artéria pulmonar leva sangue venoso (rico em CO₂) aos alvéolos; veias pulmonares trazem sangue arterial (rico em O₂)." },
      { label: "Hematose alveolar", detail: "Difusão passiva de O₂ dos alvéolos para a hemoglobina e de CO₂ do sangue para o ar expirado." },
      { label: "Grande circulação (VE → Corpo → AD)", detail: "Artéria aorta distribui sangue oxigenado sob alta pressão a todos os tecidos; veias cavas retornam sangue venoso." },
    ],
  },
  nervoso: {
    tag: "Fisiologia Humana · Coordenação",
    title: "Neurônio, Impulso Saltatório e Sinapse Química",
    subtitle: "Comunicação ultrarrápida por potencial de ação nos axônios mielinizados integrada à regulação hormonal lenta.",
    parts: [
      { label: "Dendritos e Corpo Celular", detail: "Recebem estímulos e integram sinais elétricos no cone de implantação." },
      { label: "Bainha de mielina + Nódulos de Ranvier", detail: "Isolante lipídico que força a condução saltatória, multiplicando a velocidade do impulso." },
      { label: "Sinapse química", detail: "Chegada do potencial abre canais de Ca²⁺ e libera neurotransmissores na fenda sináptica." },
      { label: "Feedback endócrino", detail: "Retroalimentação negativa (ex.: insulina/glucagon, hipotálamo-hipófise-tireoide) mantém a homeostase." },
    ],
  },
  urinario: {
    tag: "Fisiologia Humana · Excreção",
    title: "Néfron · Filtração Glomerular, Reabsorção e Ação do ADH",
    subtitle: "Unidade funcional dos rins: limpa excretas nitrogenadas (ureia) enquanto recupera glicose, sais e água.",
    parts: [
      { label: "Glomérulo + Cápsula de Bowman", detail: "Filtração sob pressão: água, glicose, sais e ureia passam; proteínas grandes e hemácias ficam no sangue." },
      { label: "Túbulo proximal", detail: "Reabsorção ativa de 100% da glicose e aminoácidos + grande parte da água e Na⁺." },
      { label: "Alça de Henle", detail: "Cria gradiente osmótico na medula renal, permitindo concentrar a urina." },
      { label: "Túbulo coletor (ADH)", detail: "O hormônio antidiurético (ADH) abre aquaporinas e aumenta a reabsorção de água em desidratação." },
    ],
  },
  imunologia: {
    tag: "Imunologia · Defesa & Memória",
    title: "Resposta Imune, Anticorpos e Memória Vacinal",
    subtitle: "Vacinas estimulam imunização ativa artificial (produção de anticorpos e células de memória); soros oferecem anticorpos prontos.",
    parts: [
      { label: "Imunidade Inata (Macrófagos)", detail: "Resposta rápida e inespecífica por fagocitose e inflamação." },
      { label: "Linfócitos B → Anticorpos (Ig)", detail: "Reconhecem antígenos específicos com encaixe chave-fechadura, neutralizando patógenos." },
      { label: "Memória imunológica (Vacina)", detail: "No 2º contato com o antígeno, a produção de anticorpos é muito mais rápida e intensa." },
    ],
  },
  embriologia: {
    tag: "Embriologia · Desenvolvimento",
    title: "Etapas Embrionárias: Zigoto → Mórula → Blástula → Gástrula → Nêurula",
    subtitle: "A diferenciação dos 3 folhetos germinativos (ectoderma, mesoderma e endoderma) origina todos os tecidos do organismo.",
    parts: [
      { label: "Segmentação (Mórula → Blástula)", detail: "Mitoses sucessivas formam a blastocele (cavidade interna) e o blastocisto que se implanta no útero." },
      { label: "Gastrulação", detail: "Define os 3 folhetos (ectoderma, mesoderma, endoderma), o arquêntero e o blastóporo." },
      { label: "Neurulação", detail: "Forma o tubo neural (sistema nervoso) e a notocorda nos cordados." },
    ],
  },
  "cadeia-trofica": {
    tag: "Ecologia · Fluxo de Energia",
    title: "Pirâmide de Energia (Regra dos ~10% por Nível Trófico)",
    subtitle: "A energia flui de modo unidirecional e decresce a cada nível (perda por respiração e calor); a matéria é reciclada pelos decompositores.",
    parts: [
      { label: "Produtores (100%)", detail: "Autótrofos (plantas/algas) convertem luz solar em energia química (fotossíntese)." },
      { label: "Consumidores (10% → 1% → 0,1%)", detail: "Apenas ~10% da energia acumulada passa ao nível seguinte; o restante dissipa-se em calor metabólico." },
      { label: "Decompositores", detail: "Fungos e bactérias mineralizam matéria orgânica de todos os níveis, devolvendo nutrientes ao solo." },
    ],
  },
  "ciclos-bio": {
    tag: "Ecologia · Biogeoquímica",
    title: "Ciclos do Carbono e do Nitrogênio (Papel das Bactérias)",
    subtitle: "Elementos químicos circulam continuamente entre atmosfera, solos, águas e seres vivos.",
    parts: [
      { label: "Ciclo do Carbono", detail: "Fotossíntese fixa CO₂; respiração, decomposição e combustão fóssil devolvem CO₂ à atmosfera." },
      { label: "Fixação do N₂ (Rhizobium)", detail: "Bactérias fixadoras em raízes de leguminosas convertem N₂ atmosférico em amônia (NH₃)." },
      { label: "Nitrificação e Desnitrificação", detail: "Nitrosomonas/Nitrobacter formam nitrato (NO₃⁻) absorvido pelas plantas; desnitrificantes devolvem N₂ ao ar." },
    ],
  },
  "relacoes-eco": {
    tag: "Ecologia · Interações",
    title: "Relações Ecológicas: Harmônicas (+/+, +/0) × Desarmônicas (+/−, −/−)",
    subtitle: "Classificadas por intraespecíficas (mesma espécie) ou interespecíficas (espécies distintas) e pelo saldo de benefício/prejuízo.",
    parts: [
      { label: "Mutualismo (+ / + obrigatório)", detail: "Ambos dependem um do outro (ex.: líquens = fungo + alga; micorrizas; cupim + protozoários)." },
      { label: "Comensalismo (+ / 0)", detail: "Um se beneficia sem prejudicar o outro (ex.: rêmora e tubarão; epifitismo em orquídeas)." },
      { label: "Predação / Parasitismo (+ / −)", detail: "Um consome ou explora o outro; na competição (− / −), ambos perdem recursos." },
    ],
  },
  sucessao: {
    tag: "Ecologia · Dinâmica Temporal",
    title: "Sucessão Ecológica (Pioneiras → Clímax) e Curva Logística",
    subtitle: "Comunidades evoluem do solo nu até alta biodiversidade e biomassa estável (clímax), onde produção primária bruta ≈ respiração.",
    parts: [
      { label: "Ecese (Espécies Pioneiras)", detail: "Líquens, musgos e gramíneas colonizam rocha nua, iniciando a formação do solo." },
      { label: "Sere (Estágios Intermediários)", detail: "Arbustos e árvores jovens aumentam sombra, umidade, nichos ecológicos e complexidade alimentar." },
      { label: "Comunidade Clímax", detail: "Equilíbrio dinâmico com máxima biomassa, biodiversidade e estabilidade microclimática." },
    ],
  },
  impactos: {
    tag: "Ecologia Aplicada · Impactos",
    title: "Eutrofização Cultural e Magnificação Trófica",
    subtitle: "Excesso de esgoto/fertilizantes (N e P) causa floração de algas e morte por falta de O₂; poluentes não biodegradáveis acumulam no topo da cadeia.",
    parts: [
      { label: "1. Excesso de N e P", detail: "Esgoto doméstico e fertilizantes escoam para lagos e rios, multiplicando algas na superfície." },
      { label: "2. Bloqueio de luz e queda de O₂", detail: "Algas morrem, bactérias aeróbias proliferam consumindo todo o O₂ (alta DBO), causando mortandade de peixes." },
      { label: "Magnificação trófica", detail: "Mercúrio e DDT concentram-se cada vez mais nos tecidos de predadores de topo." },
    ],
  },
  evolucao: {
    tag: "Evolução · Darwin & Neodarwinismo",
    title: "Seleção Natural em Ação (Frequência Alélica no Ambiente)",
    subtitle: "Mutações e recombinação geram variabilidade aleatória; o ambiente seleciona diferencialmente os indivíduos mais adaptados.",
    parts: [
      { label: "Variabilidade pré-existente", detail: "Mutações aleatórias já existem na população antes da pressão seletiva (≠ Lamarck!)." },
      { label: "Pressão seletiva ambiental", detail: "Indivíduos com características vantajosas (ex.: camuflagem ou resistência) sobrevivem e deixam mais descendentes." },
      { label: "Adaptação populacional", detail: "Ao longo de gerações, a frequência dos alelos favoráveis cresce na população." },
    ],
  },
  "origem-vida": {
    tag: "Origem da Vida & Sistemática",
    title: "Teoria Endossimbiótica e os 3 Domínios de Woese",
    subtitle: "Mitocôndrias e cloroplastos derivam de procariontes ancestrais englobados por células maiores (possuem DNA circular próprio, dupla membrana e ribossomos 70S).",
    parts: [
      { label: "Fagocitose sem digestão", detail: "Procarionte heterótrofo aeróbio englobado originou a mitocôndria; cianobactéria fotossintetizante originou o cloroplasto." },
      { label: "Evidências-chave", detail: "Dupla membrana, DNA circular sem histonas, ribossomos 70S e autoduplicação independente." },
      { label: "3 Domínios (Woese)", detail: "Bacteria, Archaea (mais próxima geneticamente de Eukarya!) e Eukarya." },
    ],
  },
  biotec: {
    tag: "Biotecnologia · Engenharia Genética",
    title: "DNA Recombinante (Plasmídeo) e Edição Genética",
    subtitle: "Enzimas de restrição cortam o gene de interesse; DNA ligase insere-o no plasmídeo bacteriano para produzir insulina humana em larga escala.",
    parts: [
      { label: "1. Enzima de restrição", detail: "Tesoura molecular que corta o gene humano (ex.: insulina) e o plasmídeo no mesmo sítio palindrômico." },
      { label: "2. DNA ligase", detail: "Cola molecular que une o gene humano ao plasmídeo, criando o DNA recombinante." },
      { label: "3. Expressão em bactéria", detail: "A bactéria transgênica lê o código genético universal e fabrica proteína humana idêntica." },
    ],
  },
};

export function BiologyMicroPhysioVisual({
  kind,
  className = "",
}: {
  kind: BioStructId;
  className?: string;
}): ReactNode {
  const uid = useId().replace(/:/g, "");
  const figureRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false); // Sempre pausado por padrão!
  const [partIdx, setPartIdx] = useState(0);
  const [virusCycle, setVirusCycle] = useState<"litico" | "lisogenico">("litico");
  const [gramType, setGramType] = useState<"gram+" | "gram-">("gram+");

  const { phase: p } = useSmoothPhase(playing, 4.0, figureRef);
  const meta = BIO_META[kind];
  const currentPart = meta.parts[partIdx] ?? meta.parts[0];
  const wave = Math.sin(p * Math.PI * 2);

  const renderSvg = (): ReactNode => {
    switch (kind) {
      case "bacteria":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Estrutura animada de uma bactéria procariótica">
            <defs>
              <radialGradient id={`${uid}-bbg`} cx="45%" cy="48%" r="65%">
                <stop offset="0%" stopColor="#0f2533" />
                <stop offset="100%" stopColor="#070d18" />
              </radialGradient>
              <linearGradient id={`${uid}-cyto`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#134e4a" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.92" />
              </linearGradient>
            </defs>
            <rect width="460" height="226" rx="14" fill={`url(#${uid}-bbg)`} />
            {/* Membrana externa Gram- ou Cápsula */}
            {gramType === "gram-" ? (
              <rect x="57" y="48" width="282" height="126" rx="63" fill="none" stroke="#fb7185" strokeWidth="2.5" strokeDasharray="6 3" />
            ) : null}
            {/* Parede de peptideoglicano */}
            <rect
              x="64"
              y="55"
              width="268"
              height="112"
              rx="56"
              fill="#059669"
              fillOpacity="0.16"
              stroke={gramType === "gram+" ? "#a78bfa" : "#fda4af"}
              strokeWidth={gramType === "gram+" ? "6.5" : "2.4"}
            />
            {/* Membrana plasmática & citoplasma */}
            <rect x="74" y="65" width="248" height="92" rx="46" fill={`url(#${uid}-cyto)`} stroke="#34d399" strokeWidth="2.2" />
            {/* Fímbrias orgânicas */}
            {[96, 132, 168, 204, 240, 276, 304].map((x, idx) => (
              <g key={x}>
                <path d={`M${x} 54 Q${x - 4} 44 ${x - 2 + wave * (idx % 2 ? 2 : -2)} 38`} stroke="#6ee7b7" strokeWidth="1.7" strokeLinecap="round" fill="none" />
                <path d={`M${x} 168 Q${x + 4} 178 ${x + 2 - wave * (idx % 2 ? 2 : -2)} 184`} stroke="#6ee7b7" strokeWidth="1.7" strokeLinecap="round" fill="none" />
              </g>
            ))}
            {/* Corpo basal + Flagelo rotativo 60fps */}
            <rect x="322" y="103" width="12" height="16" rx="4" fill="#38bdf8" />
            <path
              d={`M334 111 C356 ${111 + wave * 20} 376 ${111 - wave * 20} 398 111 C416 ${111 + wave * 16} 430 ${111 - wave * 14} 446 ${111 + wave * 12}`}
              stroke="#38bdf8"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Nucleoide (DNA circular enovelado) */}
            <path
              d="M124 109 C132 85 168 85 172 109 C176 133 138 134 148 113 C158 92 200 94 198 115 C196 136 160 136 152 120"
              stroke="#fbbf24"
              strokeWidth={partIdx === 0 ? "3.8" : "2.8"}
              strokeLinecap="round"
              fill="none"
            />
            {/* Plasmídeo circular giratório */}
            <circle
              cx="256"
              cy="98"
              r="14"
              fill="#ec4899"
              fillOpacity="0.14"
              stroke="#f472b6"
              strokeWidth={partIdx === 1 ? "3.4" : "2.6"}
              strokeDasharray="6 3"
              strokeDashoffset={-p * 48}
            />
            {/* Ribossomos 70S */}
            {[
              [106, 98],
              [114, 130],
              [224, 88],
              [230, 134],
              [288, 114],
              [268, 136],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx + wave * (idx % 2 === 0 ? 1.8 : -1.8)}
                cy={cy + Math.cos(p * Math.PI * 2 + idx) * 1.4}
                r="3.4"
                fill="#7dd3fc"
              />
            ))}
            <text x="158" y="25" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">Nucleoide (DNA circular)</text>
            <text x="275" y="25" textAnchor="middle" fill="#f9a8d4" fontSize="10.5" fontWeight="700">Plasmídeo</text>
            <text x="398" y="84" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">Flagelo</text>
            <text x="230" y="210" textAnchor="middle" fill={gramType === "gram+" ? "#c4b5fd" : "#fda4af"} fontSize="10.4" fontWeight="600">
              {gramType === "gram+"
                ? "Gram-positiva: parede ESPESSA de peptideoglicano (cora em roxo)"
                : "Gram-negativa: parede fina + membrana externa lipídica (cora em rosa)"}
            </text>
          </svg>
        );

      case "virus": {
        const lyseProgress = virusCycle === "litico" ? Math.max(0, (p - 0.62) / 0.38) : 0;
        const injectY = virusCycle === "litico" ? Math.min(1, p * 2.2) : Math.min(1, p * 1.8);
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia de Bacteriófago e Ciclo Lítico vs Lisogênico">
            <rect width="460" height="226" rx="14" fill="#080d1a" />
            {/* Bacteriófago T4 esculpido à esquerda */}
            <g transform={`translate(0, ${wave * 3.5})`}>
              <polygon points="104,36 135,54 135,88 104,106 73,88 73,54" fill="#8b5cf6" fillOpacity="0.36" stroke="#c4b5fd" strokeWidth="2.2" />
              <line x1="104" y1="36" x2="104" y2="106" stroke="#ddd6fe" strokeOpacity="0.35" strokeWidth="1.2" />
              <line x1="73" y1="54" x2="135" y2="88" stroke="#ddd6fe" strokeOpacity="0.28" strokeWidth="1.2" />
              <path d="M92 60 Q104 52 116 64 T96 86" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" fill="none" />
              {/* Bainha contrátil estriada */}
              <rect x="97" y="106" width="14" height="36" rx="3" fill="#0284c7" fillOpacity="0.55" stroke="#7dd3fc" strokeWidth="1.8" />
              {[114, 122, 130].map((y) => (
                <line key={y} x1="97" y1={y} x2="111" y2={y} stroke="#bae6fd" strokeWidth="1.2" />
              ))}
              {/* Fibras da cauda */}
              <path d="M97 142 L74 166 M101 142 L86 172 M111 142 L134 166 M107 142 L122 172" stroke="#c4b5fd" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            <text x="104" y="23" textAnchor="middle" fill="#e9d5ff" fontSize="11" fontWeight="700">Bacteriófago T4</text>
            <text x="104" y="196" textAnchor="middle" fill="#fde68a" fontSize="9.5">Capsídeo + DNA/RNA</text>

            {/* Célula bacteriana hospedeira à direita */}
            <rect
              x="194"
              y="56"
              width="234"
              height="122"
              rx="58"
              fill="#0f2937"
              stroke={lyseProgress > 0.2 ? "#fb7185" : "#34d399"}
              strokeWidth="2.5"
              strokeDasharray={lyseProgress > 0.2 ? "9 6" : undefined}
            />
            {virusCycle === "litico" ? (
              <g>
                <text x="311" y="38" textAnchor="middle" fill="#fda4af" fontSize="11.2" fontWeight="700">
                  CICLO LÍTICO (replicação rápida → lise celular)
                </text>
                {[
                  [250, 102, -22, -16],
                  [296, 122, 10, -24],
                  [342, 98, 26, -12],
                  [372, 134, 24, 18],
                ].map(([cx, cy, dx, dy], idx) => (
                  <g
                    key={idx}
                    transform={`translate(${cx + dx * lyseProgress}, ${cy + dy * lyseProgress}) scale(${0.75 + injectY * 0.25})`}
                  >
                    <polygon points="0,-10 9,-5 9,5 0,10 -9,5 -9,-5" fill="#f43f5e" fillOpacity="0.52" stroke="#fda4af" strokeWidth="1.5" />
                    <line x1="0" y1="10" x2="0" y2="17" stroke="#fda4af" strokeWidth="1.5" />
                  </g>
                ))}
                <text x="311" y="204" textAnchor="middle" fill="#fca5a5" fontSize="10">
                  Destrói a célula hospedeira para liberar dezenas de novos vírions
                </text>
              </g>
            ) : (
              <g>
                <text x="311" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="11.2" fontWeight="700">
                  CICLO LISOGÊNICO (DNA viral integrado = Profago)
                </text>
                <circle cx="311" cy="117" r="36" fill="none" stroke="#fbbf24" strokeWidth="4.2" />
                <path
                  d="M311 81 A36 36 0 0 1 344 103"
                  fill="none"
                  stroke="#c084fc"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  opacity={0.45 + 0.55 * injectY}
                />
                <text x="311" y="121" textAnchor="middle" fill="#e9d5ff" fontSize="10.5" fontWeight="700">Profago</text>
                <text x="311" y="204" textAnchor="middle" fill="#a7f3d0" fontSize="10">
                  Bactéria divide-se copiando o DNA viral sem sofrer lise imediata
                </text>
              </g>
            )}
          </svg>
        );
      }

      case "circulatorio": {
        // BUG FIX: Coração anatômico real + Hemácias seguindo EXATAMENTE as curvas de Bézier dos vasos!
        const beat = playing ? 1 + cardiacPulse(p * 2).ventricular * 0.06 : 1;
        const pulVen = cubicBezierPoint(p, { x: 196, y: 102 }, { x: 112, y: 102 }, { x: 112, y: 40 }, { x: 176, y: 40 });
        const pulArt = cubicBezierPoint(p, { x: 284, y: 40 }, { x: 348, y: 40 }, { x: 348, y: 102 }, { x: 264, y: 102 });
        const sysArt = cubicBezierPoint(p, { x: 264, y: 124 }, { x: 372, y: 124 }, { x: 372, y: 186 }, { x: 306, y: 186 });
        const sysVen = cubicBezierPoint(p, { x: 154, y: 186 }, { x: 88, y: 186 }, { x: 88, y: 124 }, { x: 196, y: 124 });

        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Circulação dupla completa e hematose pulmonar">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            {/* Pulmões anatômicos bilobados no topo */}
            <path d="M224 22 C202 14 176 22 174 42 C172 54 196 58 224 52 Z" fill="#0284c7" fillOpacity="0.34" stroke="#38bdf8" strokeWidth="1.8" />
            <path d="M236 22 C258 14 284 22 286 42 C288 54 264 58 236 52 Z" fill="#0284c7" fillOpacity="0.34" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="230" y="42" textAnchor="middle" fill="#e0f2fe" fontSize="9.8" fontWeight="700">Pulmões (Hematose)</text>

            {/* Alças vasculares (curvas cúbicas de Bézier exatas!) */}
            <path d="M196 102 C112 102 112 40 176 40" fill="none" stroke="#60a5fa" strokeWidth="3.4" />
            <path d="M284 40 C348 40 348 102 264 102" fill="none" stroke="#f87171" strokeWidth="3.4" />
            <path d="M264 124 C372 124 372 186 306 186" fill="none" stroke="#ef4444" strokeWidth="3.8" />
            <path d="M154 186 C88 186 88 124 196 124" fill="none" stroke="#3b82f6" strokeWidth="3.8" />

            {/* Coração orgânico tetracavitário no centro */}
            <g transform={`translate(230, 113) scale(${beat}) translate(-230, -113)`}>
              <path d="M230 92 C220 78 196 80 195 104 C194 126 212 140 230 148 Z" fill="#1d4ed8" fillOpacity="0.78" stroke="#60a5fa" strokeWidth="1.8" />
              <path d="M230 92 C240 78 264 80 265 104 C266 126 248 140 230 148 Z" fill="#dc2626" fillOpacity="0.78" stroke="#fca5a5" strokeWidth="1.8" />
              <line x1="230" y1="90" x2="230" y2="147" stroke="#f8fafc" strokeWidth="2.2" />
              <text x="213" y="114" textAnchor="middle" fill="#eff6ff" fontSize="8.8" fontWeight="800">AD/VD</text>
              <text x="247" y="114" textAnchor="middle" fill="#fff1f2" fontSize="8.8" fontWeight="800">AE/VE</text>
            </g>

            {/* Capilares dos tecidos na base */}
            <rect x="154" y="168" width="152" height="36" rx="16" fill="#059669" fillOpacity="0.24" stroke="#34d399" strokeWidth="2" />
            <text x="230" y="190" textAnchor="middle" fill="#a7f3d0" fontSize="10.8" fontWeight="700">Tecidos do Corpo (Capilares)</text>

            {/* Hemácias deslizando ESTRITAMENTE dentro das artérias e veias! */}
            <circle cx={pulVen.x} cy={pulVen.y} r="4.8" fill="#93c5fd" stroke="#eff6ff" strokeWidth="1" />
            <circle cx={pulArt.x} cy={pulArt.y} r="4.8" fill="#fda4af" stroke="#fff1f2" strokeWidth="1" />
            <circle cx={sysArt.x} cy={sysArt.y} r="5" fill="#ef4444" stroke="#fecaca" strokeWidth="1.2" />
            <circle cx={sysVen.x} cy={sysVen.y} r="5" fill="#3b82f6" stroke="#bfdbfe" strokeWidth="1.2" />

            <text x="64" y="68" textAnchor="middle" fill="#93c5fd" fontSize="9.5" fontWeight="600">Art. pulmonar</text>
            <text x="396" y="68" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontWeight="600">Veias pulmonares</text>
            <text x="404" y="162" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontWeight="600">Artéria Aorta</text>
            <text x="56" y="162" textAnchor="middle" fill="#93c5fd" fontSize="9.5" fontWeight="600">Veias Cavas</text>
          </svg>
        );
      }

      case "nervoso": {
        // BUG FIX: Condução saltatória real pulando exatamente de Nódulo de Ranvier em Nódulo!
        const nodes = [118, 178, 240, 302, 364];
        const segFloat = p * (nodes.length - 1);
        const segIdx = Math.min(nodes.length - 2, Math.floor(segFloat));
        const segT = segFloat - segIdx;
        const impX = nodes[segIdx] + (nodes[segIdx + 1] - nodes[segIdx]) * segT;
        const impY = 110 - Math.sin(segT * Math.PI) * 28;
        const synT = (p * 1.4) % 1;

        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Neurônio, condução saltatória e sinapse química">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            {/* Dendritos ramificados */}
            <path d="M32 70 L64 102 M26 110 L62 110 M34 150 L64 118 M50 58 L74 96 M52 162 L74 124" stroke="#a78bfa" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="80" cy="110" r="24" fill="#8b5cf6" fillOpacity="0.34" stroke="#c4b5fd" strokeWidth="2.2" />
            <circle cx="80" cy="110" r="9" fill="#fde047" fillOpacity="0.88" />
            {/* Axônio */}
            <line x1="104" y1="110" x2="366" y2="110" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
            {/* Bainhas de mielina */}
            {[124, 186, 248, 310].map((x) => (
              <rect key={x} x={x} y="96" width="46" height="28" rx="12" fill="#0ea5e9" fillOpacity="0.34" stroke="#7dd3fc" strokeWidth="2" />
            ))}
            {/* Arcos saltatórios pontilhados guia */}
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M${nodes[i]} 106 Q${(nodes[i] + nodes[i + 1]) / 2} 72 ${nodes[i + 1]} 106`}
                fill="none"
                stroke="#fde047"
                strokeOpacity="0.25"
                strokeDasharray="3 3"
              />
            ))}
            {/* Potencial de ação saltando nó-a-nó */}
            <circle cx={impX} cy={impY} r="7" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
            {/* Terminal axonal + vesículas + fenda sináptica */}
            <path d="M366 110 L392 92 M366 110 L392 128" stroke="#c4b5fd" strokeWidth="4" strokeLinecap="round" />
            <circle cx="395" cy="92" r="9.5" fill="#f472b6" fillOpacity="0.45" stroke="#f9a8d4" strokeWidth="2" />
            <circle cx="395" cy="128" r="9.5" fill="#f472b6" fillOpacity="0.45" stroke="#f9a8d4" strokeWidth="2" />
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                cx={406 + synT * 18}
                cy={96 + i * 14 + Math.sin(synT * Math.PI + i) * 3}
                r="3.2"
                fill="#34d399"
                opacity={1 - synT * 0.4}
              />
            ))}
            <path d="M432 76 C422 98 422 122 432 144" stroke="#34d399" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <text x="80" y="160" textAnchor="middle" fill="#c4b5fd" fontSize="10">Corpo celular</text>
            <text x="236" y="56" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="700">Impulso saltatório (Nódulos de Ranvier)</text>
            <text x="236" y="154" textAnchor="middle" fill="#7dd3fc" fontSize="10.5">Bainha de mielina (isolamento lipídico)</text>
            <text x="404" y="168" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">Sinapse</text>
            <text x="230" y="206" textAnchor="middle" fill="#94a3b8" fontSize="10">Sentido único: Dendrito → Corpo Celular → Axônio → Sinapse</text>
          </svg>
        );
      }

      /* ============ 13 NOVAS ILUSTRAÇÕES ORGÂNICAS CIENTÍFICAS (ZERO BLOCOS GENÉRICOS!) ============ */

      case "protistas-fungos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Ameba com pseudópodes vs Cogumelo com micélio e esporos">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <line x1="230" y1="36" x2="230" y2="196" stroke="#1e293b" strokeDasharray="4 4" />
            {/* Esquerda: Ameba (Protista) estendendo pseudópodes */}
            <text x="115" y="26" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">Protozoário (Ameba · Pseudópodes)</text>
            <path
              d={`M76 116 C62 ${92 + wave * 8} 88 68 112 78 C134 ${60 - wave * 10} 166 78 158 104 C180 ${114 + wave * 9} 168 152 140 144 C126 ${168 - wave * 6} 88 162 84 138 C64 134 62 124 76 116 Z`}
              fill="#0ea5e9"
              fillOpacity="0.26"
              stroke="#38bdf8"
              strokeWidth="2.4"
            />
            <circle cx="116" cy="112" r="14" fill="#6366f1" fillOpacity="0.55" stroke="#a5b4fc" strokeWidth="1.8" />
            <circle cx="96" cy="130" r="7" fill="#34d399" fillOpacity="0.4" stroke="#6ee7b7" strokeWidth="1.4" />
            <text x="116" y="182" textAnchor="middle" fill="#bae6fd" fontSize="9.8">Núcleo eucariótico + Vacúolo</text>

            {/* Direita: Fungo (Cogumelo + Hifas + Esporos flutuando) */}
            <text x="345" y="26" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">Fungo (Corpo de Frutificação + Hifas)</text>
            <line x1="254" y1="154" x2="436" y2="154" stroke="#334155" strokeWidth="2" />
            {/* Micélio subterrâneo (hifas ramificadas) */}
            <path d="M345 154 L345 178 M345 162 L310 184 M345 164 L382 186 M324 174 L290 190 M366 176 L406 192 M345 178 L330 196 M345 178 L362 196" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" fill="none" />
            {/* Estipe + Chapéu do cogumelo */}
            <path d="M334 154 L338 98 L352 98 L356 154 Z" fill="#fef3c7" fillOpacity="0.35" stroke="#fde68a" strokeWidth="2" />
            <path d="M294 102 C294 56 396 56 396 102 Z" fill="#f59e0b" fillOpacity="0.45" stroke="#fbbf24" strokeWidth="2.4" />
            {/* Esporos haploides sendo liberados */}
            {[0, 1, 2, 3, 4].map((i) => {
              const u = (p + i * 0.2) % 1;
              return (
                <circle
                  key={i}
                  cx={308 + i * 18 + Math.sin(u * Math.PI * 2 + i) * 8}
                  cy={106 + u * 44}
                  r="2.8"
                  fill="#a78bfa"
                  opacity={1 - u * 0.75}
                />
              );
            })}
            <text x="345" y="212" textAnchor="middle" fill="#fde68a" fontSize="9.8">Parede de quitina · Digestão extracorpórea</text>
          </svg>
        );

      case "digestorio": {
        const bolus = cubicBezierPoint(p, { x: 86, y: 58 }, { x: 140, y: 82 }, { x: 225, y: 120 }, { x: 368, y: 148 });
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia do Sistema Digestório e absorção nas vilosidades">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Trajeto Digestório: Boca (pH 7) → Estômago (pH 2) → Duodeno (pH 8) → Vilosidades
            </text>
            {/* Boca e Esôfago */}
            <path d="M46 58 Q74 58 88 74 L106 112" stroke="#f472b6" strokeWidth="11" strokeLinecap="round" fill="none" opacity="0.7" />
            {/* Estômago em J (pH 2 HCl + Pepsina) */}
            <path
              d="M106 108 C102 152 154 166 176 138 C190 120 170 92 146 102 C132 108 124 98 116 106 Z"
              fill="#f97316"
              fillOpacity={partIdx === 1 ? "0.52" : "0.32"}
              stroke="#fb923c"
              strokeWidth="2.4"
            />
            {/* Fígado (bile) + Pâncreas */}
            <path d="M168 62 L222 66 L194 96 Z" fill="#b91c1c" fillOpacity="0.55" stroke="#f87171" strokeWidth="1.8" />
            <rect x="192" y="102" width="54" height="16" rx="8" fill="#eab308" fillOpacity="0.45" stroke="#fde047" strokeWidth="1.6" />
            {/* Duodeno + Alças intestinais */}
            <path
              d="M178 134 C208 138 222 126 248 136 C272 146 254 172 288 168 C318 164 316 128 348 136"
              stroke="#38bdf8"
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              opacity="0.5"
            />
            {/* Zoom Vilosidades intestinais absorvendo glicose */}
            <g transform="translate(348, 72)">
              <rect x="0" y="0" width="96" height="106" rx="12" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
              <path d="M10 88 C16 32 32 32 38 88 C44 32 60 32 66 88 C72 32 84 32 88 88" fill="#10b981" fillOpacity="0.28" stroke="#34d399" strokeWidth="2.2" />
              {[24, 52, 78].map((vx, i) => (
                <circle key={vx} cx={vx} cy={36 + ((p * 42 + i * 14) % 42)} r="3.2" fill="#fde047" />
              ))}
              <text x="48" y="20" textAnchor="middle" fill="#a7f3d0" fontSize="9.2" fontWeight="700">Vilosidades</text>
              <text x="48" y="99" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Absorção → Sangue</text>
            </g>
            {/* Bolo alimentar percorrendo o tubo */}
            <circle cx={bolus.x} cy={bolus.y} r="5.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
            <text x="72" y="46" textAnchor="middle" fill="#f9a8d4" fontSize="9.5" fontWeight="700">Boca (Amilase)</text>
            <text x="142" y="178" textAnchor="middle" fill="#fdba74" fontSize="9.5" fontWeight="700">Estômago (HCl + Pepsina)</text>
            <text x="200" y="54" textAnchor="middle" fill="#fca5a5" fontSize="9.2">Fígado (Bile)</text>
            <text x="256" y="198" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700">Duodeno (Suco Pancreático · pH 8)</text>
          </svg>
        );
      }

      case "urinario": {
        const filtPt = cubicBezierPoint(p, { x: 102, y: 74 }, { x: 180, y: 74 }, { x: 196, y: 196 }, { x: 242, y: 196 });
        const adhPtY = 70 + p * 110;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia do Néfron: Glomérulo, Alça de Henle e Túbulo Coletor">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#7dd3fc" fontSize="11.2" fontWeight="700">
              Néfron · Filtração (Glomérulo) → Reabsorção (Proximal/Henle) → ADH (Coletor)
            </text>
            {/* Gradiente medular osmótico */}
            <rect x="20" y="124" width="420" height="84" rx="10" fill="#1e293b" fillOpacity="0.45" />
            <text x="424" y="196" textAnchor="end" fill="#64748b" fontSize="9">Medula Renal (hipertônica)</text>
            {/* Glomérulo (enovelado capilar) + Cápsula de Bowman */}
            <path d="M98 48 C66 48 64 102 98 102" fill="#0ea5e9" fillOpacity="0.18" stroke="#7dd3fc" strokeWidth="2.8" />
            <circle cx="94" cy="75" r="15" fill="#ef4444" fillOpacity="0.45" stroke="#f87171" strokeWidth="2.2" />
            <path d="M52 64 L80 68 M52 86 L80 82" stroke="#f87171" strokeWidth="3.2" strokeLinecap="round" />
            {/* Túbulo proximal → Alça de Henle em U → Túbulo distal → Túbulo coletor */}
            <path
              d="M100 74 C142 54 166 96 190 78 L196 184 C198 198 242 198 244 184 L250 78 C274 60 306 94 334 74"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Túbulo Coletor vertical */}
            <line x1="340" y1="54" x2="340" y2="196" stroke="#34d399" strokeWidth="11" strokeLinecap="round" />
            {/* Setas de reabsorção de H2O por ADH */}
            {[94, 128, 162].map((y) => (
              <path key={y} d={`M348 ${y} L${374 + wave * 5} ${y}`} stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
            ))}
            {/* Filtrado fluindo pelo néfron */}
            <circle cx={filtPt.x} cy={filtPt.y} r="4.5" fill="#fef08a" />
            <circle cx="340" cy={adhPtY} r="4.2" fill="#a7f3d0" />

            <text x="92" y="120" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontWeight="700">Glomérulo</text>
            <text x="150" y="54" textAnchor="middle" fill="#fde68a" fontSize="9.5">Túbulo proximal (100% glicose)</text>
            <text x="220" y="214" textAnchor="middle" fill="#fbbf24" fontSize="9.8" fontWeight="700">Alça de Henle</text>
            <text x="396" y="128" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="700">ADH → H₂O</text>
            <text x="340" y="45" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700">Coletor</text>
          </svg>
        );
      }

      case "imunologia": {
        const yDock = 114 - Math.sin(p * Math.PI) * 20;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anticorpos IgG em Y e curva de memória vacinal">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Reconhecimento Antígeno-Anticorpo (IgG) &amp; Curva de Memória Vacinal
            </text>
            {/* Esquerda: Antígeno viral + Anticorpos em Y encaixando */}
            <circle cx="106" cy="118" r="30" fill="#f43f5e" fillOpacity="0.28" stroke="#fb7185" strokeWidth="2.4" />
            <text x="106" y="122" textAnchor="middle" fill="#ffe4e6" fontSize="9.8" fontWeight="700">Antígeno</text>
            {/* Anticorpos em formato Y acoplando */}
            {[
              { x: 106, y: yDock - 46, rot: 0 },
              { x: 162, y: 118, rot: 90 },
              { x: 52, y: 118, rot: -90 },
            ].map((ab, i) => (
              <g key={i} transform={`translate(${ab.x}, ${ab.y}) rotate(${ab.rot})`}>
                <path d="M0 16 L0 0 M0 0 L-10 -12 M0 0 L10 -12" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              </g>
            ))}
            <text x="106" y="186" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700">Anticorpos (Ig) em Y</text>

            {/* Direita: Gráfico de Resposta Primária (Vacina) vs Secundária (Memória!) */}
            <g transform="translate(212, 46)">
              <rect x="0" y="0" width="228" height="148" rx="12" fill="#0f172a" stroke="#1e293b" strokeWidth="1.4" />
              <line x1="26" y1="18" x2="26" y2="124" stroke="#64748b" strokeWidth="1.6" />
              <line x1="26" y1="124" x2="212" y2="124" stroke="#64748b" strokeWidth="1.6" />
              {/* Curva 1ª exposição (lenta e menor) */}
              <path d="M26 122 C54 122 68 88 86 88 C102 88 112 114 130 116" fill="none" stroke="#fbbf24" strokeWidth="2.6" />
              {/* Curva 2ª exposição (rápida e altíssima - Memória!) */}
              <path d="M130 116 C144 114 152 28 168 28 C184 28 192 64 210 74" fill="none" stroke="#34d399" strokeWidth="3.2" />
              {/* Ponto animado percorrendo a resposta secundária */}
              <circle cx={26 + p * 184} cy={p < 0.56 ? 122 - Math.sin((p / 0.56) * Math.PI) * 34 : 116 - Math.sin(((p - 0.56) / 0.44) * Math.PI) * 86} r="4.5" fill="#ffffff" />
              <text x="80" y="78" textAnchor="middle" fill="#fde68a" fontSize="9">1º contato (Vacina)</text>
              <text x="168" y="20" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700">2º contato (Memória!)</text>
              <text x="120" y="140" textAnchor="middle" fill="#94a3b8" fontSize="8.8">Tempo → · Concentração de anticorpos ↑</text>
            </g>
          </svg>
        );
      }

      case "embriologia":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Etapas Embrionárias: Zigoto, Mórula, Blástula, Gástrula e Nêurula">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Desenvolvimento Embrionário: Clivagem → Gastrulação (3 Folhetos) → Neurulação
            </text>
            {/* 1. Zigoto */}
            <g transform="translate(52, 108)">
              <circle r="24" fill="#38bdf8" fillOpacity="0.25" stroke="#7dd3fc" strokeWidth="2.2" />
              <circle r="9" fill="#fde047" />
              <text y="46" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="700">Zigoto (2n)</text>
            </g>
            {/* 2. Mórula */}
            <g transform="translate(136, 108)">
              {[[-9, -8], [9, -8], [-11, 6], [0, 0], [11, 6], [0, 13], [0, -14]].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="9" fill="#34d399" fillOpacity="0.38" stroke="#6ee7b7" strokeWidth="1.5" />
              ))}
              <text y="46" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="700">Mórula</text>
            </g>
            {/* 3. Blástula (corte com blastocele) */}
            <g transform="translate(226, 108)">
              <circle r="26" fill="#0ea5e9" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="5.5" strokeDasharray="7 3" />
              <circle r="15" fill="#080e1a" stroke="#7dd3fc" strokeWidth="1.2" />
              <text y="4" textAnchor="middle" fill="#7dd3fc" fontSize="7.5">Blastocele</text>
              <text y="46" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">Blástula</text>
            </g>
            {/* 4. Gástrula (3 folhetos coloridos!) */}
            <g transform="translate(318, 108)">
              <path d="M-26 0 A26 26 0 1 1 26 0 C26 16 14 24 8 24 C6 8 -6 8 -8 24 C-14 24 -26 16 -26 0 Z" fill="#a855f7" fillOpacity="0.32" stroke="#c084fc" strokeWidth="2.5" />
              <path d="M-16 2 C-16 -14 16 -14 16 2 C16 14 8 22 6 22 C4 8 -4 8 -6 22 C-8 22 -16 14 -16 2 Z" fill="#f59e0b" fillOpacity="0.35" stroke="#fbbf24" strokeWidth="2" />
              <circle cx="0" cy="-2" r="7" fill="#ef4444" fillOpacity="0.45" />
              <text y="46" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">Gástrula</text>
            </g>
            {/* 5. Nêurula (tubo neural + notocorda) */}
            <g transform="translate(406, 108)">
              <circle r="26" fill="#10b981" fillOpacity="0.22" stroke="#34d399" strokeWidth="2.2" />
              <circle cx="0" cy="-14" r="6.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
              <circle cx="0" cy="-2" r="4.5" fill="#fbbf24" />
              <ellipse cx="0" cy="12" rx="11" ry="7" fill="#f43f5e" fillOpacity="0.38" stroke="#fda4af" strokeWidth="1.5" />
              <text y="46" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">Nêurula</text>
            </g>
            {/* Seta de progresso animada */}
            <line x1="52" y1="184" x2="408" y2="184" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx={52 + p * 356} cy="184" r="5" fill="#fde047" />
            <text x="230" y="208" textAnchor="middle" fill="#cbd5e1" fontSize="9.8">
              Folhetos na Gástrula: Ectoderma (roxo) · Mesoderma (âmbar) · Endoderma (vermelho)
            </text>
          </svg>
        );

      case "cadeia-trofica":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Pirâmide de Energia com Regra dos 10% por nível trófico">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Pirâmide de Energia · Fluxo Unidirecional (Regra dos ~10% por Nível)
            </text>
            {/* 4 degraus da pirâmide energética */}
            <polygon points="82,188 318,188 296,154 104,154" fill="#10b981" fillOpacity="0.42" stroke="#34d399" strokeWidth="2" />
            <polygon points="106,150 294,150 272,116 128,116" fill="#0ea5e9" fillOpacity="0.38" stroke="#38bdf8" strokeWidth="2" />
            <polygon points="130,112 270,112 248,78 152,78" fill="#8b5cf6" fillOpacity="0.38" stroke="#a78bfa" strokeWidth="2" />
            <polygon points="154,74 246,74 200,38" fill="#f59e0b" fillOpacity="0.44" stroke="#fbbf24" strokeWidth="2" />

            <text x="200" y="176" textAnchor="middle" fill="#ecfdf5" fontSize="10.2" fontWeight="700">Produtores · 100% (10.000 kcal)</text>
            <text x="200" y="138" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">Consumidor 1º · 10% (1.000 kcal)</text>
            <text x="200" y="100" textAnchor="middle" fill="#f3e8ff" fontSize="9.8" fontWeight="700">Cons. 2º · 1%</text>
            <text x="200" y="67" textAnchor="middle" fill="#fef3c7" fontSize="9.2" fontWeight="700">3º · 0,1%</text>

            {/* Ondas de dissipação de 90% de calor saindo à direita */}
            {[168, 130, 92].map((y, i) => (
              <g key={y}>
                <path
                  d={`M${306 - i * 22} ${y} Q${336 - i * 18} ${y - 8 + wave * 4} ${364 - i * 14} ${y}`}
                  stroke="#fb7185"
                  strokeWidth="2.2"
                  fill="none"
                  strokeDasharray="4 3"
                  strokeDashoffset={-p * 30}
                />
                <text x={392 - i * 6} y={y + 4} fill="#fda4af" fontSize="9" fontWeight="600">−90% calor</text>
              </g>
            ))}

            {/* Reciclagem de matéria pelos decompositores à esquerda */}
            <path d="M98 68 C40 68 40 172 78 172" fill="none" stroke="#fde047" strokeWidth="2.2" strokeDasharray="4 3" strokeDashoffset={p * 36} />
            <text x="42" y="122" textAnchor="middle" fill="#fde68a" fontSize="9.2" fontWeight="700" transform="rotate(-90 42 122)">
              Decompositores (Matéria)
            </text>
            <text x="230" y="212" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              Energia NUNCA é reciclada (sempre pirâmide direta) · Matéria é reciclada!
            </text>
          </svg>
        );

      case "ciclos-bio":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Ciclos Biogeoquímicos do Carbono e Nitrogênio">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">
              Ciclo do Carbono (CO₂) &amp; Ciclo do Nitrogênio (Bactérias Fixadoras / Nitrificantes)
            </text>
            {/* Céu/Atmosfera vs Solo */}
            <rect x="20" y="142" width="420" height="62" rx="10" fill="#271c15" stroke="#78350f" strokeWidth="1.4" />
            {/* Nuvem atmosférica CO2 + N2 */}
            <rect x="128" y="34" width="204" height="30" rx="15" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="230" y="53" textAnchor="middle" fill="#e0f2fe" fontSize="10.5" fontWeight="700">Atmosfera: CO₂ (0,04%) · N₂ (78%)</text>

            {/* Árvore / Leguminosa à esquerda (Fotossíntese + Raízes com Rhizobium) */}
            <line x1="126" y1="142" x2="126" y2="104" stroke="#a16207" strokeWidth="6" strokeLinecap="round" />
            <circle cx="126" cy="92" r="22" fill="#10b981" fillOpacity="0.45" stroke="#34d399" strokeWidth="2" />
            {/* Nódulos radiculares Rhizobium */}
            <path d="M126 142 L106 168 M126 142 L144 170 M126 154 L126 178" stroke="#d97706" strokeWidth="2.4" />
            {[108, 126, 142].map((rx) => (
              <circle key={rx} cx={rx} cy="168" r="4.5" fill="#f472b6" />
            ))}

            {/* Fluxos animados CO2 e N2 */}
            <path d="M174 64 Q146 72 138 78" fill="none" stroke="#34d399" strokeWidth="2.4" strokeDasharray="4 3" strokeDashoffset={-p * 28} />
            <text x="86" y="76" fill="#6ee7b7" fontSize="9.2" fontWeight="700">Fotossíntese</text>

            <path d="M276 64 Q296 112 246 166" fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="4 3" strokeDashoffset={-p * 32} />
            <text x="336" y="108" fill="#7dd3fc" fontSize="9.5" fontWeight="700">Fixação N₂ → NH₃</text>

            <path d="M248 172 L352 172" fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeDasharray="4 3" strokeDashoffset={-p * 32} />
            <text x="300" y="164" textAnchor="middle" fill="#fde68a" fontSize="9.2" fontWeight="700">Nitrificação → NO₃⁻</text>

            <path d="M366 162 Q396 106 334 52" fill="none" stroke="#c084fc" strokeWidth="2.2" strokeDasharray="4 3" strokeDashoffset={-p * 32} />
            <text x="408" y="102" textAnchor="middle" fill="#d8b4fe" fontSize="9">Desnitrif.</text>

            <text x="126" y="194" textAnchor="middle" fill="#f9a8d4" fontSize="9.2" fontWeight="700">Rhizobium (raízes)</text>
            <text x="306" y="194" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">Nitrosomonas → Nitrobacter</text>
          </svg>
        );

      case "relacoes-eco":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Relações Ecológicas Harmônicas e Desarmônicas">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Saldo das Relações Ecológicas: Harmônicas × Desarmônicas
            </text>
            {[
              { x: 24, title: "Mutualismo", sign: "+ / +", sub: "Líquens · Micorrizas", c: "#10b981", sel: partIdx === 0 },
              { x: 132, title: "Comensalismo", sign: "+ / 0", sub: "Rêmora · Orquídea", c: "#38bdf8", sel: partIdx === 1 },
              { x: 240, title: "Predação / Par.", sign: "+ / −", sub: "Leão · Carrapato", c: "#f59e0b", sel: partIdx === 2 },
              { x: 348, title: "Competição", sign: "− / −", sub: "Mesmo nicho", c: "#f43f5e", sel: partIdx === 2 },
            ].map((item, idx) => (
              <g key={item.title} transform={`translate(${item.x}, ${46 + (playing ? Math.sin(p * Math.PI * 2 + idx) * 3 : 0)})`}>
                <rect width="92" height="136" rx="14" fill={item.c} fillOpacity={item.sel ? "0.24" : "0.1"} stroke={item.c} strokeWidth={item.sel ? "2.4" : "1.4"} />
                {/* Dois organismos em interação */}
                <circle cx="32" cy="40" r="14" fill={item.c} fillOpacity="0.45" stroke={item.c} strokeWidth="1.8" />
                <circle cx="60" cy="40" r="14" fill="#1e293b" stroke={item.c} strokeWidth="1.8" strokeDasharray={idx >= 2 ? "3 2" : undefined} />
                <text x="46" y="78" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">{item.sign}</text>
                <text x="46" y="102" textAnchor="middle" fill={item.c} fontSize="10" fontWeight="700">{item.title}</text>
                <text x="46" y="120" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">{item.sub}</text>
              </g>
            ))}
            <text x="230" y="208" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              Harmônicas: ninguém sofre prejuízo · Desarmônicas: pelo menos um é prejudicado (−)
            </text>
          </svg>
        );

      case "sucessao":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Sucessão Ecológica: Ecese, Sere e Comunidade Clímax">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Sucessão Ecológica: Rocha Nua (Ecese) → Arbustos (Sere) → Floresta Clímax
            </text>
            {/* Solo que vai ficando mais profundo e fértil */}
            <path d="M24 186 L436 186 L436 164 L300 166 L160 176 L24 182 Z" fill="#573b26" />
            {/* 1. Ecese (rocha + líquens/musgos) */}
            <path d="M36 182 L58 158 L98 164 L118 182 Z" fill="#475569" stroke="#64748b" />
            <circle cx="68" cy="160" r="5" fill="#84cc16" />
            <circle cx="84" cy="162" r="4" fill="#a3e635" />
            {/* 2. Sere (gramíneas + arbustos) */}
            {[150, 174, 202, 228].map((x, i) => (
              <g key={x}>
                <line x1={x} y1="172" x2={x} y2={140 - i * 8} stroke="#a16207" strokeWidth="3.5" />
                <circle cx={x} cy={136 - i * 8} r={14 + i * 3} fill="#16a34a" fillOpacity="0.65" stroke="#4ade80" strokeWidth="1.4" />
              </g>
            ))}
            {/* 3. Clímax (dossel alto + biodiversidade) */}
            {[296, 344, 396].map((x, i) => (
              <g key={x}>
                <line x1={x} y1="166" x2={x} y2={88 - (i % 2) * 14} stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
                <circle cx={x} cy={78 - (i % 2) * 14} r={28 + (i % 2) * 4} fill="#059669" fillOpacity="0.72" stroke="#34d399" strokeWidth="1.8" />
              </g>
            ))}
            {/* Curva logística de Biomassa / Biodiversidade */}
            <path d="M40 168 C130 160 210 100 288 54 C342 44 394 42 430 42" fill="none" stroke="#fde047" strokeWidth="2.4" strokeDasharray="5 3" />
            <circle cx={40 + p * 390} cy={168 - Math.min(1, p * 1.45) * 126} r="4.5" fill="#fde047" />
            <text x="76" y="206" textAnchor="middle" fill="#cbd5e1" fontSize="9.8" fontWeight="700">1. Ecese (Pioneiras)</text>
            <text x="200" y="206" textAnchor="middle" fill="#86efac" fontSize="9.8" fontWeight="700">2. Sere (Intermediária)</text>
            <text x="352" y="206" textAnchor="middle" fill="#34d399" fontSize="9.8" fontWeight="700">3. Clímax (PPB ≈ R)</text>
          </svg>
        );

      case "impactos":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Eutrofização Cultural em lago e Magnificação Trófica">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#fda4af" fontSize="11.2" fontWeight="700">
              Eutrofização Cultural: Excesso N/P → Algas bloqueiam luz → Queda de O₂
            </text>
            {/* Sol + Raios bloqueados pela camada verde de algas */}
            <circle cx="386" cy="48" r="14" fill="#fde047" />
            <line x1="370" y1="58" x2="310" y2="86" stroke="#fde047" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="386" y1="64" x2="352" y2="86" stroke="#fde047" strokeWidth="2" strokeDasharray="4 3" />
            {/* Escoamento de esgoto/fertilizantes (N e P) à esquerda */}
            <path d="M22 68 L112 92" stroke="#a855f7" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
            <text x="64" y="58" textAnchor="middle" fill="#d8b4fe" fontSize="9.5" fontWeight="700">Esgoto + N/P</text>
            {/* Corte do lago */}
            <rect x="86" y="88" width="346" height="106" rx="12" fill="#0c4a6e" fillOpacity="0.6" stroke="#38bdf8" strokeWidth="1.8" />
            {/* Tapete verde de floração de algas na superfície */}
            <rect x="88" y="88" width="342" height="18" rx="6" fill="#22c55e" fillOpacity="0.72" />
            <text x="258" y="100" textAnchor="middle" fill="#052e16" fontSize="9.5" fontWeight="800">Floração de Algas (Bloqueia Luz Solar)</text>
            {/* Bactérias aeróbias consumindo O2 (DBO alta) */}
            {[150, 210, 270, 330].map((x, i) => (
              <circle key={x} cx={x + wave * 6} cy={132 + (i % 2) * 14} r="4" fill="#fb7185" />
            ))}
            <text x="256" y="168" textAnchor="middle" fill="#fecdd3" fontSize="10" fontWeight="700">
              Bactérias aeróbias consomem O₂ (Alta DBO) → Morte aeróbia
            </text>
            <text x="230" y="212" textAnchor="middle" fill="#fde68a" fontSize="9.8">
              + Magnificação trófica: Hg e DDT acumulam-se no topo da cadeia alimentar
            </text>
          </svg>
        );

      case "evolucao":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Seleção Natural: Camuflagem e mudança da frequência alélica">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Seleção Natural (Darwin): Variabilidade Aleatória + Seleção pelo Ambiente
            </text>
            {/* Antes (tronco claro) vs Depois (tronco escuro com fuligem) */}
            <rect x="30" y="42" width="184" height="142" rx="12" fill="#475569" stroke="#94a3b8" strokeWidth="1.6" />
            <text x="122" y="60" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">Ambiente Claro (Geração 1)</text>
            {/* Mariposas claras camufladas + escuras expostas */}
            {[[74, 96, "#e2e8f0"], [126, 134, "#e2e8f0"], [168, 102, "#e2e8f0"], [96, 148, "#0f172a"], [158, 148, "#0f172a"]].map(([mx, my, col], i) => (
              <g key={i} transform={`translate(${mx as number}, ${my as number})`}>
                <ellipse cx="-6" cy="0" rx="8" ry="5" fill={col as string} />
                <ellipse cx="6" cy="0" rx="8" ry="5" fill={col as string} />
              </g>
            ))}
            <text x="122" y="176" textAnchor="middle" fill="#e2e8f0" fontSize="9">Claras camuflam · Escuras predadas</text>

            {/* Seta evolutiva */}
            <path d="M220 112 L240 112" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />

            <rect x="246" y="42" width="184" height="142" rx="12" fill="#111827" stroke="#f59e0b" strokeWidth="1.8" />
            <text x="338" y="60" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">Ambiente Escuro (Geração N)</text>
            {[[290, 96, "#1f2937"], [338, 128, "#1f2937"], [386, 102, "#1f2937"], [314, 150, "#1f2937"], [374, 148, "#e2e8f0"]].map(([mx, my, col], i) => (
              <g key={i} transform={`translate(${mx as number}, ${my as number})`}>
                <ellipse cx="-6" cy="0" rx="8" ry="5" fill={col as string} stroke="#64748b" strokeWidth="0.8" />
                <ellipse cx="6" cy="0" rx="8" ry="5" fill={col as string} stroke="#64748b" strokeWidth="0.8" />
              </g>
            ))}
            <text x="338" y="176" textAnchor="middle" fill="#fde68a" fontSize="9">Alelo escuro predomina por seleção!</text>
            <text x="230" y="210" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              O ambiente NÃO cria mutações — apenas seleciona variações pré-existentes!
            </text>
          </svg>
        );

      case "origem-vida":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Teoria Endossimbiótica: Origem de Mitocôndrias e Cloroplastos">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Teoria Endossimbiótica (Lynn Margulis) &amp; 3 Domínios de Woese
            </text>
            {/* Célula ancestral englobando procarionte aeróbio */}
            <circle cx="96" cy="116" r="46" fill="#6366f1" fillOpacity="0.22" stroke="#a5b4fc" strokeWidth="2.4" />
            <circle cx="88" cy="112" r="14" fill="#818cf8" fillOpacity="0.55" />
            <ellipse cx={142 - p * 32} cy="126" rx="14" ry="8" fill="#f97316" fillOpacity="0.8" stroke="#fed7aa" strokeWidth="1.6" />
            <text x="96" y="182" textAnchor="middle" fill="#c7d2fe" fontSize="9.5" fontWeight="700">Fagocitose sem digestão</text>

            <path d="M160 116 L192 116" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" />

            {/* Célula eucariótica moderna com Mitocôndria + Cloroplasto de dupla membrana */}
            <ellipse cx="292" cy="116" rx="76" ry="52" fill="#059669" fillOpacity="0.2" stroke="#34d399" strokeWidth="2.4" />
            <circle cx="268" cy="108" r="16" fill="#818cf8" fillOpacity="0.5" stroke="#c7d2fe" strokeWidth="1.8" />
            <text x="268" y="112" textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">Núcleo</text>
            {/* Mitocôndria com dupla membrana + DNA circular */}
            <ellipse cx="326" cy="96" rx="20" ry="11" fill="#f97316" fillOpacity="0.45" stroke="#fb923c" strokeWidth="2" />
            <circle cx="326" cy="96" r="4.5" fill="none" stroke="#fde047" strokeWidth="1.4" />
            {/* Cloroplasto com dupla membrana + DNA circular */}
            <ellipse cx="318" cy="138" rx="22" ry="12" fill="#22c55e" fillOpacity="0.45" stroke="#4ade80" strokeWidth="2" />
            <circle cx="318" cy="138" r="4.5" fill="none" stroke="#fde047" strokeWidth="1.4" />
            <text x="292" y="184" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700">Dupla membrana + DNA circular + Rib. 70S</text>

            {/* Mini árvore dos 3 Domínios */}
            <g transform="translate(384, 58)">
              <path d="M22 110 L22 72 L4 34 M22 72 L40 44 L26 16 M40 44 L54 16" stroke="#38bdf8" strokeWidth="2.2" fill="none" />
              <text x="4" y="28" textAnchor="middle" fill="#fda4af" fontSize="8">Bact.</text>
              <text x="26" y="10" textAnchor="middle" fill="#fde68a" fontSize="8">Archaea</text>
              <text x="54" y="10" textAnchor="middle" fill="#6ee7b7" fontSize="8">Eukarya</text>
            </g>
            <text x="230" y="210" textAnchor="middle" fill="#94a3b8" fontSize="9.6">
              Archaea e Eukarya compartilham ancestral comum mais recente que Bacteria!
            </text>
          </svg>
        );

      case "biotec": {
        const insertSlide = Math.sin(p * Math.PI);
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Engenharia Genética: Plasmídeo e DNA Recombinante para Insulina">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Tecnologia do DNA Recombinante: Enzima de Restrição + DNA Ligase
            </text>
            {/* 1. Plasmídeo aberto pela enzima de restrição */}
            <path d="M106 72 A38 38 0 1 0 132 132" fill="none" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" />
            <text x="94" y="114" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700">Plasmídeo</text>
            {/* Gene humano da insulina deslizando para encaixar */}
            <path
              d={`M${156 - insertSlide * 26} ${76 + insertSlide * 16} Q${164 - insertSlide * 24} ${104} ${152 - insertSlide * 20} ${128}`}
              fill="none"
              stroke="#f472b6"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <text x="172" y="64" textAnchor="middle" fill="#f9a8d4" fontSize="9.2" fontWeight="700">Gene Insulina</text>

            {/* Seta DNA Ligase */}
            <path d="M192 110 L234 110" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
            <text x="213" y="98" textAnchor="middle" fill="#fde68a" fontSize="8.8" fontWeight="700">DNA Ligase</text>

            {/* 2. Bactéria transgênica com plasmídeo recombinante expressando insulina */}
            <rect x="252" y="62" width="182" height="96" rx="48" fill="#059669" fillOpacity="0.22" stroke="#34d399" strokeWidth="2.4" />
            <circle cx="314" cy="110" r="24" fill="none" stroke="#38bdf8" strokeWidth="4.5" />
            <path d="M314 86 A24 24 0 0 1 336 100" fill="none" stroke="#f472b6" strokeWidth="5.5" strokeLinecap="round" />
            {/* Moléculas de insulina produzidas */}
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                cx={362 + i * 18}
                cy={92 + i * 16 + wave * 4}
                r="6"
                fill="#fde047"
                stroke="#f59e0b"
                strokeWidth="1.5"
              />
            ))}
            <text x="342" y="182" textAnchor="middle" fill="#a7f3d0" fontSize="9.8" fontWeight="700">Bactéria produz Insulina Humana</text>
            <text x="230" y="210" textAnchor="middle" fill="#94a3b8" fontSize="9.6">
              Só funciona porque o Código Genético é UNIVERSAL (mesmos códons em quase todos os seres!)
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
            <Microscope size={13} aria-hidden="true" />
            {meta.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{meta.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{meta.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
        >
          {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {kind === "bacteria" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(["gram+", "gram-"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGramType(g)}
              aria-pressed={gramType === g}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                gramType === g
                  ? "border-violet-400/65 bg-violet-500/20 text-violet-100"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {g === "gram+" ? "Parede Gram-positiva" : "Parede Gram-negativa"}
            </button>
          ))}
        </div>
      ) : null}

      {kind === "virus" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(["litico", "lisogenico"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setVirusCycle(c)}
              aria-pressed={virusCycle === c}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                virusCycle === c
                  ? "border-rose-400/65 bg-rose-500/20 text-rose-100"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {c === "litico" ? "Ciclo Lítico (lise)" : "Ciclo Lisogênico (profago)"}
            </button>
          ))}
        </div>
      ) : null}

      {renderSvg()}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {meta.parts.map((part, idx) => (
          <button
            key={part.label}
            type="button"
            onClick={() => setPartIdx(idx)}
            aria-pressed={idx === partIdx}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === partIdx
                ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {part.label}
          </button>
        ))}
      </div>

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-emerald-300">{currentPart.label}:</strong> {currentPart.detail}
      </figcaption>
    </figure>
  );
}
