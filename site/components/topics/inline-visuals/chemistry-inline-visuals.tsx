"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  Atom,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Scale,
  Sparkles,
  Zap,
} from "lucide-react";

type InlineVisualProps = {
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

function useAnimationPhase(active: boolean, durationMs: number): number {
  const [phase, setPhase] = useState(0.28);

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      setPhase((prev) => (prev + dt / durationMs) % 1);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, durationMs]);

  return phase;
}

/* ============================================================================
   1. ESTÚDIO INTERATIVO DE ISOMERIA QUÍMICA (PLANA E ESPACIAL)
   ============================================================================ */

type IsomerTab = "funcao" | "cadeia-posicao" | "geometrica" | "optica";
type ChainPosSubTab = "cadeia" | "posicao";

const ISOMER_TABS: { id: IsomerTab; label: string; shortTag: string }[] = [
  { id: "funcao", label: "Função (Plana)", shortTag: "C₂H₆O" },
  { id: "cadeia-posicao", label: "Cadeia & Posição", shortTag: "C₄H₁₀ · C₃H₈O" },
  { id: "geometrica", label: "Geométrica (Cis / Trans)", shortTag: "C₂H₂Cl₂" },
  { id: "optica", label: "Óptica (Espelho Quiral)", shortTag: "Ácido lático" },
];

type AtomSphereProps = {
  cx: number;
  cy: number;
  r: number;
  label: string;
  fill: string;
  stroke: string;
  textColor?: string;
  fontSize?: number;
};

function AtomSphere({
  cx,
  cy,
  r,
  label,
  fill,
  stroke,
  textColor = "#F2F4F8",
  fontSize = 11,
}: AtomSphereProps): ReactNode {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <circle
        cx={cx - r * 0.28}
        cy={cy - r * 0.28}
        r={r * 0.26}
        fill="#FFFFFF"
        fillOpacity={0.22}
      />
      <text
        x={cx}
        y={cy + 0.5}
        textAnchor="middle"
        dominantBaseline="central"
        fill={textColor}
        fontSize={fontSize}
        fontWeight={700}
      >
        {label}
      </text>
    </g>
  );
}

