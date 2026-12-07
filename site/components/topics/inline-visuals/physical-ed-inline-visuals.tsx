"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Activity, Pause, Play } from "lucide-react";

export type PeVisualId =
  | "musculos-planos"
  | "sarcomero-energia"
  | "capacidades-alavancas"
  | "quadras-taticas"
  | "biomecanica-gesto"
  | "ginastica-equilibrio"
  | "lutas-alavanca"
  | "ritmo-espaco"
  | "rcp-socorros"
  | "postura-saude"
  | "jogos-cultura"
  | "corpo-identidade"
  | "esporte-midia"
  | "inclusao-adaptacao";

type PeSpec = {
  tag: string;
  title: string;
  subtitle: string;
  items: Array<{ label: string; detail: string }>;
};

const PE_SPECS: Record<PeVisualId, PeSpec> = {
  "musculos-planos": {
    tag: "Anatomia & Cinesiologia",
    title: "Principais Grupos Musculares, Planos Anatômicos e Contração",
    subtitle: "Visualize como agonista e antagonista atuam nos planos sagital, frontal e transversal com contrações concêntrica, excêntrica e isométrica.",
    items: [
      { label: "Bíceps × Tríceps (Braço)", detail: "Par agonista/antagonista clássico: flexão do cotovelo encurta o bíceps (concêntrica) enquanto o tríceps relaxa." },
      { label: "Peitoral & Dorsal (Tronco)", detail: "Estabilizam a cintura escapular e geram força de empurrar (peitoral) e puxar (latíssimo do dorso)." },
      { label: "Quadríceps & Isquiotibiais", detail: "Extensão e flexão do joelho — motores principais de corrida, salto e agachamento." },
      { label: "Planos Anatômicos", detail: "Sagital (flexão/extensão), Frontal/Coronal (abdução/adução) e Transversal (rotações)." },
    ],
  },
  "sarcomero-energia": {
    tag: "Fisiologia do Exercício · Miofibrila & ATP",
    title: "Contração do Sarcômero (Actina-Miosina) e Sistemas Energéticos",
    subtitle: "Observe o deslizamento dos filamentos finos de actina sobre a miosina (encurtando a distância entre discos Z) alimentado pelos 3 sistemas de ATP.",
    items: [
      { label: "Sarcômero (Actina + Miosina)", detail: "Com Ca²⁺ e ATP, as cabeças de miosina puxam a actina para o centro (linha M), aproximando os discos Z sem encurtar os filamentos." },
      { label: "ATP-CP (Anaeróbio Alático · 0–10s)", detail: "Potência máxima instantânea (tiro de 100 m, levantamento olímpico) usando fosfocreatina sem gerar lactato." },
      { label: "Glicolítico (Anaeróbio Lático · 15s–2min)", detail: "Alta intensidade sustentada (400 m rasos) quebrando glicose rapidamente com acúmulo de lactato/H⁺." },
      { label: "Aeróbio Oxidativo (> 2 min)", detail: "Mitocôndrias oxidam carboidratos e gorduras com O₂ para longa duração (maratona, ciclismo)." },
    ],
  },
  "capacidades-alavancas": {
    tag: "Biomecânica & Condicionamento",
    title: "Alavancas Biomecânicas (1ª, 2ª e 3ª Classes) e Capacidades Físicas",
    subtitle: "O corpo humano opera como sistema de alavancas onde articulações são o fulcro, músculos aplicam força potente e segmentos/cargas são a resistência.",
    items: [
      { label: "1ª Classe (Interfixa · Pescoço)", detail: "Fulcro no meio (articulação atlanto-occipital): equilibra peso da cabeça com força dos extensores cervicais." },
      { label: "2ª Classe (Inter-resistente · Panturrilha)", detail: "Resistência no meio (peso corporal no tornozelo ao ficar na ponta dos pés): vantagem mecânica de força." },
      { label: "3ª Classe (Interpotente · Bíceps)", detail: "Força potente no meio (inserção do bíceps perto do cotovelo): mais comum no corpo, privilegia velocidade e amplitude." },
    ],
  },
  "quadras-taticas": {
    tag: "Esportes Coletivos · Lógica Interna",
    title: "Geometria Tática: Invasão, Rede/Parede e Transição",
    subtitle: "Sistemas ofensivos e defensivos ocupam espaço racionalmente para criar superioridade numérica e reduzir ângulos de finalização.",
    items: [
      { label: "Amplitude e Profundidade", detail: "Atacantes abrem o campo lateral e verticalmente para alongar a defesa adversária." },
      { label: "Compactação defensiva", detail: "Linhas aproximadas fecham corredores centrais e facilitam cobertura mútua." },
      { label: "Transição rápida", detail: "Momento crítico logo após recuperar ou perder a posse, quando o adversário está desorganizado." },
    ],
  },
  "biomecanica-gesto": {
    tag: "Esportes Individuais · Cinemática",
    title: "Fases Biomecânicas da Corrida e do Salto",
    subtitle: "A impulsão otimiza força vertical/horizontal e ângulo de decolagem do centro de massa.",
    items: [
      { label: "Fase de apoio e amortecimento", detail: "Absorção excêntrica de impacto armazenando energia elástica nos tendões (ciclo alongamento-encurtamento)." },
      { label: "Impulsão (extensão tripla)", detail: "Quadril, joelho e tornozelo estendem-se em sequência gerando força contra o solo (3ª Lei de Newton)." },
      { label: "Fase aérea / voo", detail: "Trajetória parabólica determinada pela velocidade e ângulo de saída do centro de gravidade." },
    ],
  },
  "ginastica-equilibrio": {
    tag: "Ginásticas · Equilíbrio & Controle",
    title: "Centro de Gravidade, Base de Apoio e Estabilidade Corporal",
    subtitle: "Quanto mais baixo o centro de gravidade e maior a base de apoio, maior a estabilidade; nas acrobacias, o torque controla rotações.",
    items: [
      { label: "Projeção dentro da base", detail: "O corpo permanece em equilíbrio enquanto a linha vertical do centro de gravidade cai dentro da base de apoio." },
      { label: "Conservação do momento angular", detail: "Ao fechar o corpo (grupado), o momento de inércia diminui e a velocidade de rotação no salto mortal aumenta!" },
      { label: "Core e alinhamento", detail: "Ativação abdominal e paravertebral transfere força sem sobrecarregar a lombar." },
    ],
  },
  "lutas-alavanca": {
    tag: "Lutas e Artes Marciais · Física Aplicada",
    title: "Base, Distância de Combate e Torque em Projeções",
    subtitle: "Lutas combinam desequilíbrio (kuzushi), distância tática (curta/média/longa) e alavancas articulares seguras sob regras.",
    items: [
      { label: "Desequilíbrio (Kuzushi)", detail: "Deslocar o centro de gravidade do oponente para fora da base reduz drasticamente a força necessária na projeção." },
      { label: "Zonas de distância", detail: "Longa (chutes/esgrima), média (socos) e curta (agarramento/solo — judô, jiu-jitsu, luta olímpica)." },
      { label: "Ética e respeito", detail: "Distinção fundamental entre luta esportiva (regras, segurança, oponente) e violência/briga." },
    ],
  },
  "ritmo-espaco": {
    tag: "Danças e Atividades Rítmicas",
    title: "Compasso Rítmico (Pulso) e Níveis Espaciais da Cinesfera",
    subtitle: "O movimento expressivo articula tempo (compasso/andamento), espaço (níveis baixo, médio, alto) e fluência de energia.",
    items: [
      { label: "Pulso e Compasso (2/4, 3/4, 4/4)", detail: "Organizam tempos fortes e fracos que guiam o passo (ex.: samba 2/4, valsa 3/4, hip-hop 4/4)." },
      { label: "Níveis espaciais (Laban)", detail: "Baixo (solo), médio (em pé) e alto (saltos/elevações) criam dinâmica coreográfica." },
      { label: "Matrizes culturais brasileiras", detail: "Diálogo entre matrizes afro-brasileiras, indígenas e europeias (frevo, maracatu, carimbó, quadrilha)." },
    ],
  },
  "rcp-socorros": {
    tag: "Primeiros Socorros & Prevenção",
    title: "Protocolo Visual RCP (30:2 · 100–120 bpm) e Atendimento PRICE",
    subtitle: "Ação rápida em parada cardiorrespiratória e lesões agudas preserva vidas e evita agravamento.",
    items: [
      { label: "1. Segurança + Chamar SAMU 192", detail: "Avalie a cena, cheque responsividade/respiração e acione imediatamente 192 (e peça um DEA)." },
      { label: "2. Compressões Torácicas (100–120/min)", detail: "Centro do tórax, profundidade 5–6 cm, permitindo retorno total do tórax entre compressões." },
      { label: "3. Protocolo PRICE (Entorses/Distensões)", detail: "Proteção, Repouso, Gelo (Ice), Compressão e Elevação nas primeiras 24–48h." },
    ],
  },
  "postura-saude": {
    tag: "Saúde, Ergonomia & Qualidade de Vida",
    title: "Alinhamento da Coluna Vertebral e Prevenção de LER/DORT",
    subtitle: "Curvaturas fisiológicas equilibradas distribuem cargas axiais; sobrecarga anterior (pescoço de texto) multiplica a tensão cervical.",
    items: [
      { label: "Coluna Neutra (S suave)", detail: "Lordose cervical e lombar + cifose torácica leves amortecem impactos." },
      { label: "Sobrecarga cervical (Tela baixa)", detail: "Inclinar a cabeça 45° para frente eleva a carga efetiva no pescoço de ~5 kg para >20 kg." },
      { label: "Pausas ativas e mobilidade", detail: "Alternar postura a cada 50 min e fortalecer core/escápulas previne dores crônicas." },
    ],
  },
  "jogos-cultura": {
    tag: "Cultura Corporal · Ludicidade",
    title: "Jogo × Esporte: Flexibilidade de Regras e Função Social",
    subtitle: "Jogos preservam regras negociáveis e foco lúdico/cooperativo; esportes possuem regras institucionalizadas por federações.",
    items: [
      { label: "Jogos cooperativos", detail: "Todos jogam juntos contra um desafio comum, reduzindo exclusão." },
      { label: "Jogos tradicionais e populares", detail: "Patrimônio cultural imaterial transmitido entre gerações (amarelinha, queimada, peteca)." },
      { label: "Esportivização", detail: "Processo histórico de padronização de regras, medidas de quadra e arbitragem." },
    ],
  },
  "corpo-identidade": {
    tag: "Corpo, Sociedade & Saúde",
    title: "Padrões Estéticos × Diversidade Corporal e Saúde Real",
    subtitle: "Saúde multifatorial envolve capacidade funcional, bem-estar mental e hábitos sustentáveis — não padrões midiáticos inatingíveis.",
    items: [
      { label: "Construção histórica do corpo", detail: "Ideais corporais mudam conforme época, classe e mídia, podendo gerar transtornos alimentares e vigorexia." },
      { label: "Riscos de anabolizantes", detail: "Sobrecarga hepática/cardíaca, desequilíbrio hormonal e danos psicológicos." },
      { label: "Autonomia corporal", detail: "Prática prazerosa, acessível e respeitosa às diferentes identidades e biotipos." },
    ],
  },
  "esporte-midia": {
    tag: "Esporte, Mídia & Economia",
    title: "Espetacularização Esportiva: Do Praticante ao Telespetáculo",
    subtitle: "Direitos de transmissão, patrocínios e redes sociais moldam horários, regras e visibilidade das modalidades.",
    items: [
      { label: "Adaptações para TV", detail: "Mudanças de pontuação (vôlei sem vantagem), pausas técnicas e VAR para dinamismo e precisão." },
      { label: "Monocultura esportiva", detail: "Concentração midiática em poucos esportes reduz patrocínio de modalidades olímpicas e femininas." },
      { label: "Leitura crítica", detail: "Diferenciar esporte-participação, esporte-educação e esporte-rendimento." },
    ],
  },
  "inclusao-adaptacao": {
    tag: "Esporte Adaptado & Inclusão",
    title: "Adaptação Inclusiva e Classificação Funcional Paralímpica",
    subtitle: "Ajustar espaço, bola, tempo ou regras garante participação plena e competição justa para todas as pessoas.",
    items: [
      { label: "Adaptação de materiais", detail: "Bola com guizo (goalball/futebol de cegos), cadeiras esportivas e próteses de fibra de carbono." },
      { label: "Classificação funcional", detail: "Agrupa atletas conforme o impacto funcional na modalidade para garantir equidade competitiva." },
      { label: "Inclusão escolar", detail: "Desenho universal das aulas: todos jogam juntos, sem segregar." },
    ],
  },
};

