"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import {
  Atom,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Droplets,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

type ChemistryVisualProps = {
  slug: string;
  className?: string;
};

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/* ============================================================================
   1. ESTRUTURA ATÔMICA: ORBITAIS QUÂNTICOS + BOHR / LINUS PAULING (Z = 1..36)
   ============================================================================ */

type OrbitalKey = "1s" | "2s" | "2px" | "2py" | "2pz" | "3s" | "3p" | "3dz2" | "3dxy";

type OrbitalSpec = {
  id: OrbitalKey;
  label: string;
  n: number;
  l: number;
  ml: string;
  shape: string;
  sublevelMax: number;
  boxes: number;
  radialNodes: number;
  angularNodes: number;
  description: string;
  hundRule: string;
};

const ORBITALS: OrbitalSpec[] = [
  {
    id: "1s",
    label: "1s",
    n: 1,
    l: 0,
    ml: "0",
    shape: "Esférica simétrica",
    sublevelMax: 2,
    boxes: 1,
    radialNodes: 0,
    angularNodes: 0,
    description:
      "Nuvem de densidade probabilística esférica sem nós radiais. É o orbital de menor energia, onde o elétron tem maior probabilidade próximo ao núcleo.",
    hundRule: "1 orbital (mₗ = 0) comporta até 2 elétrons com spins opostos (↑↓) — Princípio de Pauli.",
  },
  {
    id: "2s",
    label: "2s",
    n: 2,
    l: 0,
    ml: "0",
    shape: "Esférica com 1 nó radial",
    sublevelMax: 2,
    boxes: 1,
    radialNodes: 1,
    angularNodes: 0,
    description:
      "Simetria esférica maior que o 1s, apresentando 1 superfície esférica nodal (n − l − 1 = 1) onde a probabilidade de encontrar o elétron é zero.",
    hundRule: "Preenche-se após 1s com até 2 elétrons emparelhados (↑↓).",
  },
  {
    id: "2px",
    label: "2pₓ",
    n: 2,
    l: 1,
    ml: "−1",
    shape: "Duplo lóbulo (eixo x)",
    sublevelMax: 6,
    boxes: 3,
    radialNodes: 0,
    angularNodes: 1,
    description:
      "Dois lóbulos de fases opostas (+ e −) orientados ao longo do eixo x, separados por um plano nodal yz passando pelo núcleo.",
    hundRule: "Subnível 2p possui 3 orbitais degenerados: pela Regra de Hund, cada caixa recebe 1 elétron (↑) antes de emparelhar.",
  },
  {
    id: "2py",
    label: "2pᵧ",
    n: 2,
    l: 1,
    ml: "+1",
    shape: "Duplo lóbulo (eixo y)",
    sublevelMax: 6,
    boxes: 3,
    radialNodes: 0,
    angularNodes: 1,
    description:
      "Mesma energia do 2pₓ e 2p_z (orbitais degenerados), porém orientado ao longo do eixo y com plano nodal xz.",
    hundRule: "Os 3 orbitais p acomodam até 6 elétrons; o preenchimento maximiza spins paralelos.",
  },
  {
    id: "2pz",
    label: "2p_z",
    n: 2,
    l: 1,
    ml: "0",
    shape: "Duplo lóbulo (eixo z)",
    sublevelMax: 6,
    boxes: 3,
    radialNodes: 0,
    angularNodes: 1,
    description:
      "Orientado verticalmente no eixo z com plano nodal xy no núcleo. Fundamental na formação de ligações sigma e pi.",
    hundRule: "Com mₗ = 0, completa o trio degenerado 2p (máx. 6 elétrons no subnível).",
  },
  {
    id: "3s",
    label: "3s",
    n: 3,
    l: 0,
    ml: "0",
    shape: "Esférica com 2 nós radiais",
    sublevelMax: 2,
    boxes: 1,
    radialNodes: 2,
    angularNodes: 0,
    description:
      "Nuvem esférica de terceiro nível com 2 nós radiais concêntricos (n − l − 1 = 2), estendendo a densidade eletrônica mais longe do núcleo.",
    hundRule: "Comporta 2 elétrons com spins antiparalelos (m_s = +½ e −½).",
  },
  {
    id: "3p",
    label: "3p",
    n: 3,
    l: 1,
    ml: "−1, 0, +1",
    shape: "Duplo lóbulo com nó radial",
    sublevelMax: 6,
    boxes: 3,
    radialNodes: 1,
    angularNodes: 1,
    description:
      "Além do plano nodal central (angular), o orbital 3p possui 1 nó radial que divide cada lóbulo em uma região interna e outra externa.",
    hundRule: "Subnível com 3 caixas degeneradas: preenche-se ↑ ↑ ↑ antes de formar pares ↑↓.",
  },
  {
    id: "3dz2",
    label: "3d_z²",
    n: 3,
    l: 2,
    ml: "0",
    shape: "Duplo lóbulo + anel toroidal",
    sublevelMax: 10,
    boxes: 5,
    radialNodes: 0,
    angularNodes: 2,
    description:
      "Formato singular: dois lóbulos principais no eixo z circundados por um anel (toro) de densidade eletrônica no plano equatorial xy, com 2 superfícies cônicas nodais.",
    hundRule: "Subnível 3d possui 5 orbitais degenerados (máx. 10 elétrons). Regra de Hund garante 5 elétrons desemparelhados em d⁵.",
  },
  {
    id: "3dxy",
    label: "3dₓᵧ",
    n: 3,
    l: 2,
    ml: "−2",
    shape: "Trevo de 4 lóbulos",
    sublevelMax: 10,
    boxes: 5,
    radialNodes: 0,
    angularNodes: 2,
    description:
      "Quatro lóbulos situados entre os eixos x e y (nas bissetrizes), alternando fases + e −, com 2 planos nodais perpendiculares.",
    hundRule: "Os 5 orbitais 3d acomodam até 10 elétrons; estabilidade extra ocorre em d⁵ (semipreenchido) e d¹⁰ (completo).",
  },
];

type AtomElement = {
  z: number;
  symbol: string;
  name: string;
  neutrons: number;
  family: string;
  config: string;
  shells: number[];
  exceptionNote?: string;
};

const PAULING_SUBLEVELS: { name: string; shell: number; cap: number }[] = [
  { name: "1s", shell: 0, cap: 2 },
  { name: "2s", shell: 1, cap: 2 },
  { name: "2p", shell: 1, cap: 6 },
  { name: "3s", shell: 2, cap: 2 },
  { name: "3p", shell: 2, cap: 6 },
  { name: "4s", shell: 3, cap: 2 },
  { name: "3d", shell: 2, cap: 10 },
  { name: "4p", shell: 3, cap: 6 },
];

function toSup(n: number): string {
  const map: Record<string, string> = {
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
  };
  return String(n)
    .split("")
    .map((c) => map[c] ?? c)
    .join("");
}

function buildConfigAndShells(z: number): { config: string; shells: number[]; exceptionNote?: string } {
  if (z === 24) {
    return {
      config: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵",
      shells: [2, 8, 13, 1],
      exceptionNote: "Exceção de estabilidade: promove 1 e⁻ de 4s para 3d⁵ (subnível semipreenchido).",
    };
  }
  if (z === 29) {
    return {
      config: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d¹⁰",
      shells: [2, 8, 18, 1],
      exceptionNote: "Exceção de estabilidade: promove 1 e⁻ de 4s para 3d¹⁰ (subnível completo).",
    };
  }
  let rem = z;
  const parts: string[] = [];
  const shells = [0, 0, 0, 0];
  for (const sub of PAULING_SUBLEVELS) {
    if (rem <= 0) break;
    const take = Math.min(rem, sub.cap);
    parts.push(`${sub.name}${toSup(take)}`);
    shells[sub.shell] += take;
    rem -= take;
  }
  while (shells.length > 1 && shells[shells.length - 1] === 0) {
    shells.pop();
  }
  return { config: parts.join(" "), shells };
}

const RAW_ATOMS_36: [number, string, string, number, string][] = [
  [1, "H", "Hidrogênio", 0, "Hidrogênio (Ametal)"],
  [2, "He", "Hélio", 2, "Gás Nobre"],
  [3, "Li", "Lítio", 4, "Metal Alcalino"],
  [4, "Be", "Berílio", 5, "Alcalino-Terroso"],
  [5, "B", "Boro", 6, "Semimetal"],
  [6, "C", "Carbono", 6, "Ametal"],
  [7, "N", "Nitrogênio", 7, "Ametal"],
  [8, "O", "Oxigênio", 8, "Calcogênio"],
  [9, "F", "Flúor", 10, "Halogênio"],
  [10, "Ne", "Neônio", 10, "Gás Nobre"],
  [11, "Na", "Sódio", 12, "Metal Alcalino"],
  [12, "Mg", "Magnésio", 12, "Alcalino-Terroso"],
  [13, "Al", "Alumínio", 14, "Outro Metal"],
  [14, "Si", "Silício", 14, "Semimetal"],
  [15, "P", "Fósforo", 16, "Ametal"],
  [16, "S", "Enxofre", 16, "Calcogênio"],
  [17, "Cl", "Cloro", 18, "Halogênio"],
  [18, "Ar", "Argônio", 22, "Gás Nobre"],
  [19, "K", "Potássio", 20, "Metal Alcalino"],
  [20, "Ca", "Cálcio", 20, "Alcalino-Terroso"],
  [21, "Sc", "Escândio", 24, "Metal de Transição"],
  [22, "Ti", "Titânio", 26, "Metal de Transição"],
  [23, "V", "Vanádio", 28, "Metal de Transição"],
  [24, "Cr", "Cromo", 28, "Metal de Transição"],
  [25, "Mn", "Manganês", 30, "Metal de Transição"],
  [26, "Fe", "Ferro", 30, "Metal de Transição"],
  [27, "Co", "Cobalto", 32, "Metal de Transição"],
  [28, "Ni", "Níquel", 31, "Metal de Transição"],
  [29, "Cu", "Cobre", 35, "Metal de Transição"],
  [30, "Zn", "Zinco", 35, "Metal de Transição"],
  [31, "Ga", "Gálio", 39, "Outro Metal"],
  [32, "Ge", "Germânio", 41, "Semimetal"],
  [33, "As", "Arsênio", 42, "Semimetal"],
  [34, "Se", "Selênio", 45, "Calcogênio"],
  [35, "Br", "Bromo", 45, "Halogênio"],
  [36, "Kr", "Criptônio", 48, "Gás Nobre"],
];

const ATOMS_36: AtomElement[] = RAW_ATOMS_36.map(([z, symbol, name, neutrons, family]) => {
  const { config, shells, exceptionNote } = buildConfigAndShells(z);
  return { z, symbol, name, neutrons, family, config, shells, exceptionNote };
});

