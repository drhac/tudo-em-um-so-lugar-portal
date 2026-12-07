"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import {
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Dna,
  Layers,
  Leaf,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

type InlineVisualProps = {
  className?: string;
};

/* ============================================================================
   SHARED HOOKS & SHELL
   ============================================================================ */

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

function useAnimationPhase(playing: boolean, reduced: boolean, speed = 1): number {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!playing || reduced) return;
    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setPhase((prev) => (prev + dt * speed) % (Math.PI * 200));
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, reduced, speed]);

  return phase;
}

type VisualShellProps = {
  className?: string;
  badge: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
  controls?: ReactNode;
  takeawayLabel?: string;
  takeaway: string;
};

function VisualShell({
  className,
  badge,
  title,
  subtitle,
  icon,
  headerRight,
  children,
  controls,
  takeawayLabel = "Para fixar",
  takeaway,
}: VisualShellProps): ReactNode {
  return (
    <figure
      className={`rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card my-6 ${className ?? ""}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3.5">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-naturezas/30 bg-naturezas/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            {icon}
            <span>{badge}</span>
          </div>
          <h4 className="mt-1.5 text-base sm:text-lg font-semibold text-text leading-snug">
            {title}
          </h4>
          {subtitle ? (
            <p className="mt-0.5 text-xs sm:text-sm text-text-soft leading-relaxed">
              {subtitle}
            </p>
          ) : null}
        </div>
        {headerRight ? <div className="flex items-center gap-2 shrink-0">{headerRight}</div> : null}
      </div>

      <div className="rounded-xl border border-line bg-[#0B0D12] overflow-hidden">
        {children}
      </div>

      {controls ? <div className="mt-3.5">{controls}</div> : null}

      <figcaption className="mt-3.5 rounded-xl border border-naturezas/25 bg-naturezas/10 px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed text-text-soft">
        <span className="font-semibold text-[#A7F3D0]">{takeawayLabel}: </span>
        {takeaway}
      </figcaption>
    </figure>
  );
}

type PlayToggleProps = {
  playing: boolean;
  onToggle: () => void;
  label?: string;
};

function PlayToggle({ playing, onToggle, label }: PlayToggleProps): ReactNode {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label ?? (playing ? "Pausar animação" : "Reproduzir animação")}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-2 px-3 py-1.5 text-xs font-medium text-text hover:border-naturezas/50 hover:bg-naturezas/15 hover:text-[#A7F3D0] transition-colors focus-visible:shadow-focus"
    >
      {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      <span>{playing ? "Pausar" : "Animar"}</span>
    </button>
  );
}

/* ============================================================================
   1. DNA HELIX INLINE VISUAL
   ============================================================================ */

type DnaBase = "A" | "T" | "C" | "G";

type BasePairSpec = {
  left: DnaBase;
  right: DnaBase;
  bonds: 2 | 3;
};

const DNA_PAIRS: BasePairSpec[] = [
  { left: "A", right: "T", bonds: 2 },
  { left: "C", right: "G", bonds: 3 },
  { left: "T", right: "A", bonds: 2 },
  { left: "G", right: "C", bonds: 3 },
  { left: "A", right: "T", bonds: 2 },
  { left: "G", right: "C", bonds: 3 },
  { left: "C", right: "G", bonds: 3 },
  { left: "T", right: "A", bonds: 2 },
  { left: "A", right: "T", bonds: 2 },
];

const BASE_META: Record<
  DnaBase,
  { name: string; color: string; group: "Purina (anel duplo)" | "Pirimidina (anel simples)" }
> = {
  A: { name: "Adenina", color: "#34D399", group: "Purina (anel duplo)" },
  T: { name: "Timina", color: "#F59E0B", group: "Pirimidina (anel simples)" },
  C: { name: "Citosina", color: "#38BDF8", group: "Pirimidina (anel simples)" },
  G: { name: "Guanina", color: "#A78BFA", group: "Purina (anel duplo)" },
};

export function DnaHelixInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [inspectNucleotide, setInspectNucleotide] = useState(false);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  const phase = useAnimationPhase(playing && !inspectNucleotide, reduced, 1.35);
  const activePair = DNA_PAIRS[selectedIdx] ?? DNA_PAIRS[0];
  const leftMeta = BASE_META[activePair.left];
  const rightMeta = BASE_META[activePair.right];

  // Build smooth backbone paths for the 3D-illusion helix
  const startX = 76;
  const endX = 604;
  const centerY = 128;
  const amp = 62;
  const samples = 48;

  const strand1Pts: Array<{ x: number; y: number }> = [];
  const strand2Pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = startX + t * (endX - startX);
    const angle = t * Math.PI * 2.5 + phase;
    strand1Pts.push({ x, y: centerY - Math.sin(angle) * amp });
    strand2Pts.push({ x, y: centerY + Math.sin(angle) * amp });
  }

  const toPath = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  return (
    <VisualShell
      className={className}
      badge="Genética Molecular • DNA"
      title="Dupla Hélice Antiparalela e Pareamento de Bases"
      subtitle="Clique em qualquer par de bases para ver as ligações de hidrogênio ou inspecione a anatomia de 1 nucleotídeo."
      icon={<Dna className="h-3.5 w-3.5" />}
      headerRight={
        <>
          <button
            type="button"
            onClick={() => setInspectNucleotide((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:shadow-focus ${
              inspectNucleotide
                ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                : "border-line-strong bg-surface-2 text-text-soft hover:border-naturezas/40 hover:text-text"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{inspectNucleotide ? "Ver Dupla Hélice" : "Inspecionar Nucleotídeo"}</span>
          </button>
          {!inspectNucleotide ? (
            <PlayToggle playing={playing} onToggle={() => setPlaying((p) => !p)} />
          ) : null}
        </>
      }
      controls={
        !inspectNucleotide ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-text">Par #{selectedIdx + 1}:</span>
                <span
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold text-[#0B0D12]"
                  style={{ backgroundColor: leftMeta.color }}
                >
                  {activePair.left} — {leftMeta.name}
                </span>
                <span className="font-mono font-bold text-[#A7F3D0]">
                  {activePair.bonds === 2 ? "=" : "≡"}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold text-[#0B0D12]"
                  style={{ backgroundColor: rightMeta.color }}
                >
                  {activePair.right} — {rightMeta.name}
                </span>
              </div>
              <span className="rounded-full border border-naturezas/30 bg-naturezas/15 px-2.5 py-0.5 font-semibold text-[#A7F3D0]">
                {activePair.bonds} ligações de hidrogênio
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Selecionar par de bases">
              {DNA_PAIRS.map((pair, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={`${pair.left}-${pair.right}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-mono font-semibold transition-colors focus-visible:shadow-focus ${
                      isSelected
                        ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                        : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {pair.left}
                    {pair.bonds === 2 ? "=" : "≡"}
                    {pair.right}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg border border-line bg-surface-2 p-2.5">
              <div className="font-semibold text-[#FBBF24]">1. Grupo Fosfato (PO₄³⁻)</div>
              <p className="mt-0.5 text-text-soft">
                Ligado ao carbono 5&apos;. Dá caráter ácido e carga negativa ao DNA.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-surface-2 p-2.5">
              <div className="font-semibold text-[#34D399]">2. Desoxirribose (Pentose)</div>
              <p className="mt-0.5 text-text-soft">
                Açúcar de 5 carbonos sem oxigênio no carbono 2&apos; (mais estável que o RNA).
              </p>
            </div>
            <div className="rounded-lg border border-line bg-surface-2 p-2.5">
              <div className="font-semibold text-[#A78BFA]">3. Base Nitrogenada</div>
              <p className="mt-0.5 text-text-soft">
                Ligada ao carbono 1&apos;. Define a &ldquo;letra&rdquo; genética (A, T, C ou G).
              </p>
            </div>
          </div>
        )
      }
      takeaway={
        inspectNucleotide
          ? "Um nucleotídeo é a unidade básica dos ácidos nucleicos (Fosfato + Pentose + Base). A ligação fosfodiéster une o carbono 3' de um nucleotídeo ao fosfato 5' do seguinte, criando a polaridade 5' → 3'."
          : "As fitas do DNA são antiparalelas (uma corre 5' → 3' e a outra 3' → 5') e complementares: Adenina pareia com Timina (2 ligações H) e Citosina com Guanina (3 ligações H — região mais difícil de desnaturar pelo calor)."
      }
    >
      {!inspectNucleotide ? (
        <svg
          viewBox="0 0 680 256"
          className="w-full h-auto block"
          role="img"
          aria-label="Ilustração interativa da dupla hélice de DNA com fitas antiparalelas 5 linha para 3 linha e 3 linha para 5 linha, pares de bases A=T com duas ligações de hidrogênio e C triplo G com três ligações de hidrogênio"
        >
          {/* Subtle axis guide */}
          <line
            x1="56"
            y1={centerY}
            x2="624"
            y2={centerY}
            stroke="#262B36"
            strokeDasharray="4 6"
            strokeWidth="1"
          />

          {/* Polarity labels */}
          <rect x="14" y="54" width="38" height="22" rx="6" fill="#10B981" fillOpacity="0.18" stroke="#34D399" strokeOpacity="0.45" />
          <text x="33" y="69" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="700">
            5&apos;
          </text>
          <rect x="628" y="54" width="38" height="22" rx="6" fill="#10B981" fillOpacity="0.18" stroke="#34D399" strokeOpacity="0.45" />
          <text x="647" y="69" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="700">
            3&apos;
          </text>

          <rect x="14" y="180" width="38" height="22" rx="6" fill="#0EA5E9" fillOpacity="0.18" stroke="#38BDF8" strokeOpacity="0.45" />
          <text x="33" y="195" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">
            3&apos;
          </text>
          <rect x="628" y="180" width="38" height="22" rx="6" fill="#0EA5E9" fillOpacity="0.18" stroke="#38BDF8" strokeOpacity="0.45" />
          <text x="647" y="195" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">
            5&apos;
          </text>

          {/* Backbone labels */}
          <text x="340" y="24" textAnchor="middle" fill="#A7AFBF" fontSize="11.5" fontWeight="600">
            Esqueleto açúcar-fosfato (fitas antiparalelas) • Clique em um par de bases
          </text>

          {/* Backbones */}
          <path
            d={toPath(strand1Pts)}
            fill="none"
            stroke="#34D399"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d={toPath(strand2Pts)}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Base pairs */}
          {DNA_PAIRS.map((pair, idx) => {
            const t = (idx + 0.5) / DNA_PAIRS.length;
            const x = startX + t * (endX - startX);
            const angle = t * Math.PI * 2.5 + phase;
            const y1 = centerY - Math.sin(angle) * amp;
            const y2 = centerY + Math.sin(angle) * amp;
            const depth = Math.cos(angle);
            const isSelected = idx === selectedIdx;
            const midY = (y1 + y2) / 2;
            const dir = y2 >= y1 ? 1 : -1;
            const halfGap = Math.min(10, Math.abs(y2 - y1) * 0.22);
            const b1End = midY - dir * halfGap;
            const b2Start = midY + dir * halfGap;
            const c1 = BASE_META[pair.left].color;
            const c2 = BASE_META[pair.right].color;
            const bondOffsets = pair.bonds === 2 ? [-4, 4] : [-6, 0, 6];

            return (
              <g
                key={`${pair.left}-${idx}`}
                onClick={() => setSelectedIdx(idx)}
                className="cursor-pointer"
                opacity={isSelected ? 1 : 0.72 + (depth + 1) * 0.14}
              >
                {isSelected ? (
                  <rect
                    x={x - 20}
                    y={Math.min(y1, y2) - 12}
                    width="40"
                    height={Math.abs(y2 - y1) + 24}
                    rx="12"
                    fill="#10B981"
                    fillOpacity="0.14"
                    stroke="#34D399"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                ) : null}

                {/* Base 1 stick */}
                <line
                  x1={x}
                  y1={y1}
                  x2={x}
                  y2={b1End}
                  stroke={c1}
                  strokeWidth={isSelected ? 7 : 5.5}
                  strokeLinecap="round"
                />
                {/* Base 2 stick */}
                <line
                  x1={x}
                  y1={b2Start}
                  x2={x}
                  y2={y2}
                  stroke={c2}
                  strokeWidth={isSelected ? 7 : 5.5}
                  strokeLinecap="round"
                />

                {/* Hydrogen bonds in the center */}
                {Math.abs(y2 - y1) > 18
                  ? bondOffsets.map((dx, bIdx) => (
                      <line
                        key={bIdx}
                        x1={x + dx}
                        y1={b1End}
                        x2={x + dx}
                        y2={b2Start}
                        stroke={isSelected ? "#F2F4F8" : "#A7AFBF"}
                        strokeWidth={isSelected ? 1.8 : 1.3}
                        strokeDasharray="2 2.5"
                      />
                    ))
                  : null}

                {/* Backbone nodes */}
                <circle cx={x} cy={y1} r={isSelected ? 11 : 9} fill="#12151C" stroke={c1} strokeWidth="2.2" />
                <text
                  x={x}
                  y={y1 + 3.8}
                  textAnchor="middle"
                  fill={c1}
                  fontSize="10.5"
                  fontWeight="800"
                >
                  {pair.left}
                </text>

                <circle cx={x} cy={y2} r={isSelected ? 11 : 9} fill="#12151C" stroke={c2} strokeWidth="2.2" />
                <text
                  x={x}
                  y={y2 + 3.8}
                  textAnchor="middle"
                  fill={c2}
                  fontSize="10.5"
                  fontWeight="800"
                >
                  {pair.right}
                </text>
              </g>
            );
          })}

          {/* Legend footer inside SVG */}
          <g transform="translate(88, 232)">
            <circle cx="0" cy="0" r="5" fill="#34D399" />
            <text x="10" y="4" fill="#F2F4F8" fontSize="11">A (Adenina)</text>
            <circle cx="115" cy="0" r="5" fill="#F59E0B" />
            <text x="125" y="4" fill="#F2F4F8" fontSize="11">T (Timina)</text>
            <circle cx="222" cy="0" r="5" fill="#38BDF8" />
            <text x="232" y="4" fill="#F2F4F8" fontSize="11">C (Citosina)</text>
            <circle cx="338" cy="0" r="5" fill="#A78BFA" />
            <text x="348" y="4" fill="#F2F4F8" fontSize="11">G (Guanina)</text>
            <text x="448" y="4" fill="#A7F3D0" fontSize="11" fontWeight="600">
              A=T (2 H) • C≡G (3 H)
            </text>
          </g>
        </svg>
      ) : (
        <svg
          viewBox="0 0 680 256"
          className="w-full h-auto block"
          role="img"
          aria-label="Esquema detalhado de um nucleotídeo de DNA: Grupo Fosfato ligado ao carbono 5 linha da Desoxirribose e Base Nitrogenada ligada ao carbono 1 linha"
        >
          <text x="340" y="26" textAnchor="middle" fill="#A7F3D0" fontSize="12.5" fontWeight="700">
            Anatomia de 1 Nucleotídeo de DNA (Desoxirribonucleotídeo)
          </text>

          {/* Covalent bonds */}
          <line x1="166" y1="98" x2="255" y2="98" stroke="#A7AFBF" strokeWidth="3" />
          <line x1="255" y1="98" x2="278" y2="128" stroke="#A7AFBF" strokeWidth="3" />
          <line x1="396" y1="128" x2="466" y2="128" stroke="#A7AFBF" strokeWidth="3" />

          {/* Next nucleotide dashed connection at 3' */}
          <line
            x1="298"
            y1="194"
            x2="298"
            y2="232"
            stroke="#34D399"
            strokeWidth="2.2"
            strokeDasharray="4 4"
          />
          <text x="308" y="226" fill="#A7F3D0" fontSize="11" fontWeight="600">
            Ligação fosfodiéster (3&apos;-OH → próximo 5&apos;-Fosfato)
          </text>

          {/* Phosphate group */}
          <g transform="translate(130, 98)">
            <circle cx="0" cy="0" r="36" fill="#F59E0B" fillOpacity="0.18" stroke="#FBBF24" strokeWidth="2.5" />
            <text x="0" y="-3" textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="800">
              PO₄³⁻
            </text>
            <text x="0" y="14" textAnchor="middle" fill="#F2F4F8" fontSize="10">
              Fosfato
            </text>
          </g>

          {/* 5' CH2 label */}
          <circle cx="255" cy="98" r="13" fill="#171B24" stroke="#34D399" strokeWidth="2" />
          <text x="255" y="102" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
            5&apos;
          </text>

          {/* Deoxyribose pentagon */}
          <polygon
            points="337,96 396,132 374,194 300,194 278,132"
            fill="#10B981"
            fillOpacity="0.16"
            stroke="#34D399"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Oxygen at top vertex */}
          <circle cx="337" cy="96" r="11" fill="#0B0D12" stroke="#34D399" strokeWidth="1.8" />
          <text x="337" y="100" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
            O
          </text>
          <text x="337" y="150" textAnchor="middle" fill="#F2F4F8" fontSize="12.5" fontWeight="700">
            Desoxirribose
          </text>
          <text x="337" y="166" textAnchor="middle" fill="#A7F3D0" fontSize="10.5">
            (Pentose • 5C)
          </text>

          {/* Carbon labels on pentagon */}
          <text x="406" y="146" fill="#A7AFBF" fontSize="10.5" fontWeight="700">1&apos;</text>
          <text x="384" y="205" fill="#FBBF24" fontSize="10.5" fontWeight="700">2&apos; (-H, sem O!)</text>
          <text x="272" y="205" fill="#A7F3D0" fontSize="10.5" fontWeight="700">3&apos; (-OH)</text>
          <text x="260" y="140" fill="#A7AFBF" fontSize="10.5" fontWeight="700">4&apos;</text>

          {/* Nitrogenous base */}
          <g transform="translate(466, 86)">
            <rect
              x="0"
              y="0"
              width="148"
              height="84"
              rx="14"
              fill="#8B5CF6"
              fillOpacity="0.2"
              stroke="#A78BFA"
              strokeWidth="2.5"
            />
            <text x="74" y="34" textAnchor="middle" fill="#DDD6FE" fontSize="14" fontWeight="800">
              Base Nitrogenada
            </text>
            <text x="74" y="54" textAnchor="middle" fill="#F2F4F8" fontSize="11.5">
              A • T • C • G
            </text>
            <text x="74" y="70" textAnchor="middle" fill="#A7AFBF" fontSize="10">
              (RNA usa U no lugar de T)
            </text>
          </g>
        </svg>
      )}
    </VisualShell>
  );
}

