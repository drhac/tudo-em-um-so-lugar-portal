"use client";

import { useRef, useState, type ReactNode } from "react";
import { Activity, Pause, Play } from "lucide-react";
import { useSmoothPhase } from "./use-smooth-animation";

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
  const figureRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false); // Sempre inicia pausado!
  const [activeIdx, setActiveIdx] = useState(0);
  const [muscleMode, setMuscleMode] = useState<"concentrica" | "excentrica" | "isometrica">("concentrica");

  const { phase: p } = useSmoothPhase(playing, 3.2, figureRef);
  const spec = PE_SPECS[kind];
  const current = spec.items[activeIdx] ?? spec.items[0];
  const contract = 0.5 - 0.5 * Math.cos(p * Math.PI * 2); // 0..1..0 suave
  const wave = Math.sin(p * Math.PI * 2);

  const renderSvg = (): ReactNode => {
    switch (kind) {
      case "sarcomero-energia": {
        const slide = contract * 36;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Animação do Sarcômero (Actina e Miosina) e Sistemas de ATP">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Sarcômero · Deslizamento de Actina (azul) sobre Miosina (rosa)
            </text>
            {/* Discos Z */}
            <line x1={62 + slide} y1="46" x2={62 + slide} y2="144" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
            <line x1={398 - slide} y1="46" x2={398 - slide} y2="144" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
            <line x1="230" y1="50" x2="230" y2="140" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
            {/* Filamentos finos de Actina */}
            {[62, 95, 128].map((y) => (
              <g key={y}>
                <line x1={64 + slide} y1={y} x2={182 + slide} y2={y} stroke="#38bdf8" strokeWidth="3.6" strokeLinecap="round" />
                <line x1={396 - slide} y1={y} x2={278 - slide} y2={y} stroke="#38bdf8" strokeWidth="3.6" strokeLinecap="round" />
              </g>
            ))}
            {/* Filamentos grossos de Miosina com pontes cruzadas */}
            {[78, 112].map((y) => (
              <g key={y}>
                <line x1="146" y1={y} x2="314" y2={y} stroke="#f43f5e" strokeWidth="6.5" strokeLinecap="round" />
                {[162, 188, 272, 298].map((hx) => (
                  <path
                    key={hx}
                    d={`M${hx} ${y} L${hx + (hx < 230 ? -4 : 4)} ${y - 9 + contract * 3}`}
                    stroke="#fda4af"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                ))}
              </g>
            ))}
            <text x={62 + slide} y="160" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">Disco Z</text>
            <text x={398 - slide} y="160" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">Disco Z</text>
            <text x="230" y="160" textAnchor="middle" fill="#cbd5e1" fontSize="9.8">Linha M (Zona H diminui na contração)</text>
            <rect x="36" y="178" width="122" height="30" rx="9" fill="#f43f5e" fillOpacity={activeIdx === 1 ? "0.38" : "0.2"} stroke="#fb7185" />
            <text x="97" y="197" textAnchor="middle" fill="#fecdd3" fontSize="9.8" fontWeight="700">ATP-CP · 0–10s</text>
            <rect x="169" y="178" width="122" height="30" rx="9" fill="#f59e0b" fillOpacity={activeIdx === 2 ? "0.38" : "0.2"} stroke="#fbbf24" />
            <text x="230" y="197" textAnchor="middle" fill="#fde68a" fontSize="9.8" fontWeight="700">Glicolítico · 15s–2m</text>
            <rect x="302" y="178" width="122" height="30" rx="9" fill="#10b981" fillOpacity={activeIdx === 3 ? "0.38" : "0.2"} stroke="#34d399" />
            <text x="363" y="197" textAnchor="middle" fill="#a7f3d0" fontSize="9.8" fontWeight="700">Aeróbio · &gt; 2 min</text>
          </svg>
        );
      }

      case "musculos-planos": {
        const angle =
          muscleMode === "isometrica"
            ? -48
            : muscleMode === "concentrica"
              ? -14 - contract * 76
              : -90 + contract * 76;
        const rad = (angle * Math.PI) / 180;
        const elbowX = 292;
        const elbowY = 148;
        const handX = elbowX + Math.cos(rad) * 78;
        const handY = elbowY + Math.sin(rad) * 78;
        const bicepsBulge = muscleMode === "isometrica" ? 16 : 11 + ((-angle) / 90) * 10;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Anatomia muscular orgânica e contração do bíceps">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            {/* Silhueta anatômica orgânica esculpida (sem blocos quadrados!) */}
            <g transform="translate(90, 22)">
              <circle cx="0" cy="14" r="11" fill="#334155" stroke="#94a3b8" strokeWidth="1.6" />
              {/* Ombros + Peitoral anatômico */}
              <path d="M-24 34 C-22 26 22 26 24 34 L18 54 Q0 58 -18 54 Z" fill="#f43f5e" fillOpacity={activeIdx === 1 ? "0.68" : "0.42"} stroke="#fb7185" strokeWidth="1.6" />
              {/* Abdome / Core */}
              <path d="M-15 56 L15 56 L12 90 Q0 94 -12 90 Z" fill="#f59e0b" fillOpacity="0.34" stroke="#fbbf24" strokeWidth="1.4" />
              {/* Braços esculpidos (Bíceps) */}
              <path d="M-24 34 C-34 46 -34 64 -26 78 C-20 68 -18 52 -20 42 Z" fill="#38bdf8" fillOpacity={activeIdx === 0 ? "0.7" : "0.42"} stroke="#7dd3fc" strokeWidth="1.4" />
              <path d="M24 34 C34 46 34 64 26 78 C20 68 18 52 20 42 Z" fill="#38bdf8" fillOpacity={activeIdx === 0 ? "0.7" : "0.42"} stroke="#7dd3fc" strokeWidth="1.4" />
              {/* Quadríceps esculpidos */}
              <path d="M-16 92 C-20 112 -18 130 -10 142 C-4 130 -3 110 -4 92 Z" fill="#10b981" fillOpacity={activeIdx === 2 ? "0.72" : "0.44"} stroke="#34d399" strokeWidth="1.5" />
              <path d="M16 92 C20 112 18 130 10 142 C4 130 3 110 4 92 Z" fill="#10b981" fillOpacity={activeIdx === 2 ? "0.72" : "0.44"} stroke="#34d399" strokeWidth="1.5" />
              {/* Panturrilhas */}
              <path d="M-14 144 C-16 156 -12 168 -8 176 C-4 166 -4 154 -7 144 Z" fill="#a78bfa" fillOpacity="0.45" stroke="#c4b5fd" strokeWidth="1.3" />
              <path d="M14 144 C16 156 12 168 8 176 C4 166 4 154 7 144 Z" fill="#a78bfa" fillOpacity="0.45" stroke="#c4b5fd" strokeWidth="1.3" />
              <line x1="0" y1="0" x2="0" y2="180" stroke="#64748b" strokeDasharray="3 3" />
            </g>
            <text x="90" y="214" textAnchor="middle" fill="#cbd5e1" fontSize="9.6">Grupos musculares · Plano sagital</text>

            {/* Articulação do cotovelo + Bíceps fusiforme */}
            <text x="312" y="26" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Contração {muscleMode === "concentrica" ? "Concêntrica (encurta)" : muscleMode === "excentrica" ? "Excêntrica (freia alongando)" : "Isométrica (tensão fixa)"}
            </text>
            <line x1="292" y1="54" x2={elbowX} y2={elbowY} stroke="#e2e8f0" strokeWidth="9.5" strokeLinecap="round" />
            {/* Bíceps com tendões superior e inferior */}
            <path
              d={`M290 62 C${282 - bicepsBulge} 84 ${282 - bicepsBulge} 122 292 140 C296 122 294 84 290 62 Z`}
              fill="#ef4444"
              fillOpacity="0.68"
              stroke="#fca5a5"
              strokeWidth="2"
            />
            {/* Tríceps antagonista */}
            <path d="M294 64 C314 86 314 122 294 140 Z" fill="#38bdf8" fillOpacity="0.32" stroke="#7dd3fc" strokeWidth="1.6" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke="#cbd5e1" strokeWidth="8.5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="7" fill="#fbbf24" stroke="#080e1a" strokeWidth="1.5" />
            <circle cx={handX} cy={handY} r="12" fill="#8b5cf6" stroke="#ddd6fe" strokeWidth="2" />
            <text x={handX} y={handY + 3.5} textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700">kg</text>
            <text x="234" y="106" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">Bíceps</text>
            <text x="348" y="106" textAnchor="middle" fill="#7dd3fc" fontSize="10">Tríceps</text>
            <text x="312" y="212" textAnchor="middle" fill="#94a3b8" fontSize="9.8">Fulcro articular · Agonista × Antagonista</text>
          </svg>
        );
      }

      case "rcp-socorros": {
        const push = playing ? Math.max(0, Math.sin(p * Math.PI * 6)) * 11 : 0;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Protocolo visual RCP 30:2 e PRICE">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#fda4af" fontSize="11.2" fontWeight="700">
              Suporte Básico de Vida · RCP (100–120 compressões/min · 5–6 cm)
            </text>
            <line x1="60" y1="164" x2="400" y2="164" stroke="#334155" strokeWidth="3" />
            {/* Perfil anatômico de tronco supino + costelas */}
            <path
              d={`M96 164 C112 108 192 ${104 + push} 252 ${114 + push} C312 122 350 132 372 164 Z`}
              fill="#ef4444"
              fillOpacity="0.2"
              stroke="#fca5a5"
              strokeWidth="2.4"
            />
            {/* Coração anatômico sendo comprimido entre esterno e coluna */}
            <g transform={`translate(216, ${138 + push * 0.55}) scale(${1 - push * 0.015}) translate(-216, -138)`}>
              <path d="M216 126 C210 118 196 120 198 134 C200 146 210 152 216 156 C222 152 232 146 234 134 C236 120 222 118 216 126 Z" fill="#ef4444" fillOpacity="0.82" stroke="#fecaca" strokeWidth="1.6" />
            </g>
            {/* Mãos sobrepostas e seta de força vertical */}
            <g transform={`translate(0, ${push})`}>
              <rect x="192" y="88" width="48" height="16" rx="8" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
              <path d="M216 48 L216 84 M208 74 L216 84 L224 74" stroke="#fde047" strokeWidth="3" strokeLinecap="round" fill="none" />
            </g>
            {/* Medidor de profundidade 5–6 cm */}
            <line x1="274" y1="106" x2="274" y2="124" stroke="#fde047" strokeWidth="2" />
            <text x="320" y="118" fill="#fde68a" fontSize="9.5" fontWeight="700">5–6 cm (retorno total!)</text>
            <text x="216" y="42" textAnchor="middle" fill="#fde68a" fontSize="9.8" fontWeight="700">Braços estendidos (90°)</text>
            <text x="230" y="198" textAnchor="middle" fill="#a7f3d0" fontSize="10.2" fontWeight="600">
              1. Cena segura → 2. SAMU 192 + DEA → 3. Compressões contínuas (30:2)
            </text>
          </svg>
        );
      }

      /* ============ 11 NOVAS ILUSTRAÇÕES BIOMECÂNICAS & TÁTICAS (ZERO BLOCOS GENÉRICOS!) ============ */

      case "capacidades-alavancas": {
        const tilt = wave * 7;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="As 3 classes de alavancas biomecânicas no corpo humano">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Alavancas no Corpo Humano: Fulcro (▲) · Força Potente (F) · Resistência (R)
            </text>
            {/* 1ª Classe: Interfixa (Pescoço) */}
            <g transform="translate(82, 118)">
              <g transform={`rotate(${tilt})`}>
                <line x1="-54" y1="0" x2="54" y2="0" stroke="#e2e8f0" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M-42 0 L-42 26" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                <text x="-42" y="40" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700">F</text>
                <circle cx="42" cy="-14" r="10" fill="#f43f5e" fillOpacity="0.6" stroke="#fda4af" strokeWidth="1.6" />
                <text x="42" y="-11" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">R</text>
              </g>
              <polygon points="0,4 -11,22 11,22" fill="#fbbf24" />
              <text y="66" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">1ª Classe (Pescoço)</text>
              <text y="80" textAnchor="middle" fill="#94a3b8" fontSize="8.6">Fulcro no meio</text>
            </g>
            {/* 2ª Classe: Inter-resistente (Panturrilha / Ponta do pé) */}
            <g transform="translate(230, 118)">
              <g transform={`rotate(${-Math.abs(tilt) * 0.8}, -52, 0)`}>
                <line x1="-52" y1="0" x2="52" y2="0" stroke="#e2e8f0" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="0" cy="-14" r="10" fill="#f43f5e" fillOpacity="0.6" stroke="#fda4af" strokeWidth="1.6" />
                <text x="0" y="-11" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">R</text>
                <path d="M44 0 L44 -30" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
                <text x="44" y="-36" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontWeight="700">F ↑</text>
              </g>
              <polygon points="-52,4 -62,22 -42,22" fill="#fbbf24" />
              <text y="66" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">2ª Classe (Panturrilha)</text>
              <text y="80" textAnchor="middle" fill="#94a3b8" fontSize="8.6">Resistência no meio</text>
            </g>
            {/* 3ª Classe: Interpotente (Bíceps - mais comum!) */}
            <g transform="translate(378, 118)">
              <g transform={`rotate(${-Math.abs(tilt) * 1.1}, -52, 0)`}>
                <line x1="-52" y1="0" x2="52" y2="0" stroke="#e2e8f0" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M-16 0 L-16 -30" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                <text x="-16" y="-36" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="700">F ↑</text>
                <circle cx="44" cy="-14" r="10" fill="#f43f5e" fillOpacity="0.6" stroke="#fda4af" strokeWidth="1.6" />
                <text x="44" y="-11" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">R</text>
              </g>
              <polygon points="-52,4 -62,22 -42,22" fill="#fbbf24" />
              <text y="66" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">3ª Classe (Bíceps)</text>
              <text y="80" textAnchor="middle" fill="#94a3b8" fontSize="8.6">Força no meio (velocidade)</text>
            </g>
          </svg>
        );
      }

      case "quadras-taticas": {
        const shift = contract * 38;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Geometria tática em quadra: amplitude, profundidade e compactação">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Lógica Tática: Amplitude &amp; Profundidade (Ataque) × Compactação (Defesa)
            </text>
            {/* Quadra esportiva vista de cima */}
            <rect x="44" y="38" width="372" height="152" rx="10" fill="#064e3b" fillOpacity="0.38" stroke="#34d399" strokeWidth="2" />
            <line x1="230" y1="38" x2="230" y2="190" stroke="#34d399" strokeOpacity="0.6" strokeWidth="1.6" />
            <circle cx="230" cy="114" r="24" fill="none" stroke="#34d399" strokeOpacity="0.6" strokeWidth="1.6" />
            <rect x="44" y="76" width="46" height="76" fill="none" stroke="#34d399" strokeOpacity="0.6" strokeWidth="1.6" />
            <rect x="370" y="76" width="46" height="76" fill="none" stroke="#34d399" strokeOpacity="0.6" strokeWidth="1.6" />

            {/* Bloco defensivo azul compacto */}
            <ellipse cx={308 + shift * 0.4} cy="114" rx="34" ry="44" fill="#38bdf8" fillOpacity="0.16" stroke="#38bdf8" strokeDasharray="4 3" />
            {[[294, 88], [294, 114], [294, 140], [326, 100], [326, 128]].map(([x, y], i) => (
              <circle key={i} cx={x + shift * 0.4} cy={y} r="7" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.6" />
            ))}
            {/* Atacantes âmbar abrindo amplitude e infiltrando */}
            {[[164, 58], [164, 170], [218, 114], [252, 82]].map(([x, y], i) => (
              <circle key={i} cx={x + shift} cy={y} r="7.5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" />
            ))}
            {/* Linha de passe em profundidade */}
            <path d={`M${218 + shift} 114 Q${262 + shift} 70 ${344} 64`} fill="none" stroke="#fde047" strokeWidth="2.4" strokeDasharray="5 3" strokeDashoffset={-p * 32} />
            <circle cx={218 + shift + p * 120} cy={114 - p * 48} r="4.5" fill="#ffffff" />
            <text x="148" y="210" textAnchor="middle" fill="#fde68a" fontSize="9.6" fontWeight="700">Ataque abre espaço (Amplitude)</text>
            <text x="330" y="210" textAnchor="middle" fill="#7dd3fc" fontSize="9.6" fontWeight="700">Defesa fecha corredor central</text>
          </svg>
        );
      }

      case "biomecanica-gesto": {
        const jumpX = 76 + p * 308;
        const jumpY = 160 - Math.sin(p * Math.PI) * 84;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Biomecânica da corrida e salto: apoio, impulsão e trajetória parabólica">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Cinemática do Salto: Amortecimento → Tripla Extensão → Voo Parabólico
            </text>
            <line x1="36" y1="172" x2="424" y2="172" stroke="#475569" strokeWidth="2.6" />
            {/* Trajetória parabólica do Centro de Massa */}
            <path d="M76 160 Q230 -8 384 160" fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="5 4" />
            {/* Vetor de força de reação do solo na impulsão (3ª Lei de Newton) */}
            <line x1="76" y1="172" x2="112" y2="118" stroke="#34d399" strokeWidth="3.2" strokeLinecap="round" />
            <text x="128" y="136" fill="#6ee7b7" fontSize="9.5" fontWeight="700">Força Reação (F)</text>
            {/* Centro de massa animado no voo */}
            <circle cx={jumpX} cy={jumpY} r="10" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
            <text x={jumpX} y={jumpY + 3.5} textAnchor="middle" fill="#080e1a" fontSize="8.5" fontWeight="800">CG</text>
            <text x="86" y="198" textAnchor="middle" fill="#6ee7b7" fontSize="9.8" fontWeight="700">1. Impulsão (Tripla Ext.)</text>
            <text x="230" y="198" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="700">2. Fase Aérea (Parábola)</text>
            <text x="376" y="198" textAnchor="middle" fill="#fda4af" fontSize="9.8" fontWeight="700">3. Amortecimento</text>
          </svg>
        );
      }

      case "ginastica-equilibrio": {
        const sway = wave * 18;
        const stable = Math.abs(sway) < 16;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Centro de gravidade, base de apoio e conservação do momento angular">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Equilíbrio (Linha do CG na Base) &amp; Conservação do Momento Angular (I·ω)
            </text>
            {/* Esquerda: Equilíbrio sobre base de apoio */}
            <rect x="66" y="168" width="112" height="10" rx="5" fill="#34d399" fillOpacity="0.45" stroke="#34d399" />
            <circle cx={122 + sway} cy="88" r="12" fill={stable ? "#34d399" : "#f43f5e"} />
            <text x={122 + sway} y="92" textAnchor="middle" fill="#080e1a" fontSize="9" fontWeight="800">CG</text>
            <line x1={122 + sway} y1="100" x2={122 + sway} y2="168" stroke={stable ? "#6ee7b7" : "#fb7185"} strokeWidth="2.4" strokeDasharray="4 3" />
            <text x="122" y="198" textAnchor="middle" fill="#a7f3d0" fontSize="9.6" fontWeight="700">Base de Apoio Estável</text>

            <line x1="230" y1="42" x2="230" y2="200" stroke="#1e293b" strokeDasharray="4 4" />

            {/* Direita: Giro estendido (lento) vs Grupado (rápido!) */}
            <g transform={`translate(344, 114) rotate(${p * 360 * (activeIdx === 1 ? 2 : 1)})`}>
              <circle r={activeIdx === 1 ? "22" : "40"} fill="#8b5cf6" fillOpacity="0.22" stroke="#c4b5fd" strokeWidth="2.4" strokeDasharray="8 4" />
              <line x1={activeIdx === 1 ? -14 : -34} y1="0" x2={activeIdx === 1 ? 14 : 34} y2="0" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
            </g>
            <text x="344" y="176" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">
              {activeIdx === 1 ? "Grupado: Raio ↓ → Rotação ω ↑↑" : "Estendido: Raio ↑ → Rotação ω ↓"}
            </text>
            <text x="344" y="198" textAnchor="middle" fill="#c4b5fd" fontSize="9.2">L = I · ω = constante</text>
          </svg>
        );
      }

      case "lutas-alavanca":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Zonas de distância de combate e desequilíbrio Kuzushi">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Zonas de Distância de Combate &amp; Princípio do Desequilíbrio (Kuzushi)
            </text>
            {/* 3 anéis concêntricos de distância */}
            <circle cx="144" cy="118" r="72" fill="#38bdf8" fillOpacity="0.1" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx="144" cy="118" r="48" fill="#f59e0b" fillOpacity="0.16" stroke="#fbbf24" strokeWidth="1.8" />
            <circle cx="144" cy="118" r="24" fill="#f43f5e" fillOpacity="0.32" stroke="#fb7185" strokeWidth="2" />
            <text x="144" y="122" textAnchor="middle" fill="#fff" fontSize="8.8" fontWeight="800">Curta</text>
            <text x="144" y="84" textAnchor="middle" fill="#fde68a" fontSize="8.8" fontWeight="700">Média</text>
            <text x="144" y="60" textAnchor="middle" fill="#7dd3fc" fontSize="8.8" fontWeight="700">Longa</text>

            {/* Vetor de Torque / Desequilíbrio à direita */}
            <g transform="translate(342, 126)">
              <line x1="-54" y1="42" x2="54" y2="42" stroke="#475569" strokeWidth="2.5" />
              <g transform={`rotate(${14 + contract * 22}, 0, 42)`}>
                <line x1="0" y1="42" x2="0" y2="-36" stroke="#c4b5fd" strokeWidth="5" strokeLinecap="round" />
                <circle cx="0" cy="-46" r="10" fill="#8b5cf6" stroke="#ddd6fe" strokeWidth="2" />
              </g>
              <path d="M-36 -18 Q0 -34 38 -16" fill="none" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
              <text x="0" y="-44" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontWeight="700">Kuzushi (Torque)</text>
              <text x="0" y="66" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">Desloca o CG fora da base</text>
            </g>
          </svg>
        );

      case "ritmo-espaco": {
        const beatIdx = Math.floor(p * 4) % 4;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Compasso rítmico 4/4 e Níveis Espaciais da Cinesfera de Laban">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#f9a8d4" fontSize="11.2" fontWeight="700">
              Pulso Rítmico (Compasso 4/4) &amp; Níveis Espaciais da Cinesfera (Laban)
            </text>
            {/* Metrônomo visual de 4 tempos à esquerda */}
            {[0, 1, 2, 3].map((b) => {
              const lit = playing ? b === beatIdx : b === 0;
              return (
                <g key={b} transform={`translate(${54 + b * 46}, 106)`}>
                  <circle r={b === 0 ? "18" : "14"} fill={lit ? "#f472b6" : "#1e293b"} fillOpacity={lit ? "0.75" : "0.9"} stroke="#f9a8d4" strokeWidth={lit ? "2.6" : "1.4"} />
                  <text y="4" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">{b + 1}</text>
                  <text y="34" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">{b === 0 ? "Forte" : "Fraco"}</text>
                </g>
              );
            })}
            {/* Cinesfera com 3 níveis espaciais à direita */}
            <circle cx="348" cy="116" r="66" fill="#8b5cf6" fillOpacity="0.12" stroke="#a78bfa" strokeWidth="1.8" strokeDasharray="5 3" />
            <line x1="286" y1="84" x2="410" y2="84" stroke="#fde047" strokeWidth="1.6" strokeDasharray="3 3" />
            <line x1="282" y1="118" x2="414" y2="118" stroke="#34d399" strokeWidth="1.6" strokeDasharray="3 3" />
            <line x1="292" y1="152" x2="404" y2="152" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="3 3" />
            <circle cx="348" cy={118 + wave * 34} r="8" fill="#fde047" />
            <text x="348" y="76" textAnchor="middle" fill="#fde68a" fontSize="9.2" fontWeight="700">Nível Alto (saltos)</text>
            <text x="348" y="112" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="700">Nível Médio (em pé)</text>
            <text x="348" y="168" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="700">Nível Baixo (solo)</text>
            <text x="230" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.6">
              Tempo (pulso/andamento) + Espaço (níveis) + Fluência = Movimento Expressivo
            </text>
          </svg>
        );
      }

      case "postura-saude":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Comparação postural: Coluna Neutra 5kg vs Pescoço de Texto 20kg">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Ergonomia da Coluna: Alinhamento Neutro (~5 kg) × Inclinação 45° (&gt; 20 kg)
            </text>
            {/* Esquerda: Coluna Neutra em S suave */}
            <g transform="translate(122, 46)">
              <circle cx="0" cy="14" r="14" fill="#10b981" fillOpacity="0.32" stroke="#34d399" strokeWidth="2.2" />
              <path d="M0 28 C4 48 -10 74 -4 102 C2 122 -2 134 0 144" fill="none" stroke="#34d399" strokeWidth="6" strokeLinecap="round" />
              <line x1="0" y1="0" x2="0" y2="148" stroke="#6ee7b7" strokeDasharray="3 3" opacity="0.6" />
              <text y="166" textAnchor="middle" fill="#6ee7b7" fontSize="10.2" fontWeight="700">Neutra (0° · ~5 kg)</text>
            </g>
            {/* Direita: Pescoço de texto (cabeça inclinada 45°) */}
            <g transform="translate(328, 46)">
              <circle cx={26 + contract * 10} cy={22 + contract * 4} r="14" fill="#f43f5e" fillOpacity="0.38" stroke="#fb7185" strokeWidth="2.2" />
              <path d={`M${20 + contract * 8} ${34 + contract * 3} C10 58 -16 78 -8 106 C0 124 -2 134 0 144`} fill="none" stroke="#fb7185" strokeWidth="6" strokeLinecap="round" />
              <text x="58" y="42" fill="#fda4af" fontSize="10.5" fontWeight="800">&gt; 20 kg!</text>
              <text y="166" textAnchor="middle" fill="#fda4af" fontSize="10.2" fontWeight="700">Sobrecarga Cervical (45°)</text>
            </g>
          </svg>
        );

      case "jogos-cultura":
      case "corpo-identidade":
      case "esporte-midia":
      case "inclusao-adaptacao": {
        const palette = ["#f59e0b", "#38bdf8", "#34d399"];
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label={spec.title}>
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              {spec.title.slice(0, 62)}
            </text>
            {/* Diagrama em tríade conectada circular (orgânico, nunca caixas 1-2-3!) */}
            <circle cx="230" cy="118" r="56" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="6 4" />
            {[
              { cx: 230, cy: 62, col: palette[0] },
              { cx: 136, cy: 152, col: palette[1] },
              { cx: 324, cy: 152, col: palette[2] },
            ].map((node, idx) => {
              const item = spec.items[idx];
              if (!item) return null;
              const sel = idx === activeIdx;
              const bob = playing ? Math.sin(p * Math.PI * 2 + idx * 2.1) * 4 : 0;
              return (
                <g
                  key={item.label}
                  transform={`translate(${node.cx}, ${node.cy + bob})`}
                  onClick={() => setActiveIdx(idx)}
                  style={{ cursor: "pointer" }}
                >
                  <circle r={sel ? "32" : "26"} fill={node.col} fillOpacity={sel ? "0.34" : "0.16"} stroke={node.col} strokeWidth={sel ? "2.6" : "1.6"} />
                  <circle r="6" fill={node.col} />
                  <text y="44" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">
                    {item.label}
                  </text>
                </g>
              );
            })}
            <circle cx={230 + Math.cos(p * Math.PI * 2) * 56} cy={118 + Math.sin(p * Math.PI * 2) * 56} r="4.5" fill="#fde047" />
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
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-amber-400/45 bg-amber-500/15 px-3.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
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
              aria-pressed={muscleMode === m}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                muscleMode === m
                  ? "border-rose-400/65 bg-rose-500/20 text-rose-100"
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
            aria-pressed={idx === activeIdx}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === activeIdx
                ? "border-amber-400/65 bg-amber-500/20 text-amber-100"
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
