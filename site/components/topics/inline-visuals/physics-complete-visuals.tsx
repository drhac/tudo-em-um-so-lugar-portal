"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { Pause, Play, Zap } from "lucide-react";
import { cubicBezierPoint, useSmoothPhase } from "./use-smooth-animation";

export type PhysStructId =
  | "energia"
  | "colisoes"
  | "hidrostatica"
  | "gravitacao"
  | "calor"
  | "eletrostatica"
  | "magnetismo"
  | "luz-prisma";

type PhysSpec = {
  tag: string;
  title: string;
  subtitle: string;
  parts: Array<{ label: string; detail: string }>;
};

const PHYS_SPECS: Record<PhysStructId, PhysSpec> = {
  energia: {
    tag: "Mecânica · Conservação de Energia",
    title: "Montanha-Russa: Conversão Contínua Ep ↔ Ec (Em = Constante)",
    subtitle: "Sem atrito, toda energia potencial gravitacional (m·g·h) perdida na descida transforma-se integralmente em energia cinética (m·v²/2).",
    parts: [
      { label: "Topo (Ep máxima · Ec mínima)", detail: "Maior altura h implica máxima energia potencial gravitacional e menor velocidade." },
      { label: "Vale (Ec máxima · Ep mínima)", detail: "No ponto mais baixo, a velocidade atinge o pico porque toda Ep virou Ec." },
      { label: "Atrito / Sistemas dissipativos", detail: "Quando há atrito, parte da energia mecânica converte-se em calor (Em final < Em inicial)." },
    ],
  },
  colisoes: {
    tag: "Mecânica · Quantidade de Movimento",
    title: "Colisões 1D: Elástica (e = 1) × Inelástica (e = 0)",
    subtitle: "Em sistemas isolados, a quantidade de movimento total (Q = m·v) sempre se conserva — mas a energia cinética só se conserva na colisão elástica!",
    parts: [
      { label: "Colisão Elástica (e = 1)", detail: "Conserva Q total E energia cinética total (bolas de bilhar ideais: trocam velocidade sem deformar)." },
      { label: "Colisão Inelástica (e = 0)", detail: "Conserva Q total, mas os corpos seguem grudados após o choque com máxima perda de Ec em calor/som." },
      { label: "Teorema do Impulso (I = F·Δt = ΔQ)", detail: "Airbags e para-choques aumentam o tempo Δt do impacto para reduzir drasticamente a força média F." },
    ],
  },
  hidrostatica: {
    tag: "Estática & Hidrostática · Fluidos",
    title: "Prensa Hidráulica de Pascal (F₁/A₁ = F₂/A₂) & Empuxo de Arquimedes",
    subtitle: "A pressão aplicada a um fluido incompressível transmite-se integralmente; um corpo imerso recebe empuxo igual ao peso do fluido deslocado.",
    parts: [
      { label: "Princípio de Pascal", detail: "Força pequena no êmbolo estreito (A₁) gera força multiplicada no êmbolo largo (A₂), mantendo o trabalho igual." },
      { label: "Empuxo (E = ρ·V_sub·g)", detail: "Se ρ_corpo < ρ_líquido o corpo flutua (E = P); se ρ_corpo > ρ_líquido ele afunda." },
      { label: "Pressão Hidrostática (Stevin)", detail: "p = p_atm + ρ·g·h: depende apenas da profundidade e da densidade do líquido, não do formato do recipiente." },
    ],
  },
  gravitacao: {
    tag: "Gravitação Universal · Leis de Kepler",
    title: "Órbita Elíptica e 2ª Lei de Kepler (Lei das Áreas)",
    subtitle: "O segmento Sol-planeta varre áreas iguais em tempos iguais: velocidade máxima no periélio (mais perto) e mínima no afélio.",
    parts: [
      { label: "1ª Lei (Órbitas Elípticas)", detail: "Planetas descrevem elipses com o Sol ocupando um dos focos." },
      { label: "2ª Lei (Áreas Iguais)", detail: "No periélio a atração gravitacional é maior e o planeta acelera; no afélio desacelera." },
      { label: "3ª Lei (T² / R³ = constante)", detail: "Quanto maior o raio médio da órbita, mais longo é o período de translação." },
    ],
  },
  calor: {
    tag: "Termologia · Propagação de Calor",
    title: "Condução, Convecção e Irradiação Térmica",
    subtitle: "Calor flui espontaneamente do corpo mais quente para o mais frio por três mecanismos físicos distintos.",
    parts: [
      { label: "Condução (Sólidos / Metais)", detail: "Agitação térmica transmitida molécula a molécula sem transporte de matéria (não ocorre no vácuo)." },
      { label: "Convecção (Fluidos: ar e água)", detail: "Fluido quente menos denso sobe e fluido frio mais denso desce (ex.: brisas marítimas, geladeira, ar-condicionado)." },
      { label: "Irradiação (Ondas Infravermelhas)", detail: "Único processo que se propaga no vácuo (calor do Sol à Terra; garrafa térmica espelhada reduz irradiação)." },
    ],
  },
  eletrostatica: {
    tag: "Eletricidade · Campo Elétrico & Coulomb",
    title: "Linhas de Campo Elétrico (Carga + de Afastamento · Carga − de Aproximação)",
    subtitle: "A força eletrostática varia com o inverso do quadrado da distância (F = k·|q₁q₂|/d²).",
    parts: [
      { label: "Linhas de força (+ → −)", detail: "Saem das cargas positivas e entram nas negativas; nunca se cruzam e são mais densas onde o campo E é mais intenso." },
      { label: "Dipolo elétrico", detail: "Cargas de sinais opostos atraem-se; cargas de mesmo sinal repelem-se." },
      { label: "Blindagem eletrostática", detail: "No interior de um condutor em equilíbrio (Gaiola de Faraday), o campo elétrico é nulo." },
    ],
  },
  magnetismo: {
    tag: "Eletromagnetismo · Campo & Força",
    title: "Campo Magnético (N → S) e Regra da Mão Direita",
    subtitle: "Não existem monopolos magnéticos: ao quebrar um ímã obtêm-se sempre dois novos ímãs; correntes elétricas geram campos magnéticos circulares.",
    parts: [
      { label: "Linhas fechadas (N → S externo)", detail: "Externamente saem do polo Norte e entram no Sul; internamente fecham-se de S para N." },
      { label: "Experimento de Oersted", detail: "Corrente elétrica em fio retilíneo gera campo magnético circular (polegar na corrente I, dedos indicam B)." },
      { label: "Força Magnética (F = q·v·B·senθ)", detail: "Atua perpendicularmente à velocidade, desviando partículas carregadas sem alterar o módulo da velocidade." },
    ],
  },
  "luz-prisma": {
    tag: "Óptica Física · Refração & Dispersão",
    title: "Lei de Snell-Descartes e Dispersão da Luz Branca no Prisma",
    subtitle: "Ao mudar de meio óptico (n₁ → n₂), a velocidade e o comprimento de onda mudam mantendo a frequência constante — cada cor refrata em um ângulo!",
    parts: [
      { label: "Lei de Snell (n₁·senθ₁ = n₂·senθ₂)", detail: "Ao passar para meio mais refringente (ar → vidro), o raio aproxima-se da normal e a velocidade diminui." },
      { label: "Dispersão no Prisma", detail: "Luz violeta tem maior índice de refração (desvia mais) que a luz vermelha (desvia menos)." },
      { label: "Reflexão Interna Total", detail: "Base da fibra óptica: ocorre quando a luz tenta sair de meio mais refringente acima do ângulo limite." },
    ],
  },
};