export function ChemicalIsomerismInlineVisual({ className }: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [tab, setTab] = useState<IsomerTab>("funcao");
  const [chainPosMode, setChainPosMode] = useState<ChainPosSubTab>("cadeia");
  const [rotated180, setRotated180] = useState(false);
  const [rotProgress, setRotProgress] = useState(0);
  const rotProgressRef = useRef(0);

  useEffect(() => {
    const target = rotated180 ? 1 : 0;
    if (reducedMotion) {
      rotProgressRef.current = target;
      setRotProgress(target);
      return;
    }

    let rafId = 0;
    const startVal = rotProgressRef.current;
    const startTime = performance.now();
    const duration = 820;

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Ease in-out cubic
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const next = startVal + (target - startVal) * eased;
      rotProgressRef.current = next;
      setRotProgress(next);
      if (t < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [rotated180, reducedMotion]);

  // Chiral right molecule 3D rotation around vertical C*—COOH axis (0 -> 180 deg)
  const angleRad = rotProgress * Math.PI;
  const rightCenterX = 562;
  const rightCenterY = 160;
  // In mirror image (angleRad = 0):
  // OH is at (+78, +12, z=0) [right in-plane]
  // CH3 is at (-48, +40, z=+1) [front-left, solid wedge -> y=219]
  // H is at (-48, +40, z=-1) [back-left, dashed wedge -> y=181]
  // At 180 deg: OH aligns on outer-left, while CH3 and H swap front <-> back cleanly!
  const projectGroup = (x0: number, y0: number, z0: number) => {
    const xRot = x0 * Math.cos(angleRad) + z0 * 44 * Math.sin(angleRad);
    const zRot = (-x0 / 64) * Math.sin(angleRad) + z0 * Math.cos(angleRad);
    return {
      x: rightCenterX + xRot,
      y: rightCenterY + y0 + zRot * 19,
      z: zRot,
    };
  };

  const rightOH = projectGroup(78, 12, 0);
  const rightCH3 = projectGroup(-48, 40, 1);
  const rightH = projectGroup(-46, 40, -1);

  const rightGroupsSorted = [
    {
      id: "OH",
      label: "—OH",
      fill: "#DC2626",
      stroke: "#FCA5A5",
      textColor: "#FFFFFF",
      pos: rightOH,
      aligned: rotProgress > 0.85,
    },
    {
      id: "CH3",
      label: "—CH₃",
      fill: "#059669",
      stroke: "#6EE7B7",
      textColor: "#ECFDF5",
      pos: rightCH3,
      aligned: false,
    },
    {
      id: "H",
      label: "—H",
      fill: "#0284C7",
      stroke: "#BAE6FD",
      textColor: "#F0F9FF",
      pos: rightH,
      aligned: false,
    },
  ].sort((a, b) => a.pos.z - b.pos.z);

  return (
    <section
      aria-label="Estúdio interativo de isomeria química"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className ?? ""}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-naturezas">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Química Orgânica · Estúdio Visual</span>
          </div>
          <h3 className="mt-1 text-base sm:text-lg font-semibold text-text">
            Isomeria: mesma fórmula, estruturas e propriedades diferentes
          </h3>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
          ENEM · FUVEST · UFPR
        </span>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Tipos de isomeria"
        className="mt-4 flex flex-wrap gap-2"
      >
        {ISOMER_TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors focus-visible:shadow-focus ${
                active
                  ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              <span>{item.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-mono ${
                  active ? "bg-emerald-500/20 text-emerald-200" : "bg-bg/70 text-text-muted"
                }`}
              >
                {item.shortTag}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-toggle for Tab 2 */}
      {tab === "cadeia-posicao" && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-muted">Comparar par:</span>
          <button
            type="button"
            aria-pressed={chainPosMode === "cadeia"}
            onClick={() => setChainPosMode("cadeia")}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:shadow-focus ${
              chainPosMode === "cadeia"
                ? "border-sky-400/60 bg-sky-500/15 text-sky-200"
                : "border-line bg-surface-2 text-text-soft hover:text-text"
            }`}
          >
            Isomeria de Cadeia (C₄H₁₀: Butano vs Isobutano)
          </button>
          <button
            type="button"
            aria-pressed={chainPosMode === "posicao"}
            onClick={() => setChainPosMode("posicao")}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:shadow-focus ${
              chainPosMode === "posicao"
                ? "border-sky-400/60 bg-sky-500/15 text-sky-200"
                : "border-line bg-surface-2 text-text-soft hover:text-text"
            }`}
          >
            Isomeria de Posição (C₃H₈O: Propan-1-ol vs Propan-2-ol)
          </button>
        </div>
      )}

      {/* Interactive control for Tab 4 */}
      {tab === "optica" && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/80 px-3 py-2">
          <p className="text-xs text-text-soft">
            Teste se a imagem no espelho (direita) encaixa sobre a molécula original (esquerda):
          </p>
          <button
            type="button"
            onClick={() => setRotated180((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 focus-visible:shadow-focus"
          >
            {rotated180 ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Voltar ao espelho (0°)</span>
              </>
            ) : (
              <>
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tentar sobrepor (girar 180°)</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Main SVG Stage */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-bg p-2 sm:p-3">
        {tab === "funcao" && (
          <svg
            viewBox="0 0 760 300"
            className="h-auto w-full"
            role="img"
            aria-label="Comparação lado a lado de isomeria de função entre Etanol e Éter Dimetílico, ambos com fórmula molecular C2H6O"
          >
            {/* Formula banner */}
            <rect x={220} y={10} width={320} height={28} rx={14} fill="#171B24" stroke="#34D399" strokeOpacity={0.5} />
            <text x={380} y={24} textAnchor="middle" dominantBaseline="central" fill="#A7F3D0" fontSize={12.5} fontWeight={700}>
              Mesma fórmula: C₂H₆O (2 C · 6 H · 1 O)
            </text>

            {/* Left Card: Etanol */}
            <rect x={16} y={48} width={342} height={238} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={32} y={72} fill="#34D399" fontSize={13.5} fontWeight={700}>
              Etanol (Álcool)
            </text>
            <text x={342} y={72} textAnchor="end" fill="#8A93A6" fontSize={11.5} fontFamily="monospace">
              CH₃—CH₂—OH
            </text>

            {/* Highlight box around OH */}
            <rect
              x={216}
              y={114}
              width={112}
              height={62}
              rx={10}
              fill="#10B981"
              fillOpacity={0.12}
              stroke="#34D399"
              strokeDasharray="5 3"
              strokeWidth={1.5}
            />
            <text x={272} y={105} textAnchor="middle" fill="#A7F3D0" fontSize={10.5} fontWeight={600}>
              Hidroxila (—OH)
            </text>

            {/* Ethanol bonds */}
            <g stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round">
              {/* C1 - C2 */}
              <line x1={96} y1={145} x2={170} y2={145} />
              {/* C1 - H's */}
              <line x1={96} y1={145} x2={96} y2={100} />
              <line x1={96} y1={145} x2={96} y2={190} />
              <line x1={96} y1={145} x2={52} y2={145} />
              {/* C2 - H's */}
              <line x1={170} y1={145} x2={170} y2={100} />
              <line x1={170} y1={145} x2={170} y2={190} />
              {/* C2 - O */}
              <line x1={170} y1={145} x2={244} y2={145} stroke="#34D399" />
              {/* O - H */}
              <line x1={244} y1={145} x2={302} y2={145} stroke="#34D399" />
            </g>

            {/* Hydrogen bond hint */}
            <line x1={315} y1={145} x2={346} y2={145} stroke="#34D399" strokeDasharray="3 3" strokeWidth={1.6} />
            <text x={270} y={196} textAnchor="middle" fill="#6EE7B7" fontSize={10}>
              Ligações de H (O—H ··· O)
            </text>

            {/* Ethanol atoms */}
            <AtomSphere cx={96} cy={145} r={16} label="C" fill="#1E293B" stroke="#94A3B8" />
            <AtomSphere cx={170} cy={145} r={16} label="C" fill="#1E293B" stroke="#94A3B8" />
            <AtomSphere cx={244} cy={145} r={16} label="O" fill="#DC2626" stroke="#FCA5A5" />
            <AtomSphere cx={96} cy={98} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={96} cy={192} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={50} cy={145} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={170} cy={98} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={170} cy={192} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={302} cy={145} r={12} label="H" fill="#E2E8F0" stroke="#34D399" textColor="#0B0D12" fontSize={10} />

            {/* Ethanol properties */}
            <rect x={28} y={214} width={150} height={58} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={40} y={234} fill="#8A93A6" fontSize={10.5}>Ponto de ebulição</text>
            <text x={40} y={256} fill="#34D399" fontSize={15} fontWeight={700}>+78 °C (líquido)</text>

            <rect x={188} y={214} width={156} height={58} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={200} y={234} fill="#8A93A6" fontSize={10.5}>Interação dominante</text>
            <text x={200} y={256} fill="#F2F4F8" fontSize={13} fontWeight={600}>Ligação de H (forte)</text>

            {/* Center VS divider */}
            <circle cx={380} cy={156} r={16} fill="#171B24" stroke="#3A4152" strokeWidth={1.5} />
            <text x={380} y={156.5} textAnchor="middle" dominantBaseline="central" fill="#FDE68A" fontSize={15} fontWeight={800}>
              ≠
            </text>

            {/* Right Card: Éter Dimetílico */}
            <rect x={402} y={48} width={342} height={238} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={418} y={72} fill="#FBBF24" fontSize={13.5} fontWeight={700}>
              Éter Dimetílico (Éter)
            </text>
            <text x={728} y={72} textAnchor="end" fill="#8A93A6" fontSize={11.5} fontFamily="monospace">
              CH₃—O—CH₃
            </text>

            {/* Highlight box around -O- */}
            <rect
              x={534}
              y={114}
              width={78}
              height={62}
              rx={10}
              fill="#F59E0B"
              fillOpacity={0.12}
              stroke="#FBBF24"
              strokeDasharray="5 3"
              strokeWidth={1.5}
            />
            <text x={573} y={105} textAnchor="middle" fill="#FDE68A" fontSize={10.5} fontWeight={600}>
              Heteroátomo —O—
            </text>

            {/* Ether bonds */}
            <g stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round">
              <line x1={492} y1={145} x2={573} y2={145} stroke="#FBBF24" />
              <line x1={573} y1={145} x2={654} y2={145} stroke="#FBBF24" />
              {/* Left C - H's */}
              <line x1={492} y1={145} x2={492} y2={100} />
              <line x1={492} y1={145} x2={492} y2={190} />
              <line x1={492} y1={145} x2={448} y2={145} />
              {/* Right C - H's */}
              <line x1={654} y1={145} x2={654} y2={100} />
              <line x1={654} y1={145} x2={654} y2={190} />
              <line x1={654} y1={145} x2={698} y2={145} />
            </g>
            <text x={573} y={194} textAnchor="middle" fill="#FDE68A" fontSize={10}>
              Sem H ligado ao O → sem ligações de H
            </text>

            {/* Ether atoms */}
            <AtomSphere cx={492} cy={145} r={16} label="C" fill="#1E293B" stroke="#94A3B8" />
            <AtomSphere cx={573} cy={145} r={16} label="O" fill="#DC2626" stroke="#FDE68A" />
            <AtomSphere cx={654} cy={145} r={16} label="C" fill="#1E293B" stroke="#94A3B8" />
            <AtomSphere cx={492} cy={98} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={492} cy={192} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={446} cy={145} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={654} cy={98} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={654} cy={192} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={700} cy={145} r={11} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />

            {/* Ether properties */}
            <rect x={414} y={214} width={150} height={58} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={426} y={234} fill="#8A93A6" fontSize={10.5}>Ponto de ebulição</text>
            <text x={426} y={256} fill="#FBBF24" fontSize={15} fontWeight={700}>−24 °C (gás)</text>

            <rect x={574} y={214} width={156} height={58} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={586} y={234} fill="#8A93A6" fontSize={10.5}>Interação dominante</text>
            <text x={586} y={256} fill="#F2F4F8" fontSize={13} fontWeight={600}>Dipolo-dipolo (fraca)</text>
          </svg>
        )}

        {tab === "cadeia-posicao" && chainPosMode === "cadeia" && (
          <svg
            viewBox="0 0 760 296"
            className="h-auto w-full"
            role="img"
            aria-label="Comparação de isomeria de cadeia entre Butano (cadeia normal) e Metilpropano ou Isobutano (cadeia ramificada), ambos C4H10"
          >
            <rect x={210} y={10} width={340} height={28} rx={14} fill="#171B24" stroke="#38BDF8" strokeOpacity={0.5} />
            <text x={380} y={24} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={12.5} fontWeight={700}>
              Isomeria de Cadeia · Mesma fórmula: C₄H₁₀
            </text>

            {/* Left: Butano */}
            <rect x={16} y={48} width={346} height={236} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={32} y={72} fill="#34D399" fontSize={13.5} fontWeight={700}>
              Butano (Cadeia Normal)
            </text>
            <text x={346} y={72} textAnchor="end" fill="#8A93A6" fontSize={11.5}>
              4 carbonos em sequência
            </text>

            {/* Highlight strip for linear main chain */}
            <rect
              x={44}
              y={114}
              width={290}
              height={46}
              rx={23}
              fill="#10B981"
              fillOpacity={0.11}
              stroke="#34D399"
              strokeDasharray="5 3"
              strokeWidth={1.4}
            />
            <g stroke="#34D399" strokeWidth={2.8} strokeLinecap="round">
              <line x1={74} y1={137} x2={150} y2={137} />
              <line x1={150} y1={137} x2={226} y2={137} />
              <line x1={226} y1={137} x2={302} y2={137} />
            </g>
            {[
              { x: 74, label: "CH₃", num: "C1" },
              { x: 150, label: "CH₂", num: "C2" },
              { x: 226, label: "CH₂", num: "C3" },
              { x: 302, label: "CH₃", num: "C4" },
            ].map((c) => (
              <g key={c.num}>
                <circle cx={c.x} cy={137} r={19} fill="#1E293B" stroke="#34D399" strokeWidth={1.8} />
                <text x={c.x} y={137.5} textAnchor="middle" dominantBaseline="central" fill="#F2F4F8" fontSize={11} fontWeight={700}>
                  {c.label}
                </text>
                <rect x={c.x - 13} y={96} width={26} height={16} rx={8} fill="#064E3B" stroke="#34D399" />
                <text x={c.x} y={104.5} textAnchor="middle" dominantBaseline="central" fill="#A7F3D0" fontSize={9.5} fontWeight={700}>
                  {c.num}
                </text>
              </g>
            ))}

            <text x={189} y={182} textAnchor="middle" fill="#A7AFBF" fontSize={11}>
              Só carbonos primários e secundários (sem ramificação)
            </text>
            <rect x={32} y={204} width={314} height={64} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={46} y={226} fill="#34D399" fontSize={12.5} fontWeight={700}>
              P.E. = −0,5 °C (maior superfície de contato)
            </text>
            <text x={46} y={248} fill="#A7AFBF" fontSize={11}>
              Cadeia estendida permite mais interações de London entre moléculas.
            </text>

            {/* Center VS */}
            <circle cx={380} cy={154} r={15} fill="#171B24" stroke="#3A4152" strokeWidth={1.5} />
            <text x={380} y={154.5} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={13} fontWeight={800}>
              ≠
            </text>

            {/* Right: Metilpropano (Isobutano) */}
            <rect x={398} y={48} width={346} height={236} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={414} y={72} fill="#FBBF24" fontSize={13.5} fontWeight={700}>
              Metilpropano / Isobutano (Ramificada)
            </text>

            {/* Main chain highlight */}
            <rect
              x={448}
              y={104}
              width={244}
              height={44}
              rx={22}
              fill="#0EA5E9"
              fillOpacity={0.11}
              stroke="#38BDF8"
              strokeDasharray="5 3"
              strokeWidth={1.4}
            />

            {/* Branch highlight */}
            <rect
              x={530}
              y={158}
              width={80}
              height={36}
              rx={10}
              fill="#F59E0B"
              fillOpacity={0.14}
              stroke="#FBBF24"
              strokeDasharray="4 3"
              strokeWidth={1.4}
            />

            <g stroke="#38BDF8" strokeWidth={2.8} strokeLinecap="round">
              <line x1={484} y1={126} x2={570} y2={126} />
              <line x1={570} y1={126} x2={656} y2={126} />
            </g>
            <line x1={570} y1={126} x2={570} y2={176} stroke="#FBBF24" strokeWidth={2.8} />

            {[
              { x: 484, label: "CH₃", num: "C1" },
              { x: 570, label: "CH", num: "C2" },
              { x: 656, label: "CH₃", num: "C3" },
            ].map((c) => (
              <g key={c.num}>
                <circle cx={c.x} cy={126} r={19} fill="#1E293B" stroke="#38BDF8" strokeWidth={1.8} />
                <text x={c.x} y={126.5} textAnchor="middle" dominantBaseline="central" fill="#F2F4F8" fontSize={11} fontWeight={700}>
                  {c.label}
                </text>
                <rect x={c.x - 13} y={85} width={26} height={16} rx={8} fill="#0C4A6E" stroke="#38BDF8" />
                <text x={c.x} y={93.5} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={9.5} fontWeight={700}>
                  {c.num}
                </text>
              </g>
            ))}

            <circle cx={570} cy={176} r={17} fill="#451A03" stroke="#FBBF24" strokeWidth={1.8} />
            <text x={570} y={176.5} textAnchor="middle" dominantBaseline="central" fill="#FDE68A" fontSize={10.5} fontWeight={700}>
              CH₃
            </text>
            <text x={672} y={180} textAnchor="middle" fill="#FDE68A" fontSize={10.5} fontWeight={600}>
              ← Ramificação metil
            </text>

            <rect x={414} y={204} width={314} height={64} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={428} y={226} fill="#FBBF24" fontSize={12.5} fontWeight={700}>
              P.E. = −11,7 °C (formato mais compacto)
            </text>
            <text x={428} y={248} fill="#A7AFBF" fontSize={11}>
              C2 é carbono terciário → menor área de contato, menor P.E.
            </text>
          </svg>
        )}

        {tab === "cadeia-posicao" && chainPosMode === "posicao" && (
          <svg
            viewBox="0 0 760 296"
            className="h-auto w-full"
            role="img"
            aria-label="Comparação de isomeria de posição entre Propan-1-ol e Propan-2-ol, destacando a numeração C1, C2 e C3"
          >
            <rect x={196} y={10} width={368} height={28} rx={14} fill="#171B24" stroke="#38BDF8" strokeOpacity={0.5} />
            <text x={380} y={24} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={12.5} fontWeight={700}>
              Isomeria de Posição · Mesma função (Álcool) · C₃H₈O
            </text>

            {/* Left: Propan-1-ol */}
            <rect x={16} y={48} width={346} height={236} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={32} y={72} fill="#34D399" fontSize={13.5} fontWeight={700}>
              Propan-1-ol
            </text>
            <text x={346} y={72} textAnchor="end" fill="#A7F3D0" fontSize={11.5} fontWeight={600}>
              —OH no carbono C1
            </text>

            <g stroke="#94A3B8" strokeWidth={2.8} strokeLinecap="round">
              <line x1={88} y1={134} x2={176} y2={134} />
              <line x1={176} y1={134} x2={264} y2={134} />
            </g>
            {/* OH attached to C1 */}
            <line x1={88} y1={134} x2={88} y2={182} stroke="#34D399" strokeWidth={2.8} />
            <rect x={54} y={166} width={68} height={32} rx={10} fill="#10B981" fillOpacity={0.18} stroke="#34D399" strokeWidth={1.6} />
            <text x={88} y={182.5} textAnchor="middle" dominantBaseline="central" fill="#A7F3D0" fontSize={12} fontWeight={700}>
              —OH
            </text>

            {[
              { x: 88, label: "CH₂", num: "C1", active: true },
              { x: 176, label: "CH₂", num: "C2", active: false },
              { x: 264, label: "CH₃", num: "C3", active: false },
            ].map((c) => (
              <g key={c.num}>
                <circle
                  cx={c.x}
                  cy={134}
                  r={20}
                  fill={c.active ? "#064E3B" : "#1E293B"}
                  stroke={c.active ? "#34D399" : "#64748B"}
                  strokeWidth={c.active ? 2.4 : 1.6}
                />
                <text x={c.x} y={134.5} textAnchor="middle" dominantBaseline="central" fill="#F2F4F8" fontSize={11} fontWeight={700}>
                  {c.label}
                </text>
                <rect
                  x={c.x - 15}
                  y={90}
                  width={30}
                  height={18}
                  rx={9}
                  fill={c.active ? "#10B981" : "#171B24"}
                  stroke={c.active ? "#A7F3D0" : "#3A4152"}
                />
                <text
                  x={c.x}
                  y={99.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={c.active ? "#052E16" : "#A7AFBF"}
                  fontSize={10}
                  fontWeight={800}
                >
                  {c.num}
                </text>
              </g>
            ))}

            <rect x={32} y={210} width={314} height={58} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={46} y={232} fill="#34D399" fontSize={12.5} fontWeight={700}>
              Álcool primário · P.E. = +97 °C
            </text>
            <text x={46} y={252} fill="#A7AFBF" fontSize={11}>
              A hidroxila fica na extremidade (C1). Oxida a aldeído → ácido.
            </text>

            {/* Center VS */}
            <circle cx={380} cy={154} r={15} fill="#171B24" stroke="#3A4152" strokeWidth={1.5} />
            <text x={380} y={154.5} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={13} fontWeight={800}>
              ≠
            </text>

            {/* Right: Propan-2-ol */}
            <rect x={398} y={48} width={346} height={236} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={414} y={72} fill="#38BDF8" fontSize={13.5} fontWeight={700}>
              Propan-2-ol (Álcool isopropílico)
            </text>
            <text x={728} y={72} textAnchor="end" fill="#BAE6FD" fontSize={11.5} fontWeight={600}>
              —OH no carbono C2
            </text>

            <g stroke="#94A3B8" strokeWidth={2.8} strokeLinecap="round">
              <line x1={484} y1={134} x2={572} y2={134} />
              <line x1={572} y1={134} x2={660} y2={134} />
            </g>
            {/* OH attached to C2 */}
            <line x1={572} y1={134} x2={572} y2={182} stroke="#38BDF8" strokeWidth={2.8} />
            <rect x={538} y={166} width={68} height={32} rx={10} fill="#0EA5E9" fillOpacity={0.18} stroke="#38BDF8" strokeWidth={1.6} />
            <text x={572} y={182.5} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={12} fontWeight={700}>
              —OH
            </text>

            {[
              { x: 484, label: "CH₃", num: "C1", active: false },
              { x: 572, label: "CH", num: "C2", active: true },
              { x: 660, label: "CH₃", num: "C3", active: false },
            ].map((c) => (
              <g key={c.num}>
                <circle
                  cx={c.x}
                  cy={134}
                  r={20}
                  fill={c.active ? "#0C4A6E" : "#1E293B"}
                  stroke={c.active ? "#38BDF8" : "#64748B"}
                  strokeWidth={c.active ? 2.4 : 1.6}
                />
                <text x={c.x} y={134.5} textAnchor="middle" dominantBaseline="central" fill="#F2F4F8" fontSize={11} fontWeight={700}>
                  {c.label}
                </text>
                <rect
                  x={c.x - 15}
                  y={90}
                  width={30}
                  height={18}
                  rx={9}
                  fill={c.active ? "#38BDF8" : "#171B24"}
                  stroke={c.active ? "#BAE6FD" : "#3A4152"}
                />
                <text
                  x={c.x}
                  y={99.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={c.active ? "#082F49" : "#A7AFBF"}
                  fontSize={10}
                  fontWeight={800}
                >
                  {c.num}
                </text>
              </g>
            ))}

            <rect x={414} y={210} width={314} height={58} rx={10} fill="#171B24" stroke="#262B36" />
            <text x={428} y={232} fill="#38BDF8" fontSize={12.5} fontWeight={700}>
              Álcool secundário · P.E. = +82 °C
            </text>
            <text x={428} y={252} fill="#A7AFBF" fontSize={11}>
              A hidroxila muda para o carbono central (C2). Oxida a cetona.
            </text>
          </svg>
        )}

        {tab === "geometrica" && (
          <svg
            viewBox="0 0 760 315"
            className="h-auto w-full"
            role="img"
            aria-label="Comparação de isomeria geométrica entre cis-1,2-dicloroeteno (polar) e trans-1,2-dicloroeteno (apolar), mostrando a trava da ligação pi e os vetores dipolo"
          >
            <defs>
              <marker id={`arrow-sky-${uid}`} viewBox="0 0 10 10" refX={7} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
              </marker>
              <marker id={`arrow-amber-${uid}`} viewBox="0 0 10 10" refX={7} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
              </marker>
            </defs>

            <rect x={165} y={10} width={430} height={28} rx={14} fill="#171B24" stroke="#A78BFA" strokeOpacity={0.55} />
            <text x={380} y={24} textAnchor="middle" dominantBaseline="central" fill="#DDD6FE" fontSize={12} fontWeight={700}>
              Ligação dupla C=C (nuvem π) trava a rotação · 1,2-dicloroeteno (C₂H₂Cl₂)
            </text>

            {/* Left: CIS */}
            <rect x={16} y={48} width={346} height={254} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={32} y={72} fill="#38BDF8" fontSize={13.5} fontWeight={700}>
              cis-1,2-dicloroeteno
            </text>
            <text x={346} y={72} textAnchor="end" fill="#BAE6FD" fontSize={11} fontWeight={600}>
              Cl no mesmo lado
            </text>

            {/* Reference dashed plane */}
            <line x1={38} y1={164} x2={342} y2={164} stroke="#64748B" strokeDasharray="6 4" strokeWidth={1.3} />
            <text x={338} y={156} textAnchor="end" fill="#8A93A6" fontSize={9.5}>
              Plano C=C
            </text>

            {/* Pi bond lock highlight */}
            <rect x={144} y={146} width={92} height={36} rx={12} fill="#8B5CF6" fillOpacity={0.18} stroke="#A78BFA" strokeDasharray="4 2" />
            <text x={190} y={196} textAnchor="middle" fill="#DDD6FE" fontSize={9.5} fontWeight={600}>
              Trava π (não gira!)
            </text>

            {/* Double bond C=C */}
            <line x1={154} y1={159} x2={226} y2={159} stroke="#F2F4F8" strokeWidth={2.8} />
            <line x1={154} y1={169} x2={226} y2={169} stroke="#A78BFA" strokeWidth={2.8} />

            {/* Bonds to Cl (top) and H (bottom) */}
            <g stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round">
              <line x1={154} y1={164} x2={116} y2={114} />
              <line x1={226} y1={164} x2={264} y2={114} />
              <line x1={154} y1={164} x2={116} y2={212} />
              <line x1={226} y1={164} x2={264} y2={212} />
            </g>

            {/* Dipole arrows along C->Cl */}
            <line x1={144} y1={146} x2={125} y2={122} stroke="#38BDF8" strokeWidth={2} markerEnd={`url(#arrow-sky-${uid})`} />
            <line x1={236} y1={146} x2={255} y2={122} stroke="#38BDF8" strokeWidth={2} markerEnd={`url(#arrow-sky-${uid})`} />

            {/* Resultant dipole arrow */}
            <line x1={190} y1={134} x2={190} y2={88} stroke="#38BDF8" strokeWidth={3} markerEnd={`url(#arrow-sky-${uid})`} />
            <text x={190} y={80} textAnchor="middle" fill="#BAE6FD" fontSize={10.5} fontWeight={700}>
              μ_R ↑ (soma)
            </text>

            {/* Atoms */}
            <AtomSphere cx={154} cy={164} r={14} label="C" fill="#1E293B" stroke="#94A3B8" fontSize={10.5} />
            <AtomSphere cx={226} cy={164} r={14} label="C" fill="#1E293B" stroke="#94A3B8" fontSize={10.5} />
            <AtomSphere cx={112} cy={110} r={16} label="Cl" fill="#059669" stroke="#6EE7B7" textColor="#ECFDF5" fontSize={11} />
            <AtomSphere cx={268} cy={110} r={16} label="Cl" fill="#059669" stroke="#6EE7B7" textColor="#ECFDF5" fontSize={11} />
            <AtomSphere cx={114} cy={214} r={12} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={266} cy={214} r={12} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />

            {/* CIS result box */}
            <rect x={30} y={240} width={318} height={48} rx={10} fill="#0C4A6E" fillOpacity={0.35} stroke="#38BDF8" strokeOpacity={0.6} />
            <text x={189} y={259} textAnchor="middle" fill="#BAE6FD" fontSize={12.5} fontWeight={700}>
              μ ≠ 0 → POLAR · P.E. = +60 °C
            </text>
            <text x={189} y={277} textAnchor="middle" fill="#A7AFBF" fontSize={10.5}>
              Os vetores C→Cl apontam para cima e se somam!
            </text>

            {/* Right: TRANS */}
            <rect x={398} y={48} width={346} height={254} rx={14} fill="#12151C" stroke="#262B36" />
            <text x={414} y={72} fill="#FBBF24" fontSize={13.5} fontWeight={700}>
              trans-1,2-dicloroeteno
            </text>
            <text x={728} y={72} textAnchor="end" fill="#FDE68A" fontSize={11} fontWeight={600}>
              Cl em lados opostos
            </text>

            {/* Reference dashed plane */}
            <line x1={420} y1={164} x2={724} y2={164} stroke="#64748B" strokeDasharray="6 4" strokeWidth={1.3} />
            <text x={720} y={156} textAnchor="end" fill="#8A93A6" fontSize={9.5}>
              Plano C=C
            </text>

            {/* Pi bond lock highlight */}
            <rect x={526} y={146} width={92} height={36} rx={12} fill="#8B5CF6" fillOpacity={0.18} stroke="#A78BFA" strokeDasharray="4 2" />
            <text x={572} y={196} textAnchor="middle" fill="#DDD6FE" fontSize={9.5} fontWeight={600}>
              Trava π (não gira!)
            </text>

            {/* Double bond C=C */}
            <line x1={536} y1={159} x2={608} y2={159} stroke="#F2F4F8" strokeWidth={2.8} />
            <line x1={536} y1={169} x2={608} y2={169} stroke="#A78BFA" strokeWidth={2.8} />

            {/* Bonds */}
            <g stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round">
              <line x1={536} y1={164} x2={498} y2={114} />
              <line x1={608} y1={164} x2={646} y2={114} />
              <line x1={536} y1={164} x2={498} y2={212} />
              <line x1={608} y1={164} x2={646} y2={212} />
            </g>

            {/* Opposing dipole arrows */}
            <line x1={526} y1={146} x2={507} y2={122} stroke="#FBBF24" strokeWidth={2} markerEnd={`url(#arrow-amber-${uid})`} />
            <line x1={618} y1={182} x2={637} y2={204} stroke="#FBBF24" strokeWidth={2} markerEnd={`url(#arrow-amber-${uid})`} />
            <text x={572} y={102} textAnchor="middle" fill="#FDE68A" fontSize={10.5} fontWeight={700}>
              ↖ e ↘ se anulam!
            </text>

            {/* Atoms */}
            <AtomSphere cx={536} cy={164} r={14} label="C" fill="#1E293B" stroke="#94A3B8" fontSize={10.5} />
            <AtomSphere cx={608} cy={164} r={14} label="C" fill="#1E293B" stroke="#94A3B8" fontSize={10.5} />
            <AtomSphere cx={494} cy={110} r={16} label="Cl" fill="#059669" stroke="#6EE7B7" textColor="#ECFDF5" fontSize={11} />
            <AtomSphere cx={650} cy={214} r={16} label="Cl" fill="#059669" stroke="#6EE7B7" textColor="#ECFDF5" fontSize={11} />
            <AtomSphere cx={648} cy={112} r={12} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />
            <AtomSphere cx={496} cy={214} r={12} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10} />

            {/* TRANS result box */}
            <rect x={412} y={240} width={318} height={48} rx={10} fill="#78350F" fillOpacity={0.32} stroke="#FBBF24" strokeOpacity={0.6} />
            <text x={571} y={259} textAnchor="middle" fill="#FDE68A" fontSize={12.5} fontWeight={700}>
              μ = 0 → APOLAR · P.E. = +48 °C
            </text>
            <text x={571} y={277} textAnchor="middle" fill="#A7AFBF" fontSize={10.5}>
              Vetores opostos e iguais cancelam o dipolo resultante!
            </text>
          </svg>
        )}

        {tab === "optica" && (
          <svg
            viewBox="0 0 760 326"
            className="h-auto w-full"
            role="img"
            aria-label="Isomeria óptica do ácido lático com carbono quiral C asterisco diante de um plano espelho e teste interativo de rotação em 180 graus"
          >
            {/* Header badges */}
            <text x={195} y={26} textAnchor="middle" fill="#34D399" fontSize={13.5} fontWeight={700}>
              Enantiômero (+) · Dextrogiro
            </text>
            <text x={195} y={44} textAnchor="middle" fill="#8A93A6" fontSize={11}>
              Ácido L-(+)-lático · gira luz p/ direita
            </text>

            <text x={562} y={26} textAnchor="middle" fill="#38BDF8" fontSize={13.5} fontWeight={700}>
              {rotProgress > 0.5 ? "Enantiômero (−) girado 180°" : "Enantiômero (−) · Levogiro"}
            </text>
            <text x={562} y={44} textAnchor="middle" fill="#8A93A6" fontSize={11}>
              {rotProgress > 0.5
                ? "—COOH e —OH coincidem, mas —CH₃ e —H ficam invertidos!"
                : "Imagem especular · gira luz p/ esquerda"}
            </text>

            {/* Central Mirror Plane */}
            <line
              x1={380}
              y1={24}
              x2={380}
              y2={278}
              stroke="#C7D2FE"
              strokeWidth={2}
              strokeDasharray="7 5"
              strokeOpacity={0.75}
            />
            <rect x={324} y={136} width={112} height={24} rx={12} fill="#171B24" stroke="#C7D2FE" strokeOpacity={0.6} />
            <text x={380} y={148.5} textAnchor="middle" dominantBaseline="central" fill="#E0E7FF" fontSize={10.5} fontWeight={700}>
              Plano Espelho
            </text>

            {/* LEFT MOLECULE (Original, fixed) */}
            {/* Vertical bond to COOH */}
            <line x1={195} y1={160} x2={195} y2={88} stroke="#FBBF24" strokeWidth={2.8} />
            {/* Left in-plane bond to OH */}
            <line x1={195} y1={160} x2={117} y2={172} stroke="#FCA5A5" strokeWidth={2.8} />
            {/* Back-right dashed wedge to H */}
            <g stroke="#7DD3FC" strokeWidth={2.4} strokeLinecap="round">
              <line x1={209} y1={167} x2={211} y2={171} />
              <line x1={217} y1={171} x2={221} y2={177} />
              <line x1={225} y1={175} x2={231} y2={183} />
              <line x1={233} y1={179} x2={241} y2={189} />
            </g>
            {/* Front-right solid wedge to CH3 */}
            <polygon points="198,166 236,216 250,206" fill="#34D399" fillOpacity={0.85} />

            {/* Left Substituent Nodes */}
            <rect x={160} y={66} width={70} height={28} rx={14} fill="#78350F" stroke="#FBBF24" strokeWidth={1.6} />
            <text x={195} y={80.5} textAnchor="middle" dominantBaseline="central" fill="#FDE68A" fontSize={11.5} fontWeight={700}>
              —COOH
            </text>

            <rect x={68} y={158} width={54} height={28} rx={14} fill="#7F1D1D" stroke="#FCA5A5" strokeWidth={1.6} />
            <text x={95} y={172.5} textAnchor="middle" dominantBaseline="central" fill="#FEE2E2" fontSize={11.5} fontWeight={700}>
              —OH
            </text>

            <rect x={236} y={172} width={44} height={24} rx={12} fill="#0C4A6E" stroke="#7DD3FC" strokeWidth={1.4} opacity={0.88} />
            <text x={258} y={184.5} textAnchor="middle" dominantBaseline="central" fill="#E0F2FE" fontSize={10.5} fontWeight={700}>
              —H
            </text>

            <rect x={224} y={206} width={60} height={28} rx={14} fill="#064E3B" stroke="#6EE7B7" strokeWidth={1.8} />
            <text x={254} y={220.5} textAnchor="middle" dominantBaseline="central" fill="#ECFDF5" fontSize={11.5} fontWeight={700}>
              —CH₃
            </text>

            {/* Left Central Chiral Carbon */}
            <circle cx={195} cy={160} r={19} fill="#1E293B" stroke="#E0E7FF" strokeWidth={2.2} />
            <text x={195} y={160.5} textAnchor="middle" dominantBaseline="central" fill="#F2F4F8" fontSize={13} fontWeight={800}>
              C*
            </text>
            <text x={115} y={248} fill="#6EE7B7" fontSize={10} fontWeight={600}>
              Cunha cheia = frente (—CH₃)
            </text>
            <text x={115} y={263} fill="#7DD3FC" fontSize={10} fontWeight={600}>
              Tracejada = trás (—H)
            </text>

            {/* RIGHT MOLECULE (Mirror -> Rotates 180 deg around C*—COOH axis) */}
            {/* Vertical rotation axis hint */}
            <line
              x1={rightCenterX}
              y1={56}
              x2={rightCenterX}
              y2={244}
              stroke="#38BDF8"
              strokeWidth={1.2}
              strokeDasharray="3 4"
              strokeOpacity={rotProgress > 0.05 ? 0.65 : 0.25}
            />

            {/* Top COOH (fixed on vertical axis) */}
            <line x1={rightCenterX} y1={rightCenterY} x2={rightCenterX} y2={88} stroke="#FBBF24" strokeWidth={2.8} />
            <rect x={rightCenterX - 35} y={66} width={70} height={28} rx={14} fill="#78350F" stroke="#FBBF24" strokeWidth={1.6} />
            <text x={rightCenterX} y={80.5} textAnchor="middle" dominantBaseline="central" fill="#FDE68A" fontSize={11.5} fontWeight={700}>
              —COOH
            </text>

            {/* Back groups drawn before C* */}
            {rightGroupsSorted
              .filter((g) => g.pos.z < 0)
              .map((g) => (
                <g key={g.id} opacity={0.85}>
                  <line
                    x1={rightCenterX}
                    y1={rightCenterY}
                    x2={g.pos.x}
                    y2={g.pos.y}
                    stroke={g.stroke}
                    strokeWidth={2.4}
                    strokeDasharray="4 4"
                  />
                  <rect
                    x={g.pos.x - 27}
                    y={g.pos.y - 13}
                    width={54}
                    height={26}
                    rx={13}
                    fill={g.fill}
                    stroke={g.stroke}
                    strokeWidth={1.4}
                  />
                  <text
                    x={g.pos.x}
                    y={g.pos.y + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={g.textColor}
                    fontSize={10.5}
                    fontWeight={700}
                  >
                    {g.label}
                  </text>
                </g>
              ))}

            {/* Right Central Chiral Carbon */}
            <circle cx={rightCenterX} cy={rightCenterY} r={19} fill="#1E293B" stroke="#E0E7FF" strokeWidth={2.2} />
            <text x={rightCenterX} y={rightCenterY + 0.5} textAnchor="middle" dominantBaseline="central" fill="#F2F4F8" fontSize={13} fontWeight={800}>
              C*
            </text>

            {/* In-plane & front groups drawn after C* */}
            {rightGroupsSorted
              .filter((g) => g.pos.z >= 0)
              .map((g) => {
                const isFront = g.pos.z > 0.35;
                return (
                  <g key={g.id}>
                    {isFront ? (
                      <line
                        x1={rightCenterX}
                        y1={rightCenterY}
                        x2={g.pos.x}
                        y2={g.pos.y}
                        stroke={g.stroke}
                        strokeWidth={5.2}
                        strokeLinecap="round"
                        strokeOpacity={0.85}
                      />
                    ) : (
                      <line
                        x1={rightCenterX}
                        y1={rightCenterY}
                        x2={g.pos.x}
                        y2={g.pos.y}
                        stroke={g.stroke}
                        strokeWidth={2.8}
                      />
                    )}
                    <rect
                      x={g.pos.x - 29}
                      y={g.pos.y - 14}
                      width={58}
                      height={28}
                      rx={14}
                      fill={g.fill}
                      stroke={g.stroke}
                      strokeWidth={isFront ? 2 : 1.6}
                    />
                    <text
                      x={g.pos.x}
                      y={g.pos.y + 0.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={g.textColor}
                      fontSize={11}
                      fontWeight={700}
                    >
                      {g.label}
                    </text>
                  </g>
                );
              })}

            {/* Result badges after 180° rotation */}
            {rotProgress > 0.85 ? (
              <g>
                <rect x={426} y={240} width={296} height={48} rx={10} fill="#7F1D1D" fillOpacity={0.35} stroke="#F87171" strokeOpacity={0.7} />
                <text x={574} y={258} textAnchor="middle" fill="#FECACA" fontSize={11.5} fontWeight={700}>
                  ✗ NÃO SOBREPONÍVEL! (Molécula Quiral)
                </text>
                <text x={574} y={276} textAnchor="middle" fill="#FCA5A5" fontSize={10}>
                  ✓ COOH e OH alinham · ✗ CH₃ foi para trás e H veio para frente!
                </text>
              </g>
            ) : (
              <g>
                <rect x={426} y={240} width={296} height={48} rx={10} fill="#171B24" stroke="#262B36" />
                <text x={574} y={258} textAnchor="middle" fill="#BAE6FD" fontSize={11.5} fontWeight={700}>
                  Carbono assimétrico (C*): 4 ligantes distintos
                </text>
                <text x={574} y={276} textAnchor="middle" fill="#A7AFBF" fontSize={10}>
                  Clique em &ldquo;Tentar sobrepor (girar 180°)&rdquo; acima para testar!
                </text>
              </g>
            )}

            {/* Bottom footer rule */}
            <text x={380} y={310} textAnchor="middle" fill="#8A93A6" fontSize={10.5}>
              Regra de ouro: Assim como mão esquerda e mão direita, enantiômeros são imagens no espelho que nunca se sobrepõem.
            </text>
          </svg>
        )}
      </div>

      {/* Concise Didactic Summary */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft leading-relaxed">
        {tab === "funcao" && (
          <p>
            <strong className="text-emerald-300">Por que o P.E. muda tanto (+78 °C vs −24 °C)?</strong>{" "}
            No etanol, o hidrogênio está ligado diretamente ao oxigênio (<code className="text-text">O—H</code>), gerando{" "}
            <strong className="text-text">ligações de hidrogênio</strong> muito fortes. No éter dimetílico, o oxigênio fica entre dois carbonos (<code className="text-text">C—O—C</code>), restando apenas interações dipolo-dipolo mais fracas.
          </p>
        )}
        {tab === "cadeia-posicao" && chainPosMode === "cadeia" && (
          <p>
            <strong className="text-sky-300">Mesma função (alcano), esqueleto diferente:</strong>{" "}
            o butano tem cadeia normal (4 carbonos em linha), enquanto o metilpropano (isobutano) tem cadeia ramificada (3 na principal + 1 metil no C2). Ramificar reduz a superfície de contato e baixa o ponto de ebulição.
          </p>
        )}
        {tab === "cadeia-posicao" && chainPosMode === "posicao" && (
          <p>
            <strong className="text-sky-300">Mesma função e mesma cadeia, muda o endereço:</strong>{" "}
            tanto no propan-1-ol quanto no propan-2-ol há 3 carbonos sem ramificação e o grupo álcool (<code className="text-text">—OH</code>), mas a hidroxila troca de posição (<strong className="text-text">C1 → C2</strong>), mudando o produto de oxidação e o ponto de ebulição.
          </p>
        )}
        {tab === "geometrica" && (
          <p>
            <strong className="text-purple-300">Condição para isomeria Cis/Trans:</strong>{" "}
            precisa de <strong className="text-text">rotação impedida</strong> (dupla <code className="text-text">C=C</code> ou cadeia fechada) e de <strong className="text-text">ligantes diferentes em cada carbono</strong> da dupla (<code className="text-text">R₁ ≠ R₂</code> e <code className="text-text">R₃ ≠ R₄</code>). No isômero <em>cis</em>, os dipolos se somam; no <em>trans</em>, se cancelam.
          </p>
        )}
        {tab === "optica" && (
          <p>
            <strong className="text-emerald-300">O que gera atividade óptica?</strong>{" "}
            Um <strong className="text-text">carbono quiral (C*)</strong> ligado a 4 grupos diferentes produz dois enantiômeros (dextrogiro e levogiro) que desviam a luz plano-polarizada em sentidos opostos. Uma mistura 50%/50% chama-se <strong className="text-text">mistura racêmica</strong> (opticamente inativa).
          </p>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
   2. HIBRIDIZAÇÃO DO CARBONO: sp³, sp² E sp
   ============================================================================ */

type HybridKey = "sp3" | "sp2" | "sp";

type HybridSpec = {
  id: HybridKey;
  badge: string;
  example: string;
  formula: string;
  geometry: string;
  angle: string;
  sigmaCount: number;
  piCount: number;
  bondType: string;
  bondLengthPm: number;
  sCharacter: string;
  rotation: string;
  accent: string;
  summary: string;
};

const HYBRID_SPECS: Record<HybridKey, HybridSpec> = {
  sp3: {
    id: "sp3",
    badge: "sp³",
    example: "Metano",
    formula: "CH₄",
    geometry: "Tetraédrica",
    angle: "109,5°",
    sigmaCount: 4,
    piCount: 0,
    bondType: "4 ligações simples (σ)",
    bondLengthPm: 154,
    sCharacter: "25% s · 75% p",
    rotation: "Rotação livre no eixo σ",
    accent: "#34D399",
    summary:
      "O carbono mistura 1 orbital s com 3 orbitais p, gerando 4 orbitais híbridos sp³ equivalentes apontados para os vértices de um tetraedro (109,5°). Como só há ligações sigma (σ), a ligação C—C gira livremente.",
  },
  sp2: {
    id: "sp2",
    badge: "sp²",
    example: "Eteno",
    formula: "C₂H₄",
    geometry: "Trigonal Plana",
    angle: "120°",
    sigmaCount: 3,
    piCount: 1,
    bondType: "3 σ + 1 π (dupla C=C)",
    bondLengthPm: 134,
    sCharacter: "33% s · 67% p",
    rotation: "Rotação travada pela nuvem π!",
    accent: "#A78BFA",
    summary:
      "Três orbitais sp² ficam no mesmo plano a 120° formando ligações σ. O orbital p puro restante fica perpendicular ao plano e sobrepõe-se lateralmente formando a ligação π (acima e abaixo), que trava a rotação e permite isomeria cis/trans.",
  },
  sp: {
    id: "sp",
    badge: "sp",
    example: "Etino (Acetileno)",
    formula: "C₂H₂",
    geometry: "Linear",
    angle: "180°",
    sigmaCount: 2,
    piCount: 2,
    bondType: "2 σ + 2 π (tripla C≡C)",
    bondLengthPm: 120,
    sCharacter: "50% s · 50% p",
    rotation: "Eixo linear rígido",
    accent: "#38BDF8",
    summary:
      "Apenas 1 orbital s e 1 orbital p se hibridizam, formando 2 orbitais sp alinhados a 180°. Os 2 orbitais p puros restantes formam duas nuvens π perpendiculares entre si, aproximando muito os núcleos (120 pm).",
  },
};

export function CarbonHybridizationInlineVisual({ className }: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [mode, setMode] = useState<HybridKey>("sp2");
  const [playing, setPlaying] = useState(true);

  const animateActive = playing && !reducedMotion;
  const phase = useAnimationPhase(animateActive, 4200);
  const pulse = 0.86 + 0.14 * Math.sin(phase * Math.PI * 2);
  const rotDeg = animateActive ? phase * 360 : 35;

  const spec = HYBRID_SPECS[mode];

  return (
    <section
      aria-label="Estúdio interativo de hibridização do carbono: sp3, sp2 e sp"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className ?? ""}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-naturezas">
            <Atom className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Estrutura Molecular · Orbitais Híbridos</span>
          </div>
          <h3 className="mt-1 text-base sm:text-lg font-semibold text-text">
            Hibridização do Carbono: sp³, sp² e sp
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:shadow-focus"
        >
          {animateActive ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pausar nuvens</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Animar</span>
            </>
          )}
        </button>
      </div>

      {/* Mode Switcher */}
      <div role="tablist" aria-label="Hibridização do carbono" className="mt-4 grid grid-cols-3 gap-2">
        {(["sp3", "sp2", "sp"] as HybridKey[]).map((key) => {
          const item = HYBRID_SPECS[key];
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(key)}
              className={`rounded-xl border px-3 py-2 text-left transition-colors focus-visible:shadow-focus ${
                active
                  ? "border-emerald-400/60 bg-emerald-500/15 text-text"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm sm:text-base font-bold font-mono" style={{ color: active ? item.accent : undefined }}>
                  {item.badge}
                </span>
                <span className="text-[11px] font-mono text-text-muted">{item.formula}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-text-muted truncate">
                {item.geometry} · {item.angle}
              </div>
            </button>
          );
        })}
      </div>

      {/* SVG Canvas */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-bg p-2 sm:p-3">
        <svg
          viewBox="0 0 760 292"
          className="h-auto w-full"
          role="img"
          aria-label={`Diagrama da hibridização ${spec.badge} no ${spec.example} (${spec.formula}), geometria ${spec.geometry}, ângulo ${spec.angle}, com ${spec.sigmaCount} ligações sigma e ${spec.piCount} ligações pi`}
        >
          <defs>
            <radialGradient id={`pi-purple-${uid}`} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.62" />
              <stop offset="65%" stopColor="#8B5CF6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.04" />
            </radialGradient>
            <radialGradient id={`pi-cyan-${uid}`} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.6" />
              <stop offset="65%" stopColor="#0EA5E9" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.04" />
            </radialGradient>
            <radialGradient id={`sigma-emerald-${uid}`} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.06" />
            </radialGradient>
          </defs>

          {/* Left Visual Area (0..495) + Right Telemetry Panel (510..746) */}
          <rect x={12} y={12} width={484} height={268} rx={14} fill="#12151C" stroke="#262B36" />

          {/* === MODE sp3: METANO === */}
          {mode === "sp3" && (
            <g>
              <text x={28} y={36} fill="#34D399" fontSize={13.5} fontWeight={700}>
                Metano (CH₄) — Tetraedro Regular 3D
              </text>
              <text x={28} y={53} fill="#8A93A6" fontSize={11}>
                4 orbitais híbridos sp³ · apenas ligações σ (simples)
              </text>

              {/* Dashed tetrahedral wireframe */}
              <g stroke="#3A4152" strokeWidth={1.1} strokeDasharray="4 4" fill="none">
                <polygon points="248,66 142,212 326,232" />
                <line x1={248} y1={66} x2={342} y2={176} />
                <line x1={142} y1={212} x2={342} y2={176} />
                <line x1={326} y1={232} x2={342} y2={176} />
              </g>

              {/* Translucent sp3 lobes */}
              <ellipse cx={248} cy={120} rx={14} ry={34} fill={`url(#sigma-emerald-${uid})`} opacity={pulse} />
              <ellipse cx={198} cy={184} rx={36} ry={13} transform="rotate(-38 198 184)" fill={`url(#sigma-emerald-${uid})`} opacity={pulse} />
              <ellipse cx={288} cy={196} rx={36} ry={14} transform="rotate(34 288 196)" fill={`url(#sigma-emerald-${uid})`} opacity={pulse} />

              {/* Angle arc 109,5° */}
              <path d="M 248 118 A 42 42 0 0 0 214 185" fill="none" stroke="#FBBF24" strokeWidth={2} />
              <text x={182} y={132} fill="#FDE68A" fontSize={12.5} fontWeight={800}>
                109,5°
              </text>

              {/* Free rotation ring around top bond */}
              <g transform={`translate(248, 102)`}>
                <ellipse cx={0} cy={0} rx={24} ry={7} fill="none" stroke="#34D399" strokeWidth={1.5} strokeDasharray="5 3" />
                <circle
                  cx={24 * Math.cos((rotDeg * Math.PI) / 180)}
                  cy={7 * Math.sin((rotDeg * Math.PI) / 180)}
                  r={3.5}
                  fill="#6EE7B7"
                />
                <text x={32} y={3} fill="#A7F3D0" fontSize={10} fontWeight={600}>
                  Rotação livre (σ)
                </text>
              </g>

              {/* Back dashed wedge to H4 */}
              <g stroke="#94A3B8" strokeWidth={2.4} strokeLinecap="round">
                <line x1={266} y1={164} x2={270} y2={169} />
                <line x1={282} y1={166} x2={286} y2={173} />
                <line x1={298} y1={168} x2={303} y2={177} />
                <line x1={314} y1={170} x2={320} y2={181} />
              </g>
              {/* In-plane bonds */}
              <line x1={248} y1={160} x2={248} y2={68} stroke="#34D399" strokeWidth={3.2} />
              <line x1={248} y1={160} x2={144} y2={212} stroke="#34D399" strokeWidth={3.2} />
              {/* Front solid wedge to H3 */}
              <polygon points="252,165 316,238 332,223" fill="#34D399" fillOpacity={0.9} />

              {/* Sigma labels */}
              <text x={260} y={128} fill="#6EE7B7" fontSize={11} fontWeight={700}>σ</text>
              <text x={196} y={199} fill="#6EE7B7" fontSize={11} fontWeight={700}>σ</text>
              <text x={294} y={214} fill="#052E16" fontSize={11} fontWeight={800}>σ</text>

              {/* Atoms */}
              <AtomSphere cx={340} cy={176} r={13} label="H" fill="#CBD5E1" stroke="#64748B" textColor="#0B0D12" fontSize={10} />
              <AtomSphere cx={248} cy={160} r={20} label="C" fill="#1E293B" stroke="#34D399" fontSize={13} />
              <AtomSphere cx={248} cy={66} r={14} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={11} />
              <AtomSphere cx={142} cy={212} r={14} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={11} />
              <AtomSphere cx={326} cy={232} r={16} label="H" fill="#F8FAFC" stroke="#34D399" textColor="#0B0D12" fontSize={11.5} />

              <text x={28} y={266} fill="#8A93A6" fontSize={10.5}>
                Cunha cheia = saindo do plano (frente) · Tracejada = entrando no plano (trás)
              </text>
            </g>
          )}

          {/* === MODE sp2: ETENO === */}
          {mode === "sp2" && (
            <g>
              <text x={28} y={36} fill="#C4B5FD" fontSize={13.5} fontWeight={700}>
                Eteno (C₂H₄) — Trigonal Plana + Nuvem π
              </text>
              <text x={28} y={53} fill="#8A93A6" fontSize={11}>
                Cada carbono faz 3 ligações σ no plano (120°) e 1 ligação π perpendicular
              </text>

              {/* Molecular horizontal tilted plane */}
              <polygon
                points="68,178 160,126 436,126 350,178"
                fill="#10B981"
                fillOpacity={0.07}
                stroke="#34D399"
                strokeOpacity={0.35}
                strokeDasharray="5 3"
              />
              <text x={358} y={139} fill="#6EE7B7" fontSize={9.5} fontWeight={600}>
                Plano trigonal (σ)
              </text>

              {/* Top & Bottom Pi clouds (translucent purple bridges) */}
              <path
                d="M 190 120 C 190 66, 314 66, 314 120 C 282 114, 222 114, 190 120 Z"
                fill={`url(#pi-purple-${uid})`}
                stroke="#A78BFA"
                strokeWidth={1.6}
                opacity={pulse}
              />
              <path
                d="M 190 184 C 190 238, 314 238, 314 184 C 282 190, 222 190, 190 184 Z"
                fill={`url(#pi-purple-${uid})`}
                stroke="#A78BFA"
                strokeWidth={1.6}
                opacity={pulse}
              />

              {/* Unhybridized p orbital vertical lobes */}
              <ellipse cx={202} cy={112} rx={12} ry={28} fill="#8B5CF6" fillOpacity={0.22} stroke="#C4B5FD" strokeDasharray="3 2" />
              <ellipse cx={202} cy={192} rx={12} ry={28} fill="#8B5CF6" fillOpacity={0.22} stroke="#C4B5FD" strokeDasharray="3 2" />
              <ellipse cx={302} cy={112} rx={12} ry={28} fill="#8B5CF6" fillOpacity={0.22} stroke="#C4B5FD" strokeDasharray="3 2" />
              <ellipse cx={302} cy={192} rx={12} ry={28} fill="#8B5CF6" fillOpacity={0.22} stroke="#C4B5FD" strokeDasharray="3 2" />

              {/* Pi cloud labels */}
              <text x={252} y={92} textAnchor="middle" fill="#EDE9FE" fontSize={12} fontWeight={800}>
                Nuvem π (½ acima)
              </text>
              <text x={252} y={217} textAnchor="middle" fill="#EDE9FE" fontSize={12} fontWeight={800}>
                Nuvem π (½ abaixo)
              </text>

              {/* Sigma C-C & C-H bonds */}
              <line x1={202} y1={152} x2={302} y2={152} stroke="#34D399" strokeWidth={4.5} strokeLinecap="round" />
              <text x={252} y={145} textAnchor="middle" fill="#A7F3D0" fontSize={11} fontWeight={800}>
                σ (sp²–sp²)
              </text>

              <g stroke="#34D399" strokeWidth={2.8} strokeLinecap="round">
                <line x1={202} y1={152} x2={136} y2={132} />
                <line x1={202} y1={152} x2={122} y2={176} />
                <line x1={302} y1={152} x2={372} y2={132} />
                <line x1={302} y1={152} x2={382} y2={176} />
              </g>

              {/* 120° angle arc */}
              <path d="M 164 140 A 38 38 0 0 0 159 166" fill="none" stroke="#FBBF24" strokeWidth={2} />
              <text x={135} y={156} textAnchor="end" fill="#FDE68A" fontSize={12} fontWeight={800}>
                120°
              </text>

              {/* Atoms */}
              <AtomSphere cx={202} cy={152} r={18} label="C" fill="#1E293B" stroke="#C4B5FD" fontSize={12.5} />
              <AtomSphere cx={302} cy={152} r={18} label="C" fill="#1E293B" stroke="#C4B5FD" fontSize={12.5} />
              <AtomSphere cx={134} cy={131} r={13} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10.5} />
              <AtomSphere cx={120} cy={176} r={14} label="H" fill="#F8FAFC" stroke="#34D399" textColor="#0B0D12" fontSize={11} />
              <AtomSphere cx={374} cy={131} r={13} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={10.5} />
              <AtomSphere cx={384} cy={176} r={14} label="H" fill="#F8FAFC" stroke="#34D399" textColor="#0B0D12" fontSize={11} />

              <rect x={28} y={244} width={452} height={26} rx={8} fill="#4C1D95" fillOpacity={0.35} stroke="#A78BFA" strokeOpacity={0.5} />
              <text x={254} y={257.5} textAnchor="middle" dominantBaseline="central" fill="#EDE9FE" fontSize={11} fontWeight={600}>
                Trava de rotação: girar a dupla romperia a sobreposição lateral da nuvem π!
              </text>
            </g>
          )}

          {/* === MODE sp: ETINO === */}
          {mode === "sp" && (
            <g>
              <text x={28} y={36} fill="#38BDF8" fontSize={13.5} fontWeight={700}>
                Etino / Acetileno (C₂H₂) — Linear com 2 Nuvens π
              </text>
              <text x={28} y={53} fill="#8A93A6" fontSize={11}>
                1 ligação σ central + 2 ligações π perpendiculares (π₁ vertical e π₂ frente/trás)
              </text>

              {/* Pi_2 perpendicular (front/back cyan cloud) */}
              <ellipse
                cx={252}
                cy={152}
                rx={76}
                ry={34}
                fill={`url(#pi-cyan-${uid})`}
                stroke="#38BDF8"
                strokeWidth={1.6}
                strokeDasharray="6 3"
                opacity={pulse}
              />

              {/* Pi_1 vertical (top/bottom purple clouds) */}
              <path
                d="M 196 126 C 196 72, 308 72, 308 126 C 278 120, 226 120, 196 126 Z"
                fill={`url(#pi-purple-${uid})`}
                stroke="#A78BFA"
                strokeWidth={1.6}
                opacity={pulse}
              />
              <path
                d="M 196 178 C 196 232, 308 232, 308 178 C 278 184, 226 184, 196 178 Z"
                fill={`url(#pi-purple-${uid})`}
                stroke="#A78BFA"
                strokeWidth={1.6}
                opacity={pulse}
              />

              {/* Labels for the two perpendicular pi clouds */}
              <text x={252} y={96} textAnchor="middle" fill="#EDE9FE" fontSize={11.5} fontWeight={800}>
                Nuvem π₁ (eixo vertical)
              </text>
              <text x={252} y={214} textAnchor="middle" fill="#EDE9FE" fontSize={11.5} fontWeight={800}>
                Nuvem π₁ (abaixo)
              </text>
              <text x={352} y={118} fill="#BAE6FD" fontSize={10.5} fontWeight={700}>
                Nuvem π₂ (90° frente/trás)
              </text>
              <line x1={322} y1={134} x2={348} y2={122} stroke="#38BDF8" strokeWidth={1.2} />

              {/* Linear sigma backbone H - C - C - H */}
              <line x1={96} y1={152} x2={408} y2={152} stroke="#34D399" strokeWidth={4.2} strokeLinecap="round" />
              <text x={252} y={145} textAnchor="middle" fill="#A7F3D0" fontSize={10.5} fontWeight={800}>
                σ (sp–sp)
              </text>
              <text x={148} y={144} textAnchor="middle" fill="#A7F3D0" fontSize={10} fontWeight={700}>σ</text>
              <text x={356} y={144} textAnchor="middle" fill="#A7F3D0" fontSize={10} fontWeight={700}>σ</text>

              {/* 180° angle arc */}
              <path d="M 164 152 A 34 34 0 0 1 232 152" fill="none" stroke="#FBBF24" strokeWidth={1.8} strokeDasharray="3 2" />
              <text x={152} y={192} textAnchor="middle" fill="#FDE68A" fontSize={12.5} fontWeight={800}>
                180° (Linear)
              </text>

              {/* Atoms */}
              <AtomSphere cx={96} cy={152} r={14} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={11} />
              <AtomSphere cx={198} cy={152} r={18} label="C" fill="#1E293B" stroke="#38BDF8" fontSize={12.5} />
              <AtomSphere cx={306} cy={152} r={18} label="C" fill="#1E293B" stroke="#38BDF8" fontSize={12.5} />
              <AtomSphere cx={408} cy={152} r={14} label="H" fill="#E2E8F0" stroke="#94A3B8" textColor="#0B0D12" fontSize={11} />

              <rect x={28} y={244} width={452} height={26} rx={8} fill="#0C4A6E" fillOpacity={0.35} stroke="#38BDF8" strokeOpacity={0.5} />
              <text x={254} y={257.5} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={11} fontWeight={600}>
                Tripla C≡C = 1 ligação σ + 2 ligações π → ligação mais curta (120 pm) e mais energética!
              </text>
            </g>
          )}

          {/* RIGHT TELEMETRY CARD */}
          <rect x={510} y={12} width={238} height={268} rx={14} fill="#12151C" stroke="#262B36" />
          <text x={526} y={36} fill="#8A93A6" fontSize={10.5} fontWeight={700}>
            FICHA DO CARBONO {spec.badge.toUpperCase()}
          </text>

          {/* Metrics rows */}
          <g>
            <rect x={524} y={48} width={210} height={36} rx={8} fill="#171B24" stroke="#262B36" />
            <text x={534} y={62} fill="#8A93A6" fontSize={9.5}>Geometria / Ângulo</text>
            <text x={534} y={77} fill="#F2F4F8" fontSize={12} fontWeight={700}>
              {spec.geometry} ({spec.angle})
            </text>

            <rect x={524} y={91} width={210} height={36} rx={8} fill="#171B24" stroke="#262B36" />
            <text x={534} y={105} fill="#8A93A6" fontSize={9.5}>Ligações por carbono</text>
            <text x={534} y={120} fill={spec.accent} fontSize={12} fontWeight={700}>
              {spec.bondType}
            </text>

            <rect x={524} y={134} width={210} height={36} rx={8} fill="#171B24" stroke="#262B36" />
            <text x={534} y={148} fill="#8A93A6" fontSize={9.5}>Caráter s / Rotação</text>
            <text x={534} y={163} fill="#F2F4F8" fontSize={11} fontWeight={600}>
              {spec.sCharacter}
            </text>
          </g>

          {/* Bond length comparison bars */}
          <text x={526} y={191} fill="#8A93A6" fontSize={10} fontWeight={700}>
            COMPRIMENTO C—C (pm)
          </text>
          {[
            { id: "sp3" as HybridKey, label: "C—C (sp³)", pm: 154, w: 154, color: "#34D399" },
            { id: "sp2" as HybridKey, label: "C=C (sp²)", pm: 134, w: 134, color: "#A78BFA" },
            { id: "sp" as HybridKey, label: "C≡C (sp)", pm: 120, w: 120, color: "#38BDF8" },
          ].map((bar, idx) => {
            const y = 200 + idx * 24;
            const active = bar.id === mode;
            return (
              <g key={bar.id}>
                <text x={526} y={y + 12} fill={active ? "#F2F4F8" : "#8A93A6"} fontSize={10} fontWeight={active ? 700 : 500}>
                  {bar.label}
                </text>
                <rect x={586} y={y + 3} width={118} height={11} rx={5.5} fill="#0B0D12" stroke="#262B36" />
                <rect
                  x={586}
                  y={y + 3}
                  width={(bar.w / 160) * 118}
                  height={11}
                  rx={5.5}
                  fill={bar.color}
                  fillOpacity={active ? 0.95 : 0.35}
                />
                <text x={734} y={y + 12} textAnchor="end" fill={active ? bar.color : "#8A93A6"} fontSize={10} fontWeight={700}>
                  {bar.pm}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Summary Footer */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft leading-relaxed">
        <strong style={{ color: spec.accent }}>{spec.badge} ({spec.example}):</strong> {spec.summary}
      </div>
    </section>
  );
}

/* ============================================================================
   3. EQUILÍBRIO QUÍMICO & PRINCÍPIO DE LE CHATELIER (HABER-BOSCH)
   ============================================================================ */

type PerturbationKey = "inicial" | "n2" | "pressao" | "temperatura" | "catalisador";

type PerturbationSpec = {
  id: PerturbationKey;
  label: string;
  shiftLabel: string;
  shiftColor: string;
  tiltDeg: number;
  vForwardWidth: number;
  vReverseWidth: number;
  speedMultiplier: number;
  nh3Effect: string;
  kcEffect: string;
  explanation: string;
};

const PERTURBATIONS: Record<PerturbationKey, PerturbationSpec> = {
  inicial: {
    id: "inicial",
    label: "Equilíbrio Inicial",
    shiftLabel: "Equilíbrio Dinâmico (v_dir = v_inv)",
    shiftColor: "#34D399",
    tiltDeg: 0,
    vForwardWidth: 3.2,
    vReverseWidth: 3.2,
    speedMultiplier: 1,
    nh3Effect: "Constante",
    kcEffect: "Constante",
    explanation:
      "No equilíbrio químico, as reações direta e inversa não param — elas continuam ocorrendo na mesma velocidade (v_direta = v_inversa), mantendo constantes as concentrações de N₂, H₂ e NH₃.",
  },
  n2: {
    id: "n2",
    label: "+ Concentração de N₂",
    shiftLabel: "Desloca → Direita (Produtos)",
    shiftColor: "#34D399",
    tiltDeg: 7,
    vForwardWidth: 6.2,
    vReverseWidth: 2.2,
    speedMultiplier: 1.35,
    nh3Effect: "↑ Aumenta [NH₃]",
    kcEffect: "Inalterado (T fixa)",
    explanation:
      "Ao injetar mais N₂ (reagente), o sistema reage consumindo o excesso de N₂ e H₂: a velocidade direta dispara temporariamente, deslocando o equilíbrio para a direita e produzindo mais amônia (NH₃).",
  },
  pressao: {
    id: "pressao",
    label: "↑ Pressão (↓ Volume)",
    shiftLabel: "Desloca → Direita (4 mols → 2 mols)",
    shiftColor: "#38BDF8",
    tiltDeg: 7.5,
    vForwardWidth: 6.2,
    vReverseWidth: 2.2,
    speedMultiplier: 1.4,
    nh3Effect: "↑ Aumenta [NH₃]",
    kcEffect: "Inalterado (T fixa)",
    explanation:
      "Aumentar a pressão (comprimir o volume) desloca o equilíbrio para o lado de menor número de mols gasosos. Como 1 N₂ + 3 H₂ somam 4 mols de gás e 2 NH₃ somam apenas 2 mols, o equilíbrio desloca-se para a direita!",
  },
  temperatura: {
    id: "temperatura",
    label: "↑ Temperatura (Aquecer)",
    shiftLabel: "Desloca ← Esquerda (Endotérmica)",
    shiftColor: "#FBBF24",
    tiltDeg: -7.5,
    vForwardWidth: 2.2,
    vReverseWidth: 6.2,
    speedMultiplier: 1.5,
    nh3Effect: "↓ Diminui [NH₃]",
    kcEffect: "↓ K_c diminui!",
    explanation:
      "A síntese da amônia é exotérmica (ΔH = −92 kJ/mol, libera calor nos produtos). Aquecer o sistema favorece a absorção desse calor, ou seja, o sentido endotérmico (← esquerda), decompondo NH₃ e diminuindo o valor de K_c.",
  },
  catalisador: {
    id: "catalisador",
    label: "Adicionar Catalisador",
    shiftLabel: "NÃO desloca o equilíbrio!",
    shiftColor: "#A78BFA",
    tiltDeg: 0,
    vForwardWidth: 5.4,
    vReverseWidth: 5.4,
    speedMultiplier: 2.3,
    nh3Effect: "Inalterado (atinge mais rápido)",
    kcEffect: "Inalterado",
    explanation:
      "Pegadinha clássica do ENEM! O catalisador (como Fe poroso no processo Haber-Bosch) reduz a energia de ativação (Eₐ) igualmente para a reação direta e para a inversa. Ele acelera ambos os sentidos na mesma proporção — não altera o rendimento final nem desloca o equilíbrio!",
  },
};

export function LeChatelierInlineVisual({ className }: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [perturbation, setPerturbation] = useState<PerturbationKey>("inicial");
  const [playing, setPlaying] = useState(true);

  const spec = PERTURBATIONS[perturbation];
  const animateActive = playing && !reducedMotion;
  const phase = useAnimationPhase(animateActive, Math.round(2800 / spec.speedMultiplier));

  const forwardDotX = 324 + phase * 112;
  const reverseDotX = 436 - phase * 112;
  const bob = animateActive ? Math.sin(phase * Math.PI * 2) * 3.5 : 0;
  const isCompressed = perturbation === "pressao";
  const isHeated = perturbation === "temperatura";

  return (
    <section
      aria-label="Simulador interativo do Princípio de Le Chatelier na síntese da amônia"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className ?? ""}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-naturezas">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Físico-Química · Equilíbrio Químico</span>
          </div>
          <h3 className="mt-1 text-base sm:text-lg font-semibold text-text">
            Princípio de Le Chatelier — Síntese da Amônia (Haber-Bosch)
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:shadow-focus"
        >
          {animateActive ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pausar</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Animar</span>
            </>
          )}
        </button>
      </div>

      {/* Equation Banner */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2">
        <div className="font-mono text-xs sm:text-sm font-semibold text-text">
          N₂(g) + 3 H₂(g) <span className="text-emerald-300">⇌</span> 2 NH₃(g) + calor
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-medium text-amber-200">
            ΔH = −92 kJ/mol (Exotérmica)
          </span>
          <span className="rounded-md bg-sky-500/15 px-2 py-0.5 font-medium text-sky-200">
            4 mols gás ⇌ 2 mols gás
          </span>
        </div>
      </div>

      {/* Perturbation Buttons */}
      <div
        role="group"
        aria-label="Perturbações no equilíbrio químico"
        className="mt-3 flex flex-wrap gap-2"
      >
        {(Object.keys(PERTURBATIONS) as PerturbationKey[]).map((key) => {
          const item = PERTURBATIONS[key];
          const active = perturbation === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setPerturbation(key)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:shadow-focus ${
                active
                  ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* SVG Simulation Stage */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-bg p-2 sm:p-3">
        <svg
          viewBox="0 0 760 326"
          className="h-auto w-full"
          role="img"
          aria-label={`Simulação de Le Chatelier no estado ${spec.label}: ${spec.shiftLabel}`}
        >
          <defs>
            <marker id={`lc-dir-${uid}`} viewBox="0 0 10 10" refX={7} refY={5} markerWidth={5.5} markerHeight={5.5} orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
            </marker>
            <marker id={`lc-inv-${uid}`} viewBox="0 0 10 10" refX={7} refY={5} markerWidth={5.5} markerHeight={5.5} orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
            </marker>
          </defs>

          {/* Status Banner */}
          <rect
            x={198}
            y={10}
            width={364}
            height={28}
            rx={14}
            fill="#171B24"
            stroke={spec.shiftColor}
            strokeOpacity={0.7}
          />
          <text x={380} y={24.5} textAnchor="middle" dominantBaseline="central" fill={spec.shiftColor} fontSize={12.5} fontWeight={700}>
            {spec.shiftLabel}
          </text>

          {/* LEFT CHAMBER: REAGENTES (4 mols gás) */}
          <rect
            x={28}
            y={52}
            width={272}
            height={148}
            rx={14}
            fill="#12151C"
            stroke={perturbation === "n2" ? "#38BDF8" : "#262B36"}
            strokeWidth={perturbation === "n2" ? 2 : 1.4}
          />
          <text x={44} y={73} fill="#BAE6FD" fontSize={12.5} fontWeight={700}>
            Reagentes: N₂ + 3 H₂
          </text>
          <text x={286} y={73} textAnchor="end" fill="#8A93A6" fontSize={10.5} fontWeight={600}>
            4 mols gás
          </text>

          {/* Compression Piston when ↑ Pressão */}
          {isCompressed && (
            <g>
              <rect x={36} y={82} width={256} height={18} rx={4} fill="#38BDF8" fillOpacity={0.28} stroke="#38BDF8" />
              <text x={164} y={91.5} textAnchor="middle" dominantBaseline="central" fill="#E0F2FE" fontSize={9.5} fontWeight={700}>
                ↓ Êmbolo comprimindo (↑ Pressão) ↓
              </text>
            </g>
          )}

          {/* Reactant gas molecules */}
          {/* N2 dumbbells (blue) */}
          {[
            { x: 78, y: isCompressed ? 132 : 118, extra: false },
            { x: 162, y: isCompressed ? 168 : 162, extra: false },
            ...(perturbation === "n2"
              ? [
                  { x: 122, y: 112, extra: true },
                  { x: 242, y: 126, extra: true },
                ]
              : []),
          ].map((m, idx) => (
            <g key={`n2-${idx}`} transform={`translate(${m.x}, ${m.y + (idx % 2 === 0 ? bob : -bob)})`}>
              {m.extra && (
                <circle cx={0} cy={0} r={22} fill="#38BDF8" fillOpacity={0.14} stroke="#38BDF8" strokeDasharray="3 2" />
              )}
              <circle cx={-8} cy={0} r={9} fill="#0284C7" stroke="#BAE6FD" strokeWidth={1.3} />
              <circle cx={8} cy={0} r={9} fill="#0284C7" stroke="#BAE6FD" strokeWidth={1.3} />
              <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" fill="#F0F9FF" fontSize={8.5} fontWeight={800}>
                N₂
              </text>
            </g>
          ))}

          {/* H2 dumbbells (silver) */}
          {[
            { x: 236, y: isCompressed ? 156 : 114 },
            { x: 84, y: 170 },
            { x: 242, y: 176 },
            { x: 158, y: isCompressed ? 128 : 114 },
          ].map((m, idx) => (
            <g key={`h2-${idx}`} transform={`translate(${m.x}, ${m.y + (idx % 2 === 0 ? -bob : bob)})`}>
              <circle cx={-5.5} cy={0} r={6.5} fill="#CBD5E1" stroke="#94A3B8" strokeWidth={1.1} />
              <circle cx={5.5} cy={0} r={6.5} fill="#CBD5E1" stroke="#94A3B8" strokeWidth={1.1} />
              <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" fill="#0B0D12" fontSize={7.5} fontWeight={800}>
                H₂
              </text>
            </g>
          ))}

          {/* CENTER DYNAMIC ARROWS */}
          <g>
            {/* Forward arrow (v_direta) */}
            <text x={380} y={96} textAnchor="middle" fill="#6EE7B7" fontSize={10.5} fontWeight={700}>
              v_direta (exotérmica)
            </text>
            <line
              x1={314}
              y1={112}
              x2={440}
              y2={112}
              stroke="#34D399"
              strokeWidth={spec.vForwardWidth}
              strokeLinecap="round"
              markerEnd={`url(#lc-dir-${uid})`}
            />
            <circle cx={forwardDotX} cy={112} r={4} fill="#A7F3D0" />

            {/* Reverse arrow (v_inversa) */}
            <line
              x1={446}
              y1={146}
              x2={320}
              y2={146}
              stroke="#FBBF24"
              strokeWidth={spec.vReverseWidth}
              strokeLinecap="round"
              markerEnd={`url(#lc-inv-${uid})`}
            />
            <circle cx={reverseDotX} cy={146} r={4} fill="#FDE68A" />
            <text x={380} y={166} textAnchor="middle" fill="#FDE68A" fontSize={10.5} fontWeight={700}>
              v_inversa (endotérmica)
            </text>

            {/* Catalyst badge */}
            {perturbation === "catalisador" && (
              <g>
                <rect x={318} y={176} width={124} height={24} rx={12} fill="#4C1D95" fillOpacity={0.5} stroke="#A78BFA" />
                <text x={380} y={188.5} textAnchor="middle" dominantBaseline="central" fill="#EDE9FE" fontSize={10} fontWeight={700}>
                  ⚡ Catalisador (2×)
                </text>
              </g>
            )}
          </g>

          {/* RIGHT CHAMBER: PRODUTOS (2 mols gás) */}
          <rect
            x={460}
            y={52}
            width={272}
            height={148}
            rx={14}
            fill="#12151C"
            stroke={spec.tiltDeg > 0 ? "#34D399" : "#262B36"}
            strokeWidth={spec.tiltDeg > 0 ? 2 : 1.4}
          />
          <text x={476} y={73} fill="#A7F3D0" fontSize={12.5} fontWeight={700}>
            Produto: 2 NH₃ + calor
          </text>
          <text x={718} y={73} textAnchor="end" fill="#8A93A6" fontSize={10.5} fontWeight={600}>
            2 mols gás
          </text>

          {/* Compression Piston right */}
          {isCompressed && (
            <g>
              <rect x={468} y={82} width={256} height={18} rx={4} fill="#38BDF8" fillOpacity={0.28} stroke="#38BDF8" />
              <text x={596} y={91.5} textAnchor="middle" dominantBaseline="central" fill="#E0F2FE" fontSize={9.5} fontWeight={700}>
                Menor volume → cabe melhor aqui!
              </text>
            </g>
          )}

          {/* NH3 molecules */}
          {[
            { x: 528, y: 126 },
            { x: 650, y: 158 },
            ...(spec.tiltDeg > 0
              ? [
                  { x: 644, y: 118 },
                  { x: 540, y: 170 },
                ]
              : []),
          ].map((m, idx) => (
            <g key={`nh3-${idx}`} transform={`translate(${m.x}, ${m.y + (idx % 2 === 0 ? bob : -bob)})`}>
              <circle cx={-10} cy={9} r={5.5} fill="#E2E8F0" stroke="#94A3B8" />
              <circle cx={10} cy={9} r={5.5} fill="#E2E8F0" stroke="#94A3B8" />
              <circle cx={0} cy={12} r={5.5} fill="#E2E8F0" stroke="#94A3B8" />
              <circle cx={0} cy={-2} r={10.5} fill="#059669" stroke="#6EE7B7" strokeWidth={1.4} />
              <text x={0} y={-1.5} textAnchor="middle" dominantBaseline="central" fill="#ECFDF5" fontSize={8} fontWeight={800}>
                NH₃
              </text>
            </g>
          ))}

          {/* Heat waves if ↑ Temperatura */}
          {isHeated && (
            <g>
              {[110, 164, 218, 540, 596, 652].map((hx, i) => (
                <path
                  key={`heat-${i}`}
                  d={`M ${hx} 214 Q ${hx - 5} 206 ${hx} 200 Q ${hx + 5} 194 ${hx} 188`}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  opacity={0.75 + 0.25 * Math.sin(phase * Math.PI * 2 + i)}
                />
              ))}
              <text x={380} y={214} textAnchor="middle" fill="#FDE68A" fontSize={10} fontWeight={700}>
                🔥 Aquecimento favorece ← endotérmica
              </text>
            </g>
          )}

          {/* DYNAMIC TILTING BALANCE BEAM */}
          <g transform="translate(380, 276)">
            {/* Fulcrum triangle */}
            <polygon points="0,0 -20,34 20,34" fill="#1E232E" stroke="#64748B" strokeWidth={1.8} />
            <circle cx={0} cy={0} r={5.5} fill={spec.shiftColor} />

            {/* Tilting beam */}
            <g
              style={{
                transform: `rotate(${spec.tiltDeg}deg)`,
                transition: reducedMotion ? "none" : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <rect x={-230} y={-5} width={460} height={10} rx={5} fill="#262B36" stroke={spec.shiftColor} strokeWidth={1.6} />
              {/* Left pan label */}
              <rect x={-238} y={-28} width={118} height={22} rx={8} fill="#171B24" stroke="#3A4152" />
              <text x={-179} y={-16.5} textAnchor="middle" dominantBaseline="central" fill="#BAE6FD" fontSize={10.5} fontWeight={700}>
                Reagentes (N₂, H₂)
              </text>
              {/* Right pan label */}
              <rect x={120} y={-28} width={118} height={22} rx={8} fill="#171B24" stroke="#3A4152" />
              <text x={179} y={-16.5} textAnchor="middle" dominantBaseline="central" fill="#A7F3D0" fontSize={10.5} fontWeight={700}>
                Produto (NH₃)
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Live Telemetry Chips */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Sentido favorecido</div>
          <div className="mt-0.5 text-xs sm:text-sm font-semibold" style={{ color: spec.shiftColor }}>
            {spec.shiftLabel}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Efeito na amônia [NH₃]</div>
          <div className="mt-0.5 text-xs sm:text-sm font-semibold text-text">{spec.nh3Effect}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Constante de equilíbrio (K_c)</div>
          <div className="mt-0.5 text-xs sm:text-sm font-semibold text-text">{spec.kcEffect}</div>
        </div>
      </div>

      {/* Explanation */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2/70 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft leading-relaxed">
        <strong className="text-text">{spec.label}:</strong> {spec.explanation}
      </div>
    </section>
  );
}

/* ============================================================================
   4. PILHA DE DANIELL — ELETROQUÍMICA ANIMADA (Zn / Zn²⁺ || Cu²⁺ / Cu)
   ============================================================================ */

type DaniellFocus = "global" | "anodo" | "catodo" | "ponte";

const DANIELL_TABS: { id: DaniellFocus; label: string }[] = [
  { id: "global", label: "Reação Global & ΔE°" },
  { id: "anodo", label: "Ânodo (−) Zn" },
  { id: "catodo", label: "Cátodo (+) Cu" },
  { id: "ponte", label: "Ponte Salina (KCl)" },
];

function pointAlongWire(t: number): { x: number; y: number } {
  // Path: (158, 128) -> (158, 48) -> (380, 48) -> (602, 48) -> (602, 128)
  // Total length = 80 + 444 + 80 = 604
  const dist = (t % 1) * 604;
  if (dist < 80) {
    return { x: 158, y: 128 - dist };
  }
  if (dist < 524) {
    return { x: 158 + (dist - 80), y: 48 };
  }
  return { x: 602, y: 48 + (dist - 524) };
}

export function DaniellCellInlineVisual({ className }: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [focus, setFocus] = useState<DaniellFocus>("global");
  const [playing, setPlaying] = useState(true);

  const animateActive = playing && !reducedMotion;
  const phase = useAnimationPhase(animateActive, 4400);

  // Subtle cyclic wear/deposit visual (0.2 -> 1.0 smooth oscillation when playing, 0.72 static when paused)
  const wear = animateActive ? 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) : 0.72;
  const znCorrodePx = wear * 7.5;
  const cuDepositPx = wear * 7.5;

  // Electron positions along external wire
  const electrons = [0, 0.25, 0.5, 0.75].map((offset) => pointAlongWire((phase + offset) % 1));

  // Salt bridge ion positions:
  // Cl- migrates LEFT: (380, 114) -> (262, 114) -> (262, 224)
  const clPos = (offset: number) => {
    const p = (phase + offset) % 1;
    if (p < 0.52) {
      return { x: 380 - (p / 0.52) * 118, y: 114 };
    }
    return { x: 262, y: 114 + ((p - 0.52) / 0.48) * 106 };
  };

  // K+ migrates RIGHT: (380, 114) -> (498, 114) -> (498, 224)
  const kPos = (offset: number) => {
    const p = (phase + offset) % 1;
    if (p < 0.52) {
      return { x: 380 + (p / 0.52) * 118, y: 114 };
    }
    return { x: 498, y: 114 + ((p - 0.52) / 0.48) * 106 };
  };

  const dimZone = (zone: DaniellFocus) => (focus === "global" || focus === zone ? 1 : 0.36);

  return (
    <section
      aria-label="Ilustração animada da Pilha de Daniell com eletrodos de zinco e cobre e ponte salina"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className ?? ""}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-naturezas">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Eletroquímica · Célula Galvânica</span>
          </div>
          <h3 className="mt-1 text-base sm:text-lg font-semibold text-text">
            Pilha de Daniell: Zn(s) | Zn²⁺(aq) || Cu²⁺(aq) | Cu(s)
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:shadow-focus"
        >
          {animateActive ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pausar fluxo</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Animar pilha</span>
            </>
          )}
        </button>
      </div>

      {/* Inspection Tabs */}
      <div role="tablist" aria-label="Inspecionar componentes da Pilha de Daniell" className="mt-4 flex flex-wrap gap-2">
        {DANIELL_TABS.map((item) => {
          const active = focus === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFocus(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:shadow-focus ${
                active
                  ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main SVG Stage */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-bg p-2 sm:p-3">
        <svg
          viewBox="0 0 760 356"
          className="h-auto w-full"
          role="img"
          aria-label="Diagrama animado da Pilha de Daniell: ânodo negativo de zinco sofrendo oxidação à esquerda, fluxo de elétrons pelo fio externo e voltímetro de +1,10 volts para o cátodo positivo de cobre à direita, e ponte salina de KCl no centro"
        >
          <defs>
            <linearGradient id={`zn-metal-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="50%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id={`cu-metal-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id={`zn-sol-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#64748B" stopOpacity="0.26" />
            </linearGradient>
            <linearGradient id={`cu-sol-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.44" />
            </linearGradient>
          </defs>

          {/* EXTERNAL WIRE + VOLTMETER */}
          <g>
            <path
              d="M 158 128 L 158 48 L 602 48 L 602 128"
              fill="none"
              stroke="#64748B"
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <text x={256} y={34} textAnchor="middle" fill="#BAE6FD" fontSize={11.5} fontWeight={700}>
              Fluxo de elétrons (e⁻) →
            </text>
            <text x={504} y={34} textAnchor="middle" fill="#BAE6FD" fontSize={11.5} fontWeight={700}>
              → Do Ânodo para o Cátodo
            </text>

            {/* Animated electrons */}
            {electrons.map((pt, idx) => (
              <g key={`el-${idx}`} transform={`translate(${pt.x}, ${pt.y})`}>
                <circle cx={0} cy={0} r={9} fill="#0EA5E9" fillOpacity={0.28} />
                <circle cx={0} cy={0} r={6} fill="#38BDF8" stroke="#E0F2FE" strokeWidth={1.2} />
                <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" fill="#082F49" fontSize={7.5} fontWeight={900}>
                  e⁻
                </text>
              </g>
            ))}

            {/* Voltmeter */}
            <rect x={324} y={24} width={112} height={46} rx={12} fill="#12151C" stroke="#34D399" strokeWidth={2} />
            <text x={380} y={40} textAnchor="middle" fill="#8A93A6" fontSize={9.5} fontWeight={700}>
              VOLTÍMETRO
            </text>
            <text x={380} y={58} textAnchor="middle" fill="#34D399" fontSize={15} fontWeight={800} fontFamily="monospace">
              +1,10 V
            </text>
          </g>

          {/* LEFT BEAKER: ÂNODO (−) ZINCO */}
          <g opacity={dimZone("anodo")}>
            {focus === "anodo" && (
              <rect x={44} y={114} width={250} height={224} rx={16} fill="none" stroke="#34D399" strokeWidth={2} strokeDasharray="6 4" />
            )}
            {/* Beaker solution ZnSO4 */}
            <rect x={60} y={182} width={220} height={116} rx={8} fill={`url(#zn-sol-${uid})`} />
            {/* Beaker glass walls */}
            <path d="M 58 148 L 58 294 Q 58 302 66 302 L 274 302 Q 282 302 282 294 L 282 148" fill="none" stroke="#64748B" strokeWidth={2.4} />

            {/* Zinc electrode (upper intact + submerged corroding/thinning part) */}
            <rect x={140} y={124} width={36} height={60} rx={4} fill={`url(#zn-metal-${uid})`} stroke="#CBD5E1" strokeWidth={1.2} />
            {/* Submerged corroded electrode */}
            <rect
              x={140 + znCorrodePx}
              y={184}
              width={36 - znCorrodePx * 2}
              height={94}
              rx={3}
              fill={`url(#zn-metal-${uid})`}
              stroke="#94A3B8"
              strokeWidth={1.2}
            />
            {/* Dashed ghost outline showing original mass lost */}
            <rect
              x={140}
              y={184}
              width={36}
              height={94}
              rx={3}
              fill="none"
              stroke="#F87171"
              strokeWidth={1.2}
              strokeDasharray="3 3"
              strokeOpacity={0.75}
            />
            <text x={158} y={154} textAnchor="middle" fill="#0B0D12" fontSize={12} fontWeight={800}>
              Zn
            </text>

            {/* Pole badge (−) */}
            <circle cx={116} cy={136} r={13} fill="#7F1D1D" stroke="#FCA5A5" strokeWidth={1.6} />
            <text x={116} y={136.5} textAnchor="middle" dominantBaseline="central" fill="#FEE2E2" fontSize={16} fontWeight={900}>
              −
            </text>

            {/* Detaching Zn2+ ions moving into solution */}
            {[0, 0.5].map((off, idx) => {
              const p = (phase + off) % 1;
              const ix = 142 - p * 48;
              const iy = 212 + idx * 34 + Math.sin(p * Math.PI) * 8;
              return (
                <g key={`znion-${idx}`} transform={`translate(${ix}, ${iy})`} opacity={1 - p * 0.35}>
                  <circle cx={0} cy={0} r={12} fill="#334155" stroke="#94A3B8" strokeWidth={1.3} />
                  <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" fill="#F2F4F8" fontSize={8.5} fontWeight={700}>
                    Zn²⁺
                  </text>
                </g>
              );
            })}

            <text x={170} y={291} textAnchor="middle" fill="#CBD5E1" fontSize={10} fontWeight={600}>
              Solução ZnSO₄(aq) · [Zn²⁺] ↑
            </text>
            <text x={170} y={322} textAnchor="middle" fill="#FCA5A5" fontSize={12.5} fontWeight={700}>
              ÂNODO (−) · Oxidação
            </text>
            <text x={170} y={339} textAnchor="middle" fill="#A7AFBF" fontSize={10.5} fontFamily="monospace">
              Zn(s) → Zn²⁺ + 2e⁻ (placa corrói ↓)
            </text>
          </g>

          {/* RIGHT BEAKER: CÁTODO (+) COBRE */}
          <g opacity={dimZone("catodo")}>
            {focus === "catodo" && (
              <rect x={466} y={114} width={250} height={224} rx={16} fill="none" stroke="#FBBF24" strokeWidth={2} strokeDasharray="6 4" />
            )}
            {/* Beaker solution CuSO4 (blue) */}
            <rect x={480} y={182} width={220} height={116} rx={8} fill={`url(#cu-sol-${uid})`} />
            {/* Beaker glass walls */}
            <path d="M 478 148 L 478 294 Q 478 302 486 302 L 694 302 Q 702 302 702 294 L 702 148" fill="none" stroke="#64748B" strokeWidth={2.4} />

            {/* Copper electrode + visibly thickening copper deposit */}
            <rect x={584} y={124} width={36} height={154} rx={4} fill={`url(#cu-metal-${uid})`} stroke="#FDE68A" strokeWidth={1.2} />
            {/* Thickening Cu deposit layer on submerged portion */}
            <rect
              x={584 - cuDepositPx}
              y={184}
              width={36 + cuDepositPx * 2}
              height={94}
              rx={5}
              fill="#F59E0B"
              fillOpacity={0.55}
              stroke="#FDE68A"
              strokeWidth={1.4}
            />
            <text x={602} y={154} textAnchor="middle" fill="#451A03" fontSize={12} fontWeight={800}>
              Cu
            </text>

            {/* Pole badge (+) */}
            <circle cx={644} cy={136} r={13} fill="#064E3B" stroke="#6EE7B7" strokeWidth={1.6} />
            <text x={644} y={136.5} textAnchor="middle" dominantBaseline="central" fill="#ECFDF5" fontSize={15} fontWeight={900}>
              +
            </text>

            {/* Cu2+ ions migrating toward the Cu electrode to deposit */}
            {[0, 0.5].map((off, idx) => {
              const p = (phase + off) % 1;
              const ix = 674 - p * 50;
              const iy = 212 + idx * 34 - Math.sin(p * Math.PI) * 6;
              return (
                <g key={`cuion-${idx}`} transform={`translate(${ix}, ${iy})`} opacity={1 - p * 0.25}>
                  <circle cx={0} cy={0} r={12} fill="#0284C7" stroke="#BAE6FD" strokeWidth={1.3} />
                  <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" fill="#F0F9FF" fontSize={8.5} fontWeight={700}>
                    Cu²⁺
                  </text>
                </g>
              );
            })}

            <text x={590} y={291} textAnchor="middle" fill="#BAE6FD" fontSize={10} fontWeight={600}>
              Solução CuSO₄(aq) · [Cu²⁺] ↓
            </text>
            <text x={590} y={322} textAnchor="middle" fill="#FDE68A" fontSize={12.5} fontWeight={700}>
              CÁTODO (+) · Redução
            </text>
            <text x={590} y={339} textAnchor="middle" fill="#A7AFBF" fontSize={10.5} fontFamily="monospace">
              Cu²⁺ + 2e⁻ → Cu(s) (placa engrossa ↑)
            </text>
          </g>

          {/* CENTRAL INVERTED U-TUBE: PONTE SALINA (KCl) */}
          <g opacity={dimZone("ponte")}>
            {/* Outer glass tube */}
            <path
              d="M 262 232 L 262 114 Q 262 100 276 100 L 484 100 Q 498 100 498 114 L 498 232"
              fill="none"
              stroke={focus === "ponte" ? "#34D399" : "#94A3B8"}
              strokeWidth={28}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity={0.28}
            />
            {/* Inner agar/KCl channel */}
            <path
              d="M 262 232 L 262 114 Q 262 100 276 100 L 484 100 Q 498 100 498 114 L 498 232"
              fill="none"
              stroke="#171B24"
              strokeWidth={22}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Cotton plugs */}
            <rect x={251} y={224} width={22} height={10} rx={4} fill="#E2E8F0" fillOpacity={0.75} />
            <rect x={487} y={224} width={22} height={10} rx={4} fill="#E2E8F0" fillOpacity={0.75} />

            <text x={380} y={91} textAnchor="middle" fill="#E0E7FF" fontSize={11} fontWeight={700}>
              Ponte Salina (KCl)
            </text>
            <text x={332} y={136} textAnchor="middle" fill="#6EE7B7" fontSize={9.5} fontWeight={700}>
              ← Cl⁻ (ânion)
            </text>
            <text x={428} y={136} textAnchor="middle" fill="#DDD6FE" fontSize={9.5} fontWeight={700}>
              K⁺ (cátion) →
            </text>

            {/* Animated Cl- migrating left toward Anode */}
            {[0, 0.5].map((off, idx) => {
              const pt = clPos(off);
              return (
                <g key={`cl-${idx}`} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle cx={0} cy={0} r={9.5} fill="#059669" stroke="#A7F3D0" strokeWidth={1.2} />
                  <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" fill="#ECFDF5" fontSize={8} fontWeight={800}>
                    Cl⁻
                  </text>
                </g>
              );
            })}

            {/* Animated K+ migrating right toward Cathode */}
            {[0, 0.5].map((off, idx) => {
              const pt = kPos(off);
              return (
                <g key={`k-${idx}`} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle cx={0} cy={0} r={9.5} fill="#7C3AED" stroke="#DDD6FE" strokeWidth={1.2} />
                  <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" fill="#F5F3FF" fontSize={8} fontWeight={800}>
                    K⁺
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Contextual Formula & Explanation Panel */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2/80 p-3.5 text-xs sm:text-sm text-text-soft leading-relaxed">
        {focus === "global" && (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-200">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)
              </span>
              <span className="rounded-md bg-bg px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                ΔE° = E°_cat − E°_an = (+0,34) − (−0,76) = +1,10 V
              </span>
            </div>
            <p>
              Como <strong className="text-emerald-300">ΔE° &gt; 0 (+1,10 V)</strong>, a reação redox é{" "}
              <strong className="text-text">espontânea</strong> e converte energia química em energia elétrica. Dica mnemônica:{" "}
              <strong className="text-text">CRAO</strong> (Cátodo Reduz, Ânodo Oxida).
            </p>
          </div>
        )}

        {focus === "anodo" && (
          <p>
            <strong className="text-red-300">Ânodo (−) — Oxidação do Zinco (E°_red = −0,76 V):</strong>{" "}
            Por ter menor potencial de redução, o zinco perde elétrons (<code className="text-text">Zn(s) → Zn²⁺(aq) + 2e⁻</code>). A placa metálica <strong className="text-text">sofre corrosão (perde massa)</strong> enquanto os elétrons sobem pelo fio externo em direção ao cobre.
          </p>
        )}

        {focus === "catodo" && (
          <p>
            <strong className="text-amber-200">Cátodo (+) — Redução do Cobre (E°_red = +0,34 V):</strong>{" "}
            Por ter maior potencial de redução, os íons <code className="text-text">Cu²⁺</code> da solução capturam os elétrons que chegam (<code className="text-text">Cu²⁺(aq) + 2e⁻ → Cu(s)</code>). A placa de cobre <strong className="text-text">aumenta de massa</strong> e a solução azul de <code className="text-text">CuSO₄</code> fica progressivamente mais clara.
          </p>
        )}

        {focus === "ponte" && (
          <p>
            <strong className="text-purple-300">Ponte Salina (KCl) — Eletroneutralidade:</strong>{" "}
            Sem ela, o acúmulo de cargas <code className="text-text">Zn²⁺</code> no ânodo e a falta de <code className="text-text">Cu²⁺</code> no cátodo travariam a pilha em frações de segundo. Os ânions <strong className="text-emerald-300">Cl⁻ migram para o ânodo</strong> e os cátions <strong className="text-purple-200">K⁺ migram para o cátodo</strong>, mantendo as soluções eletricamente neutras!
          </p>
        )}
      </div>
    </section>
  );
}