/* ============================================================================
   2. RNA TRANSCRIPTION INLINE VISUAL
   ============================================================================ */

type RnaBase = "A" | "U" | "C" | "G";

const TRANSCRIPTION_TEMPLATE: DnaBase[] = ["T", "A", "C", "G", "A", "T", "C", "G", "T"];
const TRANSCRIPTION_CODING: DnaBase[] = ["A", "T", "G", "C", "T", "A", "G", "C", "A"];
const TRANSCRIPTION_MRNA: RnaBase[] = ["A", "U", "G", "C", "U", "A", "G", "C", "A"];

const RNA_BASE_COLOR: Record<RnaBase, string> = {
  A: "#34D399",
  U: "#FB7185",
  C: "#38BDF8",
  G: "#A78BFA",
};

export function RnaTranscriptionInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [step, setStep] = useState(2);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setStep((prev) => (prev + 1) % (TRANSCRIPTION_TEMPLATE.length + 1));
    }, 1250);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  const maxStep = TRANSCRIPTION_TEMPLATE.length;
  const activeIdx = Math.min(Math.max(step - 1, 0), maxStep - 1);
  const activeTemplate = TRANSCRIPTION_TEMPLATE[activeIdx];
  const activeRna = TRANSCRIPTION_MRNA[activeIdx];
  const isUracilMoment = step > 0 && activeRna === "U";

  const xFor = (i: number) => 116 + i * 56;
  const polyX = step === 0 ? 116 : xFor(activeIdx);

  // Build coding & template curves that open into a bubble around polyX
  const bubbleOffset = (x: number) => {
    const dist = Math.abs(x - polyX);
    const radius = 115;
    if (dist >= radius) return 0;
    return Math.cos((dist / radius) * (Math.PI / 2)) * 46;
  };

  const buildStrandPath = (baseY: number, dir: -1 | 1) => {
    const pts: string[] = [];
    for (let x = 58; x <= 624; x += 12) {
      const y = baseY + dir * bubbleOffset(x);
      pts.push(`${pts.length === 0 ? "M" : "L"} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <VisualShell
      className={className}
      badge="Síntese Proteica • Transcrição"
      title="Bolha de Transcrição: DNA Molde (3' → 5') gera RNAm (5' → 3')"
      subtitle="Observe a RNA Polimerase abrir a dupla hélice e encaixar Uracila (U) sempre que encontra Adenina (A) no DNA molde."
      icon={<Dna className="h-3.5 w-3.5" />}
      headerRight={
        <PlayToggle playing={playing} onToggle={() => setPlaying((p) => !p)} />
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.max(0, s - 1));
              }}
              disabled={step === 0}
              aria-label="Nucleotídeo anterior"
              className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text disabled:opacity-40 hover:border-naturezas/50 focus-visible:shadow-focus"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.min(maxStep, s + 1));
              }}
              disabled={step === maxStep}
              aria-label="Próximo nucleotídeo"
              className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text disabled:opacity-40 hover:border-naturezas/50 focus-visible:shadow-focus"
            >
              <span>Próximo</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
              aria-label="Reiniciar transcrição"
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text-soft hover:border-line-strong hover:text-text focus-visible:shadow-focus"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg border border-line bg-surface-2 px-2.5 py-1 font-mono text-text-soft">
              Progresso: <strong className="text-text">{step}/{maxStep}</strong> bases
            </span>
            {step > 0 ? (
              <span
                className={`rounded-lg border px-2.5 py-1 font-semibold ${
                  isUracilMoment
                    ? "border-[#FB7185]/60 bg-[#FB7185]/15 text-[#FDA4AF]"
                    : "border-naturezas/30 bg-naturezas/15 text-[#A7F3D0]"
                }`}
              >
                DNA Molde {activeTemplate} → RNAm {activeRna}
                {isUracilMoment ? " (Uracila substitui Timina!)" : ""}
              </span>
            ) : (
              <span className="rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-text-soft">
                Pronto para iniciar no promotor
              </span>
            )}
          </div>
        </div>
      }
      takeaway="A RNA Polimerase lê a fita molde do DNA no sentido 3' → 5' e sintetiza o RNAm no sentido 5' → 3'. Regra de ouro para provas: onde o DNA molde tem Adenina (A), o RNAm recebe Uracila (U) — nunca Timina (T)!"
    >
      <svg
        viewBox="0 0 680 274"
        className="w-full h-auto block"
        role="img"
        aria-label="Animação da bolha de transcrição: RNA Polimerase percorre a fita molde de DNA de 3 linha para 5 linha e sintetiza a fita simples de RNA mensageiro de 5 linha para 3 linha, destacando Uracila pareando com Adenina"
      >
        {/* RNA Polymerase enzyme glow */}
        <ellipse
          cx={polyX}
          cy="144"
          rx="96"
          ry="74"
          fill="#10B981"
          fillOpacity="0.11"
          stroke="#34D399"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text x={polyX} y="42" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
          RNA Polimerase
        </text>

        {/* Strand labels */}
        <text x="20" y="92" fill="#A7AFBF" fontSize="10.5" fontWeight="700">5&apos;</text>
        <text x="642" y="92" fill="#A7AFBF" fontSize="10.5" fontWeight="700">3&apos;</text>
        <text x="16" y="75" fill="#8A93A6" fontSize="9.5">DNA codif.</text>

        <text x="20" y="176" fill="#38BDF8" fontSize="10.5" fontWeight="700">3&apos;</text>
        <text x="642" y="176" fill="#38BDF8" fontSize="10.5" fontWeight="700">5&apos;</text>
        <text x="14" y="192" fill="#7DD3FC" fontSize="9.5" fontWeight="600">DNA molde</text>

        {/* DNA strands */}
        <path d={buildStrandPath(100, -1)} fill="none" stroke="#6B7484" strokeWidth="3.5" strokeLinecap="round" />
        <path d={buildStrandPath(168, 1)} fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />

        {/* Closed H-bonds outside bubble */}
        {TRANSCRIPTION_TEMPLATE.map((tBase, idx) => {
          const x = xFor(idx);
          const open = bubbleOffset(x);
          const yTop = 100 - open;
          const yBot = 168 + open;
          const cBase = TRANSCRIPTION_CODING[idx];
          const isCurrent = step > 0 && idx === activeIdx;

          return (
            <g key={`dna-${idx}`}>
              {open < 12 ? (
                <line
                  x1={x}
                  y1={yTop + 11}
                  x2={x}
                  y2={yBot - 11}
                  stroke="#3A4152"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              ) : null}

              {/* Coding base */}
              <circle cx={x} cy={yTop} r="11" fill="#12151C" stroke="#6B7484" strokeWidth="1.5" />
              <text x={x} y={yTop + 4} textAnchor="middle" fill="#A7AFBF" fontSize="10.5" fontWeight="700">
                {cBase}
              </text>

              {/* Template base */}
              <circle
                cx={x}
                cy={yBot}
                r={isCurrent ? 13 : 11.5}
                fill="#12151C"
                stroke={isCurrent ? "#F2F4F8" : BASE_META[tBase].color}
                strokeWidth={isCurrent ? 2.5 : 2}
              />
              <text
                x={x}
                y={yBot + 4}
                textAnchor="middle"
                fill={BASE_META[tBase].color}
                fontSize="11"
                fontWeight="800"
              >
                {tBase}
              </text>
            </g>
          );
        })}

        {/* Growing mRNA strand */}
        {step > 0 ? (
          <g>
            {/* mRNA backbone */}
            <path
              d={TRANSCRIPTION_MRNA.slice(0, step)
                .map((_, idx) => {
                  const x = xFor(idx);
                  const open = bubbleOffset(x);
                  // Inside bubble: aligns near template strand; behind bubble: exits gracefully below
                  const inBubble = idx >= activeIdx - 1;
                  const y = inBubble ? 168 + open - 34 : 232;
                  return `${idx === 0 ? "M" : "L"} ${x} ${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#34D399"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* 5' label on mRNA start */}
            <text
              x={xFor(0) - 24}
              y={(activeIdx <= 1 ? 168 + bubbleOffset(xFor(0)) - 34 : 232) + 4}
              fill="#A7F3D0"
              fontSize="11"
              fontWeight="800"
            >
              5&apos;
            </text>

            {/* mRNA bases */}
            {TRANSCRIPTION_MRNA.slice(0, step).map((rBase, idx) => {
              const x = xFor(idx);
              const open = bubbleOffset(x);
              const inBubble = idx >= activeIdx - 1;
              const y = inBubble ? 168 + open - 34 : 232;
              const yBot = 168 + open;
              const isNew = idx === activeIdx;
              const isU = rBase === "U";

              return (
                <g key={`mrna-${idx}`}>
                  {inBubble ? (
                    <line
                      x1={x}
                      y1={y + 12}
                      x2={x}
                      y2={yBot - 12}
                      stroke={isU ? "#FDA4AF" : "#A7F3D0"}
                      strokeWidth={isNew ? 2.2 : 1.5}
                      strokeDasharray="2.5 2.5"
                    />
                  ) : null}

                  {isU ? (
                    <circle
                      cx={x}
                      cy={y}
                      r={isNew ? 18 : 15}
                      fill="#FB7185"
                      fillOpacity="0.2"
                    />
                  ) : null}

                  <circle
                    cx={x}
                    cy={y}
                    r={isNew ? 13 : 11.5}
                    fill={isU ? "#FB7185" : "#12151C"}
                    stroke={isNew ? "#F2F4F8" : RNA_BASE_COLOR[rBase]}
                    strokeWidth={isNew ? 2.4 : 2}
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill={isU ? "#0B0D12" : RNA_BASE_COLOR[rBase]}
                    fontSize="11"
                    fontWeight="800"
                  >
                    {rBase}
                  </text>

                  {isU && isNew ? (
                    <g transform={`translate(${x}, ${y - 26})`}>
                      <rect x="-44" y="-12" width="88" height="20" rx="6" fill="#FB7185" />
                      <text x="0" y="2" textAnchor="middle" fill="#0B0D12" fontSize="10" fontWeight="800">
                        URACILA (U)!
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {/* 3' growing tip arrow */}
            <text
              x={xFor(activeIdx) + 22}
              y={168 + bubbleOffset(xFor(activeIdx)) - 30}
              fill="#A7F3D0"
              fontSize="11"
              fontWeight="800"
            >
              3&apos; →
            </text>
          </g>
        ) : null}

        {/* Bottom legend */}
        <text x="340" y="262" textAnchor="middle" fill="#8A93A6" fontSize="10.5">
          Pareamento na transcrição: DNA T → RNA A • DNA A → RNA U (destaque rosa) • DNA C → RNA G • DNA G → RNA C
        </text>
      </svg>
    </VisualShell>
  );
}

/* ============================================================================
   3. TRANSLATION RIBOSOME INLINE VISUAL
   ============================================================================ */

type CodonStep = {
  codon: string;
  anticodon: string | null;
  aminoShort: string;
  aminoFull: string;
  color: string;
  isStop?: boolean;
  note: string;
};

const CODON_STEPS: CodonStep[] = [
  {
    codon: "AUG",
    anticodon: "UAC",
    aminoShort: "Met",
    aminoFull: "Metionina (Códon de Início)",
    color: "#34D399",
    note: "Todo polipeptídeo começa no códon AUG (Metionina), posicionado no sítio P do ribossomo.",
  },
  {
    codon: "GCU",
    anticodon: "CGA",
    aminoShort: "Ala",
    aminoFull: "Alanina",
    color: "#38BDF8",
    note: "O RNAt com anticódon CGA entra no sítio A; forma-se a 1ª ligação peptídica entre Met e Ala.",
  },
  {
    codon: "UAC",
    anticodon: "AUG",
    aminoShort: "Tyr",
    aminoFull: "Tirosina",
    color: "#A78BFA",
    note: "O ribossomo desloca-se 1 códon (3 bases) no sentido 5' → 3' e liga Tirosina à cadeia crescente.",
  },
  {
    codon: "GGA",
    anticodon: "CCU",
    aminoShort: "Gly",
    aminoFull: "Glicina",
    color: "#FBBF24",
    note: "O RNAt com anticódon CCU traz Glicina; o RNAt anterior sai vazio pelo sítio E.",
  },
  {
    codon: "UGA",
    anticodon: null,
    aminoShort: "STOP",
    aminoFull: "Códon de Parada (Sem aminoácido)",
    color: "#FB7185",
    isStop: true,
    note: "Nenhum RNAt pareia com UGA! Um fator de liberação entra no sítio A e solta a proteína pronta.",
  },
];

export function TranslationRibosomeInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [codonIdx, setCodonIdx] = useState(1);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setCodonIdx((prev) => (prev + 1) % CODON_STEPS.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  const current = CODON_STEPS[codonIdx] ?? CODON_STEPS[0];
  const peptideCount = current.isStop ? CODON_STEPS.length - 1 : codonIdx + 1;
  const builtChain = CODON_STEPS.slice(0, peptideCount);

  // Center active codon at x=340 by shifting mRNA track
  const codonWidth = 104;
  const trackOffsetX = 340 - codonIdx * codonWidth;

  return (
    <VisualShell
      className={className}
      badge="Síntese Proteica • Tradução"
      title="Ribossomo Lendo Códons do RNAm e Montando a Proteína"
      subtitle="Acompanhe cada trinca (códon), o encaixe do anticódon do RNAt e o crescimento da cadeia polipeptídica até o códon STOP."
      icon={<Sparkles className="h-3.5 w-3.5" />}
      headerRight={
        <PlayToggle playing={playing} onToggle={() => setPlaying((p) => !p)} />
      }
      controls={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Escolher códon">
              {CODON_STEPS.map((item, idx) => {
                const active = idx === codonIdx;
                return (
                  <button
                    key={item.codon}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setCodonIdx(idx);
                    }}
                    aria-pressed={active}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-mono font-bold transition-colors focus-visible:shadow-focus ${
                      active
                        ? item.isStop
                          ? "border-[#FB7185]/60 bg-[#FB7185]/20 text-[#FDA4AF]"
                          : "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                        : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {item.codon} → {item.aminoShort}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setCodonIdx((i) => Math.max(0, i - 1));
                }}
                disabled={codonIdx === 0}
                aria-label="Códon anterior"
                className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text disabled:opacity-40 hover:border-naturezas/50 focus-visible:shadow-focus"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setCodonIdx((i) => Math.min(CODON_STEPS.length - 1, i + 1));
                }}
                disabled={codonIdx === CODON_STEPS.length - 1}
                aria-label="Próximo códon"
                className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text disabled:opacity-40 hover:border-naturezas/50 focus-visible:shadow-focus"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setCodonIdx(0);
                }}
                aria-label="Reiniciar tradução"
                className="rounded-lg border border-line bg-surface-2 p-1.5 text-text-soft hover:border-line-strong hover:text-text focus-visible:shadow-focus"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-text-muted">Leitura atual: </span>
              <span className="font-mono font-bold text-text">{current.codon}</span>
              <span className="text-text-muted"> • Anticódon: </span>
              <span className="font-mono font-bold text-[#BAE6FD]">
                {current.anticodon ?? "Nenhum (Fator de liberação)"}
              </span>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 font-bold text-[#0B0D12]"
              style={{ backgroundColor: current.color }}
            >
              {current.aminoFull}
            </span>
          </div>
        </div>
      }
      takeaway={current.note}
    >
      <svg
        viewBox="0 0 680 282"
        className="w-full h-auto block"
        role="img"
        aria-label="Animação da tradução no ribossomo lendo códons AUG, GCU, UAC, GGA e UGA no RNAm, com RNAt trazendo aminoácidos Met, Ala, Tyr e Gly formando uma cadeia polipeptídica"
      >
        {/* Ribosome large subunit (top) */}
        <path
          d="M 192 204 C 186 112, 232 64, 340 64 C 448 64, 494 112, 488 204 Z"
          fill="#171B24"
          stroke="#3A4152"
          strokeWidth="2.5"
        />
        <text x="218" y="92" fill="#8A93A6" fontSize="10.5" fontWeight="600">
          Subunidade Maior
        </text>

        {/* E, P, A site slots */}
        <g>
          <rect x="218" y="114" width="68" height="82" rx="10" fill="#12151C" stroke="#262B36" strokeDasharray="4 3" />
          <text x="252" y="130" textAnchor="middle" fill="#8A93A6" fontSize="10" fontWeight="700">Sítio E</text>

          <rect x="306" y="114" width="68" height="82" rx="10" fill="#12151C" stroke="#34D399" strokeOpacity="0.45" />
          <text x="340" y="130" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">Sítio P / A</text>

          <rect x="394" y="114" width="68" height="82" rx="10" fill="#12151C" stroke="#262B36" strokeDasharray="4 3" />
          <text x="428" y="130" textAnchor="middle" fill="#8A93A6" fontSize="10" fontWeight="700">Entrada</text>
        </g>

        {/* Growing Polypeptide Chain emerging from top of ribosome */}
        <g transform={current.isStop ? "translate(0, -14)" : "translate(0, 0)"}>
          <text x="340" y="22" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
            {current.isStop
              ? "Polipeptídeo liberado! (4 aminoácidos)"
              : "Cadeia Polipeptídica em crescimento (ligações peptídicas)"}
          </text>
          {builtChain.map((aa, idx) => {
            const spacing = 54;
            const startX = 340 - ((builtChain.length - 1) * spacing) / 2;
            const cx = startX + idx * spacing;
            const cy = 50;
            return (
              <g key={`aa-${aa.aminoShort}`}>
                {idx > 0 ? (
                  <line
                    x1={cx - spacing + 18}
                    y1={cy}
                    x2={cx - 18}
                    y2={cy}
                    stroke="#F2F4F8"
                    strokeWidth="3"
                  />
                ) : null}
                <circle cx={cx} cy={cy} r="18" fill={aa.color} stroke="#0B0D12" strokeWidth="2" />
                <text x={cx} y={cy + 4} textAnchor="middle" fill="#0B0D12" fontSize="11" fontWeight="800">
                  {aa.aminoShort}
                </text>
              </g>
            );
          })}
          {!current.isStop ? (
            <line x1="340" y1="68" x2="340" y2="132" stroke="#A7F3D0" strokeWidth="2.5" strokeDasharray="3 3" />
          ) : null}
        </g>

        {/* Active tRNA OR Stop Release Factor */}
        {!current.isStop && current.anticodon ? (
          <g transform="translate(340, 162)">
            {/* tRNA T-shape */}
            <path
              d="M -22 -14 L -22 14 C -22 24, 22 24, 22 14 L 22 -14 L 10 -14 L 10 -28 L -10 -28 L -10 -14 Z"
              fill={current.color}
              fillOpacity="0.22"
              stroke={current.color}
              strokeWidth="2.2"
            />
            <text x="0" y="-16" textAnchor="middle" fill="#F2F4F8" fontSize="9.5" fontWeight="700">
              RNAt
            </text>
            <text x="0" y="13" textAnchor="middle" fill="#F2F4F8" fontSize="12" fontWeight="800" fontFamily="monospace">
              {current.anticodon}
            </text>
            {/* Base pairing dashes */}
            <line x1="-12" y1="24" x2="-12" y2="39" stroke="#A7F3D0" strokeWidth="1.6" strokeDasharray="2 2" />
            <line x1="0" y1="24" x2="0" y2="39" stroke="#A7F3D0" strokeWidth="1.6" strokeDasharray="2 2" />
            <line x1="12" y1="24" x2="12" y2="39" stroke="#A7F3D0" strokeWidth="1.6" strokeDasharray="2 2" />
          </g>
        ) : (
          <g transform="translate(340, 162)">
            <rect
              x="-44"
              y="-22"
              width="88"
              height="44"
              rx="10"
              fill="#FB7185"
              fillOpacity="0.22"
              stroke="#FB7185"
              strokeWidth="2.2"
            />
            <text x="0" y="-3" textAnchor="middle" fill="#FDA4AF" fontSize="10.5" fontWeight="800">
              Fator de
            </text>
            <text x="0" y="12" textAnchor="middle" fill="#FDA4AF" fontSize="10.5" fontWeight="800">
              Liberação
            </text>
          </g>
        )}

        {/* Exiting empty tRNA on E site when codonIdx > 0 and not stop */}
        {codonIdx > 0 && !current.isStop ? (
          <g transform="translate(252, 162)" opacity="0.55">
            <path
              d="M -16 -10 L -16 10 C -16 18, 16 18, 16 10 L 16 -10 L 7 -10 L 7 -20 L -7 -20 L -7 -10 Z"
              fill="#262B36"
              stroke="#6B7484"
              strokeWidth="1.5"
            />
            <text x="0" y="6" textAnchor="middle" fill="#A7AFBF" fontSize="8.5" fontWeight="700">
              saindo
            </text>
          </g>
        ) : null}

        {/* Ribosome small subunit (bottom) */}
        <path
          d="M 216 234 L 464 234 C 464 260, 424 268, 340 268 C 256 268, 216 260, 216 234 Z"
          fill="#171B24"
          stroke="#3A4152"
          strokeWidth="2.5"
        />
        <text x="340" y="256" textAnchor="middle" fill="#8A93A6" fontSize="10.5" fontWeight="600">
          Subunidade Menor (desliza 5&apos; → 3&apos;)
        </text>

        {/* mRNA ribbon */}
        <line x1="28" y1="216" x2="652" y2="216" stroke="#34D399" strokeWidth="6" strokeLinecap="round" opacity="0.4" />
        <text x="16" y="220" fill="#A7F3D0" fontSize="11" fontWeight="800">5&apos;</text>
        <text x="656" y="220" fill="#A7F3D0" fontSize="11" fontWeight="800">3&apos;</text>

        {/* Sliding codons */}
        {CODON_STEPS.map((item, idx) => {
          const cx = trackOffsetX + idx * codonWidth;
          if (cx < 44 || cx > 636) return null;
          const active = idx === codonIdx;
          return (
            <g
              key={item.codon}
              transform={`translate(${cx}, 216)`}
              onClick={() => {
                setPlaying(false);
                setCodonIdx(idx);
              }}
              className="cursor-pointer"
            >
              <rect
                x="-40"
                y="-15"
                width="80"
                height="30"
                rx="8"
                fill={active ? item.color : "#12151C"}
                stroke={active ? "#F2F4F8" : "#3A4152"}
                strokeWidth={active ? 2.2 : 1.5}
              />
              <text
                x="0"
                y="4.5"
                textAnchor="middle"
                fill={active ? "#0B0D12" : "#F2F4F8"}
                fontSize="13"
                fontWeight="800"
                fontFamily="monospace"
              >
                {item.codon}
              </text>
            </g>
          );
        })}
      </svg>
    </VisualShell>
  );
}

/* ============================================================================
   4. MITOSIS CHROMATIDS INLINE VISUAL
   ============================================================================ */

type MitosisPhase = {
  id: string;
  label: string;
  ploidy: string;
  dna: string;
  highlight: string;
  takeaway: string;
};

const MITOSIS_PHASES: MitosisPhase[] = [
  {
    id: "interfase",
    label: "Intérfase (S)",
    ploidy: "2n = 4",
    dna: "2C → 4C",
    highlight: "DNA duplica antes da divisão",
    takeaway:
      "Na fase S da Intérfase, cada cromossomo se duplica formando duas cromátides-irmãs idênticas unidas pelo centrômero. A quantidade de DNA dobra (2C → 4C), mas a ploidia continua 2n!",
  },
  {
    id: "profase",
    label: "Prófase",
    ploidy: "2n = 4",
    dna: "4C",
    highlight: "Condensação + carioteca fragmenta",
    takeaway:
      "Os cromossomos duplicados (em forma de X) se condensam, a carioteca se desfaz e os centrossomos migram para os polos formando as fibras do fuso mitótico.",
  },
  {
    id: "metafase",
    label: "Metáfase",
    ploidy: "2n = 4",
    dna: "4C",
    highlight: "Alinhamento individual na placa equatorial",
    takeaway:
      "Na Metáfase da Mitose, os cromossomos ficam alinhados UM ABAIXO DO OUTRO na placa equatorial (máxima condensação — ideal para o cariótipo!). Fibras do fuso prendem os dois lados de cada centrômero.",
  },
  {
    id: "anafase",
    label: "Anáfase",
    ploidy: "2n = 4 (por polo)",
    dna: "4C → 2C+2C",
    highlight: "CROMÁTIDES-IRMÃS SE SEPARAM!",
    takeaway:
      "Momento decisivo da Mitose: os centrômeros se rompem e as cromátides-irmãs são puxadas para polos opostos pelas fibras do fuso, passando a ser cromossomos-filhos independentes.",
  },
  {
    id: "telofase",
    label: "Telófase e Citocinese",
    ploidy: "2 × (2n = 4)",
    dna: "2 × 2C",
    highlight: "2 células diploides idênticas",
    takeaway:
      "As cariotecas se reconstituem ao redor de cada conjunto e a citocinese divide o citoplasma, originando 2 células-filhas diploides (2n) geneticamente idênticas à célula-mãe.",
  },
];

function ChromX({
  x,
  y,
  h,
  color,
  angle = 0,
}: {
  x: number;
  y: number;
  h: number;
  color: string;
  angle?: number;
}): ReactNode {
  const half = h / 2;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
      <path
        d={`M -7 ${-half} Q -1 0 -7 ${half}`}
        fill="none"
        stroke={color}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d={`M 7 ${-half} Q 1 0 7 ${half}`}
        fill="none"
        stroke={color}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="4" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.5" />
    </g>
  );
}

function ChromSingle({
  x,
  y,
  h,
  color,
  facing = "left",
}: {
  x: number;
  y: number;
  h: number;
  color: string;
  facing?: "left" | "right";
}): ReactNode {
  const half = h / 2;
  const bend = facing === "left" ? 9 : -9;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M ${bend} ${-half} Q 0 0 ${bend} ${half}`}
        fill="none"
        stroke={color}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="3.5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.3" />
    </g>
  );
}

export function MitosisChromatidsInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(3); // Start on Anáfase or auto-cycle

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % MITOSIS_PHASES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  const anim = useAnimationPhase(playing, reduced, 2.4);
  const pulse = Math.sin(anim) * 4;
  const current = MITOSIS_PHASES[phaseIdx] ?? MITOSIS_PHASES[0];

  const chromSpecs = [
    { y: 80, h: 30, color: "#34D399" },
    { y: 118, h: 30, color: "#38BDF8" },
    { y: 156, h: 22, color: "#A78BFA" },
    { y: 192, h: 22, color: "#FBBF24" },
  ];

  return (
    <VisualShell
      className={className}
      badge="Divisão Celular • Mitose (Equacional)"
      title="Mitose Passo a Passo: Separação das Cromátides-Irmãs"
      subtitle="Acompanhe uma célula 2n = 4 se dividindo em duas células-filhas geneticamente idênticas sem alterar a ploidia."
      icon={<Layers className="h-3.5 w-3.5" />}
      headerRight={
        <>
          <span className="rounded-lg border border-naturezas/30 bg-naturezas/15 px-2.5 py-1 text-xs font-mono font-bold text-[#A7F3D0]">
            {current.ploidy} • {current.dna}
          </span>
          <PlayToggle playing={playing} onToggle={() => setPlaying((p) => !p)} />
        </>
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Fases da Mitose">
            {MITOSIS_PHASES.map((phase, idx) => {
              const active = idx === phaseIdx;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setPhaseIdx(idx);
                  }}
                  aria-pressed={active}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:shadow-focus ${
                    active
                      ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                  }`}
                >
                  {idx + 1}. {phase.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setPhaseIdx((i) => (i - 1 + MITOSIS_PHASES.length) % MITOSIS_PHASES.length);
              }}
              aria-label="Fase anterior"
              className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text hover:border-naturezas/50 focus-visible:shadow-focus"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setPhaseIdx((i) => (i + 1) % MITOSIS_PHASES.length);
              }}
              aria-label="Próxima fase"
              className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text hover:border-naturezas/50 focus-visible:shadow-focus"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      }
      takeaway={current.takeaway}
    >
      <svg
        viewBox="0 0 680 266"
        className="w-full h-auto block"
        role="img"
        aria-label={`Diagrama animado da Mitose na fase ${current.label}: ${current.highlight}`}
      >
        {/* Phase headline banner */}
        <rect x="170" y="12" width="340" height="26" rx="13" fill="#10B981" fillOpacity="0.14" stroke="#34D399" strokeOpacity="0.4" />
        <text x="340" y="29" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
          {current.label}: {current.highlight}
        </text>

        {phaseIdx < 4 ? (
          <g>
            {/* Outer cell membrane */}
            <ellipse
              cx="340"
              cy="138"
              rx={phaseIdx === 3 ? 218 : 184}
              ry="96"
              fill="#12151C"
              stroke="#3A4152"
              strokeWidth="2.5"
            />

            {/* Centrosomes & Spindle fibers */}
            {phaseIdx >= 1 ? (
              <g>
                <circle cx={phaseIdx === 3 ? 148 : 182} cy="138" r="8" fill="#FBBF24" />
                <circle cx={phaseIdx === 3 ? 532 : 498} cy="138" r="8" fill="#FBBF24" />
                <text x={phaseIdx === 3 ? 148 : 182} y="160" textAnchor="middle" fill="#FDE68A" fontSize="9.5">
                  Polo
                </text>
                <text x={phaseIdx === 3 ? 532 : 498} y="160" textAnchor="middle" fill="#FDE68A" fontSize="9.5">
                  Polo
                </text>
              </g>
            ) : null}

            {/* Phase 0: Interfase */}
            {phaseIdx === 0 ? (
              <g>
                <circle
                  cx="340"
                  cy="138"
                  r="78"
                  fill="#10B981"
                  fillOpacity="0.08"
                  stroke="#34D399"
                  strokeWidth="2.2"
                />
                <text x="340" y="232" textAnchor="middle" fill="#A7AFBF" fontSize="11">
                  Carioteca íntegra • Cromossomos duplicados (2 cromátides-irmãs cada)
                </text>
                <ChromX x={308} y={114} h={28} color="#34D399" angle={-18} />
                <ChromX x={372} y={118} h={28} color="#38BDF8" angle={14} />
                <ChromX x={314} y={162} h={22} color="#A78BFA" angle={22} />
                <ChromX x={368} y={160} h={22} color="#FBBF24" angle={-15} />
              </g>
            ) : null}

            {/* Phase 1: Prófase */}
            {phaseIdx === 1 ? (
              <g>
                <circle
                  cx="340"
                  cy="138"
                  r="78"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2"
                  strokeDasharray="6 8"
                  opacity="0.65"
                />
                {chromSpecs.map((c, idx) => (
                  <g key={idx}>
                    <line x1="182" y1="138" x2={290 + (idx % 2) * 95} y2={c.y} stroke="#6B7484" strokeWidth="1.2" strokeDasharray="3 3" />
                    <line x1="498" y1="138" x2={290 + (idx % 2) * 95} y2={c.y} stroke="#6B7484" strokeWidth="1.2" strokeDasharray="3 3" />
                    <ChromX x={290 + (idx % 2) * 95} y={c.y} h={c.h} color={c.color} angle={idx % 2 === 0 ? -12 : 12} />
                  </g>
                ))}
                <text x="340" y="252" textAnchor="middle" fill="#A7AFBF" fontSize="11">
                  Fibras do fuso crescem e carioteca se fragmenta
                </text>
              </g>
            ) : null}

            {/* Phase 2: Metáfase */}
            {phaseIdx === 2 ? (
              <g>
                {/* Equatorial plate */}
                <line x1="340" y1="54" x2="340" y2="222" stroke="#34D399" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
                <text x="340" y="252" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="600">
                  Placa Equatorial: todos os 4 cromossomos alinhados em fila única
                </text>
                {chromSpecs.map((c, idx) => (
                  <g key={idx}>
                    <line x1="182" y1="138" x2="336" y2={c.y} stroke="#A7AFBF" strokeWidth="1.3" opacity="0.65" />
                    <line x1="498" y1="138" x2="344" y2={c.y} stroke="#A7AFBF" strokeWidth="1.3" opacity="0.65" />
                    <ChromX x={340} y={c.y + pulse * 0.25} h={c.h} color={c.color} />
                  </g>
                ))}
              </g>
            ) : null}

            {/* Phase 3: Anáfase */}
            {phaseIdx === 3 ? (
              <g>
                {/* Center split indicator */}
                <line x1="340" y1="62" x2="340" y2="214" stroke="#FB7185" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 5" />
                <text x="340" y="252" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="700">
                  Centrômeros se rompem → cromátides-irmãs migram para polos opostos!
                </text>
                {chromSpecs.map((c, idx) => {
                  const sep = 62 + Math.abs(pulse) * 3.5;
                  const lx = 340 - sep;
                  const rx = 340 + sep;
                  return (
                    <g key={idx}>
                      <line x1="148" y1="138" x2={lx} y2={c.y} stroke="#A7F3D0" strokeWidth="1.4" opacity="0.7" />
                      <line x1="532" y1="138" x2={rx} y2={c.y} stroke="#A7F3D0" strokeWidth="1.4" opacity="0.7" />
                      <ChromSingle x={lx} y={c.y} h={c.h} color={c.color} facing="left" />
                      <ChromSingle x={rx} y={c.y} h={c.h} color={c.color} facing="right" />
                    </g>
                  );
                })}
                {/* Pull arrows */}
                <text x="242" y="64" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">← 4 cromátides</text>
                <text x="438" y="64" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">4 cromátides →</text>
              </g>
            ) : null}
          </g>
        ) : (
          /* Phase 4: Telófase e Citocinese (2 daughter cells) */
          <g>
            {[205, 475].map((cx, cellIdx) => (
              <g key={cellIdx}>
                <circle cx={cx} cy="142" r="88" fill="#12151C" stroke="#34D399" strokeWidth="2.5" />
                <circle
                  cx={cx}
                  cy="142"
                  r="58"
                  fill="#10B981"
                  fillOpacity="0.1"
                  stroke="#34D399"
                  strokeOpacity="0.55"
                  strokeWidth="1.8"
                />
                <ChromSingle x={cx - 22} y={122} h={24} color="#34D399" facing="left" />
                <ChromSingle x={cx + 18} y={122} h={24} color="#38BDF8" facing="right" />
                <ChromSingle x={cx - 18} y={162} h={18} color="#A78BFA" facing="left" />
                <ChromSingle x={cx + 20} y={162} h={18} color="#FBBF24" facing="right" />
                <text x={cx} y="248" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
                  Célula-filha {cellIdx + 1} (2n = 4 • Idêntica!)
                </text>
              </g>
            ))}
            <text x="340" y="146" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="700">
              Citocinese
            </text>
          </g>
        )}
      </svg>
    </VisualShell>
  );
}

