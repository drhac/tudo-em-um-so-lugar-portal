"use client";

import { useEffect, useState, type ReactNode } from "react";
import { FlaskConical, Pause, Play } from "lucide-react";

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
  const [playing, setPlaying] = useState(false); // Sempre pausado por padrão!
  const [tick, setTick] = useState(0);
  const [partIdx, setPartIdx] = useState(0);
  const [bondMode, setBondMode] = useState<"ionica" | "covalente" | "metalica">("ionica");
  const [withCatalyst, setWithCatalyst] = useState(true);
  const [thermoMode, setThermoMode] = useState<"exo" | "endo">("exo");

  useEffect(() => {
    if (!playing) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => setTick((t) => (t + 1) % 120), 65);
    return () => window.clearInterval(id);
  }, [playing]);

  const spec = CHEM_SPECS[kind];
  const current = spec.parts[partIdx] ?? spec.parts[0];
  const p = (tick % 40) / 40;
  const wave = Math.sin(p * Math.PI * 2);

  const renderSvg = (): ReactNode => {
    if (kind === "separacao") {
      return (
        <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Aparelho de Destilação Simples animado">
          <rect width="460" height="220" rx="14" fill="#0b1220" />
          <text x="230" y="24" textAnchor="middle" fill="#a7f3d0" fontSize="11.5" fontWeight="700">
            Aparelho de Destilação (Mistura Homogênea · Diferença de Ponto de Ebulição)
          </text>
          {/* Chama / Bico de Bunsen */}
          <path d={`M95 190 Q105 ${168 + wave * 4} 115 190 Z`} fill="#f97316" />
          <path d={`M100 190 Q105 ${176 + wave * 3} 110 190 Z`} fill="#fde047" />
          {/* Balão de destilação com líquido */}
          <circle cx="105" cy="134" r="34" fill="#0284c7" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="2.2" />
          <path d="M74 142 A34 34 0 0 0 136 142 Z" fill="#0ea5e9" fillOpacity="0.55" />
          <rect x="97" y="64" width="16" height="38" fill="#0f172a" stroke="#7dd3fc" strokeWidth="2" />
          {/* Bolhas/vapor subindo */}
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={105 + (i - 1) * 5} cy={132 - ((p * 64 + i * 22) % 64)} r="3.2" fill="#e0f2fe" />
          ))}
          {/* Condensador de Liebig inclinado */}
          <line x1="113" y1="74" x2="332" y2="128" stroke="#bae6fd" strokeWidth="7" strokeLinecap="round" />
          <rect x="152" y="76" width="146" height="28" rx="10" transform="rotate(13.8 152 76)" fill="#06b6d4" fillOpacity="0.2" stroke="#22d3ee" strokeWidth="1.8" />
          {/* Gotas condensadas descendo */}
          <circle cx={125 + p * 202} cy={77 + p * 50} r="3.6" fill="#38bdf8" />
          {/* Erlenmeyer coletor */}
          <path d="M332 146 L312 190 L368 190 L348 146 Z" fill="#10b981" fillOpacity="0.22" stroke="#34d399" strokeWidth="2.2" />
          <path d="M318 178 L312 190 L368 190 L362 178 Z" fill="#34d399" fillOpacity="0.6" />
          <circle cx="340" cy={136 + ((p * 42) % 42)} r="3" fill="#6ee7b7" />
          {/* Rótulos */}
          <text x="105" y="208" textAnchor="middle" fill="#fdba74" fontSize="9.8">Balão + Aquecimento</text>
          <text x="228" y="66" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="600">Condensador (água fria)</text>
          <text x="342" y="208" textAnchor="middle" fill="#6ee7b7" fontSize="9.8">Destilado puro</text>
        </svg>
      );
    }

    if (kind === "ligacoes") {
      return (
        <svg viewBox="0 0 460 215" className="h-auto w-full" role="img" aria-label={`Ligação ${bondMode} animada`}>
          <rect width="460" height="215" rx="14" fill="#0b1220" />
          {bondMode === "ionica" ? (
            <g>
              <text x="230" y="26" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="700">
                Ligação IÔNICA · Transferência definitiva de elétron (Na → Cl → Na⁺ Cl⁻)
              </text>
              <circle cx="145" cy="116" r="40" fill="#f59e0b" fillOpacity="0.25" stroke="#fbbf24" strokeWidth="2.4" />
              <text x="145" y="121" textAnchor="middle" fill="#fef08a" fontSize="16" fontWeight="700">Na⁺</text>
              <circle cx="315" cy="116" r="46" fill="#10b981" fillOpacity="0.25" stroke="#34d399" strokeWidth="2.4" />
              <text x="315" y="121" textAnchor="middle" fill="#a7f3d0" fontSize="16" fontWeight="700">Cl⁻</text>
              {/* Elétron sendo transferido */}
              <path d="M185 96 Q230 62 270 96" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" fill="none" />
              <circle cx={185 + p * 85} cy={96 - Math.sin(p * Math.PI) * 28} r="6.5" fill="#38bdf8" />
              <text x="230" y="64" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">1 e⁻ transferido</text>
              <text x="230" y="192" textAnchor="middle" fill="#cbd5e1" fontSize="10">Atração eletrostática entre cátion (+) e ânion (−) forma sólidos cristalinos</text>
            </g>
          ) : bondMode === "covalente" ? (
            <g>
              <text x="230" y="26" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontWeight="700">
                Ligação COVALENTE · Compartilhamento de pares de elétrons (ex.: H–Cl / O₂)
              </text>
              <circle cx="186" cy="116" r="56" fill="#38bdf8" fillOpacity="0.16" stroke="#7dd3fc" strokeWidth="2.2" />
              <circle cx="274" cy="116" r="56" fill="#a78bfa" fillOpacity="0.16" stroke="#c4b5fd" strokeWidth="2.2" />
              <text x="158" y="121" textAnchor="middle" fill="#bae6fd" fontSize="15" fontWeight="700">A</text>
              <text x="302" y="121" textAnchor="middle" fill="#e9d5ff" fontSize="15" fontWeight="700">B</text>
              {/* Par compartilhado na interseção */}
              <circle cx="230" cy={104 + wave * 5} r="6" fill="#fde047" />
              <circle cx="230" cy={128 - wave * 5} r="6" fill="#fde047" />
              <text x="230" y="192" textAnchor="middle" fill="#fde68a" fontSize="10">Par eletrônico compartilhado na zona de sobreposição orbital</text>
            </g>
          ) : (
            <g>
              <text x="230" y="26" textAnchor="middle" fill="#a7f3d0" fontSize="11.5" fontWeight="700">
                Ligação METÁLICA · Cátions fixos + “Mar de Elétrons” livres
              </text>
              {[100, 165, 230, 295, 360].map((x) =>
                [84, 144].map((y) => (
                  <g key={`${x}-${y}`}>
                    <circle cx={x} cy={y} r="18" fill="#f59e0b" fillOpacity="0.3" stroke="#fbbf24" strokeWidth="2" />
                    <text x={x} y={y + 4} textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="700">M⁺</text>
                  </g>
                )),
              )}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={i} cx={65 + ((p * 330 + i * 58) % 330)} cy={62 + (i % 3) * 48 + wave * 5} r="4.5" fill="#38bdf8" />
              ))}
              <text x="230" y="196" textAnchor="middle" fill="#7dd3fc" fontSize="10">Elétrons livres deslocalizados garantem alta condutividade elétrica e térmica</text>
            </g>
          )}
        </svg>
      );
    }

    if (kind === "cinetica") {
      const peakY = withCatalyst ? 92 : 48;
      const curve = `M64 150 C140 150 175 ${peakY} 230 ${peakY} C285 ${peakY} 315 170 396 170`;
      const ballX = 64 + p * 332;
      const ballY =
        p < 0.5
          ? 150 - Math.sin(p * Math.PI) * (150 - peakY)
          : peakY + (1 - Math.sin(p * Math.PI)) * (170 - peakY);
      return (
        <svg viewBox="0 0 460 215" className="h-auto w-full" role="img" aria-label="Diagrama de Energia de Ativação com e sem Catalisador">
          <rect width="460" height="215" rx="14" fill="#0b1220" />
          <line x1="54" y1="36" x2="54" y2="188" stroke="#64748b" strokeWidth="2" />
          <line x1="54" y1="188" x2="416" y2="188" stroke="#64748b" strokeWidth="2" />
          {/* Curva fantasma sem catalisador */}
          <path d="M64 150 C140 150 175 48 230 48 C285 48 315 170 396 170" fill="none" stroke="#fb7185" strokeWidth="2" strokeDasharray="5 4" opacity="0.55" />
          {/* Curva ativa */}
          <path d={curve} fill="none" stroke={withCatalyst ? "#34d399" : "#f43f5e"} strokeWidth="3.2" />
          {/* Seta da Energia de Ativação */}
          <line x1="230" y1="150" x2="230" y2={peakY + 4} stroke="#fde047" strokeWidth="2.2" />
          <text x="242" y={(150 + peakY) / 2} fill="#fde047" fontSize="10.5" fontWeight="700">
            {withCatalyst ? "Ea menor (catalisada)" : "Ea maior (sem catalisador)"}
          </text>
          {/* ΔH fixo */}
          <line x1="64" y1="150" x2="396" y2="150" stroke="#94a3b8" strokeDasharray="3 3" opacity="0.45" />
          <line x1="382" y1="150" x2="382" y2="170" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="406" y="164" fill="#7dd3fc" fontSize="10" fontWeight="700">ΔH fixo!</text>
          {/* Partícula cruzando a barreira */}
          <circle cx={ballX} cy={ballY} r="6.5" fill="#fde047" />
          <text x="86" y="142" fill="#cbd5e1" fontSize="10" fontWeight="600">Reagentes</text>
          <text x="348" y="182" fill="#cbd5e1" fontSize="10" fontWeight="600">Produtos</text>
          <text x="230" y="24" textAnchor="middle" fill="#a7f3d0" fontSize="11.5" fontWeight="700">
            Energia de Ativação (Ea) · Catalisador reduz Ea sem alterar ΔH
          </text>
        </svg>
      );
    }

    if (kind === "termoquimica") {
      const isExo = thermoMode === "exo";
      const yR = isExo ? 76 : 152;
      const yP = isExo ? 152 : 76;
      return (
        <svg viewBox="0 0 460 215" className="h-auto w-full" role="img" aria-label={`Diagrama de Entalpia ${isExo ? "Exotérmica" : "Endotérmica"}`}>
          <rect width="460" height="215" rx="14" fill="#0b1220" />
          <text x="230" y="26" textAnchor="middle" fill={isExo ? "#fda4af" : "#7dd3fc"} fontSize="11.5" fontWeight="700">
            {isExo ? "Reação EXOTÉRMICA (ΔH < 0 · Libera calor)" : "Reação ENDOTÉRMICA (ΔH > 0 · Absorve calor)"}
          </text>
          <line x1="56" y1="42" x2="56" y2="188" stroke="#64748b" strokeWidth="2" />
          <line x1="56" y1="188" x2="412" y2="188" stroke="#64748b" strokeWidth="2" />
          <line x1="84" y1={yR} x2="188" y2={yR} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          <line x1="272" y1={yP} x2="376" y2={yP} stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
          <path d={`M188 ${yR} C215 ${yR} 215 ${yP} 272 ${yP}`} fill="none" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="2" />
          {/* Seta ΔH */}
          <line x1="230" y1={yR} x2="230" y2={yP} stroke={isExo ? "#f43f5e" : "#38bdf8"} strokeWidth="3.5" />
          <circle cx="230" cy={yR + (yP - yR) * p} r="5.5" fill={isExo ? "#fda4af" : "#bae6fd"} />
          <text x="136" y={yR - 10} textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">H(Reagentes)</text>
          <text x="324" y={yP - 10} textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700">H(Produtos)</text>
          <text x="242" y="118" fill={isExo ? "#fda4af" : "#7dd3fc"} fontSize="11" fontWeight="700">
            {isExo ? "ΔH < 0 (−calor)" : "ΔH > 0 (+calor)"}
          </text>
        </svg>
      );
    }

    // Visual estrutural interativo em blocos para os demais tópicos de Química
    const colors = ["#34d399", "#38bdf8", "#fbbf24", "#c084fc"];
    const boxW = Math.floor(404 / spec.parts.length) - 10;
    return (
      <svg viewBox="0 0 460 200" className="h-auto w-full" role="img" aria-label={spec.title}>
        <rect width="460" height="200" rx="14" fill="#0b1220" />
        <text x="230" y="28" textAnchor="middle" fill="#a7f3d0" fontSize="11.5" fontWeight="700">
          {spec.title.slice(0, 62)}
        </text>
        {spec.parts.map((pt, idx) => {
          const x = 28 + idx * (boxW + 14);
          const col = colors[idx % colors.length];
          const sel = idx === partIdx;
          const dy = playing ? Math.sin(p * Math.PI * 2 + idx * 1.1) * 4 : 0;
          return (
            <g key={pt.label} transform={`translate(0, ${dy})`} onClick={() => setPartIdx(idx)} style={{ cursor: "pointer" }}>
              <rect x={x} y="54" width={boxW} height="96" rx="12" fill={col} fillOpacity={sel ? 0.26 : 0.12} stroke={col} strokeWidth={sel ? 2.5 : 1.5} />
              <circle cx={x + boxW / 2} cy="78" r="13" fill={col} fillOpacity="0.3" stroke={col} strokeWidth="1.6" />
              <text x={x + boxW / 2} y="82" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700">{idx + 1}</text>
              <text x={x + boxW / 2} y="112" textAnchor="middle" fill="#f8fafc" fontSize="9.6" fontWeight="700">{pt.label.slice(0, 18)}</text>
              {pt.label.length > 18 ? (
                <text x={x + boxW / 2} y="126" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">{pt.label.slice(18, 36)}</text>
              ) : null}
            </g>
          );
        })}
        <text x="230" y="178" textAnchor="middle" fill="#94a3b8" fontSize="10">Clique em cada bloco para inspecionar o mecanismo químico</text>
      </svg>
    );
  };

  return (
    <figure className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border border-line-strong/80 bg-[#0b1220] p-4 shadow-card sm:p-5 ${className}`}>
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
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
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
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                bondMode === m
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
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
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              withCatalyst ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100" : "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            Com Catalisador (Ea menor)
          </button>
          <button
            type="button"
            onClick={() => setWithCatalyst(false)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              !withCatalyst ? "border-rose-400/60 bg-rose-500/20 text-rose-100" : "border-white/15 bg-white/5 text-slate-300"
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
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                thermoMode === m ? "border-sky-400/60 bg-sky-500/20 text-sky-100" : "border-white/15 bg-white/5 text-slate-300"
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
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === partIdx
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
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