export function PhysicsCompleteVisual({
  kind,
  className = "",
}: {
  kind: PhysStructId;
  className?: string;
}): ReactNode {
  const figureRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(false); // Sempre pausado por padrão!
  const [partIdx, setPartIdx] = useState(0);
  const [collisionType, setCollisionType] = useState<"elastica" | "inelastica">("elastica");

  const { phase: p } = useSmoothPhase(playing, 4.2, figureRef);
  const spec = PHYS_SPECS[kind];
  const current = spec.parts[partIdx] ?? spec.parts[0];

  // Exact cosine rollercoaster track path so the cart NEVER drifts off the rail!
  const trackPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = 44 + u * 308;
      const y = 114 - Math.cos(u * Math.PI * 2) * 44;
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const renderSvg = (): ReactNode => {
    switch (kind) {
      case "energia": {
        // BUG FIX: Carrinho segue a curva exata e acelera fisicamente no vale (velocidade ∝ √Ec)!
        const u = p - 0.08 * Math.sin(p * Math.PI * 2); // Mais rápido no vale (p≈0.5), mais lento nos topos!
        const x = 44 + u * 308;
        const y = 114 - Math.cos(u * Math.PI * 2) * 44;
        const dydx = (Math.sin(u * Math.PI * 2) * 44 * Math.PI * 2) / 308;
        const slopeDeg = (Math.atan(dydx) * 180) / Math.PI;
        const epNorm = (158 - y) / 88;
        const ecNorm = 1 - epNorm;
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Conservação de Energia Mecânica na Montanha-Russa">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">
              Conservação de Energia Mecânica: Em = Ep + Ec = Constante
            </text>
            <path d={trackPath} fill="none" stroke="#38bdf8" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="36" y1="172" x2="364" y2="172" stroke="#334155" strokeWidth="2" />
            {/* Carrinho inclinado na tangente exata do trilho */}
            <g transform={`translate(${x}, ${y - 7}) rotate(${slopeDeg})`}>
              <rect x="-11" y="-6" width="22" height="10" rx="4" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.8" />
              <circle cx="-6" cy="5" r="2.8" fill="#e2e8f0" />
              <circle cx="6" cy="5" r="2.8" fill="#e2e8f0" />
            </g>
            {/* Medidores Ep e Ec */}
            <rect x="380" y="52" width="24" height="120" rx="6" fill="#1e293b" stroke="#475569" />
            <rect x="382" y={52 + (1 - epNorm) * 118} width="20" height={Math.max(4, epNorm * 118)} rx="4" fill="#a78bfa" />
            <text x="392" y="188" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="700">Ep</text>

            <rect x="414" y="52" width="24" height="120" rx="6" fill="#1e293b" stroke="#475569" />
            <rect x="416" y={52 + (1 - ecNorm) * 118} width="20" height={Math.max(4, ecNorm * 118)} rx="4" fill="#34d399" />
            <text x="426" y="188" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">Ec</text>

            <text x="198" y="200" textAnchor="middle" fill="#94a3b8" fontSize="10">
              No vale: Ec máxima ({Math.round(ecNorm * 100)}%) · No topo: Ep máxima ({Math.round(epNorm * 100)}%)
            </text>
          </svg>
        );
      }

      case "colisoes": {
        const hitP = 0.45;
        let ax = 82;
        let bx = 230;
        if (p < hitP) {
          ax = 82 + (p / hitP) * 118;
        } else {
          const after = (p - hitP) / (1 - hitP);
          if (collisionType === "elastica") {
            ax = 200;
            bx = 230 + after * 145;
          } else {
            ax = 200 + after * 76;
            bx = 230 + after * 76;
          }
        }
        const spark = Math.abs(p - hitP) < 0.06 ? 1 - Math.abs(p - hitP) / 0.06 : 0;
        return (
          <svg viewBox="0 0 460 216" className="h-auto w-full" role="img" aria-label={`Colisão ${collisionType} animada`}>
            <rect width="460" height="216" rx="14" fill="#080e1a" />
            <text x="230" y="26" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">
              {collisionType === "elastica"
                ? "Colisão ELÁSTICA (e = 1) · Conserva Q e Energia Cinética (Ec)"
                : "Colisão INELÁSTICA (e = 0) · Conserva Q, corpos seguem juntos"}
            </text>
            <line x1="40" y1="142" x2="420" y2="142" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            {spark > 0.05 ? (
              <circle cx="215" cy="126" r={10 + spark * 18} fill="none" stroke={collisionType === "elastica" ? "#fde047" : "#fb7185"} strokeWidth="2.4" opacity={spark} />
            ) : null}
            <circle cx={ax} cy="126" r="15" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2.2" />
            <text x={ax} y="130" textAnchor="middle" fill="#080e1a" fontSize="11" fontWeight="800">A</text>
            <circle cx={bx} cy="126" r="15" fill="#f59e0b" stroke="#fde68a" strokeWidth="2.2" />
            <text x={bx} y="130" textAnchor="middle" fill="#080e1a" fontSize="11" fontWeight="800">B</text>
            <text x="230" y="182" textAnchor="middle" fill="#a7f3d0" fontSize="10.2">
              Q_antes = m·v = Q_depois · {collisionType === "elastica" ? "Transferência total de energia (Ec preservada)" : "Velocidade final = v/2 (50% da Ec vira calor/deformação)"}
            </text>
          </svg>
        );
      }

      case "hidrostatica": {
        const push = Math.sin(p * Math.PI * 2) * 14;
        const lift = push * 0.35;
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Prensa Hidráulica de Pascal animada">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#7dd3fc" fontSize="11.2" fontWeight="700">
              Prensa Hidráulica (Pascal): Δp₁ = Δp₂ → F₁ / A₁ = F₂ / A₂
            </text>
            <path d="M96 66 L96 180 L364 180 L364 66 L268 66 L268 144 L138 144 L138 66 Z" fill="#0284c7" fillOpacity="0.34" stroke="#38bdf8" strokeWidth="2.4" />
            {/* Onda de pressão transmitida uniformemente pelo fluido */}
            <path d="M117 110 L117 162 L316 162 L316 112" fill="none" stroke="#7dd3fc" strokeWidth="2.2" strokeDasharray="5 4" strokeDashoffset={-p * 40} />
            <rect x="98" y={80 + push} width="38" height="12" rx="3" fill="#fbbf24" />
            <line x1="117" y1={54 + push} x2="117" y2={80 + push} stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
            <text x="117" y="46" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">F₁ (menor)</text>
            <rect x="270" y={86 - lift} width="92" height="14" rx="3" fill="#34d399" />
            <rect x="292" y={56 - lift} width="48" height="30" rx="6" fill="#8b5cf6" fillOpacity="0.58" stroke="#c4b5fd" strokeWidth="2" />
            <text x="316" y={75 - lift} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">F₂ ↑</text>
            <text x="117" y="202" textAnchor="middle" fill="#94a3b8" fontSize="10">Área A₁ (estreita)</text>
            <text x="316" y="202" textAnchor="middle" fill="#94a3b8" fontSize="10">Área A₂ = 3·A₁ → F₂ = 3·F₁</text>
          </svg>
        );
      }

      case "luz-prisma": {
        const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#38bdf8", "#8b5cf6"];
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Dispersão da luz branca no prisma">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#e2e8f0" fontSize="11.2" fontWeight="700">
              Refração (Lei de Snell) e Dispersão Cromática no Prisma de Vidro
            </text>
            <line x1="36" y1="140" x2="188" y2="110" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={36 + p * 152} cy={140 - p * 30} r="4.5" fill="#fef08a" />
            {/* Prisma de vidro com brilho especular */}
            <polygon points="230,42 152,176 308,176" fill="#38bdf8" fillOpacity="0.16" stroke="#bae6fd" strokeWidth="2.4" strokeLinejoin="round" />
            {/* Reta normal na face de entrada */}
            <line x1="164" y1="96" x2="212" y2="124" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
            {colors.map((col, idx) => {
              const yOut = 104 + idx * 14.5;
              const xExit = 266 + idx * 3.5;
              const yExit = 110 + idx * 6.5;
              const px = xExit + ((p + idx * 0.08) % 1) * (424 - xExit);
              const py = yExit + ((p + idx * 0.08) % 1) * (yOut - yExit);
              return (
                <g key={col}>
                  <line x1="188" y1="110" x2={xExit} y2={yExit} stroke={col} strokeWidth="2.2" opacity="0.85" />
                  <line x1={xExit} y1={yExit} x2="424" y2={yOut} stroke={col} strokeWidth="2.8" />
                  <circle cx={px} cy={py} r="2.6" fill={col} />
                </g>
              );
            })}
            <text x="92" y="106" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="600">Luz branca</text>
            <text x="394" y="96" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontWeight="700">Vermelho (menor n)</text>
            <text x="394" y="196" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="700">Violeta (maior n)</text>
          </svg>
        );
      }

      /* ============ 4 NOVAS ILUSTRAÇÕES FÍSICAS ANIMADAS (ZERO BLOCOS GENÉRICOS!) ============ */

      case "gravitacao": {
        // 2ª Lei de Kepler exata: M = E - e·sin(E) -> rápido no periélio (esquerda), lento no afélio (direita)!
        const a = 152;
        const b = 70;
        const e = 0.56;
        const cx = 230;
        const cy = 118;
        const sunX = cx - a * e;
        const M = p * Math.PI * 2;
        let E = M;
        for (let k = 0; k < 4; k++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        const px = cx + Math.cos(E) * a;
        const py = cy + Math.sin(E) * b;

        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Órbita Elíptica de Kepler e Lei das Áreas Iguais">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Leis de Kepler: Órbita Elíptica &amp; Áreas Iguais em Tempos Iguais (A₁ = A₂)
            </text>
            {/* Setores de áreas iguais A1 (periélio largo/curto) e A2 (afélio fino/longo) */}
            <path d={`M${sunX} ${cy} L92 78 A152 70 0 0 0 92 158 Z`} fill="#38bdf8" fillOpacity="0.22" stroke="#38bdf8" strokeOpacity="0.5" />
            <path d={`M${sunX} ${cy} L378 102 A152 70 0 0 1 378 134 Z`} fill="#34d399" fillOpacity="0.22" stroke="#34d399" strokeOpacity="0.5" />
            {/* Elipse orbital */}
            <ellipse cx={cx} cy={cy} rx={a} ry={b} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
            {/* Sol no foco F1 */}
            <circle cx={sunX} cy={cy} r="18" fill="#f59e0b" stroke="#fef08a" strokeWidth="3" />
            <text x={sunX} y={cy + 3.5} textAnchor="middle" fill="#080e1a" fontSize="9" fontWeight="800">Sol</text>
            {/* Vetor raio Sol → Planeta */}
            <line x1={sunX} y1={cy} x2={px} y2={py} stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="3 3" />
            {/* Planeta */}
            <circle cx={px} cy={py} r="8.5" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="2" />
            <text x="68" y="120" textAnchor="middle" fill="#7dd3fc" fontSize="9.2" fontWeight="700">Periélio (v máx)</text>
            <text x="408" y="120" textAnchor="middle" fill="#6ee7b7" fontSize="9.2" fontWeight="700">Afélio (v mín)</text>
            <text x="230" y="208" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              A₁ = A₂ em intervalos Δt iguais · 3ª Lei: T² / R³ = constante
            </text>
          </svg>
        );
      }

      case "calor":
        return (
          <svg viewBox="0 0 460 226" className="h-auto w-full" role="img" aria-label="Propagação de Calor: Condução, Convecção e Irradiação">
            <rect width="460" height="226" rx="14" fill="#080e1a" />
            <text x="230" y="22" textAnchor="middle" fill="#fde68a" fontSize="11.2" fontWeight="700">
              Propagação de Calor: Condução (Sólidos) · Convecção (Fluidos) · Irradiação (Vácuo)
            </text>
            {/* 1. Condução: Barra metálica vibrando do quente (esq) p/ frio (dir) */}
            <g transform="translate(20, 40)">
              <rect width="132" height="150" rx="12" fill="#0f172a" stroke={partIdx === 0 ? "#f97316" : "#1e293b"} strokeWidth="1.8" />
              <text x="66" y="20" textAnchor="middle" fill="#fdba74" fontSize="10" fontWeight="700">1. Condução</text>
              <rect x="16" y="64" width="100" height="24" rx="8" fill="#1e293b" stroke="#fb923c" strokeWidth="1.4" />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle
                  key={i}
                  cx={28 + i * 19 + Math.sin(p * Math.PI * 6 - i) * (4 - i * 0.6)}
                  cy="76"
                  r="5.5"
                  fill={i < 2 ? "#f97316" : i < 4 ? "#fbbf24" : "#38bdf8"}
                />
              ))}
              <text x="66" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">Molécula → Molécula</text>
              <text x="66" y="132" textAnchor="middle" fill="#94a3b8" fontSize="8.4">Sem transporte de matéria</text>
            </g>

            {/* 2. Convecção: Correntes de ar/água subindo quente e descendo frio */}
            <g transform="translate(164, 40)">
              <rect width="132" height="150" rx="12" fill="#0f172a" stroke={partIdx === 1 ? "#38bdf8" : "#1e293b"} strokeWidth="1.8" />
              <text x="66" y="20" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">2. Convecção</text>
              <path d="M44 114 C36 86 36 56 66 48" fill="none" stroke="#f43f5e" strokeWidth="3" strokeDasharray="5 3" strokeDashoffset={-p * 30} />
              <path d="M88 50 C96 78 96 108 66 116" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="5 3" strokeDashoffset={-p * 30} />
              <text x="26" y="84" fill="#fda4af" fontSize="8.4" fontWeight="700">↑ Quente</text>
              <text x="92" y="84" fill="#7dd3fc" fontSize="8.4" fontWeight="700">↓ Frio</text>
              <text x="66" y="136" textAnchor="middle" fill="#94a3b8" fontSize="8.4">Diferença de densidade</text>
            </g>

            {/* 3. Irradiação: Ondas IV cruzando o vácuo */}
            <g transform="translate(308, 40)">
              <rect width="132" height="150" rx="12" fill="#0f172a" stroke={partIdx === 2 ? "#fde047" : "#1e293b"} strokeWidth="1.8" />
              <text x="66" y="20" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">3. Irradiação</text>
              <circle cx="28" cy="78" r="14" fill="#f59e0b" />
              {[66, 78, 90].map((y) => (
                <path
                  key={y}
                  d={`M48 ${y} Q62 ${y - 6} 76 ${y} T104 ${y}`}
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="2.2"
                  strokeDasharray="6 3"
                  strokeDashoffset={-p * 30}
                />
              ))}
              <circle cx="112" cy="78" r="9" fill="#0ea5e9" />
              <text x="66" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">Ondas Infravermelhas</text>
              <text x="66" y="136" textAnchor="middle" fill="#6ee7b7" fontSize="8.4" fontWeight="700">Única no vácuo!</text>
            </g>
          </svg>
        );

      case "eletrostatica": {
        const qPt = cubicBezierPoint(p, { x: 146, y: 112 }, { x: 196, y: 50 }, { x: 264, y: 50 }, { x: 314, y: 112 });
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Linhas de campo elétrico de um dipolo +Q e -Q">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">
              Dipolo Elétrico: Linhas de Campo Saem de (+Q) e Entram em (−Q)
            </text>
            {/* Linhas de força do dipolo */}
            <path d="M146 112 C196 50 264 50 314 112" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M146 112 C196 174 264 174 314 112" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M146 112 C190 84 270 84 314 112" fill="none" stroke="#7dd3fc" strokeWidth="1.8" opacity="0.7" />
            <path d="M146 112 C190 140 270 140 314 112" fill="none" stroke="#7dd3fc" strokeWidth="1.8" opacity="0.7" />
            <line x1="146" y1="112" x2="314" y2="112" stroke="#bae6fd" strokeWidth="2.4" />
            {/* Carga de prova +q acelerando exatamente sobre a linha de campo! */}
            <circle cx={qPt.x} cy={qPt.y} r="6.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
            <text x={qPt.x} y={qPt.y - 11} textAnchor="middle" fill="#fde68a" fontSize="9.5" fontWeight="700">+q</text>

            {/* Cargas fonte +Q e -Q */}
            <circle cx="136" cy="112" r="24" fill="#ef4444" fillOpacity="0.48" stroke="#fca5a5" strokeWidth="2.6" />
            <text x="136" y="118" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800">+Q</text>
            <circle cx="324" cy="112" r="24" fill="#2563eb" fillOpacity="0.52" stroke="#93c5fd" strokeWidth="2.6" />
            <text x="324" y="118" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800">−Q</text>
            <text x="230" y="196" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              Lei de Coulomb: F = k·|q₁q₂|/d² · Campo interno nulo em condutor (Gaiola de Faraday)
            </text>
          </svg>
        );
      }

      case "magnetismo": {
        const bPt = cubicBezierPoint(p, { x: 294, y: 112 }, { x: 320, y: 36 }, { x: 140, y: 36 }, { x: 166, y: 112 });
        return (
          <svg viewBox="0 0 460 220" className="h-auto w-full" role="img" aria-label="Campo magnético fechado de um ímã em barra N para S">
            <rect width="460" height="220" rx="14" fill="#080e1a" />
            <text x="230" y="24" textAnchor="middle" fill="#bae6fd" fontSize="11.2" fontWeight="700">
              Campo Magnético (B): Linhas Fechadas · Externo N → S · Interno S → N
            </text>
            {/* Laços magnéticos fechados */}
            <path d="M294 112 C320 36 140 36 166 112" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M294 112 C320 188 140 188 166 112" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M294 112 C345 14 115 14 166 112" fill="none" stroke="#7dd3fc" strokeWidth="1.4" opacity="0.55" />
            <path d="M294 112 C345 210 115 210 166 112" fill="none" stroke="#7dd3fc" strokeWidth="1.4" opacity="0.55" />
            {/* Ímã em barra 3D-shaded (S azul | N vermelho) */}
            <rect x="166" y="92" width="64" height="40" rx="6" fill="#2563eb" stroke="#93c5fd" strokeWidth="2" />
            <rect x="230" y="92" width="64" height="40" rx="6" fill="#dc2626" stroke="#fca5a5" strokeWidth="2" />
            <text x="198" y="118" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">S</text>
            <text x="262" y="118" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">N</text>
            {/* Partícula indicando sentido externo N → S */}
            <circle cx={bPt.x} cy={bPt.y} r="5.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
            <text x="230" y="198" textAnchor="middle" fill="#94a3b8" fontSize="9.8">
              Inseparabilidade dos polos · Oersted: corrente elétrica I gera campo B circular!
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
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bae6fd]">
            <Zap size={13} aria-hidden="true" />
            {spec.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{spec.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{spec.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sky-400/45 bg-sky-500/15 px-3.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
        >
          {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {kind === "colisoes" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ["elastica", "Elástica (e = 1)"],
              ["inelastica", "Inelástica (e = 0)"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setCollisionType(m)}
              aria-pressed={collisionType === m}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                collisionType === m ? "border-sky-400/65 bg-sky-500/20 text-sky-100" : "border-white/15 bg-white/5 text-slate-300"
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
                ? "border-sky-400/65 bg-sky-500/20 text-sky-100"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {pt.label}
          </button>
        ))}
      </div>

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-sky-300">{current.label}:</strong> {current.detail}
      </figcaption>
    </figure>
  );
}
