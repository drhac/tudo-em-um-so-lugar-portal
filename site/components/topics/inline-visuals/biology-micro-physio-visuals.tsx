"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Microscope, Pause, Play } from "lucide-react";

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
  const [playing, setPlaying] = useState(false); // Sempre pausado por padrão!
  const [tick, setTick] = useState(0);
  const [partIdx, setPartIdx] = useState(0);
  const [virusCycle, setVirusCycle] = useState<"litico" | "lisogenico">("litico");
  const [gramType, setGramType] = useState<"gram+" | "gram-">("gram+");

  useEffect(() => {
    if (!playing) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => setTick((t) => (t + 1) % 120), 65);
    return () => window.clearInterval(id);
  }, [playing]);

  const meta = BIO_META[kind];
  const currentPart = meta.parts[partIdx] ?? meta.parts[0];
  const p = (tick % 40) / 40;
  const wave = Math.sin(p * Math.PI * 2);

  const renderSvg = (): ReactNode => {
    switch (kind) {
      case "bacteria":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Estrutura animada de uma bactéria procariótica">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Cápsula externa + Parede celular + Membrana plasmática */}
            <rect x="64" y="54" width="268" height="112" rx="56" fill="#059669" fillOpacity="0.16" stroke={gramType === "gram+" ? "#a78bfa" : "#fb7185"} strokeWidth={gramType === "gram+" ? "6" : "2.5"} />
            <rect x="74" y="64" width="248" height="92" rx="46" fill="#0f2937" stroke="#34d399" strokeWidth="2.4" />
            {/* Pili / Fímbrias ao redor */}
            {[95, 130, 165, 200, 235, 270, 300].map((x) => (
              <g key={x}>
                <line x1={x} y1="53" x2={x - 3} y2="39" stroke="#6ee7b7" strokeWidth="1.8" />
                <line x1={x} y1="167" x2={x + 3} y2="181" stroke="#6ee7b7" strokeWidth="1.8" />
              </g>
            ))}
            {/* Flagelo rotativo */}
            <path
              d={`M332 110 Q360 ${110 + wave * 18} 388 110 T442 ${110 - wave * 16}`}
              stroke="#38bdf8"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Nucleoide (DNA circular emaranhado) */}
            <path
              d="M126 108 C134 86 168 86 172 108 C176 130 140 132 148 112 C156 92 198 94 196 114 C194 134 162 134 152 118"
              stroke="#fbbf24"
              strokeWidth="3"
              fill="none"
            />
            {/* Plasmídeo circular */}
            <circle cx="256" cy="96" r="14" fill="none" stroke="#f472b6" strokeWidth="2.8" strokeDasharray={playing ? "6 2" : undefined} />
            {/* Ribossomos 70S */}
            {[
              [106, 98],
              [112, 128],
              [224, 88],
              [230, 132],
              [286, 114],
              [266, 134],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx + wave * (idx % 2 === 0 ? 1.5 : -1.5)} cy={cy} r="3.5" fill="#7dd3fc" />
            ))}
            {/* Rótulos limpos */}
            <text x="160" y="28" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">Nucleoide (DNA circular, sem carioteca)</text>
            <text x="275" y="28" textAnchor="middle" fill="#f9a8d4" fontSize="10.5" fontWeight="700">Plasmídeo</text>
            <text x="392" y="84" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">Flagelo</text>
            <text x="200" y="204" textAnchor="middle" fill={gramType === "gram+" ? "#c4b5fd" : "#fda4af"} fontSize="10.5" fontWeight="600">
              {gramType === "gram+"
                ? "Gram-positiva: parede ESPESSA de peptideoglicano (cora em roxo)"
                : "Gram-negativa: parede fina + membrana externa lipídica (cora em rosa)"}
            </text>
          </svg>
        );

      case "virus":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia de Bacteriófago e Ciclo Lítico vs Lisogênico">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Bacteriófago à esquerda */}
            <g transform={`translate(0, ${wave * 4})`}>
              {/* Cabeça icosaédrica (capsídeo) */}
              <polygon points="104,36 134,54 134,88 104,106 74,88 74,54" fill="#8b5cf6" fillOpacity="0.32" stroke="#c4b5fd" strokeWidth="2.4" />
              {/* Ácido nucleico dentro */}
              <path d="M92 60 Q104 52 116 64 T96 86" stroke="#fbbf24" strokeWidth="2.5" fill="none" />
              {/* Bainha contrátil */}
              <rect x="98" y="106" width="12" height="36" rx="2" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" strokeWidth="1.8" />
              {/* Fibras da cauda */}
              <path d="M98 142 L74 166 M102 142 L86 170 M110 142 L134 166 M106 142 L122 170" stroke="#c4b5fd" strokeWidth="2.2" />
            </g>
            <text x="104" y="24" textAnchor="middle" fill="#e9d5ff" fontSize="11" fontWeight="700">Bacteriófago</text>
            <text x="104" y="192" textAnchor="middle" fill="#fde68a" fontSize="9.5">Capsídeo + DNA/RNA</text>

            {/* Célula bacteriana hospedeira à direita */}
            <rect x="194" y="54" width="234" height="122" rx="58" fill="#0f2937" stroke={virusCycle === "litico" && p > 0.7 ? "#fb7185" : "#34d399"} strokeWidth="2.4" strokeDasharray={virusCycle === "litico" && p > 0.7 ? "8 5" : undefined} />
            {virusCycle === "litico" ? (
              <g>
                <text x="311" y="38" textAnchor="middle" fill="#fda4af" fontSize="11.5" fontWeight="700">CICLO LÍTICO (replicação rápida → lise celular)</text>
                {/* Múltiplos vírions se montando e saindo */}
                {[
                  [245, 98],
                  [295, 118],
                  [340, 96],
                  [375, 132],
                ].map(([cx, cy], idx) => (
                  <g key={idx} transform={`translate(${cx + (p > 0.65 ? (idx - 1.5) * 18 : 0)}, ${cy})`}>
                    <polygon points="0,-10 9,-5 9,5 0,10 -9,5 -9,-5" fill="#f43f5e" fillOpacity="0.45" stroke="#fda4af" strokeWidth="1.5" />
                    <line x1="0" y1="10" x2="0" y2="17" stroke="#fda4af" strokeWidth="1.4" />
                  </g>
                ))}
                <text x="311" y="198" textAnchor="middle" fill="#fca5a5" fontSize="10">Destrói a célula hospedeira para liberar dezenas de novos vírus</text>
              </g>
            ) : (
              <g>
                <text x="311" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="11.5" fontWeight="700">CICLO LISOGÊNICO (DNA viral integrado = Profago)</text>
                {/* Cromossomo bacteriano com trecho viral inserido */}
                <circle cx="311" cy="115" r="36" fill="none" stroke="#fbbf24" strokeWidth="4" />
                <path d="M311 79 A36 36 0 0 1 344 101" fill="none" stroke="#c084fc" strokeWidth="6" />
                <text x="311" y="119" textAnchor="middle" fill="#e9d5ff" fontSize="10" fontWeight="700">Profago</text>
                <text x="311" y="198" textAnchor="middle" fill="#a7f3d0" fontSize="10">Bactéria divide-se copiando o DNA viral sem sofrer lise imediata</text>
              </g>
            )}
          </svg>
        );

      case "circulatorio":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Circulação dupla completa e hematose pulmonar">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Pulmões no topo */}
            <rect x="165" y="18" width="130" height="36" rx="14" fill="#0284c7" fillOpacity="0.28" stroke="#38bdf8" strokeWidth="2" />
            <text x="230" y="40" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="700">Pulmões (Hematose O₂/CO₂)</text>
            {/* Coração 4 câmaras no centro */}
            <rect x="182" y="84" width="46" height="52" rx="10" fill="#1d4ed8" fillOpacity="0.55" stroke="#60a5fa" strokeWidth="2" />
            <rect x="232" y="84" width="46" height="52" rx="10" fill="#dc2626" fillOpacity="0.55" stroke="#fca5a5" strokeWidth="2" />
            <text x="205" y="106" textAnchor="middle" fill="#dbeafe" fontSize="9.5" fontWeight="700">AD/VD</text>
            <text x="205" y="122" textAnchor="middle" fill="#93c5fd" fontSize="8.5">CO₂</text>
            <text x="255" y="106" textAnchor="middle" fill="#fee2e2" fontSize="9.5" fontWeight="700">AE/VE</text>
            <text x="255" y="122" textAnchor="middle" fill="#fecaca" fontSize="8.5">O₂</text>
            {/* Tecidos do corpo na base */}
            <rect x="150" y="166" width="160" height="36" rx="14" fill="#059669" fillOpacity="0.24" stroke="#34d399" strokeWidth="2" />
            <text x="230" y="188" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700">Tecidos do Corpo (Capilares)</text>
            {/* Alças venosa (azul) e arterial (vermelha) */}
            <path d="M182 104 C108 104 108 36 165 36" fill="none" stroke="#60a5fa" strokeWidth="3.2" />
            <path d="M295 36 C352 36 352 104 278 104" fill="none" stroke="#f87171" strokeWidth="3.2" />
            <path d="M278 122 C376 122 376 184 310 184" fill="none" stroke="#ef4444" strokeWidth="3.6" />
            <path d="M150 184 C84 184 84 122 182 122" fill="none" stroke="#3b82f6" strokeWidth="3.6" />
            {/* Hemácias animadas */}
            <circle cx={125} cy={104 - p * 68} r="4.5" fill="#93c5fd" />
            <circle cx={335} cy={36 + p * 68} r="4.5" fill="#fca5a5" />
            <circle cx={354} cy={122 + p * 62} r="4.8" fill="#ef4444" />
            <circle cx={106} cy={184 - p * 62} r="4.8" fill="#60a5fa" />
            <text x="58" y="66" textAnchor="middle" fill="#93c5fd" fontSize="9.5">Art. pulmonar</text>
            <text x="400" y="66" textAnchor="middle" fill="#fca5a5" fontSize="9.5">Veias pulmonares</text>
            <text x="404" y="158" textAnchor="middle" fill="#fca5a5" fontSize="9.5">Artéria Aorta</text>
            <text x="56" y="158" textAnchor="middle" fill="#93c5fd" fontSize="9.5">Veias Cavas</text>
          </svg>
        );

      case "nervoso":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Neurônio, condução saltatória e sinapse química">
            <rect width="460" height="220" rx="14" fill="#0b1220" />
            {/* Dendritos + Corpo celular */}
            <path d="M36 74 L68 104 M30 110 L64 110 M38 148 L68 118 M54 62 L76 96 M56 158 L76 124" stroke="#a78bfa" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="82" cy="110" r="24" fill="#8b5cf6" fillOpacity="0.32" stroke="#c4b5fd" strokeWidth="2.4" />
            <circle cx="82" cy="110" r="9" fill="#fde047" fillOpacity="0.85" />
            {/* Axônio */}
            <line x1="106" y1="110" x2="366" y2="110" stroke="#38bdf8" strokeWidth="5" />
            {/* Bainhas de mielina com Nódulos de Ranvier */}
            {[124, 186, 248, 310].map((x) => (
              <rect key={x} x={x} y="96" width="46" height="28" rx="12" fill="#0ea5e9" fillOpacity="0.34" stroke="#7dd3fc" strokeWidth="2" />
            ))}
            {/* Impulso saltatório animado */}
            <circle cx={112 + p * 260} cy={110 - Math.abs(Math.sin(p * Math.PI * 4)) * 22} r="6.5" fill="#fde047" />
            {/* Terminal axonal + fenda sináptica + receptor pós-sináptico */}
            <path d="M366 110 L392 92 M366 110 L392 128" stroke="#c4b5fd" strokeWidth="4" strokeLinecap="round" />
            <circle cx="395" cy="92" r="9" fill="#f472b6" fillOpacity="0.45" stroke="#f9a8d4" strokeWidth="2" />
            <circle cx="395" cy="128" r="9" fill="#f472b6" fillOpacity="0.45" stroke="#f9a8d4" strokeWidth="2" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={408 + p * 16} cy={98 + i * 12} r="3" fill="#34d399" />
            ))}
            <path d="M430 78 C422 98 422 122 430 142" stroke="#34d399" strokeWidth="4" fill="none" />
            <text x="82" y="160" textAnchor="middle" fill="#c4b5fd" fontSize="10">Corpo celular</text>
            <text x="235" y="64" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="700">Impulso saltatório (Nódulos de Ranvier)</text>
            <text x="235" y="154" textAnchor="middle" fill="#7dd3fc" fontSize="10.5">Bainha de mielina (isolamento elétrico)</text>
            <text x="404" y="166" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="600">Sinapse</text>
            <text x="230" y="198" textAnchor="middle" fill="#94a3b8" fontSize="10">Sentido único: Dendrito → Corpo Celular → Axônio → Sinapse</text>
          </svg>
        );

      case "digestorio":
      case "urinario":
      case "imunologia":
      case "embriologia":
      case "cadeia-trofica":
      case "ciclos-bio":
      case "relacoes-eco":
      case "sucessao":
      case "impactos":
      case "evolucao":
      case "origem-vida":
      case "biotec":
      case "protistas-fungos": {
        const steps = meta.parts;
        const colors = ["#38bdf8", "#34d399", "#fbbf24", "#c084fc"];
        const boxW = Math.floor(404 / steps.length) - 10;
        return (
          <svg viewBox="0 0 460 205" className="h-auto w-full" role="img" aria-label={meta.title}>
            <rect width="460" height="205" rx="14" fill="#0b1220" />
            <text x="230" y="28" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
              {meta.title}
            </text>
            {/* Fluxo visual interconectado por etapas */}
            {steps.map((st, idx) => {
              const x = 28 + idx * (boxW + 14);
              const col = colors[idx % colors.length];
              const isSelected = idx === partIdx;
              const pulseY = playing ? Math.sin(p * Math.PI * 2 + idx * 1.1) * 4 : 0;
              return (
                <g key={st.label} transform={`translate(0, ${pulseY})`} onClick={() => setPartIdx(idx)} style={{ cursor: "pointer" }}>
                  <rect
                    x={x}
                    y="58"
                    width={boxW}
                    height="92"
                    rx="12"
                    fill={col}
                    fillOpacity={isSelected ? 0.26 : 0.12}
                    stroke={col}
                    strokeWidth={isSelected ? 2.6 : 1.5}
                  />
                  <circle cx={x + boxW / 2} cy="82" r="14" fill={col} fillOpacity="0.3" stroke={col} strokeWidth="1.6" />
                  <text x={x + boxW / 2} y="86" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                    {idx + 1}
                  </text>
                  <text x={x + boxW / 2} y="116" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
                    {st.label.slice(0, 18)}
                  </text>
                  {st.label.length > 18 ? (
                    <text x={x + boxW / 2} y="130" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                      {st.label.slice(18, 36)}
                    </text>
                  ) : null}
                  {idx < steps.length - 1 ? (
                    <g>
                      <line x1={x + boxW + 2} y1="104" x2={x + boxW + 12} y2="104" stroke="#94a3b8" strokeWidth="2" />
                      <circle cx={x + boxW + 2 + ((p * 10) % 10)} cy="104" r="2.6" fill="#fde047" />
                    </g>
                  ) : null}
                </g>
              );
            })}
            <text x="230" y="182" textAnchor="middle" fill="#94a3b8" fontSize="10">
              Clique em cada etapa acima para inspecionar o mecanismo detalhado
            </text>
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
            <Microscope size={13} aria-hidden="true" />
            {meta.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{meta.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{meta.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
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
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                gramType === g
                  ? "border-violet-400/60 bg-violet-500/20 text-violet-200"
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
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                virusCycle === c
                  ? "border-rose-400/60 bg-rose-500/20 text-rose-200"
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
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === partIdx
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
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