/* ============================================================================
   5. MEIOSIS HOMOLOGUES INLINE VISUAL
   ============================================================================ */

type MeiosisPhase = {
  id: string;
  division: "Meiose I (Reducional)" | "Meiose II (Equacional)";
  label: string;
  ploidyBadge: string;
  callout: string;
  takeaway: string;
};

const MEIOSIS_PHASES: MeiosisPhase[] = [
  {
    id: "profase1",
    division: "Meiose I (Reducional)",
    label: "Prófase I (Crossing-Over)",
    ploidyBadge: "2n = 2",
    callout: "Homólogos pareiam e trocam pedaços (permutação)!",
    takeaway:
      "Na Prófase I, o cromossomo materno (azul) e o paterno (âmbar) formam um par homólogo (sinapse) e trocam trechos nos quiasmas (crossing-over), gerando cromátides recombinantes!",
  },
  {
    id: "metafase1",
    division: "Meiose I (Reducional)",
    label: "Metáfase I",
    ploidyBadge: "2n = 2",
    callout: "Homólogos alinham-se AOS PARES no centro",
    takeaway:
      "Diferente da Mitose, os cromossomos homólogos alinham-se LADO A LADO na placa equatorial. A orientação aleatória de cada par gera segregação independente!",
  },
  {
    id: "anafase1",
    division: "Meiose I (Reducional)",
    label: "Anáfase I",
    ploidyBadge: "2n → n",
    callout: "HOMÓLOGOS SE SEPARAM (centrômeros INTACTOS!)",
    takeaway:
      "PEGADINHA CLÁSSICA: na Anáfase I os centrômeros NÃO se rompem! Cada cromossomo inteiro (ainda com 2 cromátides) vai para um polo, reduzindo a ploidia pela metade (2n → n).",
  },
  {
    id: "meiose2",
    division: "Meiose II (Equacional)",
    label: "Metáfase II & Anáfase II",
    ploidyBadge: "n → n",
    callout: "CROMÁTIDES-IRMÃS recombinadas se separam!",
    takeaway:
      "Agora, dentro das 2 células haploides (n), os centrômeros finalmente se rompem e as cromátides-irmãs (uma pura e outra recombinada bicolor) se separam para polos opostos!",
  },
  {
    id: "telofase2",
    division: "Meiose II (Equacional)",
    label: "Telófase II",
    ploidyBadge: "4 × n",
    callout: "4 células haploides (n) geneticamente DISTINTAS!",
    takeaway:
      "Resultado final da Meiose: 4 gametas/esporos haploides (n) diferentes entre si — dois parentais puros e dois recombinantes bicolores graças ao crossing-over.",
  },
];

