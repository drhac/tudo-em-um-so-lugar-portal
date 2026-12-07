"use client";

import { useRef, useState, type ReactNode } from "react";
import { FlaskConical, Pause, Play } from "lucide-react";
import { cubicBezierPoint, useSmoothPhase } from "./use-smooth-animation";

export type ChemStructId =
  | "separacao"
  | "ligacoes"
  | "reacoes"
  | "estequiometria"
  | "cinetica"
  | "termoquimica"
  | "funcoes-organicas"
  | "reacoes-organicas"
  | "polimeros"
  | "ambiental";

type ChemSpec = {
  tag: string;
  title: string;
  subtitle: string;
  parts: Array<{ label: string; detail: string }>;
};

const CHEM_SPECS: Record<ChemStructId, ChemSpec> = {
  separacao: {
    tag: "Química Geral · Laboratório",
    title: "Separação de Misturas: Destilação, Filtração e Decantação",
    subtitle: "Escolha o método conforme a natureza da mistura (homogênea × heterogênea) e propriedades físicas (ponto de ebulição, densidade, tamanho de partícula).",
    parts: [
      { label: "Destilação Simples / Fracionada", detail: "Separa misturas homogêneas pela diferença de ponto de ebulição: o líquido mais volátil vaporiza, condensa no condensador de Liebig e é coletado." },
      { label: "Filtração", detail: "Retém sólidos insolúveis suspensos em líquido ou gás usando filtro poroso (mistura heterogênea)." },
      { label: "Decantação (Funil de bromo)", detail: "Separa líquidos imiscíveis (ex.: água e óleo) pela diferença de densidade após repouso." },
    ],
  },
  ligacoes: {
    tag: "Química Geral · Ligações Atômicas",
    title: "Ligações Iônica (Transferência), Covalente (Compartilhamento) e Metálica",
    subtitle: "Veja como os elétrons de valência se comportam em cada tipo de ligação para atingir estabilidade.",
    parts: [
      { label: "Iônica (Metal + Ametal · NaCl)", detail: "Metal doa elétron virando cátion (+); ametal recebe virando ânion (−); forte atração eletrostática em retículo cristalino." },
      { label: "Covalente (Ametal + Ametal · H₂O)", detail: "Átomos compartilham pares de elétrons formando moléculas discretas (pode ser polar ou apolar)." },
      { label: "Metálica (Mar de Elétrons · Cu/Fe)", detail: "Cátions fixos imersos em elétrons livres deslocalizados → explica condução elétrica, brilho e maleabilidade." },
    ],
  },
  reacoes: {
    tag: "Química Geral · Transformações",
    title: "Reações Químicas: Quebra de Ligações e 4 Classificações Clássicas",
    subtitle: "Em toda reação química, átomos são conservados (Lavoisier) e reorganizados em novas moléculas.",
    parts: [
      { label: "Síntese / Adição (A + B → AB)", detail: "Duas ou mais substâncias unem-se formando um único produto (ex.: 2H₂ + O₂ → 2H₂O)." },
      { label: "Decomposição / Análise (AB → A + B)", detail: "Uma substância quebra-se em duas ou mais (ex.: eletrólise da água ou pirólise do CaCO₃)." },
      { label: "Simples Troca (A + BC → AC + B)", detail: "Substância simples mais reativa desloca outra de um composto (fila de reatividade)." },
      { label: "Dupla Troca (AB + CD → AD + CB)", detail: "Permuta de íons gerando precipitado, gás ou eletrólito fraco (como água na neutralização)." },
    ],
  },
  estequiometria: {
    tag: "Química Quantitativa · Balança Molar",
    title: "Estequiometria e Reagente Limitante (2 H₂ + O₂ → 2 H₂O)",
    subtitle: "A proporção estequiométrica em mols determina quanto produto se forma — o reagente que acaba primeiro (limitante) interrompe a reação.",
    parts: [
      { label: "Lei de Lavoisier (Massa)", detail: "A soma das massas dos reagentes consumidos é exatamente igual à massa dos produtos formados." },
      { label: "Proporção em mols (2 : 1 : 2)", detail: "2 mols de H₂ (4 g) reagem com 1 mol de O₂ (32 g) formando 2 mols de H₂O (36 g)." },
      { label: "Reagente limitante × em excesso", detail: "Se houver 4 mols de H₂ e apenas 1 mol de O₂, o O₂ é o limitante e sobram 2 mols de H₂ sem reagir." },
    ],
  },
  cinetica: {
    tag: "Físico-Química · Velocidade das Reações",
    title: "Cinética Química: Energia de Ativação (Ea) e Ação do Catalisador",
    subtitle: "O catalisador oferece um caminho alternativo de menor energia de ativação, acelerando a reação sem alterar o ΔH nem ser consumido.",
    parts: [
      { label: "Energia de Ativação (Ea)", detail: "Barreira mínima de energia cinética necessária nas colisões efetivas para atingir o complexo ativado." },
      { label: "Efeito do Catalisador", detail: "Reduz a altura da barreira (Ea menor), permitindo que muito mais moléculas reajam por segundo." },
      { label: "ΔH permanece inalterado!", detail: "Pegadinha clássica de ENEM/UFPR: catalisador NÃO muda a entalpia dos reagentes nem dos produtos." },
    ],
  },
  termoquimica: {
    tag: "Físico-Química · Entalpia (ΔH)",
    title: "Processos Exotérmicos (ΔH < 0) × Endotérmicos (ΔH > 0)",
    subtitle: "A variação de entalpia ΔH = H(produtos) − H(reagentes) revela se a reação libera calor ao ambiente ou absorve calor.",
    parts: [
      { label: "Exotérmica (ΔH < 0)", detail: "Produtos têm menor energia que reagentes; libera calor (aquece o meio — ex.: combustão, neutralização)." },
      { label: "Endotérmica (ΔH > 0)", detail: "Produtos têm maior energia que reagentes; absorve calor (esfria o meio — ex.: fotossíntese, fusão do gelo)." },
      { label: "Lei de Hess", detail: "ΔH depende apenas dos estados inicial e final, podendo ser somado por etapas intermediárias." },
    ],
  },
  "funcoes-organicas": {
    tag: "Química Orgânica · Grupos Funcionais",
    title: "Mapa Visual dos Grupos Funcionais Orgânicos",
    subtitle: "Reconheça rapidamente oxigenadas e nitrogenadas pela posição da hidroxila (−OH), carbonila (C=O), carboxila (−COOH) e nitrogênio.",
    parts: [
      { label: "Álcool (R−OH) × Fenol (Ar−OH)", detail: "Álcool tem −OH em carbono saturado (sp³); fenol tem −OH diretamente ligado ao anel aromático." },
      { label: "Aldeído (−CHO) × Cetona (R−CO−R')", detail: "Aldeído traz a carbonila na ponta da cadeia; cetona traz a carbonila entre dois carbonos." },
      { label: "Ácido Carboxílico (−COOH) & Éster (−COO−)", detail: "Ácidos têm caráter ácido; ésteres (frutas/flavorizantes) derivam da reação ácido + álcool." },
      { label: "Amina (−NH₂) × Amida (−CONH₂)", detail: "Aminas têm caráter básico (derivadas da NH₃); amidas possuem carbonila vizinha ao N (ligação peptídica!)." },
    ],
  },
  "reacoes-organicas": {
    tag: "Química Orgânica · Mecanismos",
    title: "Reações Orgânicas: Adição, Substituição, Eliminação e Esterificação",
    subtitle: "A estrutura da ligação (dupla/tripla π vs simples σ) indica qual mecanismo orgânico predomina.",
    parts: [
      { label: "Adição (Alcenos/Alcinos)", detail: "Quebra a ligação π fraca e adiciona dois átomos/grupos (ex.: hidrogenação de óleos vegetais)." },
      { label: "Substituição (Alcanos/Aromáticos)", detail: "Troca um H por halogênio, grupo nitro ou alquila preservando a aromaticidade do benzeno." },
      { label: "Eliminação (Desidratação)", detail: "Remove átomos vizinhos (ex.: H₂O de álcool) formando ligação dupla C=C." },
      { label: "Esterificação & Saponificação", detail: "Ácido + Álcool ⇌ Éster + Água; hidrólise alcalina de triglicerídeos (NaOH) produz sabão + glicerol." },
    ],
  },
  polimeros: {
    tag: "Macromoléculas · Polímeros & Bioquímica",
    title: "Polimerização (Monômero → Polímero) e Ligação Peptídica",
    subtitle: "Milhares de monômeros unem-se por adição (quebra de dupla) ou condensação (com eliminação de H₂O, como em proteínas e náilon).",
    parts: [
      { label: "Polímeros de Adição (Polietileno)", detail: "Monômeros insaturados (CH₂=CH₂) abrem a ligação π formando longas cadeias sem subprodutos." },
      { label: "Polímeros de Condensação (PET / Náilon)", detail: "Reação entre grupos funcionais diferentes liberando pequenas moléculas como H₂O." },
      { label: "Ligação Peptídica (Proteínas)", detail: "Condensação entre carboxila de um aminoácido e amina do próximo formando grupo amida + H₂O." },
    ],
  },
  ambiental: {
    tag: "Química Ambiental · Atmosfera & Água",
    title: "Chuva Ácida (SOₓ/NOₓ), Camada de Ozônio (O₃) e Efeito Estufa",
    subtitle: "Não confunda os três fenômenos clássicos de prova: cada um envolve reagentes e camadas atmosféricas diferentes!",
    parts: [
      { label: "Chuva Ácida (pH < 5,6)", detail: "Óxidos ácidos SO₂/SO₃ e NO₂ (queima de diesel/carvão) reagem com água formando H₂SO₄ e HNO₃." },
      { label: "Buraco na Camada de Ozônio (Estratosfera)", detail: "Radicais Cl• liberados por CFCs catalisam a destruição de O₃ → O₂, aumentando a radiação UV-B." },
      { label: "Efeito Estufa Intensificado (Troposfera)", detail: "CO₂, CH₄ e N₂O retêm radiação infravermelha emitida pela Terra, elevando a temperatura média global." },
    ],
  },
};