function OrbitalSvg({ orbital, uid }: { orbital: OrbitalSpec; uid: string }): ReactNode {
  const cx = 210;
  const cy = 155;

  return (
    <svg
      viewBox="0 0 420 310"
      className="h-auto w-full rounded-xl border border-line bg-deep"
      role="img"
      aria-label={`Representação probabilística do orbital quântico ${orbital.label}`}
    >
      <defs>
        <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.07)" strokeWidth="1" />
        </pattern>
        <radialGradient id={`${uid}-pos`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#0EA5E9" stopOpacity="0.45" />
          <stop offset="82%" stopColor="#0284C7" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-neg`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#8B5CF6" stopOpacity="0.45" />
          <stop offset="82%" stopColor="#6D28D9" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#6D28D9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-torus`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0" />
          <stop offset="45%" stopColor="#10B981" stopOpacity="0.45" />
          <stop offset="72%" stopColor="#34D399" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-s-ring`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
          <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.06" />
          <stop offset="84%" stopColor="#38BDF8" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="420" height="310" fill={`url(#${uid}-grid)`} />

      {/* 3D Reference Axes */}
      <g stroke="rgba(148,163,184,0.32)" strokeWidth="1" strokeDasharray="3 3">
        <line x1="46" y1={cy} x2="374" y2={cy} />
        <line x1={cx} y1="24" x2={cx} y2="286" />
        <line x1="115" y1="248" x2="305" y2="62" />
      </g>
      <g fill="#8A93A6" fontSize="11" fontFamily="var(--font-inter), sans-serif" fontWeight="600">
        <text x="380" y={cy + 4}>x</text>
        <text x={cx + 6} y="24">z</text>
        <text x="309" y="59">y</text>
      </g>

      {/* Orbital Density Clouds */}
      {orbital.id === "1s" && (
        <g>
          <circle cx={cx} cy={cy} r="74" fill={`url(#${uid}-pos)`} />
          <circle cx={cx} cy={cy} r="54" fill="none" stroke="rgba(56,189,248,0.45)" strokeWidth="1.2" strokeDasharray="4 4" />
        </g>
      )}

      {orbital.id === "2s" && (
        <g>
          <circle cx={cx} cy={cy} r="112" fill={`url(#${uid}-s-ring)`} />
          <circle cx={cx} cy={cy} r="44" fill={`url(#${uid}-pos)`} />
          <circle cx={cx} cy={cy} r="58" fill="none" stroke="#FDE68A" strokeWidth="1.4" strokeDasharray="5 4" />
          <text x={cx + 62} y={cy - 44} fill="#FDE68A" fontSize="10.5" fontWeight="600">
            1º nó radial (ψ = 0)
          </text>
        </g>
      )}

      {orbital.id === "3s" && (
        <g>
          <circle cx={cx} cy={cy} r="126" fill={`url(#${uid}-s-ring)`} />
          <circle cx={cx} cy={cy} r="84" fill={`url(#${uid}-s-ring)`} />
          <circle cx={cx} cy={cy} r="32" fill={`url(#${uid}-pos)`} />
          <circle cx={cx} cy={cy} r="42" fill="none" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="4 4" />
          <circle cx={cx} cy={cy} r="88" fill="none" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="4 4" />
          <text x={cx + 84} y={cy - 68} fill="#FDE68A" fontSize="10.5" fontWeight="600">
            2 nós radiais
          </text>
        </g>
      )}

      {orbital.id === "2px" && (
        <g>
          <ellipse cx={cx + 62} cy={cy} rx="64" ry="44" fill={`url(#${uid}-pos)`} />
          <ellipse cx={cx - 62} cy={cy} rx="64" ry="44" fill={`url(#${uid}-neg)`} />
          <line x1={cx} y1="54" x2={cx} y2="256" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="5 4" />
          <text x={cx + 58} y={cy + 4} fill="#BAE6FD" fontSize="13" fontWeight="700">+</text>
          <text x={cx - 67} y={cy + 4} fill="#DDD6FE" fontSize="14" fontWeight="700">−</text>
        </g>
      )}

      {orbital.id === "2py" && (
        <g transform={`rotate(-45 ${cx} ${cy})`}>
          <ellipse cx={cx + 62} cy={cy} rx="64" ry="42" fill={`url(#${uid}-pos)`} />
          <ellipse cx={cx - 62} cy={cy} rx="64" ry="42" fill={`url(#${uid}-neg)`} />
          <line x1={cx} y1="54" x2={cx} y2="256" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="5 4" />
        </g>
      )}

      {orbital.id === "2pz" && (
        <g>
          <ellipse cx={cx} cy={cy - 60} rx="44" ry="62" fill={`url(#${uid}-pos)`} />
          <ellipse cx={cx} cy={cy + 60} rx="44" ry="62" fill={`url(#${uid}-neg)`} />
          <line x1="90" y1={cy} x2="330" y2={cy} stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="5 4" />
          <text x={cx - 4} y={cy - 56} fill="#BAE6FD" fontSize="13" fontWeight="700">+</text>
          <text x={cx - 4} y={cy + 64} fill="#DDD6FE" fontSize="14" fontWeight="700">−</text>
        </g>
      )}

      {orbital.id === "3p" && (
        <g>
          <ellipse cx={cx + 88} cy={cy} rx="52" ry="38" fill={`url(#${uid}-pos)`} />
          <ellipse cx={cx - 88} cy={cy} rx="52" ry="38" fill={`url(#${uid}-neg)`} />
          <ellipse cx={cx + 28} cy={cy} rx="24" ry="18" fill={`url(#${uid}-neg)`} />
          <ellipse cx={cx - 28} cy={cy} rx="24" ry="18" fill={`url(#${uid}-pos)`} />
          <circle cx={cx} cy={cy} r="54" fill="none" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="4 4" />
          <line x1={cx} y1="56" x2={cx} y2="254" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="4 4" />
          <text x={cx + 58} y={cy - 44} fill="#FDE68A" fontSize="10" fontWeight="600">
            nó radial + plano nodal
          </text>
        </g>
      )}

      {orbital.id === "3dz2" && (
        <g>
          {/* Equatorial torus */}
          <ellipse cx={cx} cy={cy} rx="78" ry="26" fill={`url(#${uid}-torus)`} stroke="rgba(52,211,153,0.45)" strokeWidth="1.1" />
          <ellipse cx={cx} cy={cy} rx="30" ry="10" fill="#07080C" />
          {/* Vertical lobes */}
          <ellipse cx={cx} cy={cy - 68} rx="38" ry="58" fill={`url(#${uid}-pos)`} />
          <ellipse cx={cx} cy={cy + 68} rx="38" ry="58" fill={`url(#${uid}-pos)`} />
          <text x={cx + 82} y={cy + 4} fill="#A7F3D0" fontSize="10.5" fontWeight="600">
            anel (fase −)
          </text>
          <text x={cx - 4} y={cy - 64} fill="#BAE6FD" fontSize="12" fontWeight="700">+</text>
          <text x={cx - 4} y={cy + 72} fill="#BAE6FD" fontSize="12" fontWeight="700">+</text>
        </g>
      )}

      {orbital.id === "3dxy" && (
        <g>
          <g transform={`rotate(45 ${cx} ${cy})`}>
            <ellipse cx={cx + 64} cy={cy} rx="54" ry="30" fill={`url(#${uid}-pos)`} />
            <ellipse cx={cx - 64} cy={cy} rx="54" ry="30" fill={`url(#${uid}-pos)`} />
          </g>
          <g transform={`rotate(-45 ${cx} ${cy})`}>
            <ellipse cx={cx + 64} cy={cy} rx="54" ry="30" fill={`url(#${uid}-neg)`} />
            <ellipse cx={cx - 64} cy={cy} rx="54" ry="30" fill={`url(#${uid}-neg)`} />
          </g>
          <line x1="80" y1={cy} x2="340" y2={cy} stroke="#FDE68A" strokeWidth="1" strokeDasharray="4 4" />
          <line x1={cx} y1="36" x2={cx} y2="274" stroke="#FDE68A" strokeWidth="1" strokeDasharray="4 4" />
        </g>
      )}

      {/* Nucleus Dot */}
      <circle cx={cx} cy={cy} r="4.5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.5" />

      {/* Legend */}
      <g fontSize="10.5" fontFamily="var(--font-inter), sans-serif">
        <circle cx="24" cy="288" r="4.5" fill="#38BDF8" />
        <text x="34" y="292" fill="#A7AFBF">Fase positiva (+ψ)</text>
        <circle cx="146" cy="288" r="4.5" fill="#8B5CF6" />
        <text x="156" y="292" fill="#A7AFBF">Fase negativa (−ψ)</text>
        <line x1="274" y1="288" x2="294" y2="288" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="300" y="292" fill="#A7AFBF">Região nodal</text>
      </g>
    </svg>
  );
}

function AtomicStructureLab({ className }: { className: string }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [tab, setTab] = useState<"orbitals" | "bohr">("orbitals");
  const [orbitalId, setOrbitalId] = useState<OrbitalKey>("2px");
  const [selectedZ, setSelectedZ] = useState<number>(11);
  const [playing, setPlaying] = useState<boolean>(true);
  const [angle, setAngle] = useState<number>(0);

  const orbital = ORBITALS.find((o) => o.id === orbitalId) ?? ORBITALS[0];
  const atom = ATOMS_36[selectedZ - 1] ?? ATOMS_36[0];

  useEffect(() => {
    if (tab !== "bohr" || !playing || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setAngle((prev) => (prev + dt * 0.85) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tab, playing, reducedMotion]);

  const shellNames = ["K", "L", "M", "N"];
  const shellRadii = [38, 66, 94, 122];
  const valenceElectrons = atom.shells[atom.shells.length - 1] ?? 0;

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Laboratório Interativo de Estrutura Atômica"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
            <Atom size={14} aria-hidden="true" />
            Laboratório Quântico &amp; Atômico
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            {tab === "orbitals"
              ? "Nuvens Eletrônicas & Orbitais Quânticos"
              : "Modelo de Bohr & Distribuição de Linus Pauling"}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Modo de visualização atômica"
          className="inline-flex rounded-xl border border-line bg-surface-2 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "orbitals"}
            onClick={() => setTab("orbitals")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
              tab === "orbitals"
                ? "bg-naturezas/20 text-[#A7F3D0] ring-1 ring-naturezas/45"
                : "text-text-muted hover:text-text"
            }`}
          >
            Nuvens &amp; Orbitais Quânticos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "bohr"}
            onClick={() => setTab("bohr")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
              tab === "bohr"
                ? "bg-naturezas/20 text-[#A7F3D0] ring-1 ring-naturezas/45"
                : "text-text-muted hover:text-text"
            }`}
          >
            Átomo de Bohr &amp; Pauling
          </button>
        </div>
      </div>

      {tab === "orbitals" ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]">
          <div className="space-y-3">
            <OrbitalSvg orbital={orbital} uid={uid} />
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selecionar orbital">
              {ORBITALS.map((item) => {
                const active = item.id === orbital.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOrbitalId(item.id)}
                    aria-pressed={active}
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                      active
                        ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                        : "border-line bg-surface-2 text-text-muted hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
                  Principal (n)
                </span>
                <span className="font-mono text-sm font-bold text-text">{orbital.n}</span>
              </div>
              <div className="rounded-xl border border-humanas/30 bg-humanas/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#DDD6FE]">
                  Azimutal (l)
                </span>
                <span className="font-mono text-sm font-bold text-text">{orbital.l}</span>
              </div>
              <div className="rounded-xl border border-naturezas/30 bg-naturezas/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
                  Magnético (mₗ)
                </span>
                <span className="font-mono text-sm font-bold text-text">{orbital.ml}</span>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface-2/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">Geometria do orbital</span>
                <span className="font-semibold text-text">{orbital.shape}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">Nós (radiais / angulares)</span>
                <span className="font-mono font-semibold text-[#FDE68A]">
                  {orbital.radialNodes} radiais · {orbital.angularNodes} angulares
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">Máx. elétrons (orbital / subnível)</span>
                <span className="font-mono font-semibold text-[#BAE6FD]">
                  2 e⁻ / {orbital.sublevelMax} e⁻
                </span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-text-soft">{orbital.description}</p>

            {/* Diagrama de Caixas (Hund & Pauli) */}
            <div className="rounded-xl border border-line bg-deep/80 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                  Caixas Quânticas (Pauli &amp; Hund)
                </span>
                <span className="font-mono text-[11px] text-[#A7F3D0]">m_s = ±½</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: orbital.boxes }).map((_, i) => (
                  <div
                    key={i}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-line-strong bg-surface-2 font-mono text-sm font-bold text-[#BAE6FD]"
                  >
                    ↑↓
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-text-soft">{orbital.hundRule}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(16rem,0.88fr)]">
          <div className="space-y-3">
            <div className="relative">
              <svg
                viewBox="0 0 360 300"
                className="h-auto w-full rounded-xl border border-line bg-deep"
                role="img"
                aria-label={`Modelo de Bohr do elemento ${atom.name}, número atômico ${atom.z}`}
              >
                <defs>
                  <radialGradient id={`${uid}-nuc`} cx="40%" cy="40%" r="60%">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#059669" />
                  </radialGradient>
                </defs>

                {/* Electron Shells K, L, M, N */}
                {atom.shells.map((count, sIdx) => {
                  const r = shellRadii[sIdx] ?? 122;
                  const isValence = sIdx === atom.shells.length - 1;
                  const dir = sIdx % 2 === 0 ? 1 : -1;
                  const speed = 1 / (1 + sIdx * 0.45);
                  return (
                    <g key={shellNames[sIdx]}>
                      <circle
                        cx="180"
                        cy="150"
                        r={r}
                        fill="none"
                        stroke={isValence ? "rgba(56,189,248,0.55)" : "rgba(148,163,184,0.28)"}
                        strokeWidth={isValence ? "1.6" : "1.1"}
                        strokeDasharray={isValence ? undefined : "4 4"}
                      />
                      <text
                        x={180 + r + 5}
                        y="154"
                        fill={isValence ? "#BAE6FD" : "#8A93A6"}
                        fontSize="10"
                        fontWeight="700"
                      >
                        {shellNames[sIdx]}
                      </text>
                      {Array.from({ length: count }).map((_, eIdx) => {
                        const theta = (eIdx / count) * Math.PI * 2 + angle * dir * speed;
                        const ex = 180 + Math.cos(theta) * r;
                        const ey = 150 + Math.sin(theta) * r;
                        return (
                          <circle
                            key={eIdx}
                            cx={ex}
                            cy={ey}
                            r={isValence ? 4.4 : 3.5}
                            fill={isValence ? "#38BDF8" : "#A7F3D0"}
                            stroke="#07080C"
                            strokeWidth="1.2"
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {/* Nucleus */}
                <circle cx="180" cy="150" r="20" fill={`url(#${uid}-nuc)`} stroke="#A7F3D0" strokeWidth="1.2" />
                <text
                  x="180"
                  y="148"
                  textAnchor="middle"
                  fill="#0B0D12"
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="var(--font-inter), sans-serif"
                >
                  {atom.symbol}
                </text>
                <text
                  x="180"
                  y="160"
                  textAnchor="middle"
                  fill="#0B0D12"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  Z={atom.z}
                </text>
              </svg>

              <div className="absolute right-3 top-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  disabled={reducedMotion}
                  aria-label={playing ? "Pausar órbita" : "Animar órbita"}
                  className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-text-soft hover:text-text focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-50"
                >
                  {playing && !reducedMotion ? <Pause size={12} /> : <Play size={12} />}
                  {reducedMotion ? "Movimento reduzido" : playing ? "Pausar" : "Animar"}
                </button>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {[1, 6, 8, 11, 17, 18, 24, 26, 29, 36].map((presetZ) => {
                const el = ATOMS_36[presetZ - 1];
                const active = selectedZ === presetZ;
                return (
                  <button
                    key={presetZ}
                    type="button"
                    onClick={() => setSelectedZ(presetZ)}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                      active
                        ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                        : "border-line bg-surface-2 text-text-muted hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {el.symbol} ({presetZ})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-surface-2/85 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`${uid}-z-range`} className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
                  Número Atômico (Z)
                </label>
                <output
                  htmlFor={`${uid}-z-range`}
                  className="rounded-full border border-naturezas/40 bg-naturezas/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#A7F3D0]"
                >
                  Z = {atom.z} · {atom.name}
                </output>
              </div>
              <input
                id={`${uid}-z-range`}
                type="range"
                min={1}
                max={36}
                step={1}
                value={selectedZ}
                onChange={(e) => setSelectedZ(Number(e.target.value))}
                className="mt-2.5 h-8 w-full cursor-pointer accent-naturezas"
              />
              <div className="flex justify-between text-[11px] text-text-muted">
                <span>1 (H)</span>
                <span>18 (Ar)</span>
                <span>36 (Kr)</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
                  Prótons (p⁺)
                </span>
                <span className="font-mono text-sm font-bold text-text">{atom.z}</span>
              </div>
              <div className="rounded-xl border border-humanas/30 bg-humanas/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#DDD6FE]">
                  Nêutrons (n⁰)
                </span>
                <span className="font-mono text-sm font-bold text-text">{atom.neutrons}</span>
              </div>
              <div className="rounded-xl border border-naturezas/30 bg-naturezas/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
                  Elétrons (e⁻)
                </span>
                <span className="font-mono text-sm font-bold text-text">{atom.z}</span>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-deep/80 p-3.5 space-y-2.5">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                  Distribuição Eletrônica (Linus Pauling)
                </span>
                <p className="mt-1 font-mono text-xs font-semibold leading-relaxed text-[#BAE6FD]">
                  {atom.config}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-xs">
                <span className="text-text-muted">
                  Camadas:{" "}
                  <strong className="font-mono text-text">
                    {atom.shells.map((c, i) => `${shellNames[i]}=${c}`).join(" · ")}
                  </strong>
                </span>
                <span className="rounded-full border border-outros/40 bg-outros/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FDE68A]">
                  Valência: {valenceElectrons} e⁻
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">Família química</span>
                <span className="font-semibold text-[#A7F3D0]">{atom.family}</span>
              </div>
              {atom.exceptionNote && (
                <p className="rounded-lg border border-outros/30 bg-outros/10 px-2.5 py-1.5 text-[11px] text-[#FDE68A]">
                  {atom.exceptionNote}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================================================================
   2. TABELA PERIÓDICA INTERATIVA COMPLETA + TENDÊNCIAS PERIÓDICAS
   ============================================================================ */

type FamilyKey =
  | "alcalino"
  | "alcalino-terroso"
  | "transicao"
  | "outro-metal"
  | "semimetal"
  | "ametal"
  | "halogenio"
  | "gas-nobre"
  | "actinideo";

type PTElement = {
  z: number;
  sym: string;
  name: string;
  mass: string;
  group: number;
  period: number;
  family: FamilyKey;
  en: number | null; // Pauling electronegativity
  radius: number; // pm
  ie: number; // kJ/mol
  config: string;
  use: string;
};

const FAMILY_META: Record<FamilyKey, { label: string; cell: string; badge: string }> = {
  alcalino: {
    label: "Metais Alcalinos",
    cell: "border-rose-400/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25",
    badge: "border-rose-400/40 bg-rose-500/15 text-rose-200",
  },
  "alcalino-terroso": {
    label: "Alcalino-Terrosos",
    cell: "border-amber-400/45 bg-amber-500/15 text-[#FDE68A] hover:bg-amber-500/25",
    badge: "border-amber-400/40 bg-amber-500/15 text-[#FDE68A]",
  },
  transicao: {
    label: "Metais de Transição",
    cell: "border-sky-400/40 bg-sky-500/12 text-[#BAE6FD] hover:bg-sky-500/25",
    badge: "border-sky-400/40 bg-sky-500/15 text-[#BAE6FD]",
  },
  "outro-metal": {
    label: "Outros Metais",
    cell: "border-teal-400/40 bg-teal-500/12 text-teal-200 hover:bg-teal-500/25",
    badge: "border-teal-400/40 bg-teal-500/15 text-teal-200",
  },
  semimetal: {
    label: "Semimetais",
    cell: "border-emerald-400/45 bg-emerald-500/15 text-[#A7F3D0] hover:bg-emerald-500/25",
    badge: "border-emerald-400/40 bg-emerald-500/15 text-[#A7F3D0]",
  },
  ametal: {
    label: "Ametais",
    cell: "border-indigo-400/45 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25",
    badge: "border-indigo-400/40 bg-indigo-500/15 text-indigo-200",
  },
  halogenio: {
    label: "Halogênios",
    cell: "border-fuchsia-400/45 bg-fuchsia-500/15 text-fuchsia-200 hover:bg-fuchsia-500/25",
    badge: "border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-200",
  },
  "gas-nobre": {
    label: "Gases Nobres",
    cell: "border-violet-400/45 bg-violet-500/15 text-[#DDD6FE] hover:bg-violet-500/25",
    badge: "border-violet-400/40 bg-violet-500/15 text-[#DDD6FE]",
  },
  actinideo: {
    label: "Actinídeo",
    cell: "border-orange-400/45 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25",
    badge: "border-orange-400/40 bg-orange-500/15 text-orange-200",
  },
};

const PT_ELEMENTS: PTElement[] = [
  // Period 1
  { z: 1, sym: "H", name: "Hidrogênio", mass: "1,008", group: 1, period: 1, family: "ametal", en: 2.2, radius: 53, ie: 1312, config: "1s¹", use: "Combustível limpo, síntese de amônia (Haber-Bosch) e composição da água." },
  { z: 2, sym: "He", name: "Hélio", mass: "4,003", group: 18, period: 1, family: "gas-nobre", en: null, radius: 31, ie: 2372, config: "1s²", use: "Refrigeração criogênica de ímãs de ressonância magnética e balões." },
  // Period 2
  { z: 3, sym: "Li", name: "Lítio", mass: "6,94", group: 1, period: 2, family: "alcalino", en: 0.98, radius: 167, ie: 520, config: "[He] 2s¹", use: "Baterias recarregáveis de íon-lítio e medicamentos estabilizadores de humor." },
  { z: 4, sym: "Be", name: "Berílio", mass: "9,012", group: 2, period: 2, family: "alcalino-terroso", en: 1.57, radius: 112, ie: 900, config: "[He] 2s²", use: "Ligas aeroespaciais ultraleves e janelas de tubos de raios X." },
  { z: 5, sym: "B", name: "Boro", mass: "10,81", group: 13, period: 2, family: "semimetal", en: 2.04, radius: 87, ie: 801, config: "[He] 2s² 2p¹", use: "Vidros borossilicato (Pyrex) e semicondutores tipo-p." },
  { z: 6, sym: "C", name: "Carbono", mass: "12,011", group: 14, period: 2, family: "ametal", en: 2.55, radius: 67, ie: 1086, config: "[He] 2s² 2p²", use: "Base da química orgânica, grafite, diamante, grafeno e aço." },
  { z: 7, sym: "N", name: "Nitrogênio", mass: "14,007", group: 15, period: 2, family: "ametal", en: 3.04, radius: 56, ie: 1402, config: "[He] 2s² 2p³", use: "78% da atmosfera terrestre, fertilizantes nitrogenados e aminoácidos." },
  { z: 8, sym: "O", name: "Oxigênio", mass: "15,999", group: 16, period: 2, family: "ametal", en: 3.44, radius: 48, ie: 1314, config: "[He] 2s² 2p⁴", use: "Respiração celular, combustão e camada de ozônio (O₃)." },
  { z: 9, sym: "F", name: "Flúor", mass: "18,998", group: 17, period: 2, family: "halogenio", en: 3.98, radius: 42, ie: 1681, config: "[He] 2s² 2p⁵", use: "Elemento mais eletronegativo; prevenção de cáries (fluoreto) e Teflon." },
  { z: 10, sym: "Ne", name: "Neônio", mass: "20,180", group: 18, period: 2, family: "gas-nobre", en: null, radius: 38, ie: 2081, config: "[He] 2s² 2p⁶", use: "Letreiros luminosos de descarga elétrica e lasers He-Ne." },
  // Period 3
  { z: 11, sym: "Na", name: "Sódio", mass: "22,990", group: 1, period: 3, family: "alcalino", en: 0.93, radius: 190, ie: 496, config: "[Ne] 3s¹", use: "Sal de cozinha (NaCl), impulso nervoso (bomba Na⁺/K⁺) e lâmpadas." },
  { z: 12, sym: "Mg", name: "Magnésio", mass: "24,305", group: 2, period: 3, family: "alcalino-terroso", en: 1.31, radius: 145, ie: 738, config: "[Ne] 3s²", use: "Átomo central da clorofila, ligas metálicas leves e antiácidos." },
  { z: 13, sym: "Al", name: "Alumínio", mass: "26,982", group: 13, period: 3, family: "outro-metal", en: 1.61, radius: 118, ie: 578, config: "[Ne] 3s² 3p¹", use: "Aeronaves, embalagens recicláveis e cabos de alta tensão." },
  { z: 14, sym: "Si", name: "Silício", mass: "28,085", group: 14, period: 3, family: "semimetal", en: 1.9, radius: 111, ie: 787, config: "[Ne] 3s² 3p²", use: "Microchips, painéis solares fotovoltaicos e fibra óptica (SiO₂)." },
  { z: 15, sym: "P", name: "Fósforo", mass: "30,974", group: 15, period: 3, family: "ametal", en: 2.19, radius: 98, ie: 1012, config: "[Ne] 3s² 3p³", use: "DNA, ATP (energia celular), ossos e fertilizantes fosfatados." },
  { z: 16, sym: "S", name: "Enxofre", mass: "32,06", group: 16, period: 3, family: "ametal", en: 2.58, radius: 88, ie: 1000, config: "[Ne] 3s² 3p⁴", use: "Ácido sulfúrico (H₂SO₄), vulcanização de borracha e proteínas." },
  { z: 17, sym: "Cl", name: "Cloro", mass: "35,45", group: 17, period: 3, family: "halogenio", en: 3.16, radius: 79, ie: 1251, config: "[Ne] 3s² 3p⁵", use: "Tratamento de água potável, PVC e ácido clorídrico (HCl)." },
  { z: 18, sym: "Ar", name: "Argônio", mass: "39,948", group: 18, period: 3, family: "gas-nobre", en: null, radius: 71, ie: 1521, config: "[Ne] 3s² 3p⁶", use: "Atmosfera inerte em soldagem e lâmpadas incandescentes." },
  // Period 4
  { z: 19, sym: "K", name: "Potássio", mass: "39,098", group: 1, period: 4, family: "alcalino", en: 0.82, radius: 243, ie: 419, config: "[Ar] 4s¹", use: "Fertilizantes NPK e condução de impulsos nervosos." },
  { z: 20, sym: "Ca", name: "Cálcio", mass: "40,078", group: 2, period: 4, family: "alcalino-terroso", en: 1.0, radius: 194, ie: 590, config: "[Ar] 4s²", use: "Ossos, dentes, contração muscular e cimento (CaO/CaCO₃)." },
  { z: 21, sym: "Sc", name: "Escândio", mass: "44,956", group: 3, period: 4, family: "transicao", en: 1.36, radius: 184, ie: 633, config: "[Ar] 4s² 3d¹", use: "Ligas de alumínio-escândio de alta resistência para aviação." },
  { z: 22, sym: "Ti", name: "Titânio", mass: "47,867", group: 4, period: 4, family: "transicao", en: 1.54, radius: 176, ie: 659, config: "[Ar] 4s² 3d²", use: "Implantes médicos biocompatíveis, turbinas e pigmento branco (TiO₂)." },
  { z: 23, sym: "V", name: "Vanádio", mass: "50,942", group: 5, period: 4, family: "transicao", en: 1.63, radius: 171, ie: 651, config: "[Ar] 4s² 3d³", use: "Aços ferramenta de alta tenacidade e catalisador industrial (V₂O₅)." },
  { z: 24, sym: "Cr", name: "Cromo", mass: "51,996", group: 6, period: 4, family: "transicao", en: 1.66, radius: 166, ie: 653, config: "[Ar] 4s¹ 3d⁵", use: "Aço inoxidável (anticorrosivo) e revestimento cromado." },
  { z: 25, sym: "Mn", name: "Manganês", mass: "54,938", group: 7, period: 4, family: "transicao", en: 1.55, radius: 161, ie: 717, config: "[Ar] 4s² 3d⁵", use: "Siderurgia do aço, pilhas alcalinas (MnO₂) e enzimas." },
  { z: 26, sym: "Fe", name: "Ferro", mass: "55,845", group: 8, period: 4, family: "transicao", en: 1.83, radius: 156, ie: 763, config: "[Ar] 4s² 3d⁶", use: "Principal metal estrutural (aço) e transporte de O₂ na hemoglobina." },
  { z: 27, sym: "Co", name: "Cobalto", mass: "58,933", group: 9, period: 4, family: "transicao", en: 1.88, radius: 152, ie: 760, config: "[Ar] 4s² 3d⁷", use: "Vitamina B12, superligas magnéticas e cátodos de baterias." },
  { z: 28, sym: "Ni", name: "Níquel", mass: "58,693", group: 10, period: 4, family: "transicao", en: 1.91, radius: 149, ie: 737, config: "[Ar] 4s² 3d⁸", use: "Aço inox, moedas, baterias e catalisador de hidrogenação." },
  { z: 29, sym: "Cu", name: "Cobre", mass: "63,546", group: 11, period: 4, family: "transicao", en: 1.9, radius: 145, ie: 745, config: "[Ar] 4s¹ 3d¹⁰", use: "Fiação elétrica de altíssima condutividade, bronze e latão." },
  { z: 30, sym: "Zn", name: "Zinco", mass: "65,38", group: 12, period: 4, family: "transicao", en: 1.65, radius: 142, ie: 906, config: "[Ar] 4s² 3d¹⁰", use: "Galvanização (proteção contra ferrugem), pilhas e imunidade." },
  { z: 31, sym: "Ga", name: "Gálio", mass: "69,723", group: 13, period: 4, family: "outro-metal", en: 1.81, radius: 136, ie: 579, config: "[Ar] 4s² 3d¹⁰ 4p¹", use: "LEDs, semicondutores GaAs e metal que derrete na mão (29,8 °C)." },
  { z: 32, sym: "Ge", name: "Germânio", mass: "72,63", group: 14, period: 4, family: "semimetal", en: 2.01, radius: 125, ie: 762, config: "[Ar] 4s² 3d¹⁰ 4p²", use: "Fibra óptica, lentes infravermelhas e transistores históricos." },
  { z: 33, sym: "As", name: "Arsênio", mass: "74,922", group: 15, period: 4, family: "semimetal", en: 2.18, radius: 114, ie: 947, config: "[Ar] 4s² 3d¹⁰ 4p³", use: "Dopante em semicondutores (GaAs) e ligas de chumbo." },
  { z: 34, sym: "Se", name: "Selênio", mass: "78,971", group: 16, period: 4, family: "ametal", en: 2.55, radius: 103, ie: 941, config: "[Ar] 4s² 3d¹⁰ 4p⁴", use: "Fotocélulas, xampus anticaspa e enzimas antioxidantes." },
  { z: 35, sym: "Br", name: "Bromo", mass: "79,904", group: 17, period: 4, family: "halogenio", en: 2.96, radius: 94, ie: 1140, config: "[Ar] 4s² 3d¹⁰ 4p⁵", use: "Único ametal líquido à temperatura ambiente; retardantes de chama." },
  { z: 36, sym: "Kr", name: "Criptônio", mass: "83,798", group: 18, period: 4, family: "gas-nobre", en: 3.0, radius: 88, ie: 1351, config: "[Ar] 4s² 3d¹⁰ 4p⁶", use: "Lâmpadas de flash fotográfico de alta intensidade e lasers." },
  // Period 5
  { z: 37, sym: "Rb", name: "Rubídio", mass: "85,468", group: 1, period: 5, family: "alcalino", en: 0.82, radius: 265, ie: 403, config: "[Kr] 5s¹", use: "Relógios atômicos de precisão e células fotoelétricas." },
  { z: 38, sym: "Sr", name: "Estrôncio", mass: "87,62", group: 2, period: 5, family: "alcalino-terroso", en: 0.95, radius: 219, ie: 549, config: "[Kr] 5s²", use: "Chama vermelho-carmim em fogos de artifício e ímãs de ferrita." },
  { z: 39, sym: "Y", name: "Ítrio", mass: "88,906", group: 3, period: 5, family: "transicao", en: 1.22, radius: 212, ie: 600, config: "[Kr] 5s² 4d¹", use: "Lasers Nd:YAG, LEDs brancos e supercondutores cerâmicos." },
  { z: 40, sym: "Zr", name: "Zircônio", mass: "91,224", group: 4, period: 5, family: "transicao", en: 1.33, radius: 206, ie: 640, config: "[Kr] 5s² 4d²", use: "Revestimento de reatores nucleares e próteses dentárias de zircônia." },
  { z: 41, sym: "Nb", name: "Nióbio", mass: "92,906", group: 5, period: 5, family: "transicao", en: 1.6, radius: 198, ie: 652, config: "[Kr] 5s¹ 4d⁴", use: "Superligas aeroespaciais e aços ultrarresistentes (Brasil lidera reservas)." },
  { z: 42, sym: "Mo", name: "Molibdênio", mass: "95,95", group: 6, period: 5, family: "transicao", en: 2.16, radius: 190, ie: 684, config: "[Kr] 5s¹ 4d⁵", use: "Aços para altas temperaturas e cofator da enzima nitrogenase." },
  { z: 43, sym: "Tc", name: "Tecnécio", mass: "(98)", group: 7, period: 5, family: "transicao", en: 1.9, radius: 183, ie: 702, config: "[Kr] 5s² 4d⁵", use: "Primeiro elemento sintético; cintilografia em medicina nuclear (Tc-99m)." },
  { z: 44, sym: "Ru", name: "Rutênio", mass: "101,07", group: 8, period: 5, family: "transicao", en: 2.2, radius: 178, ie: 710, config: "[Kr] 5s¹ 4d⁷", use: "Catalisadores químicos e contatos elétricos resistentes ao desgaste." },
  { z: 45, sym: "Rh", name: "Ródio", mass: "102,91", group: 9, period: 5, family: "transicao", en: 2.28, radius: 173, ie: 720, config: "[Kr] 5s¹ 4d⁸", use: "Catalisadores automotivos (reduz NOₓ) e banho de joias." },
  { z: 46, sym: "Pd", name: "Paládio", mass: "106,42", group: 10, period: 5, family: "transicao", en: 2.2, radius: 169, ie: 804, config: "[Kr] 4d¹⁰", use: "Catalisadores automotivos e purificação de gás hidrogênio." },
  { z: 47, sym: "Ag", name: "Prata", mass: "107,87", group: 11, period: 5, family: "transicao", en: 1.93, radius: 165, ie: 731, config: "[Kr] 5s¹ 4d¹⁰", use: "Maior condutividade elétrica e térmica entre todos os metais." },
  { z: 48, sym: "Cd", name: "Cádmio", mass: "112,41", group: 12, period: 5, family: "transicao", en: 1.69, radius: 161, ie: 868, config: "[Kr] 5s² 4d¹⁰", use: "Baterias Ni-Cd, pigmentos e barras de controle nuclear." },
  { z: 49, sym: "In", name: "Índio", mass: "114,82", group: 13, period: 5, family: "outro-metal", en: 1.78, radius: 156, ie: 558, config: "[Kr] 5s² 4d¹⁰ 5p¹", use: "Telas sensíveis ao toque (óxido de índio-estanho — ITO)." },
  { z: 50, sym: "Sn", name: "Estanho", mass: "118,71", group: 14, period: 5, family: "outro-metal", en: 1.96, radius: 145, ie: 709, config: "[Kr] 5s² 4d¹⁰ 5p²", use: "Solda eletrônica, folha de flandres e liga de bronze (Cu + Sn)." },
  { z: 51, sym: "Sb", name: "Antimônio", mass: "121,76", group: 15, period: 5, family: "semimetal", en: 2.05, radius: 133, ie: 834, config: "[Kr] 5s² 4d¹⁰ 5p³", use: "Retardantes de chama e endurecedor de ligas de chumbo." },
  { z: 52, sym: "Te", name: "Telúrio", mass: "127,60", group: 16, period: 5, family: "semimetal", en: 2.1, radius: 123, ie: 869, config: "[Kr] 5s² 4d¹⁰ 5p⁴", use: "Painéis solares de telureto de cádmio (CdTe) e termoeletricidade." },
  { z: 53, sym: "I", name: "Iodo", mass: "126,90", group: 17, period: 5, family: "halogenio", en: 2.66, radius: 115, ie: 1008, config: "[Kr] 5s² 4d¹⁰ 5p⁵", use: "Hormônios da tireoide, sal iodado e antissépticos." },
  { z: 54, sym: "Xe", name: "Xenônio", mass: "131,29", group: 18, period: 5, family: "gas-nobre", en: 2.6, radius: 108, ie: 1170, config: "[Kr] 5s² 4d¹⁰ 5p⁶", use: "Propulsores iônicos de satélites e faróis automotivos." },
  // Period 6 & 7 Highlights
  { z: 55, sym: "Cs", name: "Césio", mass: "132,91", group: 1, period: 6, family: "alcalino", en: 0.79, radius: 298, ie: 376, config: "[Xe] 6s¹", use: "Padrão internacional do segundo (relógio atômico de Cs-133)." },
  { z: 56, sym: "Ba", name: "Bário", mass: "137,33", group: 2, period: 6, family: "alcalino-terroso", en: 0.89, radius: 253, ie: 503, config: "[Xe] 6s²", use: "Contraste radiográfico digestivo (BaSO₄ insolúvel) e chama verde." },
  { z: 79, sym: "Au", name: "Ouro", mass: "196,97", group: 11, period: 6, family: "transicao", en: 2.54, radius: 174, ie: 890, config: "[Xe] 4f¹⁴ 5d¹⁰ 6s¹", use: "Metal nobre inoxidável; conectores eletrônicos de alta confiabilidade e joalheria." },
  { z: 80, sym: "Hg", name: "Mercúrio", mass: "200,59", group: 12, period: 6, family: "transicao", en: 2.0, radius: 171, ie: 1007, config: "[Xe] 4f¹⁴ 5d¹⁰ 6s²", use: "Único metal líquido a 25 °C; lâmpadas fluorescentes e amálgamas." },
  { z: 82, sym: "Pb", name: "Chumbo", mass: "207,2", group: 14, period: 6, family: "outro-metal", en: 2.33, radius: 154, ie: 716, config: "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²", use: "Blindagem contra radiação X/gama e baterias automotivas chumbo-ácido." },
  { z: 86, sym: "Rn", name: "Radônio", mass: "(222)", group: 18, period: 6, family: "gas-nobre", en: null, radius: 120, ie: 1037, config: "[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶", use: "Gás nobre radioativo natural oriundo do decaimento do urânio/rádio." },
  { z: 87, sym: "Fr", name: "Frâncio", mass: "(223)", group: 1, period: 7, family: "alcalino", en: 0.7, radius: 348, ie: 380, config: "[Rn] 7s¹", use: "Elemento alcalino altamente radioativo e de maior raio atômico." },
  { z: 88, sym: "Ra", name: "Rádio", mass: "(226)", group: 2, period: 7, family: "alcalino-terroso", en: 0.9, radius: 283, ie: 509, config: "[Rn] 7s²", use: "Descoberto por Marie e Pierre Curie; usado historicamente em radioterapia." },
  { z: 92, sym: "U", name: "Urânio", mass: "238,03", group: 6, period: 8, family: "actinideo", en: 1.38, radius: 175, ie: 598, config: "[Rn] 5f³ 6d¹ 7s²", use: "Combustível de fissão nuclear (U-235) em usinas termonucleares." },
];

type TrendMode = "none" | "radius" | "electronegativity" | "ionization";

function PeriodicTableLab({ className }: { className: string }): ReactNode {
  const [selectedZ, setSelectedZ] = useState<number>(6);
  const [trend, setTrend] = useState<TrendMode>("none");

  const elementMap = useMemo(() => {
    const map = new Map<string, PTElement>();
    for (const el of PT_ELEMENTS) {
      map.set(`${el.period}-${el.group}`, el);
    }
    return map;
  }, []);

  const selected = PT_ELEMENTS.find((e) => e.z === selectedZ) ?? PT_ELEMENTS[5];

  const getTrendOpacity = (el: PTElement): number => {
    if (trend === "radius") return Math.min(1, Math.max(0.16, el.radius / 310));
    if (trend === "electronegativity") {
      if (el.en === null) return 0.08;
      return Math.min(1, Math.max(0.16, (el.en - 0.5) / 3.5));
    }
    if (trend === "ionization") return Math.min(1, Math.max(0.16, (el.ie - 300) / 2100));
    return 0;
  };

  const trendInfo: Record<
    Exclude<TrendMode, "none">,
    { title: string; horizontal: "left" | "right"; vertical: "up" | "down"; color: string; summary: string }
  > = {
    radius: {
      title: "Raio Atômico (pm)",
      horizontal: "left",
      vertical: "down",
      color: "#38BDF8",
      summary: "Cresce da direita para a esquerda (menor carga nuclear efetiva) e de cima para baixo (mais camadas eletrônicas).",
    },
    electronegativity: {
      title: "Eletronegatividade (Pauling)",
      horizontal: "right",
      vertical: "up",
      color: "#F59E0B",
      summary: "Cresce da esquerda para a direita e de baixo para cima (excluindo gases nobres). Máximo no Flúor (3,98).",
    },
    ionization: {
      title: "Energia de Ionização (kJ/mol)",
      horizontal: "right",
      vertical: "up",
      color: "#10B981",
      summary: "Cresce da esquerda para a direita e de baixo para cima: átomos menores seguram os elétrons com mais força.",
    },
  };

  const rows = [1, 2, 3, 4, 5, 6, 7];
  const cols = Array.from({ length: 18 }, (_, i) => i + 1);

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Tabela Periódica Interativa"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
            <Sparkles size={14} aria-hidden="true" />
            Tabela Periódica &amp; Propriedades Periódicas
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Explore elementos, famílias e tendências periódicas
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sobreposição de tendência periódica">
          {(
            [
              ["none", "Famílias"],
              ["radius", "Raio Atômico"],
              ["electronegativity", "Eletronegatividade"],
              ["ionization", "Energia de Ionização"],
            ] as const
          ).map(([key, label]) => {
            const active = trend === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTrend(key)}
                aria-pressed={active}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                  active
                    ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                    : "border-line bg-surface-2 text-text-muted hover:border-line-strong hover:text-text"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Trend Direction Banner */}
      {trend !== "none" && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-strong bg-deep/90 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-text">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#0B0D12]"
              style={{ backgroundColor: trendInfo[trend].color }}
            >
              {trendInfo[trend].horizontal === "right" ? <ArrowRight size={12} /> : <ArrowLeft size={12} />}
              {trendInfo[trend].vertical === "up" ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
              {trendInfo[trend].title}
            </span>
          </div>
          <p className="text-xs text-text-soft">{trendInfo[trend].summary}</p>
        </div>
      )}

      {/* Main Periodic Grid (horizontally scrollable on narrow screens) */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px]">
          {/* Horizontal Trend Arrow Bar */}
          {trend !== "none" && (
            <div className="mb-1.5 flex items-center justify-center gap-2 text-[11px] font-semibold text-text-soft">
              {trendInfo[trend].horizontal === "left" ? (
                <>
                  <ArrowLeft size={14} style={{ color: trendInfo[trend].color }} />
                  <span>Aumenta para a esquerda no período</span>
                </>
              ) : (
                <>
                  <span>Aumenta para a direita no período</span>
                  <ArrowRight size={14} style={{ color: trendInfo[trend].color }} />
                </>
              )}
            </div>
          )}

          <div className="flex gap-2">
            {/* Vertical Trend Arrow Column */}
            {trend !== "none" && (
              <div className="flex w-6 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-line bg-deep/70 py-2">
                {trendInfo[trend].vertical === "up" ? (
                  <ArrowUp size={14} style={{ color: trendInfo[trend].color }} />
                ) : null}
                <span className="text-[9px] font-bold uppercase tracking-wider text-text-muted [writing-mode:vertical-rl]">
                  {trendInfo[trend].vertical === "up" ? "Cresce p/ cima" : "Cresce p/ baixo"}
                </span>
                {trendInfo[trend].vertical === "down" ? (
                  <ArrowDown size={14} style={{ color: trendInfo[trend].color }} />
                ) : null}
              </div>
            )}

            <div className="grid flex-1 grid-cols-18 gap-1" style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}>
              {rows.map((p) =>
                cols.map((g) => {
                  const el = elementMap.get(`${p}-${g}`);
                  if (!el) {
                    return <div key={`${p}-${g}`} className="h-11 rounded-md" aria-hidden="true" />;
                  }
                  const isSelected = el.z === selected.z;
                  const meta = FAMILY_META[el.family];
                  const intensity = getTrendOpacity(el);
                  const trendBg =
                    trend === "radius"
                      ? `rgba(56, 189, 248, ${intensity * 0.55})`
                      : trend === "electronegativity"
                      ? `rgba(245, 158, 11, ${intensity * 0.55})`
                      : trend === "ionization"
                      ? `rgba(16, 185, 129, ${intensity * 0.55})`
                      : undefined;

                  return (
                    <button
                      key={el.z}
                      type="button"
                      onClick={() => setSelectedZ(el.z)}
                      aria-label={`${el.name}, número atômico ${el.z}`}
                      aria-pressed={isSelected}
                      style={trend !== "none" ? { backgroundColor: trendBg } : undefined}
                      className={`relative flex h-11 flex-col items-center justify-center rounded-md border text-center transition-transform focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
                        trend === "none" ? meta.cell : "border-line-strong text-text"
                      } ${isSelected ? "z-10 scale-[1.06] ring-2 ring-[#F2F4F8]" : ""}`}
                    >
                      <span className="text-[8px] font-mono leading-none opacity-80">{el.z}</span>
                      <span className="text-xs font-bold leading-tight">{el.sym}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Period 6/7 & Actinide highlight bar */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-2/60 px-3 py-1.5 text-[11px] text-text-muted">
            <span>Períodos 1–5 completos + destaques dos períodos 6 e 7 (Cs, Ba, Au, Hg, Pb, Rn, Fr, Ra).</span>
            {PT_ELEMENTS.filter((e) => e.period === 8).map((u) => (
              <button
                key={u.z}
                type="button"
                onClick={() => setSelectedZ(u.z)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold focus-visible:outline-none focus-visible:shadow-focus ${
                  FAMILY_META[u.family].cell
                } ${selected.z === u.z ? "ring-2 ring-[#F2F4F8]" : ""}`}
              >
                <span>{u.z}</span>
                <strong>{u.sym}</strong>
                <span className="font-sans font-normal">({u.name} — Actinídeo)</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Element Technical Sheet */}
      <div className="mt-4 grid gap-4 rounded-xl border border-line bg-surface-2/90 p-4 lg:grid-cols-[auto_1fr]">
        <div
          className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl border ${FAMILY_META[selected.family].badge}`}
        >
          <span className="font-mono text-xs opacity-85">Z = {selected.z}</span>
          <span className="font-display text-3xl font-bold leading-none text-text">{selected.sym}</span>
          <span className="mt-1 font-mono text-[10px] opacity-90">{selected.mass} u</span>
        </div>

        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-semibold text-text">
                {selected.name}{" "}
                <span className="font-mono text-xs font-normal text-text-muted">
                  (Grupo {selected.group} · Período {selected.period === 8 ? "7 (Actinídeo)" : selected.period})
                </span>
              </h4>
            </div>
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${FAMILY_META[selected.family].badge}`}>
              {FAMILY_META[selected.family].label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-lg border border-line bg-deep/75 px-2.5 py-1.5">
              <span className="block text-[10px] uppercase tracking-wider text-text-muted">Configuração</span>
              <span className="font-mono text-xs font-semibold text-[#BAE6FD]">{selected.config}</span>
            </div>
            <div className="rounded-lg border border-line bg-deep/75 px-2.5 py-1.5">
              <span className="block text-[10px] uppercase tracking-wider text-text-muted">Eletroneg. (Pauling)</span>
              <span className="font-mono text-xs font-semibold text-[#FDE68A]">
                {selected.en !== null ? selected.en.toFixed(2).replace(".", ",") : "— (Gás nobre)"}
              </span>
            </div>
            <div className="rounded-lg border border-line bg-deep/75 px-2.5 py-1.5">
              <span className="block text-[10px] uppercase tracking-wider text-text-muted">Raio Atômico</span>
              <span className="font-mono text-xs font-semibold text-[#A7F3D0]">{selected.radius} pm</span>
            </div>
            <div className="rounded-lg border border-line bg-deep/75 px-2.5 py-1.5">
              <span className="block text-[10px] uppercase tracking-wider text-text-muted">Energia Ioniz.</span>
              <span className="font-mono text-xs font-semibold text-[#DDD6FE]">{selected.ie} kJ/mol</span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-text-soft">
            <strong className="text-text">Aplicação &amp; contexto:</strong> {selected.use}
          </p>
        </div>
      </div>

      {/* Family Legend */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(Object.keys(FAMILY_META) as FamilyKey[]).map((key) => (
          <span
            key={key}
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${FAMILY_META[key].badge}`}
          >
            {FAMILY_META[key].label}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
   3. LIGAÇÕES QUÍMICAS & GEOMETRIA MOLECULAR (VSEPR)
   ============================================================================ */

type IonicKey = "NaCl" | "MgO" | "CaCl2";
type MoleculeKey = "H2O" | "CO2" | "NH3" | "CH4" | "BF3" | "HCl";

type IonicSpec = {
  id: IonicKey;
  formula: string;
  name: string;
  metal: string;
  nonmetal: string;
  metalValence: number;
  nonmetalValence: number;
  transferCount: number;
  cation: string;
  anion: string;
  ratioText: string;
  meltingPoint: string;
  note: string;
};

const IONIC_SPECS: Record<IonicKey, IonicSpec> = {
  NaCl: {
    id: "NaCl",
    formula: "NaCl",
    name: "Cloreto de Sódio",
    metal: "Na",
    nonmetal: "Cl",
    metalValence: 1,
    nonmetalValence: 7,
    transferCount: 1,
    cation: "Na⁺",
    anion: "Cl⁻",
    ratioText: "1 Na⁺ : 1 Cl⁻",
    meltingPoint: "801 °C",
    note: "O sódio doa seu único elétron da camada M e atinge o octeto de Ne; o cloro completa 8 e⁻ na camada M.",
  },
  MgO: {
    id: "MgO",
    formula: "MgO",
    name: "Óxido de Magnésio",
    metal: "Mg",
    nonmetal: "O",
    metalValence: 2,
    nonmetalValence: 6,
    transferCount: 2,
    cation: "Mg²⁺",
    anion: "O²⁻",
    ratioText: "1 Mg²⁺ : 1 O²⁻",
    meltingPoint: "2.852 °C",
    note: "Transferência de 2 elétrons gera cargas +2 e −2, criando atração eletrostática muito intensa e altíssimo ponto de fusão.",
  },
  CaCl2: {
    id: "CaCl2",
    formula: "CaCl₂",
    name: "Cloreto de Cálcio",
    metal: "Ca",
    nonmetal: "Cl",
    metalValence: 2,
    nonmetalValence: 7,
    transferCount: 2,
    cation: "Ca²⁺",
    anion: "2 Cl⁻",
    ratioText: "1 Ca²⁺ : 2 Cl⁻",
    meltingPoint: "772 °C",
    note: "Cada átomo de cálcio doa 1 elétron para cada um dos dois átomos de cloro, equilibrando a neutralidade elétrica.",
  },
};

type MoleculeSpec = {
  id: MoleculeKey;
  formula: string;
  name: string;
  geometry: string;
  angle: string;
  polarity: "Polar" | "Apolar";
  dipole: string;
  imf: string;
  bondingPairs: number;
  lonePairs: number;
  explanation: string;
};

const MOLECULES: Record<MoleculeKey, MoleculeSpec> = {
  H2O: {
    id: "H2O",
    formula: "H₂O",
    name: "Água",
    geometry: "Angular",
    angle: "104,5°",
    polarity: "Polar",
    dipole: "μ ≠ 0 (1,85 D)",
    imf: "Ligação de Hidrogênio",
    bondingPairs: 2,
    lonePairs: 2,
    explanation:
      "Os 2 pares de elétrons livres no oxigênio exercem forte repulsão, fechando o ângulo H–O–H para 104,5° e impedindo o cancelamento dos vetores dipolares.",
  },
  CO2: {
    id: "CO2",
    formula: "CO₂",
    name: "Dióxido de Carbono",
    geometry: "Linear",
    angle: "180°",
    polarity: "Apolar",
    dipole: "μ = 0",
    imf: "Forças de London (Dipolo Induzido)",
    bondingPairs: 2,
    lonePairs: 0,
    explanation:
      "Sem pares livres no carbono central, as ligações duplas O=C=O alinham-se a 180°. Os dois vetores dipolares iguais e opostos se anulam.",
  },
  NH3: {
    id: "NH3",
    formula: "NH₃",
    name: "Amônia",
    geometry: "Piramidal Trigonal",
    angle: "107°",
    polarity: "Polar",
    dipole: "μ ≠ 0 (1,47 D)",
    imf: "Ligação de Hidrogênio",
    bondingPairs: 3,
    lonePairs: 1,
    explanation:
      "O par livre no nitrogênio empurra os 3 hidrogênios para baixo, formando uma pirâmide com momento dipolar resultante apontando para o N.",
  },
  CH4: {
    id: "CH4",
    formula: "CH₄",
    name: "Metano",
    geometry: "Tetraédrica",
    angle: "109,5°",
    polarity: "Apolar",
    dipole: "μ = 0",
    imf: "Forças de London (Dipolo Induzido)",
    bondingPairs: 4,
    lonePairs: 0,
    explanation:
      "Quatro ligações C–H simetricamente distribuídas no espaço (109,5°). A simetria tetraédrica anula totalmente o momento dipolar resultante.",
  },
  BF3: {
    id: "BF3",
    formula: "BF₃",
    name: "Trifluoreto de Boro",
    geometry: "Trigonal Plana",
    angle: "120°",
    polarity: "Apolar",
    dipole: "μ = 0",
    imf: "Forças de London (Dipolo Induzido)",
    bondingPairs: 3,
    lonePairs: 0,
    explanation:
      "Três ligantes idênticos no mesmo plano a 120° e nenhum par livre no boro (octeto incompleto). A soma vetorial dos dipolos B→F é zero.",
  },
  HCl: {
    id: "HCl",
    formula: "HCl",
    name: "Ácido Clorídrico (gás)",
    geometry: "Linear",
    angle: "180°",
    polarity: "Polar",
    dipole: "μ ≠ 0 (1,08 D)",
    imf: "Dipolo-Dipolo",
    bondingPairs: 1,
    lonePairs: 3,
    explanation:
      "Molécula diatômica heteronuclear: o cloro (EN = 3,16) atrai o par eletrônico muito mais que o hidrogênio (EN = 2,20), gerando polo δ− no Cl.",
  },
};

function VseprSvg({ mol }: { mol: MoleculeSpec }): ReactNode {
  const cx = 200;
  const cy = 140;

  return (
    <svg
      viewBox="0 0 400 265"
      className="h-auto w-full rounded-xl border border-line bg-deep"
      role="img"
      aria-label={`Geometria molecular ${mol.geometry} da molécula ${mol.name}`}
    >
      <defs>
        <radialGradient id="vsepr-lone" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.06" />
        </radialGradient>
        <marker id="dipole-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#FDE68A" />
        </marker>
      </defs>

      {mol.id === "H2O" && (
        <g>
          {/* Lone pairs */}
          <ellipse cx="164" cy="96" rx="22" ry="34" transform="rotate(-32 164 96)" fill="url(#vsepr-lone)" stroke="rgba(196,181,253,0.4)" strokeDasharray="3 3" />
          <ellipse cx="236" cy="96" rx="22" ry="34" transform="rotate(32 236 96)" fill="url(#vsepr-lone)" stroke="rgba(196,181,253,0.4)" strokeDasharray="3 3" />
          <circle cx="156" cy="88" r="3" fill="#DDD6FE" />
          <circle cx="166" cy="82" r="3" fill="#DDD6FE" />
          <circle cx="244" cy="88" r="3" fill="#DDD6FE" />
          <circle cx="234" cy="82" r="3" fill="#DDD6FE" />
          {/* Bonds */}
          <line x1={cx} y1={cy} x2="128" y2="196" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2="272" y2="196" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          {/* Angle arc */}
          <path d="M 168 165 A 42 42 0 0 0 232 165" fill="none" stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="3 3" />
          <text x={cx} y="190" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="700">104,5°</text>
          {/* Dipole arrows */}
          <line x1="142" y1="184" x2="176" y2="158" stroke="#FDE68A" strokeWidth="2" markerEnd="url(#dipole-arrow)" />
          <line x1="258" y1="184" x2="224" y2="158" stroke="#FDE68A" strokeWidth="2" markerEnd="url(#dipole-arrow)" />
          {/* Atoms */}
          <circle cx={cx} cy={cy} r="26" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="2" />
          <text x={cx} y={cy + 5} textAnchor="middle" fill="#0B0D12" fontSize="15" fontWeight="800">O</text>
          <text x={cx} y={cy - 32} textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">δ−</text>
          <circle cx="128" cy="196" r="18" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
          <text x="128" y="201" textAnchor="middle" fill="#0B0D12" fontSize="13" fontWeight="800">H</text>
          <text x="102" y="200" fill="#FDE68A" fontSize="11" fontWeight="700">δ+</text>
          <circle cx="272" cy="196" r="18" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
          <text x="272" y="201" textAnchor="middle" fill="#0B0D12" fontSize="13" fontWeight="800">H</text>
          <text x="296" y="200" fill="#FDE68A" fontSize="11" fontWeight="700">δ+</text>
        </g>
      )}

      {mol.id === "CO2" && (
        <g>
          {/* Double bonds */}
          <line x1="94" y1={cy - 5} x2={cx} y2={cy - 5} stroke="#94A3B8" strokeWidth="4" />
          <line x1="94" y1={cy + 5} x2={cx} y2={cy + 5} stroke="#94A3B8" strokeWidth="4" />
          <line x1={cx} y1={cy - 5} x2="306" y2={cy - 5} stroke="#94A3B8" strokeWidth="4" />
          <line x1={cx} y1={cy + 5} x2="306" y2={cy + 5} stroke="#94A3B8" strokeWidth="4" />
          {/* Cancelling dipoles */}
          <line x1="172" y1={cy - 36} x2="112" y2={cy - 36} stroke="#FDE68A" strokeWidth="2" markerEnd="url(#dipole-arrow)" />
          <line x1="228" y1={cy - 36} x2="288" y2={cy - 36} stroke="#FDE68A" strokeWidth="2" markerEnd="url(#dipole-arrow)" />
          <text x={cx} y={cy - 44} textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">Vetores se anulam (μ = 0)</text>
          <text x={cx} y={cy + 48} textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="700">180° (Linear)</text>
          {/* Atoms */}
          <circle cx={cx} cy={cy} r="25" fill="#64748B" stroke="#E2E8F0" strokeWidth="2" />
          <text x={cx} y={cy + 5} textAnchor="middle" fill="#F2F4F8" fontSize="15" fontWeight="800">C</text>
          <circle cx="94" cy={cy} r="23" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="2" />
          <text x="94" y={cy + 5} textAnchor="middle" fill="#0B0D12" fontSize="14" fontWeight="800">O</text>
          <circle cx="306" cy={cy} r="23" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="2" />
          <text x="306" y={cy + 5} textAnchor="middle" fill="#0B0D12" fontSize="14" fontWeight="800">O</text>
        </g>
      )}

      {mol.id === "NH3" && (
        <g>
          {/* Lone pair on top */}
          <ellipse cx={cx} cy="82" rx="26" ry="38" fill="url(#vsepr-lone)" stroke="rgba(196,181,253,0.45)" strokeDasharray="3 3" />
          <circle cx={cx - 7} cy="72" r="3.2" fill="#DDD6FE" />
          <circle cx={cx + 7} cy="72" r="3.2" fill="#DDD6FE" />
          <text x={cx + 34} y="74" fill="#DDD6FE" fontSize="10.5" fontWeight="600">par livre</text>
          {/* 3 bonds */}
          <line x1={cx} y1={cy} x2="122" y2="196" stroke="#94A3B8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={cx} y2="212" stroke="#94A3B8" strokeWidth="6.5" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2="278" y2="196" stroke="#94A3B8" strokeWidth="5.5" strokeLinecap="round" />
          <text x="242" y="168" fill="#BAE6FD" fontSize="11.5" fontWeight="700">107°</text>
          {/* Resultant dipole */}
          <line x1="80" y1="180" x2="80" y2="112" stroke="#FDE68A" strokeWidth="2" markerEnd="url(#dipole-arrow)" />
          <text x="64" y="102" fill="#FDE68A" fontSize="10.5" fontWeight="700">μ ≠ 0</text>
          {/* Atoms */}
          <circle cx={cx} cy={cy} r="25" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
          <text x={cx} y={cy + 5} textAnchor="middle" fill="#0B0D12" fontSize="15" fontWeight="800">N</text>
          {[
            [122, 196],
            [cx, 212],
            [278, 196],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="17" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
              <text x={x} y={y + 5} textAnchor="middle" fill="#0B0D12" fontSize="13" fontWeight="800">H</text>
            </g>
          ))}
        </g>
      )}

      {mol.id === "CH4" && (
        <g>
          <line x1={cx} y1={cy} x2={cx} y2="56" stroke="#94A3B8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2="118" y2="196" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2="282" y2="196" stroke="#94A3B8" strokeWidth="5.5" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2="254" y2="116" stroke="#64748B" strokeWidth="4" strokeDasharray="5 4" />
          <text x="148" y="112" fill="#BAE6FD" fontSize="11.5" fontWeight="700">109,5°</text>
          <circle cx={cx} cy={cy} r="24" fill="#64748B" stroke="#E2E8F0" strokeWidth="2" />
          <text x={cx} y={cy + 5} textAnchor="middle" fill="#F2F4F8" fontSize="15" fontWeight="800">C</text>
          {[
            [cx, 56, 17],
            [118, 196, 18],
            [282, 196, 17],
            [254, 116, 14],
          ].map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
              <text x={x} y={y + 5} textAnchor="middle" fill="#0B0D12" fontSize="12" fontWeight="800">H</text>
            </g>
          ))}
        </g>
      )}

      {mol.id === "BF3" && (
        <g>
          <line x1={cx} y1={cy} x2={cx} y2="56" stroke="#94A3B8" strokeWidth="5.5" />
          <line x1={cx} y1={cy} x2="126" y2="184" stroke="#94A3B8" strokeWidth="5.5" />
          <line x1={cx} y1={cy} x2="274" y2="184" stroke="#94A3B8" strokeWidth="5.5" />
          <path d="M 200 100 A 40 40 0 0 1 234 160" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="244" y="124" fill="#BAE6FD" fontSize="11.5" fontWeight="700">120°</text>
          <circle cx={cx} cy={cy} r="24" fill="#F59E0B" stroke="#FDE68A" strokeWidth="2" />
          <text x={cx} y={cy + 5} textAnchor="middle" fill="#0B0D12" fontSize="15" fontWeight="800">B</text>
          {[
            [cx, 56],
            [126, 184],
            [274, 184],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="20" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
              <text x={x} y={y + 5} textAnchor="middle" fill="#0B0D12" fontSize="13" fontWeight="800">F</text>
            </g>
          ))}
        </g>
      )}

      {mol.id === "HCl" && (
        <g>
          <line x1="128" y1={cy} x2="262" y2={cy} stroke="#94A3B8" strokeWidth="6" />
          {/* Dipole arrow H -> Cl */}
          <line x1="140" y1={cy - 44} x2="254" y2={cy - 44} stroke="#FDE68A" strokeWidth="2.2" markerEnd="url(#dipole-arrow)" />
          <text x="197" y={cy - 54} textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">Dipolo H (δ+) → Cl (δ−)</text>
          {/* Lone pairs around Cl */}
          <circle cx="298" cy={cy - 14} r="3" fill="#DDD6FE" />
          <circle cx="298" cy={cy + 14} r="3" fill="#DDD6FE" />
          <circle cx="262" cy={cy - 36} r="3" fill="#DDD6FE" />
          <circle cx="274" cy={cy - 34} r="3" fill="#DDD6FE" />
          <circle cx="262" cy={cy + 36} r="3" fill="#DDD6FE" />
          <circle cx="274" cy={cy + 34} r="3" fill="#DDD6FE" />
          {/* Atoms */}
          <circle cx="128" cy={cy} r="20" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
          <text x="128" y={cy + 5} textAnchor="middle" fill="#0B0D12" fontSize="14" fontWeight="800">H</text>
          <circle cx="262" cy={cy} r="29" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="2" />
          <text x="262" y={cy + 5} textAnchor="middle" fill="#0B0D12" fontSize="15" fontWeight="800">Cl</text>
        </g>
      )}

      <text x="16" y="250" fill="#8A93A6" fontSize="10.5" fontFamily="var(--font-inter), sans-serif">
        Pares ligantes: {mol.bondingPairs} · Pares livres (nuvem roxa): {mol.lonePairs}
      </text>
    </svg>
  );
}

function ChemicalBondsLab({ className }: { className: string }): ReactNode {
  const reducedMotion = usePrefersReducedMotion();
  const [tab, setTab] = useState<"ionic" | "covalent" | "metallic">("covalent");
  const [ionicKey, setIonicKey] = useState<IonicKey>("NaCl");
  const [transferred, setTransferred] = useState<boolean>(true);
  const [molKey, setMolKey] = useState<MoleculeKey>("H2O");
  const [metalPlaying, setMetalPlaying] = useState<boolean>(true);
  const [metalPhase, setMetalPhase] = useState<number>(0);

  const ionic = IONIC_SPECS[ionicKey];
  const mol = MOLECULES[molKey];

  useEffect(() => {
    if (tab !== "metallic" || !metalPlaying || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setMetalPhase((p) => (p + dt * 42) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tab, metalPlaying, reducedMotion]);

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Laboratório de Ligações Químicas e Geometria Molecular"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
            <FlaskConical size={14} aria-hidden="true" />
            Ligações Químicas &amp; Geometria VSEPR
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            {tab === "ionic"
              ? "Ligação Iônica & Retículo Cristalino"
              : tab === "covalent"
              ? "Ligação Covalente, Geometria VSEPR & Polaridade"
              : "Ligação Metálica & Mar de Elétrons"}
          </h3>
        </div>

        <div role="tablist" aria-label="Tipo de ligação química" className="inline-flex rounded-xl border border-line bg-surface-2 p-1">
          {(
            [
              ["ionic", "Iônica"],
              ["covalent", "Covalente & VSEPR"],
              ["metallic", "Metálica"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                tab === id
                  ? "bg-naturezas/20 text-[#A7F3D0] ring-1 ring-naturezas/45"
                  : "text-text-muted hover:text-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "ionic" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]">
          <div className="space-y-3">
            <svg
              viewBox="0 0 420 260"
              className="h-auto w-full rounded-xl border border-line bg-deep"
              role="img"
              aria-label={`Transferência de elétrons na ligação iônica de ${ionic.name}`}
            >
              {/* Electrostatic attraction field when transferred */}
              {transferred && (
                <rect
                  x="76"
                  y="32"
                  width="268"
                  height="136"
                  rx="20"
                  fill="rgba(16,185,129,0.06)"
                  stroke="rgba(52,211,153,0.35)"
                  strokeDasharray="6 4"
                />
              )}

              {/* Metal Atom / Cation */}
              <g>
                <circle
                  cx="132"
                  cy="100"
                  r={transferred ? 34 : 46}
                  fill="none"
                  stroke={transferred ? "#38BDF8" : "rgba(148,163,184,0.4)"}
                  strokeWidth="1.5"
                  strokeDasharray={transferred ? undefined : "4 4"}
                />
                <circle cx="132" cy="100" r="24" fill="#F59E0B" stroke="#FDE68A" strokeWidth="2" />
                <text x="132" y="105" textAnchor="middle" fill="#0B0D12" fontSize="14" fontWeight="800">
                  {transferred ? ionic.cation : ionic.metal}
                </text>
                {!transferred &&
                  Array.from({ length: ionic.metalValence }).map((_, idx) => (
                    <circle
                      key={idx}
                      cx={132 + 46 * Math.cos(idx * 0.7 - 0.35)}
                      cy={100 + 46 * Math.sin(idx * 0.7 - 0.35)}
                      r="5"
                      fill="#FDE68A"
                      stroke="#0B0D12"
                      strokeWidth="1.2"
                    />
                  ))}
              </g>

              {/* Transfer Arrow */}
              <g>
                <path
                  d="M 184 82 Q 210 54 236 82"
                  fill="none"
                  stroke={transferred ? "#34D399" : "#FDE68A"}
                  strokeWidth="2.2"
                  strokeDasharray={transferred ? undefined : "4 3"}
                />
                <polygon points="239,85 230,82 236,75" fill={transferred ? "#34D399" : "#FDE68A"} />
                <text x="210" y="60" textAnchor="middle" fill={transferred ? "#A7F3D0" : "#FDE68A"} fontSize="10.5" fontWeight="700">
                  {transferred ? `${ionic.transferCount} e⁻ transferido(s)` : `Doa ${ionic.transferCount} e⁻`}
                </text>
              </g>

              {/* Nonmetal Atom / Anion */}
              <g>
                <circle
                  cx="288"
                  cy="100"
                  r="48"
                  fill="none"
                  stroke={transferred ? "#A7F3D0" : "rgba(148,163,184,0.4)"}
                  strokeWidth="1.5"
                />
                <circle cx="288" cy="100" r="25" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="2" />
                <text x="288" y="105" textAnchor="middle" fill="#0B0D12" fontSize="13.5" fontWeight="800">
                  {transferred ? ionic.anion : ionic.nonmetal}
                </text>
                {Array.from({ length: transferred ? 8 : ionic.nonmetalValence }).map((_, idx) => {
                  const a = (idx / 8) * Math.PI * 2;
                  const isNew = transferred && idx >= ionic.nonmetalValence;
                  return (
                    <circle
                      key={idx}
                      cx={288 + Math.cos(a) * 48}
                      cy={100 + Math.sin(a) * 48}
                      r={isNew ? 5.2 : 4}
                      fill={isNew ? "#FDE68A" : "#BAE6FD"}
                      stroke="#0B0D12"
                      strokeWidth="1.2"
                    />
                  );
                })}
              </g>

              {/* Mini Crystal Lattice Preview */}
              <g transform="translate(112, 182)">
                <text x="-94" y="34" fill="#8A93A6" fontSize="10.5" fontWeight="600">
                  Retículo cristalino:
                </text>
                {[0, 1, 2, 3, 4, 5].map((col) =>
                  [0, 1].map((row) => {
                    const isCat = (col + row) % 2 === 0;
                    const x = 18 + col * 34;
                    const y = 14 + row * 30;
                    return (
                      <g key={`${col}-${row}`}>
                        <circle
                          cx={x}
                          cy={y}
                          r={isCat ? 9 : 11}
                          fill={isCat ? "#F59E0B" : "#0EA5E9"}
                          opacity={transferred ? 0.95 : 0.35}
                        />
                        <text x={x} y={y + 3.5} textAnchor="middle" fill="#0B0D12" fontSize="9.5" fontWeight="800">
                          {isCat ? "+" : "−"}
                        </text>
                      </g>
                    );
                  })
                )}
              </g>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(Object.keys(IONIC_SPECS) as IonicKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setIonicKey(key)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                      ionicKey === key
                        ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                        : "border-line bg-surface-2 text-text-muted hover:text-text"
                    }`}
                  >
                    {IONIC_SPECS[key].formula}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setTransferred((t) => !t)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-outros/50 bg-outros/15 px-3 py-1.5 text-xs font-semibold text-[#FDE68A] hover:bg-outros/25 focus-visible:outline-none focus-visible:shadow-focus"
              >
                <RotateCcw size={13} aria-hidden="true" />
                {transferred ? "Ver átomos neutros" : "Transferir elétrons"}
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-outros/30 bg-outros/10 px-3 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase text-[#FDE68A]">Íons formados</span>
                <span className="font-mono text-sm font-bold text-text">{ionic.ratioText}</span>
              </div>
              <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-3 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">Ponto de Fusão</span>
                <span className="font-mono text-sm font-bold text-text">{ionic.meltingPoint}</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-text-soft">{ionic.note}</p>
            <div className="rounded-xl border border-line bg-deep/80 p-3 text-xs leading-relaxed text-text-soft">
              <strong className="text-text">Propriedades no vestibular:</strong> sólidos cristalinos a 25 °C, altos pontos de fusão/ebulição, duros porém quebradiços; conduzem eletricidade apenas <strong className="text-[#A7F3D0]">fundidos ou em solução aquosa</strong> (íons livres).
            </div>
          </div>
        </div>
      )}

      {tab === "covalent" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]">
          <div className="space-y-3">
            <VseprSvg mol={mol} />
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selecionar molécula">
              {(Object.keys(MOLECULES) as MoleculeKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMolKey(key)}
                  aria-pressed={molKey === key}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    molKey === key
                      ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {MOLECULES[key].formula}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">Geometria</span>
                <span className="text-xs font-bold text-text">{mol.geometry}</span>
              </div>
              <div className="rounded-xl border border-outros/30 bg-outros/10 px-2.5 py-2 text-center">
                <span className="block text-[10px] font-semibold uppercase text-[#FDE68A]">Ângulo</span>
                <span className="font-mono text-xs font-bold text-text">{mol.angle}</span>
              </div>
              <div
                className={`rounded-xl border px-2.5 py-2 text-center ${
                  mol.polarity === "Polar"
                    ? "border-humanas/35 bg-humanas/15 text-[#DDD6FE]"
                    : "border-naturezas/35 bg-naturezas/15 text-[#A7F3D0]"
                }`}
              >
                <span className="block text-[10px] font-semibold uppercase">Polaridade</span>
                <span className="text-xs font-bold text-text">{mol.polarity}</span>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface-2/80 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Momento dipolar resultante</span>
                <span className="font-mono font-semibold text-[#FDE68A]">{mol.dipole}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Força intermolecular</span>
                <span className="font-semibold text-[#A7F3D0]">{mol.imf}</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-text-soft">{mol.explanation}</p>
          </div>
        </div>
      )}

      {tab === "metallic" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]">
          <div className="relative">
            <svg
              viewBox="0 0 420 250"
              className="h-auto w-full rounded-xl border border-line bg-deep"
              role="img"
              aria-label="Modelo do mar de elétrons na ligação metálica"
            >
              {/* Electron Sea Glow */}
              <rect x="24" y="24" width="372" height="202" rx="18" fill="rgba(14,165,233,0.08)" stroke="rgba(56,189,248,0.28)" />

              {/* Fixed Cations Lattice */}
              {[0, 1, 2, 3, 4].map((col) =>
                [0, 1, 2].map((row) => {
                  const x = 68 + col * 70;
                  const y = 66 + row * 58;
                  return (
                    <g key={`${col}-${row}`}>
                      <circle cx={x} cy={y} r="18" fill="#F59E0B" fillOpacity="0.88" stroke="#FDE68A" strokeWidth="1.8" />
                      <text x={x} y={y + 5} textAnchor="middle" fill="#0B0D12" fontSize="11.5" fontWeight="800">
                        M⁺
                      </text>
                    </g>
                  );
                })
              )}

              {/* Delocalized Sea of Electrons */}
              {Array.from({ length: 18 }).map((_, i) => {
                const row = i % 3;
                const baseX = ((i * 53 + metalPhase * (row % 2 === 0 ? 1.15 : 0.85)) % 344) + 38;
                const baseY = 44 + row * 68 + Math.sin((baseX + i * 20) * 0.045) * 14;
                return (
                  <g key={i}>
                    <circle cx={baseX} cy={baseY} r="5.5" fill="#38BDF8" stroke="#07080C" strokeWidth="1.2" />
                    <text x={baseX} y={baseY + 2.8} textAnchor="middle" fill="#0B0D12" fontSize="8" fontWeight="900">
                      −
                    </text>
                  </g>
                );
              })}
            </svg>

            <button
              type="button"
              onClick={() => setMetalPlaying((p) => !p)}
              disabled={reducedMotion}
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-line-strong bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-text-soft hover:text-text focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-50"
            >
              {metalPlaying && !reducedMotion ? <Pause size={12} /> : <Play size={12} />}
              {reducedMotion ? "Estático" : metalPlaying ? "Pausar e⁻" : "Animar e⁻"}
            </button>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-exatas/30 bg-exatas/10 p-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#BAE6FD]">
                Condutividade elétrica &amp; térmica
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-text-soft">
                Os elétrons de valência deslocalizados movem-se livremente sob diferença de potencial, conduzindo corrente elétrica mesmo no estado sólido.
              </p>
            </div>
            <div className="rounded-xl border border-outros/30 bg-outros/10 p-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                Brilho metálico
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-text-soft">
                O mar de elétrons absorve e reemite fótons em quase todo o espectro visível, conferindo reflexividade característica.
              </p>
            </div>
            <div className="rounded-xl border border-naturezas/30 bg-naturezas/10 p-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A7F3D0]">
                Maleabilidade &amp; ductilidade
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-text-soft">
                Ao sofrer impacto, camadas de cátions deslizam sem se repelir porque o mar de elétrons continua blindando as cargas positivas (permite laminar e puxar fios).
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================================================================
   4. ESCALA DE pH & INDICADORES INTERATIVA (0–14)
   ============================================================================ */

type PhSubstance = { ph: number; name: string; detail: string };

const PH_PRESETS: PhSubstance[] = [
  { ph: 0.5, name: "Ácido de bateria (H₂SO₄)", detail: "Ácido forte altamente corrosivo usado em baterias chumbo-ácido." },
  { ph: 1.5, name: "Suco gástrico (HCl)", detail: "Ativa a enzima pepsina na digestão de proteínas e elimina patógenos." },
  { ph: 2.3, name: "Suco de limão", detail: "Rico em ácido cítrico, sabor azedo característico dos ácidos." },
  { ph: 5.0, name: "Café preto", detail: "Levemente ácido devido aos ácidos clorogênicos." },
  { ph: 7.0, name: "Água pura (25 °C)", detail: "Neutro: [H⁺] = [OH⁻] = 1,0 × 10⁻⁷ mol/L." },
  { ph: 7.4, name: "Sangue humano", detail: "Levemente alcalino, mantido em faixa estreita (7,35–7,45) por tampão bicarbonato." },
  { ph: 8.3, name: "Bicarbonato de sódio", detail: "Sal de hidrólise básica usado como antiácido e fermento químico." },
  { ph: 11.5, name: "Amoníaco doméstico", detail: "Base fraca volátil (NH₃ em água) usada em produtos de limpeza." },
  { ph: 13.5, name: "Soda cáustica (NaOH)", detail: "Base forte usada na saponificação (fabricação de sabão) e desentupidores." },
];

function getUniversalColor(ph: number): string {
  const stops: [number, string][] = [
    [0, "#DC2626"],
    [2, "#EA580C"],
    [4, "#F59E0B"],
    [6, "#84CC16"],
    [7, "#10B981"],
    [9, "#06B6D4"],
    [11, "#3B82F6"],
    [13, "#7C3AED"],
    [14, "#6D28D9"],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p1, c1] = stops[i];
    const [p2] = stops[i + 1];
    if (ph >= p1 && ph <= p2) return c1;
  }
  return "#6D28D9";
}

function formatSci(exp: number): string {
  const val = Math.pow(10, -exp);
  if (exp === Math.floor(exp)) {
    return `1,0 × 10${toSupNeg(exp)}`;
  }
  const power = Math.floor(Math.log10(val));
  const mantissa = val / Math.pow(10, power);
  return `${mantissa.toFixed(1).replace(".", ",")} × 10${toSupNeg(Math.abs(power))}`;
}

function toSupNeg(n: number): string {
  return `⁻${toSup(Math.round(n))}`;
}

function PhScaleLab({ className }: { className: string }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const [ph, setPh] = useState<number>(7.0);

  const poh = Math.max(0, Number((14 - ph).toFixed(1)));
  const universalColor = getUniversalColor(ph);
  const phenolColor = ph < 8.2 ? "rgba(226,232,240,0.16)" : ph < 10 ? "#F472B6" : "#DB2777";
  const phenolLabel = ph < 8.2 ? "Incolor" : ph < 10 ? "Rosa claro" : "Rosa intenso (Magenta)";
  const litmusColor = ph < 6.6 ? "#EF4444" : ph <= 7.4 ? "#8B5CF6" : "#3B82F6";
  const litmusLabel = ph < 6.6 ? "Vermelho (meio ácido)" : ph <= 7.4 ? "Roxo (neutro)" : "Azul (meio básico)";

  const classification =
    ph < 3
      ? { label: "Ácido forte", tone: "border-rose-400/40 bg-rose-500/15 text-rose-200" }
      : ph < 6.8
      ? { label: "Ácido fraco", tone: "border-amber-400/40 bg-amber-500/15 text-[#FDE68A]" }
      : ph <= 7.2
      ? { label: "Neutro", tone: "border-emerald-400/40 bg-emerald-500/15 text-[#A7F3D0]" }
      : ph < 11
      ? { label: "Base fraca", tone: "border-sky-400/40 bg-sky-500/15 text-[#BAE6FD]" }
      : { label: "Base forte", tone: "border-violet-400/40 bg-violet-500/15 text-[#DDD6FE]" };

  const closest = PH_PRESETS.reduce((best, cur) =>
    Math.abs(cur.ph - ph) < Math.abs(best.ph - ph) ? cur : best
  );

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Escala de pH e Indicadores Interativa"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
            <Droplets size={14} aria-hidden="true" />
            Equilíbrio Ácido-Base &amp; Indicadores
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Escala de pH Interativa (0 a 14)
          </h3>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${classification.tone}`}>
          {classification.label}
        </span>
      </div>

      {/* Continuous pH Spectrum Bar */}
      <div className="mb-5 rounded-xl border border-line bg-surface-2/80 p-4">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor={`${uid}-ph`} className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
            Ajuste o pH da solução (25 °C)
          </label>
          <output
            htmlFor={`${uid}-ph`}
            className="rounded-full border border-line-strong bg-deep px-3 py-0.5 font-mono text-sm font-bold text-text"
          >
            pH = {ph.toFixed(1).replace(".", ",")}
          </output>
        </div>

        <div
          className="relative h-5 w-full rounded-full"
          style={{
            background:
              "linear-gradient(90deg, #DC2626 0%, #EA580C 14%, #F59E0B 28%, #84CC16 42%, #10B981 50%, #06B6D4 64%, #3B82F6 78%, #7C3AED 100%)",
          }}
        >
          <div
            className="absolute top-1/2 h-7 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0D12] bg-[#F2F4F8] shadow"
            style={{ left: `${(ph / 14) * 100}%` }}
          />
        </div>

        <input
          id={`${uid}-ph`}
          type="range"
          min={0}
          max={14}
          step={0.1}
          value={ph}
          onChange={(e) => setPh(Number(e.target.value))}
          className="mt-2 h-8 w-full cursor-pointer accent-naturezas"
        />
        <div className="flex justify-between font-mono text-[10px] text-text-muted">
          <span>0 (Ácido)</span>
          <span>7 (Neutro)</span>
          <span>14 (Básico)</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PH_PRESETS.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setPh(item.ph)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                Math.abs(ph - item.ph) < 0.25
                  ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                  : "border-line bg-surface text-text-muted hover:text-text"
              }`}
            >
              {item.name.split(" (")[0]} ({item.ph.toFixed(1).replace(".", ",")})
            </button>
          ))}
        </div>
      </div>

      {/* Indicators SVG + Telemetry */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(16rem,0.92fr)]">
        <svg
          viewBox="0 0 400 200"
          className="h-auto w-full rounded-xl border border-line bg-deep"
          role="img"
          aria-label={`Resposta visual dos indicadores em pH ${ph.toFixed(1)}`}
        >
          {/* Test Tube 1: Indicador Universal */}
          <g transform="translate(52, 22)">
            <rect x="14" y="16" width="52" height="114" rx="22" fill="rgba(255,255,255,0.03)" stroke="#64748B" strokeWidth="2" />
            <path d="M 16 64 L 64 64 L 64 108 A 20 20 0 0 1 16 108 Z" fill={universalColor} fillOpacity="0.88" />
            <text x="40" y="152" textAnchor="middle" fill="#F2F4F8" fontSize="11" fontWeight="700">Universal</text>
            <text x="40" y="166" textAnchor="middle" fill="#8A93A6" fontSize="9.5">pH {ph.toFixed(1).replace(".", ",")}</text>
          </g>

          {/* Test Tube 2: Fenolftaleína */}
          <g transform="translate(160, 22)">
            <rect x="14" y="16" width="52" height="114" rx="22" fill="rgba(255,255,255,0.03)" stroke="#64748B" strokeWidth="2" />
            <path d="M 16 64 L 64 64 L 64 108 A 20 20 0 0 1 16 108 Z" fill={phenolColor} />
            <text x="40" y="152" textAnchor="middle" fill="#F2F4F8" fontSize="11" fontWeight="700">Fenolftaleína</text>
            <text x="40" y="166" textAnchor="middle" fill="#8A93A6" fontSize="9.5">{phenolLabel}</text>
          </g>

          {/* Litmus Strip: Tornassol */}
          <g transform="translate(274, 22)">
            <rect x="14" y="16" width="52" height="114" rx="8" fill="rgba(255,255,255,0.04)" stroke="#64748B" strokeWidth="1.5" />
            <rect x="26" y="28" width="28" height="90" rx="4" fill={litmusColor} />
            <text x="40" y="152" textAnchor="middle" fill="#F2F4F8" fontSize="11" fontWeight="700">Tornassol</text>
            <text x="40" y="166" textAnchor="middle" fill="#8A93A6" fontSize="9.5">{litmusLabel.split(" ")[0]}</text>
          </g>
        </svg>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-3 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">pH / pOH</span>
              <span className="font-mono text-sm font-bold text-text">
                {ph.toFixed(1).replace(".", ",")} / {poh.toFixed(1).replace(".", ",")}
              </span>
            </div>
            <div className="rounded-xl border border-naturezas/30 bg-naturezas/10 px-3 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#A7F3D0]">Relação (25 °C)</span>
              <span className="font-mono text-sm font-bold text-text">pH + pOH = 14</span>
            </div>
            <div className="rounded-xl border border-outros/30 bg-outros/10 px-3 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#FDE68A]">[H⁺] (mol/L)</span>
              <span className="font-mono text-xs font-bold text-text">{formatSci(ph)}</span>
            </div>
            <div className="rounded-xl border border-humanas/30 bg-humanas/10 px-3 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#DDD6FE]">[OH⁻] (mol/L)</span>
              <span className="font-mono text-xs font-bold text-text">{formatSci(poh)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-deep/80 p-3.5 text-xs leading-relaxed text-text-soft">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#A7F3D0]">
              Substância de referência próxima
            </span>
            <p className="mt-1 font-semibold text-text">
              {closest.name} (pH ≈ {closest.ph.toFixed(1).replace(".", ",")})
            </p>
            <p className="mt-0.5">{closest.detail}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   EXPORT PRINCIPAL
   ============================================================================ */

export function ChemistryVisual({ slug, className = "" }: ChemistryVisualProps): ReactNode {
  if (slug === "estrutura-atomica") {
    return <AtomicStructureLab className={className} />;
  }
  if (slug === "tabela-periodica") {
    return <PeriodicTableLab className={className} />;
  }
  if (slug === "ligacoes-quimicas") {
    return <ChemicalBondsLab className={className} />;
  }
  if (slug === "solucoes-e-concentracao" || slug === "funcoes-inorganicas") {
    return <PhScaleLab className={className} />;
  }
  return null;
}