function RecombinantChromX({
  x,
  y,
  primary,
  secondary,
  recombinedSide,
}: {
  x: number;
  y: number;
  primary: string;
  secondary: string;
  recombinedSide: "none" | "right" | "left";
}): ReactNode {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Left chromatid */}
      <path d="M -9 -24 Q -2 0 -9 8" fill="none" stroke={primary} strokeWidth="6.5" strokeLinecap="round" />
      <path
        d="M -9 8 L -9 24"
        fill="none"
        stroke={recombinedSide === "left" ? secondary : primary}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      {/* Right chromatid */}
      <path d="M 9 -24 Q 2 0 9 8" fill="none" stroke={primary} strokeWidth="6.5" strokeLinecap="round" />
      <path
        d="M 9 8 L 9 24"
        fill="none"
        stroke={recombinedSide === "right" ? secondary : primary}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      {/* Intact centromere */}
      <circle cx="0" cy="0" r="5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.6" />
    </g>
  );
}

function RecombinantSingle({
  x,
  y,
  primary,
  tipColor,
}: {
  x: number;
  y: number;
  primary: string;
  tipColor?: string;
}): ReactNode {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M 0 -20 L 0 6" fill="none" stroke={primary} strokeWidth="6.5" strokeLinecap="round" />
      <path
        d="M 0 6 L 0 20"
        fill="none"
        stroke={tipColor ?? primary}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-2" r="4" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.4" />
    </g>
  );
}