export function ChemistryCompleteVisual({
  kind,
  className = "",
}: {
  kind: ChemStructId;
  className?: string;
}): ReactNode {
  const figureRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false); // Sempre pausado por padrão!
  const [partIdx, setPartIdx] = useState(0);
  const [bondMode, setBondMode] = useState<"ionica" | "covalente" | "metalica">("ionica");
  const [withCatalyst, setWithCatalyst] = useState(true);
  const [thermoMode, setThermoMode] = useState<"exo" | "endo">("exo");

  const { phase: p } = useSmoothPhase(playing, 3.8, figureRef);
  const spec = CHEM_SPECS[kind];
  const current = spec.parts[partIdx] ?? spec.parts[0];
  const wave = Math.sin(p * Math.PI * 2);

  const renderSvg = (): ReactNode => {
    switch (kind) {
      case "separacao": {
        // Condensador alinhado exatamente no eixo (114, 74) -> (336, 130) (ângulo 14.15°)
        const dropX = 122 + p * 212;
        const dropY = 76 + p * 54;
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Aparelho de Destilação Simples animado">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="23" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Aparelho de Destilação · Diferença de Ponto de Ebulição (Contracorrente)
            </text>
            {/* Chama Bunsen */}
            <path d={`M94 192 Q105 ${168 + wave * 4} 116 192 Z`} fill="#f97316" />
            <path d={`M99 192 Q105 ${177 + wave * 3} 111 192 Z`} fill="#fde047" />
            {/* Balão de destilação */}
            <circle cx="105" cy="136" r="34" fill="#0284c7" fillOpacity="0.26" stroke="#7dd3fc" strokeWidth="2.2" />
            <path d="M74 144 A34 34 0 0 0 136 144 Z" fill="#0ea5e9" fillOpacity="0.58" />
            <rect x="97" y="64" width="16" height="40" fill="#0f172a" stroke="#7dd3fc" strokeWidth="2" />
            {/* Bolhas de vapor subindo */}
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={105 + (i - 1) * 4.5} cy={134 - ((p * 66 + i * 22) % 66)} r="3.2" fill="#e0f2fe" />
            ))}
            {/* Tubo interno + Jaqueta de Liebig perfeitamente alinhada */}
            <g transform="translate(114, 74) rotate(14.15)">
              <rect x="34" y="-14" width="154" height="28" rx="11" fill="#06b6d4" fillOpacity="0.22" stroke="#22d3ee" strokeWidth="1.8" />
              <line x1="0" y1="0" x2="226" y2="0" stroke="#bae6fd" strokeWidth="6.5" strokeLinecap="round" />
              {/* Fluxo contracorrente de água fria (entra embaixo, sai em cima!) */}
              <path d="M174 8 L48 8" stroke="#67e8f9" strokeWidth="1.5" strokeDasharray="4 3" strokeDashoffset={p * 28} />
            </g>
            {/* Gota condensada percorrendo exatamente o eixo do tubo */}
            <circle cx={dropX} cy={dropY} r="3.6" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="0.9" />
            {/* Erlenmeyer coletor */}
            <path d="M332 148 L312 192 L368 192 L348 148 Z" fill="#10b981" fillOpacity="0.24" stroke="#34d399" strokeWidth="2.2" />
            <path d="M318 180 L312 192 L368 192 L362 180 Z" fill="#34d399" fillOpacity="0.62" />
            <circle cx="340" cy={136 + ((p * 44) % 44)} r="3.2" fill="#6ee7b7" />
            <text x="105" y="212" textAnchor="middle" fill="#fdba74" fontSize="9.8">Balão + Aquecimento</text>
            <text x="232" y="62" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="600">Condensador de Liebig (água fria ←)</text>
            <text x="342" y="212" textAnchor="middle" fill="#6ee7b7" fontSize="9.8">Destilado puro</text>
          </svg>
        );
      }

      case "ligacoes":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label={`Ligação ${bondMode} animada`}>
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            {bondMode === "ionica" ? (
              <g>
                <text x="230" y="26" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
                  Ligação IÔNICA · Transferência definitiva de elétron (Na → Cl → Na⁺ Cl⁻)
                </text>
                <circle cx="145" cy="118" r="40" fill="#f59e0b" fillOpacity="0.28" stroke="#fbbf24" strokeWidth="2.4" />
                <text x="145" y="123" textAnchor="middle" fill="#fef08a" fontSize="16" fontWeight="700">Na⁺</text>
                <circle cx="315" cy="118" r="46" fill="#10b981" fillOpacity="0.28" stroke="#34d399" strokeWidth="2.4" />
                <text x="315" y="123" textAnchor="middle" fill="#a7f3d0" fontSize="16" fontWeight="700">Cl⁻</text>
                <path d="M185 96 Q230 58 272 96" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                <circle cx={185 + p * 87} cy={96 - Math.sin(p * Math.PI) * 28} r="6.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" />
                <text x="230" y="60" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">1 e⁻ transferido</text>
                <text x="230" y="196" textAnchor="middle" fill="#cbd5e1" fontSize="10">Atração eletrostática entre cátion (+) e ânion (−) forma cristais iônicos</text>
              </g>
            ) : bondMode === "covalente" ? (
              <g>
                <text x="230" y="26" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">
                  Ligação COVALENTE · Compartilhamento de pares de elétrons (Ametal + Ametal)
                </text>
                <circle cx="186" cy="118" r="56" fill="#38bdf8" fillOpacity="0.18" stroke="#7dd3fc" strokeWidth="2.2" />
                <circle cx="274" cy="118" r="56" fill="#a78bfa" fillOpacity="0.18" stroke="#c4b5fd" strokeWidth="2.2" />
                <text x="158" y="123" textAnchor="middle" fill="#bae6fd" fontSize="15" fontWeight="700">A</text>
                <text x="302" y="123" textAnchor="middle" fill="#e9d5ff" fontSize="15" fontWeight="700">B</text>
                <circle cx="230" cy={106 + wave * 6} r="6" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
                <circle cx="230" cy={130 - wave * 6} r="6" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
                <text x="230" y="196" textAnchor="middle" fill="#fde68a" fontSize="10">Par eletrônico compartilhado na zona de sobreposição orbital</text>
              </g>
            ) : (
              <g>
                <text x="230" y="26" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
                  Ligação METÁLICA · Cátions fixos + “Mar de Elétrons” livres
                </text>
                {[100, 165, 230, 295, 360].map((x) =>
                  [86, 146].map((y) => (
                    <g key={`${x}-${y}`}>
                      <circle cx={x} cy={y} r="18" fill="#f59e0b" fillOpacity="0.32" stroke="#fbbf24" strokeWidth="2" />
                      <text x={x} y={y + 4} textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="700">M⁺</text>
                    </g>
                  )),
                )}
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <circle key={i} cx={65 + ((p * 330 + i * 58) % 330)} cy={64 + (i % 3) * 48 + wave * 5} r="4.5" fill="#38bdf8" />
                ))}
                <text x="230" y="198" textAnchor="middle" fill="#7dd3fc" fontSize="10">Elétrons livres deslocalizados explicam alta condutividade elétrica e maleabilidade</text>
              </g>
            )}
          </svg>
        );

      case "cinetica": {
        // BUG FIX: Partícula avaliada EXATAMENTE pelas duas curvas cúbicas de Bézier do gráfico!
        const peakY = withCatalyst ? 94 : 48;
        const curve = `M64 150 C140 150 175 ${peakY} 230 ${peakY} C285 ${peakY} 315 170 396 170`;
        const pt =
          p < 0.5
            ? cubicBezierPoint(p * 2, { x: 64, y: 150 }, { x: 140, y: 150 }, { x: 175, y: peakY }, { x: 230, y: peakY })
            : cubicBezierPoint((p - 0.5) * 2, { x: 230, y: peakY }, { x: 285, y: peakY }, { x: 315, y: 170 }, { x: 396, y: 170 });

        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Diagrama de Energia de Ativação com e sem Catalisador">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <line x1="54" y1="36" x2="54" y2="190" stroke="#64748b" strokeWidth="2" />
            <line x1="54" y1="190" x2="416" y2="190" stroke="#64748b" strokeWidth="2" />
            <path d="M64 150 C140 150 175 48 230 48 C285 48 315 170 396 170" fill="none" stroke="#fb7185" strokeWidth="2" strokeDasharray="5 4" opacity="0.5" />
            <path d={curve} fill="none" stroke={withCatalyst ? "#34d399" : "#f43f5e"} strokeWidth="3.4" strokeLinecap="round" />
            <line x1="230" y1="150" x2="230" y2={peakY + 4} stroke="#fde047" strokeWidth="2.2" />
            <text x="242" y={(150 + peakY) / 2 + 4} fill="#fde047" fontSize="10.2" fontWeight="700">
              {withCatalyst ? "Ea menor (catalisada)" : "Ea maior (sem catalisador)"}
            </text>
            <line x1="64" y1="150" x2="396" y2="150" stroke="#94a3b8" strokeDasharray="3 3" opacity="0.45" />
            <line x1="382" y1="150" x2="382" y2="170" stroke="#38bdf8" strokeWidth="2.6" />
            <text x="412" y="164" textAnchor="middle" fill="#7dd3fc" fontSize="9.8" fontWeight="700">ΔH fixo!</text>
            <circle cx={pt.x} cy={pt.y} r="6.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.4" />
            <text x="86" y="142" fill="#cbd5e1" fontSize="10" fontWeight="600">Reagentes</text>
            <text x="348" y="184" fill="#cbd5e1" fontSize="10" fontWeight="600">Produtos</text>
            <text x="230" y="23" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Energia de Ativação (Ea) · Catalisador reduz Ea sem alterar ΔH
            </text>
          </svg>
        );
      }

      case "termoquimica": {
        const isExo = thermoMode === "exo";
        const yR = isExo ? 76 : 154;
        const yP = isExo ? 154 : 76;
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label={`Diagrama de Entalpia ${isExo ? "Exotérmica" : "Endotérmica"}`}>
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="25" textAnchor="middle" fill={isExo ? "#fda4af" : "#7dd3fc"} fontSize="11.2" fontWeight="700">
              {isExo ? "Reação EXOTÉRMICA (ΔH < 0 · Libera calor)" : "Reação ENDOTÉRMICA (ΔH > 0 · Absorve calor)"}
            </text>
            <line x1="56" y1="42" x2="56" y2="190" stroke="#64748b" strokeWidth="2" />
            <line x1="56" y1="190" x2="412" y2="190" stroke="#64748b" strokeWidth="2" />
            <line x1="84" y1={yR} x2="188" y2={yR} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            <line x1="272" y1={yP} x2="376" y2={yP} stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
            <path d={`M188 ${yR} C220 ${yR} 220 ${yP} 272 ${yP}`} fill="none" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="2" />
            <line x1="230" y1={yR} x2="230" y2={yP} stroke={isExo ? "#f43f5e" : "#38bdf8"} strokeWidth="3.5" />
            <circle cx="230" cy={yR + (yP - yR) * p} r="5.5" fill={isExo ? "#fda4af" : "#bae6fd"} stroke="#ffffff" strokeWidth="1" />
            <text x="136" y={yR - 10} textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">H(Reagentes)</text>
            <text x="324" y={yP - 10} textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700">H(Produtos)</text>
            <text x="244" y="120" fill={isExo ? "#fda4af" : "#7dd3fc"} fontSize="11" fontWeight="700">
              {isExo ? "ΔH < 0 (−calor)" : "ΔH > 0 (+calor)"}
            </text>
          </svg>
        );
      }

      /* ============ 6 NOVAS ILUSTRAÇÕES QUÍMICAS ORGÂNICAS (ZERO BLOCOS GENÉRICOS!) ============ */

      case "reacoes": {
        const join = Math.sin(p * Math.PI);
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Reorganização molecular nas 4 reações químicas clássicas">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              {partIdx === 0
                ? "Síntese (Adição): 2 H₂ + O₂ → 2 H₂O"
                : partIdx === 1
                  ? "Decomposição (Análise): 2 H₂O → 2 H₂ + O₂"
                  : partIdx === 2
                    ? "Simples Troca: A + BC → AC + B"
                    : "Dupla Troca: AB + CD → AD + CB"}
            </text>
            {/* Esquerda: Reagentes */}
            <circle cx={96 + join * 20} cy="112" r="22" fill="#38bdf8" fillOpacity="0.38" stroke="#7dd3fc" strokeWidth="2.4" />
            <text x={96 + join * 20} y="117" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">A</text>
            <circle cx={154 - join * 16} cy="112" r="22" fill="#f59e0b" fillOpacity="0.38" stroke="#fbbf24" strokeWidth="2.4" />
            <text x={154 - join * 16} y="117" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">B</text>
            {partIdx >= 2 ? (
              <circle cx="188" cy="112" r="18" fill="#a855f7" fillOpacity="0.38" stroke="#c4b5fd" strokeWidth="2" />
            ) : null}

            {/* Seta da reação */}
            <path d="M214 112 L254 112 M246 105 L254 112 L246 119" stroke="#34d399" strokeWidth="3" strokeLinecap="round" fill="none" />

            {/* Direita: Produtos rearranjados */}
            {partIdx === 0 ? (
              <g transform="translate(332, 112)">
                <circle cx="-18" cy="0" r="22" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" strokeWidth="2.4" />
                <circle cx="18" cy="0" r="22" fill="#f59e0b" fillOpacity="0.45" stroke="#fbbf24" strokeWidth="2.4" />
                <text x="0" y="5" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">AB</text>
              </g>
            ) : partIdx === 1 ? (
              <g>
                <circle cx={304 - join * 10} cy="112" r="20" fill="#38bdf8" fillOpacity="0.4" stroke="#7dd3fc" strokeWidth="2.2" />
                <text x={304 - join * 10} y="116" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">A</text>
                <text x="342" y="116" textAnchor="middle" fill="#94a3b8" fontSize="14">+</text>
                <circle cx={380 + join * 10} cy="112" r="20" fill="#f59e0b" fillOpacity="0.4" stroke="#fbbf24" strokeWidth="2.2" />
                <text x={380 + join * 10} y="116" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">B</text>
              </g>
            ) : (
              <g>
                <circle cx="302" cy="112" r="20" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" strokeWidth="2.2" />
                <circle cx="332" cy="112" r="18" fill="#a855f7" fillOpacity="0.45" stroke="#c4b5fd" strokeWidth="2.2" />
                <circle cx="390" cy="112" r="20" fill="#f59e0b" fillOpacity="0.45" stroke="#fbbf24" strokeWidth="2.2" />
                <text x="316" y="116" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">AC</text>
                <text x="390" y="116" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">B</text>
              </g>
            )}
            <text x="230" y="192" textAnchor="middle" fill="#cbd5e1" fontSize="10">
              Lei de Lavoisier: átomos se rearranjam em novas ligações mantendo a massa total constante
            </text>
          </svg>
        );
      }

      case "estequiometria": {
        const rock = wave * 3.5;
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Balança molar de Lavoisier: 2 H2 (4g) + O2 (32g) = 2 H2O (36g)">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Balança Molar (Lavoisier): 2 H₂ (4 g) + 1 O₂ (32 g) → 2 H₂O (36 g)
            </text>
            {/* Base e haste da balança */}
            <polygon points="230,148 214,186 246,186" fill="#475569" stroke="#94a3b8" strokeWidth="1.6" />
            <g transform={`rotate(${rock}, 230, 148)`}>
              <line x1="94" y1="148" x2="366" y2="148" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
              {/* Prato esquerdo: 2 H2 + 1 O2 = 36g */}
              <rect x="64" y="128" width="110" height="12" rx="6" fill="#38bdf8" fillOpacity="0.45" stroke="#7dd3fc" />
              {/* 2 moléculas H2 */}
              <circle cx="84" cy="108" r="9" fill="#38bdf8" /><circle cx="96" cy="108" r="9" fill="#38bdf8" />
              <circle cx="84" cy="84" r="9" fill="#38bdf8" /><circle cx="96" cy="84" r="9" fill="#38bdf8" />
              {/* 1 molécula O2 */}
              <circle cx="136" cy="100" r="14" fill="#ef4444" /><circle cx="158" cy="100" r="14" fill="#ef4444" />
              <text x="119" y="62" textAnchor="middle" fill="#bae6fd" fontSize="10.5" fontWeight="700">Reagentes = 36 g</text>

              {/* Prato direito: 2 H2O = 36g */}
              <rect x="286" y="128" width="110" height="12" rx="6" fill="#34d399" fillOpacity="0.45" stroke="#6ee7b7" />
              {[316, 366].map((cx) => (
                <g key={cx} transform={`translate(${cx}, 100)`}>
                  <circle r="13" fill="#ef4444" />
                  <circle cx="-11" cy="10" r="8" fill="#38bdf8" />
                  <circle cx="11" cy="10" r="8" fill="#38bdf8" />
                </g>
              ))}
              <text x="341" y="62" textAnchor="middle" fill="#a7f3d0" fontSize="10.5" fontWeight="700">Produtos = 36 g</text>
            </g>
            <text x="230" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              4 átomos H + 2 átomos O nos dois lados · Proporção fixa 2 : 1 : 2 em mols!
            </text>
          </svg>
        );
      }

      case "funcoes-organicas":
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Fórmulas estruturais 2D dos principais grupos funcionais orgânicos">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Estruturas Orgânicas 2D: Identifique o Grupo Funcional em Destaque
            </text>
            {/* 4 mini-quadros com fórmulas estruturais reais em linha-bastão! */}
            {/* 1. Álcool (R-OH) */}
            <g transform="translate(22, 42)" onClick={() => setPartIdx(0)} style={{ cursor: "pointer" }}>
              <rect width="98" height="132" rx="12" fill="#0f172a" stroke={partIdx === 0 ? "#34d399" : "#1e293b"} strokeWidth={partIdx === 0 ? "2.4" : "1.4"} />
              <polyline points="14,76 34,58 54,76" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="72" cy="70" r="16" fill="#10b981" fillOpacity="0.28" stroke="#34d399" />
              <text x="72" y="74" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="800">OH</text>
              <text x="49" y="108" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">Álcool / Fenol</text>
              <text x="49" y="122" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Hidroxila (−OH)</text>
            </g>
            {/* 2. Aldeído / Cetona (C=O) */}
            <g transform="translate(128, 42)" onClick={() => setPartIdx(1)} style={{ cursor: "pointer" }}>
              <rect width="98" height="132" rx="12" fill="#0f172a" stroke={partIdx === 1 ? "#38bdf8" : "#1e293b"} strokeWidth={partIdx === 1 ? "2.4" : "1.4"} />
              <polyline points="16,80 48,66 80,80" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="45" y1="66" x2="45" y2="42" stroke="#38bdf8" strokeWidth="2.4" />
              <line x1="51" y1="66" x2="51" y2="42" stroke="#38bdf8" strokeWidth="2.4" />
              <text x="48" y="36" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="800">O</text>
              <text x="49" y="108" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">Aldeído / Cetona</text>
              <text x="49" y="122" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Carbonila (C=O)</text>
            </g>
            {/* 3. Ácido Carboxílico / Éster */}
            <g transform="translate(234, 42)" onClick={() => setPartIdx(2)} style={{ cursor: "pointer" }}>
              <rect width="98" height="132" rx="12" fill="#0f172a" stroke={partIdx === 2 ? "#fbbf24" : "#1e293b"} strokeWidth={partIdx === 2 ? "2.4" : "1.4"} />
              <polyline points="14,78 44,64 72,78" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="41" y1="64" x2="41" y2="40" stroke="#fbbf24" strokeWidth="2.4" />
              <line x1="47" y1="64" x2="47" y2="40" stroke="#fbbf24" strokeWidth="2.4" />
              <text x="44" y="34" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="800">O</text>
              <text x="80" y="84" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="800">OH</text>
              <text x="49" y="108" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">Ácido / Éster</text>
              <text x="49" y="122" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Carboxila (−COOH)</text>
            </g>
            {/* 4. Amina / Amida */}
            <g transform="translate(340, 42)" onClick={() => setPartIdx(3)} style={{ cursor: "pointer" }}>
              <rect width="98" height="132" rx="12" fill="#0f172a" stroke={partIdx === 3 ? "#c084fc" : "#1e293b"} strokeWidth={partIdx === 3 ? "2.4" : "1.4"} />
              <polyline points="14,76 42,64 68,76" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="72" cy="76" r="15" fill="#8b5cf6" fillOpacity="0.32" stroke="#c084fc" />
              <text x="72" y="80" textAnchor="middle" fill="#e9d5ff" fontSize="10" fontWeight="800">NH₂</text>
              <text x="49" y="108" textAnchor="middle" fill="#d8b4fe" fontSize="10" fontWeight="700">Amina / Amida</text>
              <text x="49" y="122" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Nitrogenadas (N)</text>
            </g>
            <text x="230" y="200" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              Clique em qualquer fórmula estrutural para comparar as regras de reconhecimento
            </text>
          </svg>
        );

      case "reacoes-organicas": {
        const piOpen = Math.sin(p * Math.PI);
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Mecanismo orgânico: Quebra da ligação pi em alcenos (Adição)">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#a7f3d0" fontSize="11.2" fontWeight="700">
              Mecanismo Orgânico: Quebra da Ligação π (Dupla C=C) na Adição + H₂
            </text>
            {/* Alceno C=C */}
            <circle cx="104" cy="112" r="20" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
            <text x="104" y="117" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">C</text>
            <circle cx="182" cy="112" r="20" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
            <text x="182" y="117" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">C</text>
            {/* Ligação sigma forte + ligação pi fraca que se abre */}
            <line x1="124" y1="116" x2="162" y2="116" stroke="#cbd5e1" strokeWidth="3.5" />
            <line x1="124" y1={106 - piOpen * 10} x2="162" y2={106 - piOpen * 10} stroke="#f43f5e" strokeWidth="3.2" strokeDasharray={piOpen > 0.4 ? "4 3" : undefined} />
            <text x="143" y="88" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="700">π (quebra)</text>

            {/* Seta */}
            <path d="M214 112 L254 112 M246 105 L254 112 L246 119" stroke="#34d399" strokeWidth="3" strokeLinecap="round" fill="none" />

            {/* Alcano saturado com novos átomos adicionados */}
            <circle cx="304" cy="112" r="20" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
            <text x="304" y="117" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">C</text>
            <circle cx="382" cy="112" r="20" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
            <text x="382" y="117" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">C</text>
            <line x1="324" y1="112" x2="362" y2="112" stroke="#cbd5e1" strokeWidth="3.5" />
            <line x1="304" y1="92" x2="304" y2="66" stroke="#38bdf8" strokeWidth="2.8" />
            <circle cx="304" cy={58 + (1 - piOpen) * 6} r="11" fill="#38bdf8" />
            <text x="304" y={62 + (1 - piOpen) * 6} textAnchor="middle" fill="#080e1a" fontSize="9.5" fontWeight="800">H</text>
            <line x1="382" y1="92" x2="382" y2="66" stroke="#38bdf8" strokeWidth="2.8" />
            <circle cx="382" cy={58 + (1 - piOpen) * 6} r="11" fill="#38bdf8" />
            <text x="382" y={62 + (1 - piOpen) * 6} textAnchor="middle" fill="#080e1a" fontSize="9.5" fontWeight="800">H</text>
            <text x="230" y="192" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              Adição abre ligação dupla · Eliminação cria dupla · Substituição troca grupos em alcanos/benzeno
            </text>
          </svg>
        );
      }

      case "polimeros": {
        const link = Math.sin(p * Math.PI);
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Polimerização de monômeros em cadeia polimérica e ligação peptídica">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Polimerização: Monômeros (CH₂=CH₂) → Cadeia Polimérica [−CH₂−CH₂−]ₙ
            </text>
            {/* 4 unidades monoméricas unindo-se em cadeia */}
            {[0, 1, 2, 3].map((i) => {
              const baseX = 56 + i * 94 - link * (i - 1.5) * 14;
              return (
                <g key={i} transform={`translate(${baseX}, 108)`}>
                  <rect x="-28" y="-22" width="56" height="44" rx="14" fill="#0ea5e9" fillOpacity="0.28" stroke="#38bdf8" strokeWidth="2.2" />
                  <text y="4" textAnchor="middle" fill="#e0f2fe" fontSize="10.5" fontWeight="800">
                    {link > 0.5 ? "−C−C−" : "C=C"}
                  </text>
                </g>
              );
            })}
            {/* Ligações entre monômeros acendendo na junção */}
            {[0, 1, 2].map((i) => {
              const x1 = 84 + i * 94 - link * (i - 1.5) * 14;
              const x2 = 122 + i * 94 - link * (i - 0.5) * 14;
              return (
                <line key={i} x1={x1} y1="108" x2={x2} y2="108" stroke="#fde047" strokeWidth="4" opacity={0.25 + link * 0.75} strokeLinecap="round" />
              );
            })}
            <text x="230" y="168" textAnchor="middle" fill="#a7f3d0" fontSize="10.2" fontWeight="700">
              Condensação (PET, Náilon, Proteínas): libera H₂O na ligação peptídica (−CO−NH−)
            </text>
            <text x="230" y="196" textAnchor="middle" fill="#94a3b8" fontSize="9.6">
              Adição: quebra de duplas sem subprodutos (Polietileno, PVC, Polipropileno)
            </text>
          </svg>
        );
      }

      case "ambiental":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Química Ambiental: Chuva Ácida, Ozônio Estratosférico e Efeito Estufa">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">
              Não Confunda: Chuva Ácida · Camada de Ozônio (O₃) · Efeito Estufa (CO₂/CH₄)
            </text>
            {/* Estratosfera: Camada de Ozônio O3 bloqueando UV-B */}
            <rect x="20" y="34" width="420" height="32" rx="10" fill="#10b981" fillOpacity="0.2" stroke="#34d399" strokeWidth="1.6" />
            <text x="230" y="54" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="700">
              Estratosfera: Camada de Ozônio (O₃) absorve UV-B · Destruída por CFC (Cl•)
            </text>

            {/* Esquerda: Chuva Ácida (Troposfera) */}
            <g transform="translate(24, 82)">
              <rect width="194" height="114" rx="12" fill="#1e293b" fillOpacity="0.65" stroke="#f59e0b" strokeWidth="1.6" />
              <text x="97" y="20" textAnchor="middle" fill="#fde68a" fontSize="10.2" fontWeight="700">Chuva Ácida (pH &lt; 5,6)</text>
              <text x="97" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="9.2">SO₂ / NO₂ + H₂O → H₂SO₄ / HNO₃</text>
              {[42, 78, 114, 150].map((rx, i) => (
                <line key={rx} x1={rx} y1={56 + ((p * 34 + i * 9) % 34)} x2={rx - 4} y2={68 + ((p * 34 + i * 9) % 34)} stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
              ))}
              <text x="97" y="102" textAnchor="middle" fill="#fdba74" fontSize="8.8">Corrói monumentos e acidifica solos</text>
            </g>

            {/* Direita: Efeito Estufa Intensificado */}
            <g transform="translate(242, 82)">
              <rect width="194" height="114" rx="12" fill="#1e293b" fillOpacity="0.65" stroke="#f43f5e" strokeWidth="1.6" />
              <text x="97" y="20" textAnchor="middle" fill="#fda4af" fontSize="10.2" fontWeight="700">Efeito Estufa (CO₂ · CH₄ · N₂O)</text>
              {/* Raio IV refletindo na camada de gases estufa */}
              <path d="M38 92 L96 48 L154 92" fill="none" stroke="#f43f5e" strokeWidth="2.8" strokeDasharray="5 3" strokeDashoffset={-p * 30} />
              <text x="97" y="42" textAnchor="middle" fill="#fecdd3" fontSize="9">Retenção de Infravermelho (calor)</text>
              <text x="97" y="104" textAnchor="middle" fill="#fca5a5" fontSize="8.8">Aquecimento da Troposfera</text>
            </g>
          </svg>
        );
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
            <FlaskConical size={13} aria-hidden="true" />
            {spec.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{spec.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{spec.subtitle}</p>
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

      {kind === "ligacoes" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ["ionica", "Iônica (NaCl)"],
              ["covalente", "Covalente (Par e⁻)"],
              ["metalica", "Metálica (Mar de e⁻)"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setBondMode(m)}
              aria-pressed={bondMode === m}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                bondMode === m
                  ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {kind === "cinetica" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setWithCatalyst(true)}
            aria-pressed={withCatalyst}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              withCatalyst ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100" : "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Com Catalisador (Ea menor)
          </button>
          <button
            type="button"
            onClick={() => setWithCatalyst(false)}
            aria-pressed={!withCatalyst}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              !withCatalyst ? "border-rose-400/65 bg-rose-500/20 text-rose-100" : "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Sem Catalisador (Ea maior)
          </button>
        </div>
      ) : null}

      {kind === "termoquimica" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ["exo", "Exotérmica (ΔH < 0)"],
              ["endo", "Endotérmica (ΔH > 0)"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setThermoMode(m)}
              aria-pressed={thermoMode === m}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                thermoMode === m ? "border-sky-400/65 bg-sky-500/20 text-sky-100" : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {renderSvg()}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {spec.parts.map((pt, idx) => (
          <button
            key={pt.label}
            type="button"
            onClick={() => setPartIdx(idx)}
            aria-pressed={idx === partIdx}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === partIdx
                ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {pt.label}
          </button>
        ))}
      </div>

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-emerald-300">{current.label}:</strong> {current.detail}
      </figcaption>
    </figure>
  );
}