export function PhysicalEdInlineVisual({
  kind,
  className = "",
}: {
  kind: PeVisualId;
  className?: string;
}): ReactNode {
  const [playing, setPlaying] = useState(false); // Sempre inicia pausado!
  const [tick, setTick] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [muscleMode, setMuscleMode] = useState<"concentrica" | "excentrica" | "isometrica">("concentrica");

  useEffect(() => {
    if (!playing) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => setTick((t) => (t + 1) % 120), 65);
    return () => window.clearInterval(id);
  }, [playing]);

  const spec = PE_SPECS[kind];
  const current = spec.items[activeIdx] ?? spec.items[0];
  const p = (tick % 40) / 40;
  const contract = 0.5 - 0.5 * Math.cos(p * Math.PI * 2); // 0..1..0

  const renderSvg = (): ReactNode => {
    if (kind === "sarcomero-energia") {
      const slide = contract * 36; // Actina desliza para dentro encurtando a distância entre discos Z
      return (
        <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Animação do Sarcômero (Actina e Miosina) e Sistemas de ATP">
          <rect width="460" height="220" rx="14" fill="#0b1220" />
          <text x="230" y="24" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">
            Sarcômero · Deslizamento de Actina (azul) sobre Miosina (rosa)
          </text>
          {/* Discos Z (aproximam-se na contração!) */}
          <line x1={62 + slide} y1="46" x2={62 + slide} y2="144" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
          <line x1={398 - slide} y1="46" x2={398 - slide} y2="144" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
          {/* Linha M central */}
          <line x1="230" y1="52" x2="230" y2="138" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
          {/* Filamentos finos de Actina ancorados nos Discos Z */}
          {[62, 95, 128].map((y) => (
            <g key={y}>
              <line x1={64 + slide} y1={y} x2={182 + slide} y2={y} stroke="#38bdf8" strokeWidth="3.6" strokeLinecap="round" />
              <line x1={396 - slide} y1={y} x2={278 - slide} y2={y} stroke="#38bdf8" strokeWidth="3.6" strokeLinecap="round" />
            </g>
          ))}
          {/* Filamentos grossos de Miosina centrais (tamanho fixo!) */}
          {[78, 112].map((y) => (
            <g key={y}>
              <line x1="146" y1={y} x2="314" y2={y} stroke="#f43f5e" strokeWidth="6.5" strokeLinecap="round" />
              {[162, 188, 272, 298].map((hx) => (
                <circle key={hx} cx={hx} cy={y - 6} r="3" fill="#fda4af" />
              ))}
            </g>
          ))}
          <text x={62 + slide} y="160" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">Disco Z</text>
          <text x={398 - slide} y="160" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">Disco Z</text>
          <text x="230" y="160" textAnchor="middle" fill="#cbd5e1" fontSize="10">Linha M (Zona H diminui!)</text>
          {/* Barras dos 3 sistemas energéticos abaixo */}
          <rect x="36" y="176" width="122" height="28" rx="8" fill="#f43f5e" fillOpacity="0.22" stroke="#fb7185" />
          <text x="97" y="194" textAnchor="middle" fill="#fecdd3" fontSize="9.8" fontWeight="700">ATP-CP · 0–10s</text>
          <rect x="169" y="176" width="122" height="28" rx="8" fill="#f59e0b" fillOpacity="0.22" stroke="#fbbf24" />
          <text x="230" y="194" textAnchor="middle" fill="#fde68a" fontSize="9.8" fontWeight="700">Glicolítico · 15s–2m</text>
          <rect x="302" y="176" width="122" height="28" rx="8" fill="#10b981" fillOpacity="0.22" stroke="#34d399" />
          <text x="363" y="194" textAnchor="middle" fill="#a7f3d0" fontSize="9.8" fontWeight="700">Aeróbio · &gt; 2 min</text>
        </svg>
      );
    }

    if (kind === "musculos-planos") {
      // Braço flexionando (concêntrica / excêntrica / isométrica) + silhueta muscular
      const angle =
        muscleMode === "isometrica"
          ? -45
          : muscleMode === "concentrica"
            ? -15 - contract * 75
            : -90 + contract * 75;
      const rad = (angle * Math.PI) / 180;
      const elbowX = 292;
      const elbowY = 148;
      const handX = elbowX + Math.cos(rad) * 78;
      const handY = elbowY + Math.sin(rad) * 78;
      const bicepsBulge = muscleMode === "isometrica" ? 16 : 12 + ((-angle) / 90) * 10;
      return (
        <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Anatomia muscular e contração do bíceps">
          <rect width="460" height="220" rx="14" fill="#0b1220" />
          {/* Silhueta humana com grupos musculares destacados à esquerda */}
          <g transform="translate(88, 22)">
            <circle cx="0" cy="14" r="11" fill="#334155" stroke="#94a3b8" strokeWidth="1.6" />
            {/* Peitoral */}
            <rect x="-20" y="30" width="40" height="22" rx="8" fill="#f43f5e" fillOpacity="0.45" stroke="#fb7185" strokeWidth="1.6" />
            {/* Core / Abdome */}
            <rect x="-14" y="54" width="28" height="34" rx="6" fill="#f59e0b" fillOpacity="0.32" stroke="#fbbf24" strokeWidth="1.4" />
            {/* Braços (bíceps) */}
            <rect x="-32" y="32" width="10" height="44" rx="5" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" />
            <rect x="22" y="32" width="10" height="44" rx="5" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" />
            {/* Quadríceps */}
            <rect x="-16" y="92" width="13" height="48" rx="6" fill="#10b981" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
            <rect x="3" y="92" width="13" height="48" rx="6" fill="#10b981" fillOpacity="0.45" stroke="#34d399" strokeWidth="1.6" />
            {/* Panturrilhas */}
            <rect x="-14" y="143" width="10" height="30" rx="5" fill="#a78bfa" fillOpacity="0.4" stroke="#c4b5fd" />
            <rect x="4" y="143" width="10" height="30" rx="5" fill="#a78bfa" fillOpacity="0.4" stroke="#c4b5fd" />
            {/* Eixo sagital */}
            <line x1="0" y1="0" x2="0" y2="178" stroke="#64748b" strokeDasharray="3 3" />
          </g>
          <text x="88" y="210" textAnchor="middle" fill="#cbd5e1" fontSize="9.8">Principais grupos musculares</text>

          {/* Zoom mecânico da articulação do cotovelo à direita */}
          <text x="315" y="26" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">
            Contração {muscleMode === "concentrica" ? "Concêntrica (encurta)" : muscleMode === "excentrica" ? "Excêntrica (freia alongando)" : "Isométrica (tensão fixa)"}
          </text>
          {/* Úmero */}
          <line x1="292" y1="56" x2={elbowX} y2={elbowY} stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
          {/* Bíceps (agonista contraindo) */}
          <ellipse cx="276" cy="102" rx={bicepsBulge} ry="34" fill="#ef4444" fillOpacity="0.58" stroke="#fca5a5" strokeWidth="2" />
          {/* Tríceps (antagonista) */}
          <ellipse cx="308" cy="102" rx="10" ry="32" fill="#38bdf8" fillOpacity="0.3" stroke="#7dd3fc" strokeWidth="1.6" />
          {/* Antebraço + Halter */}
          <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke="#cbd5e1" strokeWidth="8.5" strokeLinecap="round" />
          <circle cx={elbowX} cy={elbowY} r="7" fill="#fbbf24" />
          <circle cx={handX} cy={handY} r="12" fill="#8b5cf6" stroke="#ddd6fe" strokeWidth="2" />
          <text x={handX} y={handY + 3.5} textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">kg</text>
          <text x="234" y="106" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">Bíceps</text>
          <text x="348" y="106" textAnchor="middle" fill="#7dd3fc" fontSize="10">Tríceps</text>
          <text x="315" y="206" textAnchor="middle" fill="#94a3b8" fontSize="10">Articulação = fulcro · Bíceps (agonista) × Tríceps (antagonista)</text>
        </svg>
      );
    }

    if (kind === "rcp-socorros") {
      const push = playing ? Math.max(0, Math.sin(p * Math.PI * 4)) * 10 : 0;
      return (
        <svg viewBox="0 0 460 210" className="h-auto w-full" role="img" aria-label="Protocolo visual RCP 30:2 e PRICE">
          <rect width="460" height="210" rx="14" fill="#0b1220" />
          <text x="230" y="26" textAnchor="middle" fill="#fda4af" fontSize="11.5" fontWeight="700">
            Suporte Básico de Vida · RCP (100–120 compressões/min · 5–6 cm)
          </text>
          {/* Tórax em perfil */}
          <path d="M70 156 L390 156" stroke="#334155" strokeWidth="3" />
          <path d={`M110 156 C125 104 205 ${104 + push} 255 ${112 + push} C310 120 345 130 365 156 Z`} fill="#ef4444" fillOpacity="0.22" stroke="#fca5a5" strokeWidth="2.4" />
          {/* Coração sendo comprimido */}
          <circle cx="215" cy={132 + push * 0.6} r={14 - push * 0.25} fill="#ef4444" fillOpacity="0.7" stroke="#fecaca" strokeWidth="2" />
          {/* Mãos sobrepostas no esterno */}
          <g transform={`translate(0, ${push})`}>
            <rect x="192" y="88" width="46" height="16" rx="7" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
            <path d="M215 48 L215 84 M207 74 L215 84 L223 74" stroke="#fde047" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
          <text x="215" y="42" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">Braços estendidos (90°)</text>
          <text x="230" y="186" textAnchor="middle" fill="#a7f3d0" fontSize="10.5" fontWeight="600">
            1. Cena segura → 2. SAMU 192 + DEA → 3. Compressões fortes e contínuas (30:2)
          </text>
        </svg>
      );
    }

    // Visual estrutural interativo e animado para os demais tópicos de Educação Física
    const colors = ["#fbbf24", "#38bdf8", "#34d399", "#c084fc"];
    const boxW = Math.floor(404 / spec.items.length) - 10;
    return (
      <svg viewBox="0 0 460 205" className="h-auto w-full" role="img" aria-label={spec.title}>
        <rect width="460" height="205" rx="14" fill="#0b1220" />
        <text x="230" y="28" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">
          {spec.title.slice(0, 62)}
        </text>
        {spec.items.map((it, idx) => {
          const x = 28 + idx * (boxW + 14);
          const col = colors[idx % colors.length];
          const sel = idx === activeIdx;
          const dy = playing ? Math.sin(p * Math.PI * 2 + idx * 1.2) * 4 : 0;
          return (
            <g key={it.label} transform={`translate(0, ${dy})`} onClick={() => setActiveIdx(idx)} style={{ cursor: "pointer" }}>
              <rect
                x={x}
                y="56"
                width={boxW}
                height="96"
                rx="12"
                fill={col}
                fillOpacity={sel ? 0.25 : 0.12}
                stroke={col}
                strokeWidth={sel ? 2.5 : 1.5}
              />
              <circle cx={x + boxW / 2} cy="80" r="14" fill={col} fillOpacity="0.3" stroke={col} strokeWidth="1.6" />
              <text x={x + boxW / 2} y="84" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                {idx + 1}
              </text>
              <text x={x + boxW / 2} y="114" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">
                {it.label.slice(0, 19)}
              </text>
              {it.label.length > 19 ? (
                <text x={x + boxW / 2} y="128" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  {it.label.slice(19, 38)}
                </text>
              ) : null}
            </g>
          );
        })}
        <text x="230" y="182" textAnchor="middle" fill="#94a3b8" fontSize="10">
          Clique nos blocos para explorar a estrutura biomecânica e conceitual
        </text>
      </svg>
    );
  };

  return (
    <figure
      className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border border-line-strong/80 bg-[#0b1220] p-4 shadow-card sm:p-5 ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#fde68a]">
            <Activity size={13} aria-hidden="true" />
            {spec.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{spec.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{spec.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {kind === "musculos-planos" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ["concentrica", "Concêntrica"],
              ["excentrica", "Excêntrica"],
              ["isometrica", "Isométrica"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMuscleMode(m)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                muscleMode === m
                  ? "border-rose-400/60 bg-rose-500/20 text-rose-200"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {renderSvg()}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {spec.items.map((it, idx) => (
          <button
            key={it.label}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === activeIdx
                ? "border-amber-400/60 bg-amber-500/20 text-amber-100"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {it.label}
          </button>
        ))}
      </div>

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-amber-300">{current.label}:</strong> {current.detail}
      </figcaption>
    </figure>
  );
}