export function MeiosisHomologuesInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % MEIOSIS_PHASES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  const anim = useAnimationPhase(playing, reduced, 2.2);
  const drift = Math.abs(Math.sin(anim)) * 12;
  const current = MEIOSIS_PHASES[phaseIdx] ?? MEIOSIS_PHASES[0];
  const isMeiosisI = phaseIdx <= 2;

  return (
    <VisualShell
      className={className}
      badge="Divisão Celular • Meiose I e II"
      title="Homólogos vs Cromátides-Irmãs: Nunca Mais Confunda!"
      subtitle="Acompanhe 1 par homólogo (Materno azul + Paterno âmbar) passando pelo crossing-over até gerar 4 células haploides distintas."
      icon={<Layers className="h-3.5 w-3.5" />}
      headerRight={
        <>
          <span
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
              isMeiosisI
                ? "border-[#38BDF8]/45 bg-[#0EA5E9]/15 text-[#BAE6FD]"
                : "border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#FDE68A]"
            }`}
          >
            {current.division} • {current.ploidyBadge}
          </span>
          <PlayToggle playing={playing} onToggle={() => setPlaying((p) => !p)} />
        </>
      }
      controls={
        <div className="space-y-2.5">
          {/* Contrast callout banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div
              className={`rounded-xl border px-3 py-2 transition-colors ${
                isMeiosisI
                  ? "border-[#38BDF8]/55 bg-[#0EA5E9]/15 text-[#BAE6FD]"
                  : "border-line bg-surface-2 text-text-muted"
              }`}
            >
              <strong className="text-text">Meiose I (Reducional):</strong> separa{" "}
              <span className="font-bold text-[#38BDF8]">CROMOSSOMOS HOMÓLOGOS</span> (2n → n; centrômero intacto).
            </div>
            <div
              className={`rounded-xl border px-3 py-2 transition-colors ${
                !isMeiosisI
                  ? "border-[#F59E0B]/55 bg-[#F59E0B]/15 text-[#FDE68A]"
                  : "border-line bg-surface-2 text-text-muted"
              }`}
            >
              <strong className="text-text">Meiose II (Equacional):</strong> separa{" "}
              <span className="font-bold text-[#FBBF24]">CROMÁTIDES-IRMÃS</span> (n → n; centrômero se rompe).
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Fases da Meiose">
              {MEIOSIS_PHASES.map((phase, idx) => {
                const active = idx === phaseIdx;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setPhaseIdx(idx);
                    }}
                    aria-pressed={active}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:shadow-focus ${
                      active
                        ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                        : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {idx + 1}. {phase.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhaseIdx((i) => (i - 1 + MEIOSIS_PHASES.length) % MEIOSIS_PHASES.length);
                }}
                aria-label="Fase anterior da meiose"
                className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text hover:border-naturezas/50 focus-visible:shadow-focus"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhaseIdx((i) => (i + 1) % MEIOSIS_PHASES.length);
                }}
                aria-label="Próxima fase da meiose"
                className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text hover:border-naturezas/50 focus-visible:shadow-focus"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      }
      takeaway={current.takeaway}
    >
      <svg
        viewBox="0 0 680 282"
        className="w-full h-auto block"
        role="img"
        aria-label={`Diagrama animado da Meiose em ${current.label}: ${current.callout}`}
      >
        {/* Top callout */}
        <rect x="130" y="12" width="420" height="26" rx="13" fill="#10B981" fillOpacity="0.14" stroke="#34D399" strokeOpacity="0.4" />
        <text x="340" y="29" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
          {current.callout}
        </text>

        {/* Legend maternal vs paternal */}
        <g transform="translate(22, 264)">
          <circle cx="6" cy="-4" r="5" fill="#38BDF8" />
          <text x="16" y="0" fill="#BAE6FD" fontSize="10.5" fontWeight="600">Homólogo Materno</text>
          <circle cx="152" cy="-4" r="5" fill="#F59E0B" />
          <text x="162" y="0" fill="#FDE68A" fontSize="10.5" fontWeight="600">Homólogo Paterno</text>
          <text x="308" y="0" fill="#A7AFBF" fontSize="10.5">• Pontas bicolores = DNA recombinado (Crossing-Over)</text>
        </g>

        {/* PHASE 0: PRÓFASE I (CROSSING-OVER) */}
        {phaseIdx === 0 ? (
          <g>
            <ellipse cx="340" cy="144" rx="185" ry="92" fill="#12151C" stroke="#3A4152" strokeWidth="2.5" />
            <circle cx="340" cy="144" r="76" fill="#0EA5E9" fillOpacity="0.06" stroke="#38BDF8" strokeDasharray="6 6" strokeWidth="1.8" />

            {/* Maternal homologue (left) crossing its inner chromatid right */}
            <g transform="translate(316, 144)">
              <path d="M -12 -32 Q -3 0 -12 32" fill="none" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
              <path d="M 10 -32 Q 4 0 24 16 L 34 30" fill="none" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
              <circle cx="0" cy="-4" r="5.5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.5" />
            </g>

            {/* Paternal homologue (right) crossing its inner chromatid left */}
            <g transform="translate(364, 144)">
              <path d="M 12 -32 Q 3 0 12 32" fill="none" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
              <path d="M -10 -32 Q -4 0 -24 16 L -34 30" fill="none" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
              <circle cx="0" cy="-4" r="5.5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.5" />
            </g>

            {/* Chiasma highlight ring */}
            <circle cx="340" cy="160" r={12 + drift * 0.25} fill="#A7F3D0" fillOpacity="0.2" stroke="#34D399" strokeWidth="2" />
            <line x1="354" y1="164" x2="438" y2="188" stroke="#34D399" strokeWidth="1.5" />
            <rect x="438" y="174" width="146" height="34" rx="8" fill="#171B24" stroke="#34D399" strokeOpacity="0.6" />
            <text x="511" y="189" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
              Quiasma (Permutação)
            </text>
            <text x="511" y="202" textAnchor="middle" fill="#A7AFBF" fontSize="9.5">
              Troca de segmentos!
            </text>
          </g>
        ) : null}

        {/* PHASE 1: METÁFASE I */}
        {phaseIdx === 1 ? (
          <g>
            <ellipse cx="340" cy="144" rx="205" ry="92" fill="#12151C" stroke="#3A4152" strokeWidth="2.5" />
            <circle cx="164" cy="144" r="8" fill="#FBBF24" />
            <circle cx="516" cy="144" r="8" fill="#FBBF24" />
            <line x1="340" y1="60" x2="340" y2="228" stroke="#34D399" strokeOpacity="0.45" strokeDasharray="4 4" />

            {/* Spindle attaches ONE side per homologue */}
            <line x1="164" y1="144" x2="310" y2="144" stroke="#38BDF8" strokeWidth="2" />
            <line x1="516" y1="144" x2="370" y2="144" stroke="#F59E0B" strokeWidth="2" />

            <RecombinantChromX x={312} y={144} primary="#38BDF8" secondary="#F59E0B" recombinedSide="right" />
            <RecombinantChromX x={368} y={144} primary="#F59E0B" secondary="#38BDF8" recombinedSide="left" />

            <text x="340" y="216" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="600">
              Par homólogo lado a lado na placa equatorial (tétrade)
            </text>
          </g>
        ) : null}

        {/* PHASE 2: ANÁFASE I */}
        {phaseIdx === 2 ? (
          <g>
            <ellipse cx="340" cy="144" rx="236" ry="90" fill="#12151C" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="2.5" />
            <circle cx="136" cy="144" r="8" fill="#FBBF24" />
            <circle cx="544" cy="144" r="8" fill="#FBBF24" />
            <line x1="340" y1="64" x2="340" y2="222" stroke="#38BDF8" strokeOpacity="0.35" strokeDasharray="4 4" />

            {/* Homologues pulled apart INTACT */}
            <line x1="136" y1="144" x2={252 - drift} y2="144" stroke="#38BDF8" strokeWidth="2.2" />
            <line x1="544" y1="144" x2={428 + drift} y2="144" stroke="#F59E0B" strokeWidth="2.2" />

            <RecombinantChromX x={252 - drift} y={144} primary="#38BDF8" secondary="#F59E0B" recombinedSide="right" />
            <RecombinantChromX x={428 + drift} y={144} primary="#F59E0B" secondary="#38BDF8" recombinedSide="left" />

            <rect x="176" y="72" width="132" height="22" rx="6" fill="#0EA5E9" fillOpacity="0.18" />
            <text x="242" y="87" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
              ← Polo n (centrômero inteiro)
            </text>
            <rect x="372" y="72" width="132" height="22" rx="6" fill="#F59E0B" fillOpacity="0.18" />
            <text x="438" y="87" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="700">
              Polo n (centrômero inteiro) →
            </text>

            <text x="340" y="216" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
              Ploidia cai pela metade (2n → n), mas cada cromossomo ainda é duplo!
            </text>
          </g>
        ) : null}

        {/* PHASE 3: MEIOSE II (METÁFASE II & ANÁFASE II) */}
        {phaseIdx === 3 ? (
          <g>
            {/* Left daughter cell (n) splitting sister chromatids */}
            <g transform="translate(185, 144)">
              <ellipse cx="0" cy="0" rx="132" ry="82" fill="#12151C" stroke="#38BDF8" strokeWidth="2.2" />
              <circle cx="-104" cy="0" r="6" fill="#FBBF24" />
              <circle cx="104" cy="0" r="6" fill="#FBBF24" />
              <line x1="-104" y1="0" x2={-38 - drift} y2="0" stroke="#A7AFBF" strokeWidth="1.6" />
              <line x1="104" y1="0" x2={38 + drift} y2="0" stroke="#A7AFBF" strokeWidth="1.6" />
              <RecombinantSingle x={-38 - drift} y={0} primary="#38BDF8" />
              <RecombinantSingle x={38 + drift} y={0} primary="#38BDF8" tipColor="#F59E0B" />
              <text x="0" y="-56" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
                Célula 1 (n) • Centrômero rompe!
              </text>
            </g>

            {/* Right daughter cell (n) splitting sister chromatids */}
            <g transform="translate(495, 144)">
              <ellipse cx="0" cy="0" rx="132" ry="82" fill="#12151C" stroke="#F59E0B" strokeWidth="2.2" />
              <circle cx="-104" cy="0" r="6" fill="#FBBF24" />
              <circle cx="104" cy="0" r="6" fill="#FBBF24" />
              <line x1="-104" y1="0" x2={-38 - drift} y2="0" stroke="#A7AFBF" strokeWidth="1.6" />
              <line x1="104" y1="0" x2={38 + drift} y2="0" stroke="#A7AFBF" strokeWidth="1.6" />
              <RecombinantSingle x={-38 - drift} y={0} primary="#F59E0B" tipColor="#38BDF8" />
              <RecombinantSingle x={38 + drift} y={0} primary="#F59E0B" />
              <text x="0" y="-56" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="700">
                Célula 2 (n) • Centrômero rompe!
              </text>
            </g>
          </g>
        ) : null}

        {/* PHASE 4: TELÓFASE II (4 GENETICALLY DISTINCT HAPLOID CELLS) */}
        {phaseIdx === 4 ? (
          <g>
            {[
              { cx: 106, primary: "#38BDF8", tip: undefined, label: "Parental Azul", badge: "n" },
              { cx: 262, primary: "#38BDF8", tip: "#F59E0B", label: "Recombinante 1", badge: "n ★" },
              { cx: 418, primary: "#F59E0B", tip: "#38BDF8", label: "Recombinante 2", badge: "n ★" },
              { cx: 574, primary: "#F59E0B", tip: undefined, label: "Parental Âmbar", badge: "n" },
            ].map((cell, idx) => (
              <g key={idx} transform={`translate(${cell.cx}, 144)`}>
                <circle
                  cx="0"
                  cy="0"
                  r="62"
                  fill="#12151C"
                  stroke={cell.tip ? "#34D399" : "#3A4152"}
                  strokeWidth={cell.tip ? 2.5 : 2}
                />
                <circle
                  cx="0"
                  cy="0"
                  r="38"
                  fill={cell.primary}
                  fillOpacity="0.1"
                  stroke={cell.primary}
                  strokeOpacity="0.5"
                />
                <RecombinantSingle x={0} y={0} primary={cell.primary} tipColor={cell.tip} />
                <text x="0" y="79" textAnchor="middle" fill={cell.tip ? "#A7F3D0" : "#F2F4F8"} fontSize="10.5" fontWeight="700">
                  {cell.label}
                </text>
                <text x="0" y="94" textAnchor="middle" fill="#8A93A6" fontSize="10">
                  Gameta ({cell.badge})
                </text>
              </g>
            ))}
          </g>
        ) : null}
      </svg>
    </VisualShell>
  );
}

/* ============================================================================
   6. MEMBRANE TRANSPORT INLINE VISUAL
   ============================================================================ */

type TransportMode = "simples" | "osmose" | "facilitada" | "bomba";

type TransportSpec = {
  id: TransportMode;
  tab: string;
  energy: "Passivo • Sem ATP" | "Ativo • Gasto de ATP";
  gradient: string;
  takeaway: string;
};

const TRANSPORT_MODES: Record<TransportMode, TransportSpec> = {
  simples: {
    id: "simples",
    tab: "Difusão Simples",
    energy: "Passivo • Sem ATP",
    gradient: "Alta → Baixa concentração (direto pela bicamada)",
    takeaway:
      "Moléculas pequenas e apolares (como O₂ e CO₂) atravessam livremente a bicamada fosfolipídica a favor do gradiente de concentração, sem proteína transportadora e sem gasto de ATP.",
  },
  osmose: {
    id: "osmose",
    tab: "Osmose",
    energy: "Passivo • Sem ATP",
    gradient: "Meio Hipotônico → Hipertônico (água via aquaporina)",
    takeaway:
      "Na osmose, é a ÁGUA (solvente) que se move através da membrana (sobretudo por aquaporinas) do meio hipotônico (menos soluto) para o hipertônico (mais soluto), buscando equilíbrio osmótico.",
  },
  facilitada: {
    id: "facilitada",
    tab: "Difusão Facilitada",
    energy: "Passivo • Sem ATP",
    gradient: "Alta → Baixa concentração (via proteína canal/permease)",
    takeaway:
      "Substâncias polares ou maiores (como glicose e aminoácidos) não cruzam a região apolar dos lipídios; passam por proteínas específicas (permeases/canais) A FAVOR do gradiente, sem gastar ATP.",
  },
  bomba: {
    id: "bomba",
    tab: "Bomba Na⁺/K⁺ (Ativo)",
    energy: "Ativo • Gasto de ATP",
    gradient: "CONTRA o gradiente: 3 Na⁺ para fora / 2 K⁺ para dentro",
    takeaway:
      "A bomba de sódio e potássio hidrolisa ATP → ADP + Pi para bombear 3 íons Na⁺ para fora e 2 íons K⁺ para dentro da célula CONTRA seus gradientes, mantendo o potencial de repouso dos neurônios!",
  },
};

export function MembraneTransportInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<TransportMode>("simples");

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  const phase = useAnimationPhase(playing, reduced, 1.4);
  const t = (phase % (Math.PI * 2)) / (Math.PI * 2); // 0..1 continuous cycle
  const current = TRANSPORT_MODES[mode];
  const isActive = mode === "bomba";

  // Phospholipid positions leaving a channel gap in the center when needed
  const hasChannel = mode !== "simples";
  const lipidXs: number[] = [];
  for (let x = 36; x <= 644; x += 24) {
    if (hasChannel && x > 286 && x < 394) continue;
    lipidXs.push(x);
  }

  return (
    <VisualShell
      className={className}
      badge="Citologia • Membrana Plasmática"
      title="Transporte Através da Bicamada Fosfolipídica"
      subtitle="Compare como gases, água, glicose e íons atravessam a membrana com ou sem proteína e com ou sem gasto de ATP."
      icon={<ArrowRightLeft className="h-3.5 w-3.5" />}
      headerRight={
        <>
          <span
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
              isActive
                ? "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FDE68A]"
                : "border-naturezas/35 bg-naturezas/15 text-[#A7F3D0]"
            }`}
          >
            {current.energy}
          </span>
          <PlayToggle playing={playing} onToggle={() => setPlaying((p) => !p)} />
        </>
      }
      controls={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Tipos de transporte de membrana">
            {(Object.keys(TRANSPORT_MODES) as TransportMode[]).map((key) => {
              const item = TRANSPORT_MODES[key];
              const selected = key === mode;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMode(key)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:shadow-focus ${
                    selected
                      ? key === "bomba"
                        ? "border-[#F59E0B]/60 bg-[#F59E0B]/20 text-[#FDE68A]"
                        : "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                  }`}
                >
                  {item.tab}
                </button>
              );
            })}
          </div>
          <div className="text-xs text-text-soft">
            <span className="font-semibold text-text">Direção do fluxo: </span>
            {current.gradient}
          </div>
        </div>
      }
      takeaway={current.takeaway}
    >
      <svg
        viewBox="0 0 680 268"
        className="w-full h-auto block"
        role="img"
        aria-label={`Animação de transporte na membrana plasmática: ${current.tab}. ${current.gradient}`}
      >
        {/* Top & Bottom region labels */}
        <text x="20" y="24" fill="#A7AFBF" fontSize="11" fontWeight="700">
          MEIO EXTRACELULAR
        </text>
        <text x="20" y="254" fill="#A7AFBF" fontSize="11" fontWeight="700">
          CITOPLASMA (MEIO INTRACELULAR)
        </text>

        {/* Concentration side annotations */}
        {mode === "simples" ? (
          <>
            <text x="660" y="24" textAnchor="end" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
              Alta [O₂] • [Alta → Baixa]
            </text>
            <text x="660" y="254" textAnchor="end" fill="#8A93A6" fontSize="10.5">
              Baixa [O₂]
            </text>
          </>
        ) : null}

        {mode === "osmose" ? (
          <>
            <text x="660" y="24" textAnchor="end" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
              Meio HIPOTÔNICO (pouco soluto, muita água livre)
            </text>
            <text x="660" y="254" textAnchor="end" fill="#FDE68A" fontSize="10.5" fontWeight="700">
              Meio HIPERTÔNICO (muito soluto — atrai H₂O!)
            </text>
          </>
        ) : null}

        {mode === "facilitada" ? (
          <>
            <text x="660" y="24" textAnchor="end" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
              Alta [Glicose]
            </text>
            <text x="660" y="254" textAnchor="end" fill="#8A93A6" fontSize="10.5">
              Baixa [Glicose]
            </text>
          </>
        ) : null}

        {mode === "bomba" ? (
          <>
            <text x="660" y="24" textAnchor="end" fill="#FDE68A" fontSize="10.5" fontWeight="700">
              Alto [Na⁺] • Baixo [K⁺]
            </text>
            <text x="660" y="254" textAnchor="end" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
              Baixo [Na⁺] • Alto [K⁺]
            </text>
          </>
        ) : null}

        {/* Hydrophobic interior backdrop */}
        <rect x="20" y="102" width="640" height="64" rx="10" fill="#171B24" opacity="0.85" />

        {/* Phospholipid bilayer */}
        {lipidXs.map((x, idx) => {
          const sway = Math.sin(phase * 1.4 + idx * 0.6) * 2;
          return (
            <g key={x}>
              {/* Top tails */}
              <path
                d={`M ${x - 3} 106 Q ${x - 5 + sway} 118 ${x - 3} 131`}
                fill="none"
                stroke="#6B7484"
                strokeWidth="1.6"
              />
              <path
                d={`M ${x + 3} 106 Q ${x + 5 - sway} 118 ${x + 3} 131`}
                fill="none"
                stroke="#6B7484"
                strokeWidth="1.6"
              />
              {/* Bottom tails */}
              <path
                d={`M ${x - 3} 162 Q ${x - 5 - sway} 150 ${x - 3} 137`}
                fill="none"
                stroke="#6B7484"
                strokeWidth="1.6"
              />
              <path
                d={`M ${x + 3} 162 Q ${x + 5 + sway} 150 ${x + 3} 137`}
                fill="none"
                stroke="#6B7484"
                strokeWidth="1.6"
              />
              {/* Hydrophilic heads */}
              <circle cx={x} cy="99" r="7.5" fill="#10B981" fillOpacity="0.35" stroke="#34D399" strokeWidth="1.5" />
              <circle cx={x} cy="169" r="7.5" fill="#10B981" fillOpacity="0.35" stroke="#34D399" strokeWidth="1.5" />
            </g>
          );
        })}

        {/* Membrane part label */}
        <text x="58" y="138" fill="#8A93A6" fontSize="9.5" fontWeight="600">
          Caudas apolares
        </text>

        {/* MODE 1: DIFUSÃO SIMPLES */}
        {mode === "simples" ? (
          <g>
            {[0, 0.33, 0.66].map((offset, idx) => {
              const p = (t + offset) % 1;
              const x = 190 + idx * 145;
              const y = 46 + p * 176;
              return (
                <g key={`o2-${idx}`} transform={`translate(${x}, ${y})`}>
                  <circle cx="-5" cy="0" r="7" fill="#38BDF8" />
                  <circle cx="5" cy="0" r="7" fill="#0EA5E9" />
                  <text x="0" y="3.5" textAnchor="middle" fill="#0B0D12" fontSize="8.5" fontWeight="800">
                    O₂
                  </text>
                </g>
              );
            })}
            {/* CO2 moving gently upward */}
            {[0.2, 0.7].map((offset, idx) => {
              const p = (t + offset) % 1;
              const x = 264 + idx * 148;
              const y = 216 - p * 168;
              return (
                <g key={`co2-${idx}`} transform={`translate(${x}, ${y})`}>
                  <rect x="-13" y="-8" width="26" height="16" rx="8" fill="#A78BFA" />
                  <text x="0" y="3" textAnchor="middle" fill="#0B0D12" fontSize="8.5" fontWeight="800">
                    CO₂
                  </text>
                </g>
              );
            })}
            <text x="340" y="76" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
              ↓ Gases cruzam direto entre os fosfolipídios ↓
            </text>
          </g>
        ) : null}

        {/* MODE 2: OSMOSE */}
        {mode === "osmose" ? (
          <g>
            {/* Aquaporin channel */}
            <path
              d="M 294 84 C 312 104, 312 164, 294 184 L 318 184 C 324 156, 324 112, 318 84 Z"
              fill="#0EA5E9"
              fillOpacity="0.28"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <path
              d="M 386 84 C 368 104, 368 164, 386 184 L 362 184 C 356 156, 356 112, 362 84 Z"
              fill="#0EA5E9"
              fillOpacity="0.28"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <text x="340" y="76" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
              Aquaporina (canal de H₂O)
            </text>

            {/* Water droplets flowing through channel */}
            {[0, 0.25, 0.5, 0.75].map((offset, idx) => {
              const p = (t + offset) % 1;
              const y = 44 + p * 182;
              return (
                <g key={`h2o-${idx}`} transform={`translate(340, ${y})`}>
                  <circle cx="0" cy="0" r="10" fill="#38BDF8" />
                  <text x="0" y="3.2" textAnchor="middle" fill="#0B0D12" fontSize="8" fontWeight="800">
                    H₂O
                  </text>
                </g>
              );
            })}

            {/* Few solutes top (hypotonic) */}
            {[120, 540].map((sx) => (
              <g key={`top-sol-${sx}`} transform={`translate(${sx}, 58)`}>
                <circle cx="0" cy="0" r="11" fill="#F59E0B" fillOpacity="0.25" stroke="#FBBF24" strokeWidth="1.8" />
                <text x="0" y="3.5" textAnchor="middle" fill="#FDE68A" fontSize="9" fontWeight="700">Sol.</text>
              </g>
            ))}

            {/* Many solutes bottom (hypertonic) */}
            {[95, 165, 235, 445, 515, 585, 130, 550].map((sx, idx) => (
              <g key={`bot-sol-${idx}`} transform={`translate(${sx}, ${idx > 5 ? 232 : 206})`}>
                <circle cx="0" cy="0" r="11" fill="#F59E0B" fillOpacity="0.3" stroke="#FBBF24" strokeWidth="1.8" />
                <text x="0" y="3.5" textAnchor="middle" fill="#FDE68A" fontSize="9" fontWeight="700">Sol.</text>
              </g>
            ))}
          </g>
        ) : null}

        {/* MODE 3: DIFUSÃO FACILITADA */}
        {mode === "facilitada" ? (
          <g>
            {/* GLUT Carrier protein */}
            <rect x="296" y="84" width="26" height="100" rx="12" fill="#8B5CF6" fillOpacity="0.28" stroke="#A78BFA" strokeWidth="2" />
            <rect x="358" y="84" width="26" height="100" rx="12" fill="#8B5CF6" fillOpacity="0.28" stroke="#A78BFA" strokeWidth="2" />
            <text x="340" y="76" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
              Proteína Canal / Permease (GLUT)
            </text>

            {/* Glucose hexagons passing through */}
            {[0, 0.5].map((offset, idx) => {
              const p = (t + offset) % 1;
              const y = 44 + p * 184;
              return (
                <g key={`glu-${idx}`} transform={`translate(340, ${y})`}>
                  <polygon
                    points="0,-13 12,-6 12,6 0,13 -12,6 -12,-6"
                    fill="#A78BFA"
                    stroke="#0B0D12"
                    strokeWidth="1.5"
                  />
                  <text x="0" y="3.5" textAnchor="middle" fill="#0B0D12" fontSize="8" fontWeight="800">
                    Glic
                  </text>
                </g>
              );
            })}

            {/* Extra glucose outside (high concentration) */}
            {[155, 225, 455, 525].map((gx) => (
              <g key={`glu-out-${gx}`} transform={`translate(${gx}, 58)`} opacity="0.75">
                <polygon points="0,-11 10,-5 10,5 0,11 -10,5 -10,-5" fill="#A78BFA" fillOpacity="0.35" stroke="#A78BFA" />
              </g>
            ))}
          </g>
        ) : null}

        {/* MODE 4: BOMBA Na+/K+ (ATIVO) */}
        {mode === "bomba" ? (
          <g>
            {/* Conformation switches at t = 0.5 */}
            {(() => {
              const openOutside = t >= 0.45 && t < 0.92;
              const atpFlash = t >= 0.32 && t < 0.62;
              return (
                <g>
                  {/* Pump protein body changing shape */}
                  <path
                    d={
                      openOutside
                        ? "M 294 82 L 320 82 L 332 146 L 324 186 L 294 186 Z"
                        : "M 294 82 L 326 82 L 332 124 L 318 186 L 294 186 Z"
                    }
                    fill="#F59E0B"
                    fillOpacity="0.25"
                    stroke="#FBBF24"
                    strokeWidth="2.2"
                  />
                  <path
                    d={
                      openOutside
                        ? "M 386 82 L 360 82 L 348 146 L 356 186 L 386 186 Z"
                        : "M 386 82 L 354 82 L 348 124 L 362 186 L 386 186 Z"
                    }
                    fill="#F59E0B"
                    fillOpacity="0.25"
                    stroke="#FBBF24"
                    strokeWidth="2.2"
                  />

                  <text x="340" y="74" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="700">
                    Bomba Na⁺/K⁺ ATPase ({openOutside ? "aberta p/ fora" : "aberta p/ dentro"})
                  </text>

                  {/* 3 Na+ pumped OUT (bottom -> top) */}
                  {[-16, 0, 16].map((dx, i) => {
                    const y = openOutside ? 56 - (t - 0.45) * 42 : 162 - t * 60;
                    return (
                      <g key={`na-${i}`} transform={`translate(${340 + dx}, ${Math.max(40, y)})`}>
                        <circle cx="0" cy="0" r="9.5" fill="#F59E0B" stroke="#0B0D12" strokeWidth="1.2" />
                        <text x="0" y="3.2" textAnchor="middle" fill="#0B0D12" fontSize="7.8" fontWeight="800">
                          Na⁺
                        </text>
                      </g>
                    );
                  })}

                  {/* 2 K+ pumped IN (top -> bottom) */}
                  {[-12, 12].map((dx, i) => {
                    const y = openOutside ? 104 + (t - 0.45) * 55 : 210 + t * 18;
                    return (
                      <g key={`k-${i}`} transform={`translate(${340 + dx}, ${Math.min(232, y)})`}>
                        <circle cx="0" cy="0" r="9.5" fill="#34D399" stroke="#0B0D12" strokeWidth="1.2" />
                        <text x="0" y="3.2" textAnchor="middle" fill="#0B0D12" fontSize="8" fontWeight="800">
                          K⁺
                        </text>
                      </g>
                    );
                  })}

                  {/* ATP -> ADP + Pi energy callout */}
                  <g transform="translate(462, 212)">
                    <rect
                      x="-64"
                      y="-18"
                      width="128"
                      height="36"
                      rx="10"
                      fill={atpFlash ? "#F59E0B" : "#171B24"}
                      fillOpacity={atpFlash ? 0.28 : 1}
                      stroke={atpFlash ? "#FBBF24" : "#3A4152"}
                      strokeWidth="1.8"
                    />
                    <text x="0" y="-2" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="800">
                      ATP → ADP + Pi
                    </text>
                    <text x="0" y="12" textAnchor="middle" fill="#A7AFBF" fontSize="9">
                      Energia p/ mudar forma
                    </text>
                  </g>
                </g>
              );
            })()}
          </g>
        ) : null}
      </svg>
    </VisualShell>
  );
}

/* ============================================================================
   7. PHOTOSYNTHESIS & RESPIRATION INLINE VISUAL
   ============================================================================ */

type BioenergyView = "ciclo" | "cloroplasto" | "mitocondria";

const BIOENERGY_INFO: Record<BioenergyView, { title: string; takeaway: string }> = {
  ciclo: {
    title: "Ciclo Energético Integrado",
    takeaway:
      "Fotossíntese e Respiração Celular são processos complementares: o cloroplasto usa energia solar, CO₂ e H₂O para fabricar glicose e liberar O₂; a mitocôndria usa essa glicose e esse O₂ para gerar ~32 ATP, devolvendo CO₂ e H₂O ao ambiente!",
  },
  cloroplasto: {
    title: "Foco: Cloroplasto (Fotossíntese)",
    takeaway:
      "A fotossíntese ocorre em 2 etapas: Fotoquímica (nos tilacoides — luz quebra H₂O liberando O₂ e gera ATP/NADPH) e Química / Ciclo de Calvin (no estroma — fixa CO₂ em glicose). Atenção: o O₂ liberado vem da ÁGUA, não do CO₂!",
  },
  mitocondria: {
    title: "Foco: Mitocôndria (Respiração Celular)",
    takeaway:
      "A respiração aeróbia tem 3 etapas: 1) Glicólise no citosol (anaeróbia, 2 ATP); 2) Ciclo de Krebs na matriz mitocondrial (libera CO₂ e 2 ATP); 3) Cadeia Respiratória nas cristas mitocondriais (O₂ é o aceptor final de elétrons, gerando H₂O e ~28 ATP → saldo total ~32 ATP).",
  },
};

export function PhotosynthesisRespirationInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [view, setView] = useState<BioenergyView>("ciclo");
  const uid = useId();

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  const phase = useAnimationPhase(playing, reduced, 1.15);
  const p = (phase % (Math.PI * 2)) / (Math.PI * 2);

  // Traveling molecule positions along top & bottom bridges
  const topX = 278 + p * 124;
  const botX = 402 - p * 124;

  const chloroOpacity = view === "mitocondria" ? 0.35 : 1;
  const mitoOpacity = view === "cloroplasto" ? 0.35 : 1;

  return (
    <VisualShell
      className={className}
      badge="Bioenergética • Metabolismo"
      title="Cloroplasto vs Mitocôndria: O Ciclo da Energia na Vida"
      subtitle="Alterne entre a visão integrada ou dê zoom nos compartimentos internos do cloroplasto e da mitocôndria."
      icon={<Sparkles className="h-3.5 w-3.5" />}
      headerRight={<PlayToggle playing={playing} onToggle={() => setPlaying((v) => !v)} />}
      controls={
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Modo de visualização bioenergética">
          {(
            [
              { id: "ciclo", label: "Ciclo Integrado" },
              { id: "cloroplasto", label: "Foco: Cloroplasto (Fotossíntese)" },
              { id: "mitocondria", label: "Foco: Mitocôndria (Respiração)" },
            ] as Array<{ id: BioenergyView; label: string }>
          ).map((tab) => {
            const active = tab.id === view;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(tab.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:shadow-focus ${
                  active
                    ? tab.id === "mitocondria"
                      ? "border-[#F59E0B]/60 bg-[#F59E0B]/20 text-[#FDE68A]"
                      : "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                    : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      }
      takeaway={BIOENERGY_INFO[view].takeaway}
    >
      <svg
        viewBox="0 0 680 292"
        className="w-full h-auto block"
        role="img"
        aria-label="Diagrama animado do ciclo energético entre Cloroplasto na Fotossíntese e Mitocôndria na Respiração Celular"
      >
        <defs>
          <marker id={`${uid}-arr-green`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#34D399" />
          </marker>
          <marker id={`${uid}-arr-blue`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
        </defs>

        {/* Sun energy entering Chloroplast */}
        <g opacity={chloroOpacity}>
          <circle cx="52" cy="44" r="18" fill="#F59E0B" fillOpacity="0.25" stroke="#FBBF24" strokeWidth="2" />
          <text x="52" y="48" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="800">
            LUZ
          </text>
          <line x1="70" y1="54" x2="104" y2="82" stroke="#FBBF24" strokeWidth="2" strokeDasharray="3 3" />
        </g>

        {/* LEFT ORGANELLE: CHLOROPLAST */}
        <g opacity={chloroOpacity}>
          <rect
            x="24"
            y="72"
            width="244"
            height="164"
            rx="72"
            fill="#10B981"
            fillOpacity="0.1"
            stroke="#34D399"
            strokeWidth="2.8"
          />
          <rect
            x="33"
            y="81"
            width="226"
            height="146"
            rx="64"
            fill="none"
            stroke="#10B981"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          <text x="146" y="62" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="800">
            CLOROPLASTO (Fotossíntese)
          </text>

          {/* Grana / Thylakoid stacks */}
          <g transform="translate(88, 128)">
            {[0, 11, 22, 33].map((dy) => (
              <rect key={dy} x="-22" y={dy} width="44" height="8" rx="4" fill="#10B981" stroke="#A7F3D0" strokeWidth="0.9" />
            ))}
            <text x="0" y="-8" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700">
              Tilacoides
            </text>
            <text x="0" y="56" textAnchor="middle" fill="#A7F3D0" fontSize="9">
              Luz + H₂O → O₂
            </text>
          </g>

          {/* Arrow ATP/NADPH to Calvin */}
          <line x1="118" y1="146" x2="152" y2="146" stroke="#FDE68A" strokeWidth="1.8" strokeDasharray="3 2" />

          {/* Stroma / Calvin Cycle */}
          <g transform="translate(194, 146)">
            <circle cx="0" cy="0" r="32" fill="#12151C" stroke="#34D399" strokeWidth="1.8" strokeDasharray="5 3" />
            <text x="0" y="-7" textAnchor="middle" fill="#F2F4F8" fontSize="9.5" fontWeight="700">
              Ciclo de
            </text>
            <text x="0" y="6" textAnchor="middle" fill="#F2F4F8" fontSize="9.5" fontWeight="700">
              Calvin
            </text>
            <text x="0" y="20" textAnchor="middle" fill="#A7F3D0" fontSize="8.5">
              Estroma
            </text>
          </g>
          <text x="194" y="198" textAnchor="middle" fill="#A7AFBF" fontSize="9">
            CO₂ → Glicose
          </text>
        </g>

        {/* RIGHT ORGANELLE: MITOCHONDRIA */}
        <g opacity={mitoOpacity}>
          <rect
            x="412"
            y="72"
            width="244"
            height="164"
            rx="72"
            fill="#F59E0B"
            fillOpacity="0.1"
            stroke="#FBBF24"
            strokeWidth="2.8"
          />
          {/* Inner folded cristae */}
          <path
            d="M 442 122 C 442 92, 626 92, 626 122 C 626 138, 594 134, 594 146 C 594 158, 626 156, 626 176 C 626 212, 442 212, 442 176 C 442 158, 474 162, 474 146 C 474 132, 442 138, 442 122 Z"
            fill="#F59E0B"
            fillOpacity="0.12"
            stroke="#FB923C"
            strokeWidth="1.8"
          />

          <text x="534" y="62" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">
            MITOCÔNDRIA (Respiração Celular)
          </text>

          {/* Cytosol Glycolysis tag above */}
          <rect x="444" y="84" width="180" height="22" rx="8" fill="#12151C" stroke="#3A4152" />
          <text x="534" y="99" textAnchor="middle" fill="#F2F4F8" fontSize="9.5" fontWeight="600">
            1. Glicólise (Citosol): 2 ATP
          </text>

          {/* Krebs in matrix */}
          <g transform="translate(494, 152)">
            <circle cx="0" cy="0" r="28" fill="#12151C" stroke="#FBBF24" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="0" y="-4" textAnchor="middle" fill="#FDE68A" fontSize="9" fontWeight="700">
              2. Krebs
            </text>
            <text x="0" y="9" textAnchor="middle" fill="#A7AFBF" fontSize="8.5">
              Matriz
            </text>
          </g>

          {/* Respiratory chain on cristae */}
          <g transform="translate(578, 152)">
            <rect x="-36" y="-26" width="72" height="52" rx="10" fill="#12151C" stroke="#FB923C" strokeWidth="1.6" />
            <text x="0" y="-7" textAnchor="middle" fill="#FDBA74" fontSize="8.8" fontWeight="700">
              3. Cadeia
            </text>
            <text x="0" y="5" textAnchor="middle" fill="#FDBA74" fontSize="8.8" fontWeight="700">
              Respiratória
            </text>
            <text x="0" y="18" textAnchor="middle" fill="#A7AFBF" fontSize="8.2">
              Cristas
            </text>
          </g>

          {/* ATP burst badge */}
          <rect x="478" y="218" width="112" height="24" rx="12" fill="#F59E0B" />
          <text x="534" y="234" textAnchor="middle" fill="#0B0D12" fontSize="11" fontWeight="800">
            ⚡ Saldo: ~32 ATP
          </text>
        </g>

        {/* TOP FLOW BRIDGE: O2 + Glucose (Chloroplast -> Mitochondria) */}
        <g>
          <path
            d="M 274 114 C 316 96, 364 96, 406 114"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.4"
            markerEnd={`url(#${uid}-arr-green)`}
          />
          <rect x="284" y="70" width="112" height="24" rx="8" fill="#10B981" fillOpacity="0.18" stroke="#34D399" strokeOpacity="0.5" />
          <text x="340" y="86" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
            Glicose + O₂ →
          </text>
          <circle cx={topX} cy={104} r="5.5" fill="#34D399" />
        </g>

        {/* BOTTOM FLOW BRIDGE: CO2 + H2O (Mitochondria -> Chloroplast) */}
        <g>
          <path
            d="M 406 194 C 364 212, 316 212, 274 194"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.4"
            markerEnd={`url(#${uid}-arr-blue)`}
          />
          <rect x="284" y="216" width="112" height="24" rx="8" fill="#0EA5E9" fillOpacity="0.18" stroke="#38BDF8" strokeOpacity="0.5" />
          <text x="340" y="232" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
            ← CO₂ + H₂O
          </text>
          <circle cx={botX} cy={204} r="5.5" fill="#38BDF8" />
        </g>

        {/* Bottom chemical equation reminder */}
        <text x="340" y="276" textAnchor="middle" fill="#8A93A6" fontSize="10.5" fontFamily="monospace">
          6 CO₂ + 6 H₂O + Luz  ⇄  C₆H₁₂O₆ + 6 O₂  (+ ~32 ATP na respiração)
        </text>
      </svg>
    </VisualShell>
  );
}

/* ============================================================================
   8. PLANT LIFE CYCLE (METAGÊNESE) INLINE VISUAL
   ============================================================================ */

type PlantGroup = "briofitas" | "pteridofitas" | "angiospermas";

type PlantGroupMeta = {
  id: PlantGroup;
  label: string;
  dominant: "gametofito" | "esporofito";
  waterDep: string;
  esporofitoDesc: string;
  gametofitoDesc: string;
  summary: string;
};

const PLANT_GROUPS: Record<PlantGroup, PlantGroupMeta> = {
  briofitas: {
    id: "briofitas",
    label: "Briófitas (Musgos)",
    dominant: "gametofito",
    waterDep: "Depende de água (anterozoides flagelados)",
    esporofitoDesc: "Reduzido e dependente (haste + cápsula sobre o gametófito)",
    gametofitoDesc: "DOMINANTE, verde e duradouro (o tapete do musgo!)",
    summary:
      "Nas Briófitas, a fase dominante e duradoura é o GAMETÓFITO (n). O esporófito (2n) cresce sobre o gametófito feminino e depende dele para nutrição.",
  },
  pteridofitas: {
    id: "pteridofitas",
    label: "Pteridófitas (Samambaias)",
    dominant: "esporofito",
    waterDep: "Ainda depende de água para fecundação",
    esporofitoDesc: "DOMINANTE, vascularizado (raiz, caule e folhas com soros)",
    gametofitoDesc: "Reduzido, verde e independente (protalo em forma de coração)",
    summary:
      "A partir das Pteridófitas (vasculares), o ESPORÓFITO (2n) passa a ser a geração dominante. O gametófito (protalo) é pequeno e efêmero, e a fecundação ainda exige água.",
  },
  angiospermas: {
    id: "angiospermas",
    label: "Angiospermas (Flores/Frutos)",
    dominant: "esporofito",
    waterDep: "Independente de água (tubo polínico!)",
    esporofitoDesc: "AMPLAMENTE DOMINANTE (toda a planta com flores e frutos)",
    gametofitoDesc: "Microscópico e protegido (grão de pólen e saco embrionário)",
    summary:
      "Nas Angiospermas, o ESPORÓFITO (2n) domina quase todo o ciclo e o gametófito (n) é microscópico. Graças ao grão de pólen e ao tubo polínico, a reprodução independe de água!",
  },
};

type CycleStage = {
  id: string;
  title: string;
  ploidy: "2n" | "n" | "2n → n" | "n + n → 2n";
  x: number;
  y: number;
  note: string;
};

const CYCLE_STAGES: CycleStage[] = [
  {
    id: "esporofito",
    title: "Esporófito",
    ploidy: "2n",
    x: 340,
    y: 52,
    note: "Geração diploide (2n) produtora de esporos nos esporângios.",
  },
  {
    id: "meiose",
    title: "Meiose Espórica",
    ploidy: "2n → n",
    x: 528,
    y: 106,
    note: "Atenção! Em plantas, a MEIOSE produz ESPOROS (n), e não gametas!",
  },
  {
    id: "esporos",
    title: "Esporos",
    ploidy: "n",
    x: 528,
    y: 194,
    note: "Células haploides (n) que germinam por mitose originando o gametófito.",
  },
  {
    id: "gametofito",
    title: "Gametófito",
    ploidy: "n",
    x: 340,
    y: 244,
    note: "Geração haploide (n) que produz gametas por MITOSE.",
  },
  {
    id: "gametas",
    title: "Mitose → Gametas",
    ploidy: "n",
    x: 152,
    y: 194,
    note: "Como o gametófito já é haploide (n), os gametas nascem por MITOSE!",
  },
  {
    id: "fecundacao",
    title: "Fecundação → Zigoto",
    ploidy: "n + n → 2n",
    x: 152,
    y: 106,
    note: "A união dos gametas restaura a diploidia (2n), formando o zigoto e o novo esporófito.",
  },
];

export function PlantLifeCycleInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [group, setGroup] = useState<PlantGroup>("briofitas");
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % CYCLE_STAGES.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  const groupMeta = PLANT_GROUPS[group];
  const activeStage = CYCLE_STAGES[stageIdx] ?? CYCLE_STAGES[0];
  const isGametophyteDom = groupMeta.dominant === "gametofito";

  return (
    <VisualShell
      className={className}
      badge="Botânica • Metagênese"
      title="Alternância de Gerações (Ciclo Haplodiplobionte)"
      subtitle="Compare Briófitas vs Pteridófitas e Angiospermas e clique em cada etapa para acompanhar onde ocorre Meiose e Mitose."
      icon={<Leaf className="h-3.5 w-3.5" />}
      headerRight={
        <PlayToggle playing={playing} onToggle={() => setPlaying((p) => !p)} />
      }
      controls={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Grupos vegetais">
              {(Object.keys(PLANT_GROUPS) as PlantGroup[]).map((key) => {
                const item = PLANT_GROUPS[key];
                const selected = key === group;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setGroup(key)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:shadow-focus ${
                      selected
                        ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                        : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStageIdx((i) => (i - 1 + CYCLE_STAGES.length) % CYCLE_STAGES.length);
                }}
                aria-label="Etapa anterior do ciclo"
                className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text hover:border-naturezas/50 focus-visible:shadow-focus"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStageIdx((i) => (i + 1) % CYCLE_STAGES.length);
                }}
                aria-label="Próxima etapa do ciclo"
                className="rounded-lg border border-line-strong bg-surface-2 p-1.5 text-text hover:border-naturezas/50 focus-visible:shadow-focus"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div
              className={`rounded-xl border p-2.5 ${
                !isGametophyteDom
                  ? "border-naturezas/50 bg-naturezas/15"
                  : "border-line bg-surface-2"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#A7F3D0]">Esporófito (2n)</span>
                {!isGametophyteDom ? (
                  <span className="rounded-full bg-[#34D399] px-2 py-0.5 text-[10px] font-extrabold text-[#0B0D12]">
                    DOMINANTE
                  </span>
                ) : (
                  <span className="text-[10px] text-text-muted">Reduzido</span>
                )}
              </div>
              <p className="mt-1 text-text-soft">{groupMeta.esporofitoDesc}</p>
            </div>

            <div
              className={`rounded-xl border p-2.5 ${
                isGametophyteDom
                  ? "border-[#38BDF8]/55 bg-[#0EA5E9]/15"
                  : "border-line bg-surface-2"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#BAE6FD]">Gametófito (n)</span>
                {isGametophyteDom ? (
                  <span className="rounded-full bg-[#38BDF8] px-2 py-0.5 text-[10px] font-extrabold text-[#0B0D12]">
                    DOMINANTE
                  </span>
                ) : (
                  <span className="text-[10px] text-text-muted">Reduzido</span>
                )}
              </div>
              <p className="mt-1 text-text-soft">{groupMeta.gametofitoDesc}</p>
            </div>
          </div>
        </div>
      }
      takeaway={`${activeStage.title} (${activeStage.ploidy}): ${activeStage.note} ${groupMeta.summary}`}
    >
      <svg
        viewBox="0 0 680 294"
        className="w-full h-auto block"
        role="img"
        aria-label={`Diagrama interativo de Alternância de Gerações em ${groupMeta.label}, destacando fase diploide 2n (Esporófito) e fase haploide n (Gametófito), etapa ativa: ${activeStage.title}`}
      >
        {/* Top Diploid 2n band */}
        <rect x="0" y="0" width="680" height="148" fill="#10B981" fillOpacity="0.06" />
        {/* Bottom Haploid n band */}
        <rect x="0" y="148" width="680" height="146" fill="#0EA5E9" fillOpacity="0.06" />

        {/* Ploidy divider line */}
        <line x1="18" y1="148" x2="662" y2="148" stroke="#3A4152" strokeWidth="1.8" strokeDasharray="6 6" />

        <text x="20" y="24" fill="#A7F3D0" fontSize="11" fontWeight="800">
          FASE DIPLOIDE (2n)
        </text>
        <text x="20" y="280" fill="#BAE6FD" fontSize="11" fontWeight="800">
          FASE HAPLOIDE (n)
        </text>

        <text x="660" y="24" textAnchor="end" fill="#A7AFBF" fontSize="10.5" fontWeight="600">
          {groupMeta.waterDep}
        </text>

        {/* Central ellipse cycle track */}
        <ellipse
          cx="340"
          cy="148"
          rx="192"
          ry="96"
          fill="none"
          stroke="#262B36"
          strokeWidth="4"
        />

        {/* Highlight dominant arc (top for Sporophyte, bottom for Gametophyte) */}
        {!isGametophyteDom ? (
          <path
            d="M 148 148 A 192 96 0 0 1 532 148"
            fill="none"
            stroke="#34D399"
            strokeWidth="4.5"
            opacity="0.7"
          />
        ) : (
          <path
            d="M 532 148 A 192 96 0 0 1 148 148"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="4.5"
            opacity="0.7"
          />
        )}

        {/* Center active stage callout */}
        <g transform="translate(340, 148)">
          <rect x="-102" y="-32" width="204" height="64" rx="14" fill="#12151C" stroke="#3A4152" strokeWidth="1.5" />
          <text x="0" y="-10" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">
            {groupMeta.label.toUpperCase()}
          </text>
          <text x="0" y="7" textAnchor="middle" fill="#F2F4F8" fontSize="12" fontWeight="800">
            {activeStage.title} ({activeStage.ploidy})
          </text>
          <text x="0" y="22" textAnchor="middle" fill="#8A93A6" fontSize="9.5">
            Dominante: {isGametophyteDom ? "Gametófito (n)" : "Esporófito (2n)"}
          </text>
        </g>

        {/* Cycle stage nodes */}
        {CYCLE_STAGES.map((stage, idx) => {
          const isActive = idx === stageIdx;
          const isDiploidSide = stage.y < 148;
          const accent = isDiploidSide ? "#34D399" : "#38BDF8";
          const isDomNode =
            (stage.id === "esporofito" && !isGametophyteDom) ||
            (stage.id === "gametofito" && isGametophyteDom);

          return (
            <g
              key={stage.id}
              transform={`translate(${stage.x}, ${stage.y})`}
              onClick={() => {
                setPlaying(false);
                setStageIdx(idx);
              }}
              className="cursor-pointer"
            >
              {isActive ? (
                <rect
                  x="-78"
                  y="-24"
                  width="156"
                  height="48"
                  rx="14"
                  fill={accent}
                  fillOpacity="0.18"
                  stroke={accent}
                  strokeWidth="2.2"
                />
              ) : (
                <rect
                  x="-74"
                  y="-20"
                  width="148"
                  height="40"
                  rx="12"
                  fill="#12151C"
                  stroke={isDomNode ? accent : "#3A4152"}
                  strokeWidth={isDomNode ? 2 : 1.4}
                />
              )}

              <text
                x="0"
                y="-3"
                textAnchor="middle"
                fill={isActive ? "#F2F4F8" : "#D6DCE6"}
                fontSize="11.5"
                fontWeight="800"
              >
                {stage.title}
              </text>
              <text
                x="0"
                y="12"
                textAnchor="middle"
                fill={accent}
                fontSize="10"
                fontWeight="700"
              >
                {stage.ploidy}
                {isDomNode ? " ★ Dominante" : ""}
              </text>
            </g>
          );
        })}
      </svg>
    </VisualShell>
  );
}
