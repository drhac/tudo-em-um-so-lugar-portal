"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Sparkles } from "lucide-react";

/* ============================================================================
 * Shared Utilities & Editorial Primitives
 * ============================================================================ */

interface InlineVisualProps {
  className?: string;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onChange = (event: MediaQueryListEvent): void => {
      setReduced(event.matches);
    };
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
    };
  }, []);

  return reduced;
}

function useAnimationPhase(isPlaying: boolean, speed = 1): number {
  const [phase, setPhase] = useState<number>(0);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number): void => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      setPhase((prev) => (prev + dt * speed) % (Math.PI * 200));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, speed]);

  return phase;
}

interface VisualCardProps {
  badge: string;
  title: string;
  subtitle: string;
  controls?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

function VisualCard({
  badge,
  title,
  subtitle,
  controls,
  children,
  footer,
  className,
}: VisualCardProps): ReactNode {
  return (
    <figure
      className={`rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card my-6 ${className ?? ""}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            <Sparkles className="h-3 w-3 text-[#34D399]" aria-hidden="true" />
            {badge}
          </span>
          <h4 className="text-base sm:text-lg font-semibold text-text tracking-tight">
            {title}
          </h4>
          <p className="text-xs sm:text-sm text-text-soft leading-relaxed">
            {subtitle}
          </p>
        </div>
        {controls ? (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">{controls}</div>
        ) : null}
      </div>

      <div className="rounded-xl border border-line bg-[#0B0D12] p-2 sm:p-3 overflow-hidden">
        {children}
      </div>

      {footer ? <div className="mt-3.5">{footer}</div> : null}
    </figure>
  );
}

interface PlayPauseButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
  label?: string;
}

function PlayPauseButton({ isPlaying, onToggle, label }: PlayPauseButtonProps): ReactNode {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={label ?? (isPlaying ? "Pausar animação" : "Reproduzir animação")}
      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
    >
      {isPlaying ? (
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
  );
}

interface IconButtonProps {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: ReactNode;
}

function IconButton({ onClick, disabled, label, children }: IconButtonProps): ReactNode {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-2 text-text-soft transition-colors hover:border-line-strong hover:text-text disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:shadow-focus"
    >
      {children}
    </button>
  );
}

/* ============================================================================
 * 1. DnaHelixInlineVisual
 * ============================================================================ */

type DnaBase = "A" | "T" | "C" | "G";

interface DnaPairInfo {
  id: number;
  top: DnaBase;
  bottom: DnaBase;
  bonds: 2 | 3;
}

const DNA_PAIRS: readonly DnaPairInfo[] = [
  { id: 0, top: "A", bottom: "T", bonds: 2 },
  { id: 1, top: "G", bottom: "C", bonds: 3 },
  { id: 2, top: "C", bottom: "G", bonds: 3 },
  { id: 3, top: "T", bottom: "A", bonds: 2 },
  { id: 4, top: "A", bottom: "T", bonds: 2 },
  { id: 5, top: "C", bottom: "G", bonds: 3 },
  { id: 6, top: "T", bottom: "A", bonds: 2 },
  { id: 7, top: "G", bottom: "C", bonds: 3 },
];

const BASE_META: Record<
  DnaBase,
  { name: string; group: "Purina (2 anéis)" | "Pirimidina (1 anel)"; fill: string; soft: string }
> = {
  A: { name: "Adenina", group: "Purina (2 anéis)", fill: "#34D399", soft: "#A7F3D0" },
  T: { name: "Timina", group: "Pirimidina (1 anel)", fill: "#F59E0B", soft: "#FDE68A" },
  C: { name: "Citosina", group: "Pirimidina (1 anel)", fill: "#38BDF8", soft: "#BAE6FD" },
  G: { name: "Guanina", group: "Purina (2 anéis)", fill: "#A78BFA", soft: "#DDD6FE" },
};

export function DnaHelixInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedPairIndex, setSelectedPairIndex] = useState<number>(1);
  const [inspectNucleotide, setInspectNucleotide] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  const phase = useAnimationPhase(isPlaying && !inspectNucleotide, 1.35);
  const selectedPair = DNA_PAIRS[selectedPairIndex];
  const uid = useId();

  // Compute smooth antiparallel helix points
  const startX = 95;
  const endX = 585;
  const centerY = 148;
  const amp = 62;
  const samples = 64;

  const strand1Points: string[] = [];
  const strand2Points: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = startX + t * (endX - startX);
    const angle = t * Math.PI * 2.6 + phase;
    const y1 = centerY - Math.sin(angle) * amp;
    const y2 = centerY + Math.sin(angle) * amp;
    strand1Points.push(`${x.toFixed(1)},${y1.toFixed(1)}`);
    strand2Points.push(`${x.toFixed(1)},${y2.toFixed(1)}`);
  }

  return (
    <VisualCard
      className={className}
      badge="Genética Molecular • Estrutura do DNA"
      title="Dupla-Hélice Antiparalela e Pareamento de Bases"
      subtitle="Clique em qualquer par de bases na hélice para ver as ligações de hidrogênio ou abra o zoom de um nucleotídeo isolado."
      controls={
        <>
          <button
            type="button"
            onClick={() => setInspectNucleotide((v) => !v)}
            aria-pressed={inspectNucleotide}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
              inspectNucleotide
                ? "border-sky-400/50 bg-sky-500/20 text-sky-200"
                : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
            }`}
          >
            {inspectNucleotide ? "Voltar à Dupla-Hélice" : "Inspecionar Nucleotídeo"}
          </button>
          {!inspectNucleotide ? (
            <PlayPauseButton
              isPlaying={isPlaying}
              onToggle={() => setIsPlaying((p) => !p)}
            />
          ) : null}
        </>
      }
      footer={
        !inspectNucleotide ? (
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-center rounded-xl border border-line bg-surface-2 p-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-text">
                <span className="rounded-md bg-[#0B0D12] border border-line px-2 py-0.5 text-[#A7F3D0]">
                  Par #{selectedPair.id + 1}: {selectedPair.top}
                  {selectedPair.bonds === 2 ? " = " : " ≡ "}
                  {selectedPair.bottom}
                </span>
                <span className="text-text-soft">
                  {BASE_META[selectedPair.top].name} ({BASE_META[selectedPair.top].group}) +{" "}
                  {BASE_META[selectedPair.bottom].name} ({BASE_META[selectedPair.bottom].group})
                </span>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                Unidas por{" "}
                <strong className="text-text">
                  {selectedPair.bonds} ligações de hidrogênio
                </strong>
                . Pares <strong className="text-sky-300">C ≡ G</strong> (3 ligações) são
                termicamente mais estáveis que pares{" "}
                <strong className="text-amber-300">A = T</strong> (2 ligações). Pela Regra de
                Chargaff, em toda dupla-fita: %A = %T e %C = %G.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selecionar par de bases">
              {DNA_PAIRS.map((pair, idx) => {
                const active = idx === selectedPairIndex;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => setSelectedPairIndex(idx)}
                    aria-pressed={active}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold border transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                      active
                        ? "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                        : "border-line bg-[#0B0D12] text-text-muted hover:text-text"
                    }`}
                  >
                    {pair.top}-{pair.bottom}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-sky-400/25 bg-surface-2 p-3 text-xs text-text-soft leading-relaxed">
            <strong className="text-sky-200">Anatomia do Nucleotídeo de DNA:</strong>{" "}
            O <strong className="text-amber-300">Grupo Fosfato (PO₄³⁻)</strong> liga-se ao carbono{" "}
            <strong className="text-text">5&apos;</strong> da pentose{" "}
            <strong className="text-[#A7F3D0]">Desoxirribose</strong> (que perde um oxigênio no
            carbono 2&apos;, daí o prefixo <em>desoxi</em>), enquanto a{" "}
            <strong className="text-violet-300">Base Nitrogenada</strong> liga-se ao carbono{" "}
            <strong className="text-text">1&apos;</strong>. A ligação fosfodiéster conecta o carbono{" "}
            <strong className="text-text">3&apos;</strong> de um nucleotídeo ao{" "}
            <strong className="text-text">5&apos;</strong> do seguinte — definindo o sentido da fita!
          </div>
        )
      }
    >
      {!inspectNucleotide ? (
        <svg
          viewBox="0 0 680 296"
          className="w-full h-auto block"
          role="img"
          aria-label="Ilustração interativa da dupla-hélice de DNA com fitas antiparalelas 5 linha para 3 linha e 3 linha para 5 linha e pares de bases A com T com 2 ligações de hidrogênio e C com G com 3 ligações de hidrogênio."
        >
          <defs>
            <linearGradient id={`${uid}-s1`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id={`${uid}-s2`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal guide */}
          <line
            x1="60"
            y1={centerY}
            x2="620"
            y2={centerY}
            stroke="#262B36"
            strokeDasharray="4 6"
            strokeWidth="1"
          />

          {/* Antiparallel labels */}
          <g fontFamily="var(--font-inter), system-ui, sans-serif">
            <rect x="20" y="72" width="54" height="24" rx="6" fill="#064E3B" stroke="#34D399" strokeOpacity="0.6" />
            <text x="47" y="88" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="700">
              5&apos; →
            </text>
            <rect x="606" y="72" width="54" height="24" rx="6" fill="#064E3B" stroke="#34D399" strokeOpacity="0.6" />
            <text x="633" y="88" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="700">
              → 3&apos;
            </text>

            <rect x="20" y="198" width="54" height="24" rx="6" fill="#0C4A6E" stroke="#38BDF8" strokeOpacity="0.6" />
            <text x="47" y="214" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">
              3&apos; ←
            </text>
            <rect x="606" y="198" width="54" height="24" rx="6" fill="#0C4A6E" stroke="#38BDF8" strokeOpacity="0.6" />
            <text x="633" y="214" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">
              ← 5&apos;
            </text>

            <text x="340" y="24" textAnchor="middle" fill="#8A93A6" fontSize="11.5" fontWeight="600">
              ESQUELETO AÇÚCAR-FOSFATO (FITAS ANTIPARALELAS)
            </text>
          </g>

          {/* Base pairs rungs */}
          {DNA_PAIRS.map((pair, idx) => {
            const t = (idx + 0.5) / DNA_PAIRS.length;
            const x = startX + t * (endX - startX);
            const angle = t * Math.PI * 2.6 + phase;
            const y1 = centerY - Math.sin(angle) * amp;
            const y2 = centerY + Math.sin(angle) * amp;
            const midY = (y1 + y2) / 2;
            const isSelected = idx === selectedPairIndex;
            const topMeta = BASE_META[pair.top];
            const bottomMeta = BASE_META[pair.bottom];
            const bondOffsets = pair.bonds === 2 ? [-3.5, 3.5] : [-5.5, 0, 5.5];

            return (
              <g
                key={pair.id}
                onClick={() => setSelectedPairIndex(idx)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Par ${pair.id + 1}: ${topMeta.name} ligada a ${bottomMeta.name} por ${pair.bonds} ligações de hidrogênio`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPairIndex(idx);
                  }
                }}
              >
                {/* Invisible wider hit zone */}
                <rect x={x - 24} y={56} width="48" height="184" fill="transparent" />

                {isSelected ? (
                  <rect
                    x={x - 23}
                    y={Math.min(y1, y2) - 18}
                    width="46"
                    height={Math.abs(y2 - y1) + 36}
                    rx="14"
                    fill="#10B981"
                    fillOpacity="0.12"
                    stroke="#34D399"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                ) : null}

                {/* Base stems */}
                <line
                  x1={x}
                  y1={y1}
                  x2={x}
                  y2={midY + (y1 < y2 ? -8 : 8)}
                  stroke={topMeta.fill}
                  strokeWidth={isSelected ? "5.5" : "4"}
                  strokeLinecap="round"
                  opacity={isSelected ? 1 : 0.85}
                />
                <line
                  x1={x}
                  y1={y2}
                  x2={x}
                  y2={midY + (y2 < y1 ? -8 : 8)}
                  stroke={bottomMeta.fill}
                  strokeWidth={isSelected ? "5.5" : "4"}
                  strokeLinecap="round"
                  opacity={isSelected ? 1 : 0.85}
                />

                {/* Hydrogen bond dashes in the center */}
                {bondOffsets.map((dx) => (
                  <line
                    key={dx}
                    x1={x + dx}
                    y1={midY - 7}
                    x2={x + dx}
                    y2={midY + 7}
                    stroke={isSelected ? "#F2F4F8" : "#A7AFBF"}
                    strokeWidth={isSelected ? "1.8" : "1.3"}
                    strokeDasharray="2.5 2.5"
                  />
                ))}

                {/* Base badges */}
                <circle
                  cx={x}
                  cy={y1}
                  r={isSelected ? 13 : 11}
                  fill={topMeta.fill}
                  stroke="#0B0D12"
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={y1 + 4}
                  textAnchor="middle"
                  fill="#07080C"
                  fontSize="11"
                  fontWeight="800"
                  fontFamily="var(--font-inter), system-ui, sans-serif"
                >
                  {pair.top}
                </text>

                <circle
                  cx={x}
                  cy={y2}
                  r={isSelected ? 13 : 11}
                  fill={bottomMeta.fill}
                  stroke="#0B0D12"
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={y2 + 4}
                  textAnchor="middle"
                  fill="#07080C"
                  fontSize="11"
                  fontWeight="800"
                  fontFamily="var(--font-inter), system-ui, sans-serif"
                >
                  {pair.bottom}
                </text>

                {/* Bond count pill under selected pair */}
                {isSelected ? (
                  <g>
                    <rect
                      x={x - 32}
                      y={246}
                      width="64"
                      height="24"
                      rx="12"
                      fill="#171B24"
                      stroke="#34D399"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x}
                      y={262}
                      textAnchor="middle"
                      fill="#A7F3D0"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {pair.bonds} lig. H
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* Sugar-phosphate backbones */}
          <polyline
            points={strand1Points.join(" ")}
            fill="none"
            stroke={`url(#${uid}-s1)`}
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.92"
            pointerEvents="none"
          />
          <polyline
            points={strand2Points.join(" ")}
            fill="none"
            stroke={`url(#${uid}-s2)`}
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.92"
            pointerEvents="none"
          />

          {/* Legend */}
          <g transform="translate(150, 276)" fontSize="11" fontFamily="var(--font-inter), system-ui, sans-serif">
            {(["A", "T", "C", "G"] as const).map((b, i) => (
              <g key={b} transform={`translate(${i * 98}, 0)`}>
                <circle cx="0" cy="-4" r="5" fill={BASE_META[b].fill} />
                <text x="10" y="0" fill="#A7AFBF" fontWeight="600">
                  {b} = {BASE_META[b].name}
                </text>
              </g>
            ))}
          </g>
        </svg>
      ) : (
        <svg
          viewBox="0 0 680 280"
          className="w-full h-auto block"
          role="img"
          aria-label="Diagrama detalhado de um nucleotídeo de DNA composto por grupo fosfato ligado ao carbono 5 linha da pentose desoxirribose e uma base nitrogenada ligada ao carbono 1 linha."
        >
          {/* Background highlight panels */}
          <rect x="34" y="34" width="176" height="196" rx="14" fill="#171B24" stroke="#F59E0B" strokeOpacity="0.35" />
          <rect x="232" y="34" width="214" height="196" rx="14" fill="#171B24" stroke="#34D399" strokeOpacity="0.4" />
          <rect x="468" y="34" width="178" height="196" rx="14" fill="#171B24" stroke="#A78BFA" strokeOpacity="0.4" />

          {/* Section titles */}
          <g fontFamily="var(--font-inter), system-ui, sans-serif" textAnchor="middle">
            <text x="122" y="60" fill="#FDE68A" fontSize="12" fontWeight="700">
              1. GRUPO FOSFATO
            </text>
            <text x="339" y="60" fill="#A7F3D0" fontSize="12" fontWeight="700">
              2. PENTOSE (DESOXIRRIBOSE)
            </text>
            <text x="557" y="60" fill="#DDD6FE" fontSize="12" fontWeight="700">
              3. BASE NITROGENADA
            </text>
          </g>

          {/* Covalent bonds: phosphoester (PO4 -> C5'), exocyclic C5'-C4', and N-glycosidic (C1' -> Base) */}
          <line
            x1="156.9"
            y1="125.2"
            x2="264"
            y2="98"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="264"
            y1="98"
            x2="286"
            y2="136"
            stroke="#34D399"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="402"
            y1="136"
            x2="494"
            y2="136"
            stroke="#A7AFBF"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Phosphoester bond label */}
          <text
            x="200"
            y="102"
            textAnchor="middle"
            fill="#FDE68A"
            fontSize="9.5"
            fontWeight="700"
          >
            Lig. fosfoéster
          </text>

          {/* Phosphate circle */}
          <circle cx="122" cy="134" r="36" fill="#171B24" />
          <circle cx="122" cy="134" r="36" fill="#F59E0B" fillOpacity="0.18" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="122" y="131" textAnchor="middle" fill="#FDE68A" fontSize="16" fontWeight="800">
            PO₄³⁻
          </text>
          <text x="122" y="149" textAnchor="middle" fill="#A7AFBF" fontSize="10.5">
            Carga negativa
          </text>
          <text x="122" y="206" textAnchor="middle" fill="#8A93A6" fontSize="11">
            Conecta-se ao C5&apos; (CH₂)
          </text>

          {/* Pentose (Deoxyribose) pentagon */}
          <polygon
            points="344,96 402,136 380,194 308,194 286,136"
            fill="#10B981"
            fillOpacity="0.16"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="344" cy="96" r="11" fill="#0B0D12" stroke="#34D399" strokeWidth="1.5" />
          <text x="344" y="100" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
            O
          </text>

          {/* Ring carbon vertex dots */}
          <circle cx="286" cy="136" r="3.5" fill="#34D399" stroke="#0B0D12" strokeWidth="1.2" />
          <circle cx="308" cy="194" r="3.5" fill="#34D399" stroke="#0B0D12" strokeWidth="1.2" />
          <circle cx="380" cy="194" r="3.5" fill="#FB7185" stroke="#0B0D12" strokeWidth="1.2" />
          <circle cx="402" cy="136" r="3.5" fill="#A78BFA" stroke="#0B0D12" strokeWidth="1.2" />

          {/* Exocyclic C5' (CH2) carbon node */}
          <rect
            x="241"
            y="83"
            width="46"
            height="30"
            rx="9"
            fill="#0B0D12"
            stroke="#34D399"
            strokeWidth="2"
          />
          <text x="264" y="96" textAnchor="middle" fill="#F2F4F8" fontSize="10.5" fontWeight="800">
            C5&apos;
          </text>
          <text x="264" y="108" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="700">
            CH₂
          </text>

          {/* Carbon markers */}
          <text x="273" y="151" textAnchor="middle" fill="#A7AFBF" fontSize="10.5" fontWeight="700">
            4&apos;
          </text>
          <text x="302" y="211" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700">
            3&apos; (OH)
          </text>
          <text x="386" y="211" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">
            2&apos; (H)
          </text>
          <text x="412" y="126" textAnchor="middle" fill="#F2F4F8" fontSize="11" fontWeight="700">
            1&apos;
          </text>
          <text x="344" y="158" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="700">
            C₅H₁₀O₄
          </text>
          <text x="344" y="174" textAnchor="middle" fill="#8A93A6" fontSize="10">
            (sem O no 2&apos;)
          </text>

          {/* Nitrogenous base hexagon/double ring */}
          <rect
            x="494"
            y="105"
            width="126"
            height="62"
            rx="12"
            fill="#8B5CF6"
            fillOpacity="0.2"
            stroke="#A78BFA"
            strokeWidth="2.5"
          />
          <text x="557" y="133" textAnchor="middle" fill="#F2F4F8" fontSize="14" fontWeight="800">
            A, T, C ou G
          </text>
          <text x="557" y="152" textAnchor="middle" fill="#DDD6FE" fontSize="10.5">
            Anéis com Nitrogênio
          </text>
          <text x="557" y="206" textAnchor="middle" fill="#8A93A6" fontSize="11">
            Faz ligações H no centro
          </text>

          {/* Directionality footer */}
          <text x="340" y="258" textAnchor="middle" fill="#A7AFBF" fontSize="11.5" fontWeight="600">
            Sentido da polimerização: novos nucleotídeos entram sempre na extremidade livre 3&apos;-OH (5&apos; → 3&apos;)
          </text>
        </svg>
      )}
    </VisualCard>
  );
}

/* ============================================================================
 * 2. RnaTranscriptionInlineVisual
 * ============================================================================ */

type RnaBase = "A" | "U" | "C" | "G";

interface TranscriptionStep {
  template: DnaBase;
  coding: DnaBase;
  mrna: RnaBase;
}

const TRANSCRIPTION_SEQ: readonly TranscriptionStep[] = [
  { template: "T", coding: "A", mrna: "A" },
  { template: "A", coding: "T", mrna: "U" },
  { template: "C", coding: "G", mrna: "G" },
  { template: "C", coding: "G", mrna: "G" },
  { template: "G", coding: "C", mrna: "C" },
  { template: "A", coding: "T", mrna: "U" },
  { template: "A", coding: "T", mrna: "U" },
  { template: "T", coding: "A", mrna: "A" },
  { template: "G", coding: "C", mrna: "C" },
  { template: "C", coding: "G", mrna: "G" },
  { template: "C", coding: "G", mrna: "G" },
  { template: "T", coding: "A", mrna: "A" },
];

const RNA_COLORS: Record<RnaBase, { fill: string; text: string }> = {
  A: { fill: "#34D399", text: "#07080C" },
  U: { fill: "#FB7185", text: "#07080C" },
  C: { fill: "#38BDF8", text: "#07080C" },
  G: { fill: "#A78BFA", text: "#07080C" },
};

export function RnaTranscriptionInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState<number>(6);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const uid = useId();

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev >= TRANSCRIPTION_SEQ.length ? 1 : prev + 1));
    }, 1050);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const activeIdx = Math.max(0, Math.min(step - 1, TRANSCRIPTION_SEQ.length - 1));
  const currentPair = step > 0 ? TRANSCRIPTION_SEQ[activeIdx] : null;
  const isUracilNow = currentPair?.mrna === "U";

  const startX = 96;
  const spacing = 40;
  const polyX = startX + activeIdx * spacing;

  // Build unzipped DNA bubble paths dynamically around activeIdx
  const topStrandY = (idx: number): number => {
    if (step === 0) return 96;
    const dist = Math.abs(idx - activeIdx);
    if (dist <= 2.2) return 54;
    if (dist <= 3.2) return 72;
    return 96;
  };

  const bottomStrandY = (idx: number): number => {
    if (step === 0) return 156;
    const dist = Math.abs(idx - activeIdx);
    if (dist <= 2.2) return 212;
    if (dist <= 3.2) return 188;
    return 156;
  };

  const topPoints = TRANSCRIPTION_SEQ.map((_, i) => `${startX + i * spacing},${topStrandY(i)}`).join(" ");
  const bottomPoints = TRANSCRIPTION_SEQ.map((_, i) => `${startX + i * spacing},${bottomStrandY(i)}`).join(" ");

  return (
    <VisualCard
      className={className}
      badge="Expressão Gênica • Transcrição (Núcleo)"
      title="Bolha de Transcrição: RNA Polimerase Sintetizando mRNA"
      subtitle="A RNA Polimerase lê a fita molde de DNA no sentido 3' → 5' e monta o mRNA fita simples no sentido 5' → 3', trocando Timina (T) por Uracila (U)."
      controls={
        <>
          <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
          <IconButton
            label="Voltar uma base"
            disabled={step <= 0}
            onClick={() => {
              setIsPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Avançar uma base"
            disabled={step >= TRANSCRIPTION_SEQ.length}
            onClick={() => {
              setIsPlaying(false);
              setStep((s) => Math.min(TRANSCRIPTION_SEQ.length, s + 1));
            }}
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Reiniciar transcrição"
            onClick={() => {
              setStep(0);
              setIsPlaying(false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
        </>
      }
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-line bg-surface-2 p-3">
          <div className="space-y-1">
            {currentPair ? (
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="text-text-soft">
                  Base {step}/{TRANSCRIPTION_SEQ.length}:
                </span>
                <span className="rounded-md bg-[#0B0D12] border border-line px-2 py-0.5 text-sky-200">
                  DNA Molde: {currentPair.template}
                </span>
                <span className="text-text-muted">→</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-bold ${
                    isUracilNow
                      ? "bg-rose-500/20 border border-rose-400/60 text-rose-200"
                      : "bg-emerald-500/15 border border-emerald-400/40 text-[#A7F3D0]"
                  }`}
                >
                  mRNA: {currentPair.mrna}
                </span>
                {isUracilNow ? (
                  <span className="rounded-full bg-rose-500/20 border border-rose-400/50 px-2 py-0.5 text-[11px] text-rose-200">
                    Atenção: Uracila (U) no lugar de Timina (T)!
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="text-xs font-semibold text-text-soft">
                Pronto para iniciar! Clique em Animar ou Avançar para abrir a bolha de transcrição.
              </p>
            )}
            <p className="text-xs text-text-muted">
              Regra de pareamento DNA → RNA:{" "}
              <strong className="text-rose-300">A → U</strong> ·{" "}
              <strong className="text-[#A7F3D0]">T → A</strong> ·{" "}
              <strong className="text-sky-300">C → G</strong> ·{" "}
              <strong className="text-violet-300">G → C</strong>.
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-line bg-[#0B0D12] px-3 py-1.5 font-mono text-xs text-[#A7F3D0]">
            5&apos;-{TRANSCRIPTION_SEQ.slice(0, step).map((x) => x.mrna).join("") || "…"}
            {step > 0 ? "-3'" : ""}
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 288"
        className="w-full h-auto block"
        role="img"
        aria-label="Animação da transcrição do DNA em RNA mensageiro pela enzima RNA Polimerase, abrindo localmente a dupla-hélice e pareando A com U, T com A, C com G e G com C."
      >
        <defs>
          <radialGradient id={`${uid}-poly`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.06" />
          </radialGradient>
        </defs>

        {/* RNA Polymerase enzyme glow */}
        {step > 0 ? (
          <g style={{ transition: "transform 360ms cubic-bezier(0.2,0,0,1)" }}>
            <ellipse
              cx={polyX}
              cy="142"
              rx="102"
              ry="92"
              fill={`url(#${uid}-poly)`}
              stroke="#34D399"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
            <rect
              x={polyX - 66}
              y="12"
              width="132"
              height="24"
              rx="12"
              fill="#064E3B"
              stroke="#34D399"
              strokeWidth="1.2"
            />
            <text
              x={polyX}
              y="28"
              textAnchor="middle"
              fill="#A7F3D0"
              fontSize="11"
              fontWeight="700"
            >
              RNA Polimerase →
            </text>
          </g>
        ) : null}

        {/* Strand directional labels */}
        <g fontSize="11" fontWeight="700" fontFamily="var(--font-inter), system-ui, sans-serif">
          <text x="14" y="99" fill="#8A93A6">
            DNA 5&apos;
          </text>
          <text x="580" y="99" fill="#8A93A6">
            3&apos; não-molde
          </text>
          <text x="14" y="162" fill="#38BDF8">
            DNA 3&apos;
          </text>
          <text x="580" y="162" fill="#38BDF8">
            5&apos; MOLDE
          </text>
        </g>

        {/* DNA backbones */}
        <polyline
          points={`62,96 ${topPoints} 572,96`}
          fill="none"
          stroke="#64748B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <polyline
          points={`62,156 ${bottomPoints} 572,156`}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* DNA bases & intact H-bonds outside bubble */}
        {TRANSCRIPTION_SEQ.map((item, idx) => {
          const x = startX + idx * spacing;
          const ty = topStrandY(idx);
          const by = bottomStrandY(idx);
          const isOpen = step > 0 && Math.abs(idx - activeIdx) <= 2.2;
          const isActive = step > 0 && idx === activeIdx;

          return (
            <g key={idx}>
              {!isOpen ? (
                <line
                  x1={x}
                  y1={ty + 11}
                  x2={x}
                  y2={by - 11}
                  stroke="#3A4152"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              ) : null}

              {/* Coding strand base (top) */}
              <circle
                cx={x}
                cy={ty}
                r="11"
                fill="#171B24"
                stroke={BASE_META[item.coding].fill}
                strokeWidth="1.8"
                opacity={isOpen ? 0.5 : 0.9}
              />
              <text
                x={x}
                y={ty + 4}
                textAnchor="middle"
                fill={BASE_META[item.coding].soft}
                fontSize="11"
                fontWeight="700"
                opacity={isOpen ? 0.55 : 1}
              >
                {item.coding}
              </text>

              {/* Template strand base (bottom) */}
              <circle
                cx={x}
                cy={by}
                r={isActive ? 13.5 : 11.5}
                fill={BASE_META[item.template].fill}
                stroke={isActive ? "#F2F4F8" : "#0B0D12"}
                strokeWidth={isActive ? "2.4" : "1.8"}
              />
              <text
                x={x}
                y={by + 4}
                textAnchor="middle"
                fill="#07080C"
                fontSize="11.5"
                fontWeight="800"
              >
                {item.template}
              </text>
            </g>
          );
        })}

        {/* Growing mRNA strand */}
        {step > 0 ? (
          <g>
            {/* mRNA sugar-phosphate ribbon */}
            <polyline
              points={TRANSCRIPTION_SEQ.slice(0, step)
                .map((_, idx) => {
                  const x = startX + idx * spacing;
                  const distBehind = activeIdx - idx;
                  // Inside bubble: paired near template (y=164); tail trails gracefully downward (y=246)
                  const y = distBehind <= 2 ? 164 : Math.min(248, 164 + (distBehind - 2) * 26);
                  return `${x},${y}`;
                })
                .join(" ")}
              fill="none"
              stroke="#FB7185"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* 5' label on mRNA tail */}
            <text
              x={startX - 20}
              y={activeIdx <= 2 ? 168 : Math.min(252, 164 + (activeIdx - 2) * 26) + 4}
              textAnchor="end"
              fill="#FDA4AF"
              fontSize="11"
              fontWeight="800"
            >
              mRNA 5&apos;
            </text>

            {/* Synthesized mRNA nucleotides */}
            {TRANSCRIPTION_SEQ.slice(0, step).map((item, idx) => {
              const x = startX + idx * spacing;
              const distBehind = activeIdx - idx;
              const y = distBehind <= 2 ? 164 : Math.min(248, 164 + (distBehind - 2) * 26);
              const by = bottomStrandY(idx);
              const isCurrent = idx === activeIdx;
              const isU = item.mrna === "U";

              return (
                <g key={`mrna-${idx}`}>
                  {/* Temporary DNA-RNA pairing dashes inside bubble */}
                  {distBehind <= 2 ? (
                    <line
                      x1={x}
                      y1={y + 12}
                      x2={x}
                      y2={by - 13}
                      stroke={isU ? "#FB7185" : "#34D399"}
                      strokeWidth={isCurrent ? "2.4" : "1.5"}
                      strokeDasharray="3 3"
                    />
                  ) : null}

                  {/* Highlight ring for Uracil */}
                  {isU ? (
                    <circle
                      cx={x}
                      cy={y}
                      r={isCurrent ? 18 : 15}
                      fill="none"
                      stroke="#FB7185"
                      strokeWidth="1.5"
                      strokeDasharray="3 2"
                      opacity={isCurrent ? 1 : 0.65}
                    />
                  ) : null}

                  <circle
                    cx={x}
                    cy={y}
                    r={isCurrent ? 13 : 11}
                    fill={RNA_COLORS[item.mrna].fill}
                    stroke={isCurrent ? "#F2F4F8" : "#0B0D12"}
                    strokeWidth={isCurrent ? "2.2" : "1.6"}
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill={RNA_COLORS[item.mrna].text}
                    fontSize="11.5"
                    fontWeight="800"
                  >
                    {item.mrna}
                  </text>
                </g>
              );
            })}

            {/* 3' growing tip badge */}
            <text
              x={startX + activeIdx * spacing + 22}
              y={168}
              fill="#FDA4AF"
              fontSize="11"
              fontWeight="800"
            >
              3&apos;
            </text>
          </g>
        ) : null}

        {/* Bottom hint */}
        <text
          x="340"
          y="278"
          textAnchor="middle"
          fill="#8A93A6"
          fontSize="11"
          fontWeight="500"
        >
          O DNA se fecha novamente atrás da RNA Polimerase enquanto a fita simples de mRNA se destaca.
        </text>
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 3. TranslationRibosomeInlineVisual
 * ============================================================================ */

interface CodonStep {
  codon: string;
  anticodon: string | null;
  aaShort: string | null;
  aaName: string;
  color: string;
  note: string;
}

const CODON_STEPS: readonly CodonStep[] = [
  {
    codon: "AUG",
    anticodon: "UAC",
    aaShort: "Met",
    aaName: "Metionina (Códon de Início)",
    color: "#34D399",
    note: "Todo processo de tradução começa no códon AUG (Metionina), posicionado no sítio P do ribossomo.",
  },
  {
    codon: "GCU",
    anticodon: "CGA",
    aaShort: "Ala",
    aaName: "Alanina",
    color: "#38BDF8",
    note: "O tRNA com anticódon CGA entra no sítio A trazendo Alanina; forma-se a 1ª ligação peptídica (Met—Ala).",
  },
  {
    codon: "UAC",
    anticodon: "AUG",
    aaShort: "Tyr",
    aaName: "Tirosina",
    color: "#F59E0B",
    note: "O ribossomo avança 1 trinca (3 bases). O tRNA com anticódon AUG traz Tirosina e amplia o polipeptídeo.",
  },
  {
    codon: "GGA",
    anticodon: "CCU",
    aaShort: "Gly",
    aaName: "Glicina",
    color: "#A78BFA",
    note: "O tRNA com anticódon CCU pareia com GGA e adiciona Glicina por ligação peptídica (Met—Ala—Tyr—Gly).",
  },
  {
    codon: "UGA",
    anticodon: null,
    aaShort: null,
    aaName: "Códon de Parada (Stop)",
    color: "#FB7185",
    note: "UGA não codifica aminoácido! Um fator de liberação se acopla, encerra a tradução e libera a proteína pronta.",
  },
];

export function TranslationRibosomeInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const [codonIdx, setCodonIdx] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCodonIdx((prev) => (prev + 1) % CODON_STEPS.length);
    }, 1800);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const active = CODON_STEPS[codonIdx];
  const isStop = active.aaShort === null;
  // Polypeptide chain accumulated up to current step
  const chain = CODON_STEPS.slice(0, isStop ? CODON_STEPS.length - 1 : codonIdx + 1).filter(
    (c): c is CodonStep & { aaShort: string } => c.aaShort !== null
  );

  // Horizontal shift so the active codon sits centered inside the Ribosome (x = 340)
  const codonWidth = 104;
  const ribosomeCenterX = 340;
  const mrnaOffsetX = ribosomeCenterX - codonIdx * codonWidth;

  return (
    <VisualCard
      className={className}
      badge="Síntese Proteica • Tradução (Citoplasma)"
      title="Ribossomo Lendo o mRNA Códon a Códon"
      subtitle="A cada trinca de bases (códon), um RNA transportador (tRNA) traz o aminoácido correspondente até o códon de parada (UGA)."
      controls={
        <>
          <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
          <IconButton
            label="Códon anterior"
            disabled={codonIdx <= 0}
            onClick={() => {
              setIsPlaying(false);
              setCodonIdx((i) => Math.max(0, i - 1));
            }}
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Próximo códon"
            disabled={codonIdx >= CODON_STEPS.length - 1}
            onClick={() => {
              setIsPlaying(false);
              setCodonIdx((i) => Math.min(CODON_STEPS.length - 1, i + 1));
            }}
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
        </>
      }
      footer={
        <div className="space-y-3">
          {/* Clickable codon selector chips */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Selecionar códon">
            {CODON_STEPS.map((item, idx) => {
              const selected = idx === codonIdx;
              return (
                <button
                  key={item.codon}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setCodonIdx(idx);
                  }}
                  aria-pressed={selected}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    selected
                      ? item.aaShort === null
                        ? "border-rose-400/60 bg-rose-500/20 text-rose-200"
                        : "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {item.codon} → {item.aaShort ?? "STOP"}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-line bg-surface-2 p-3 text-xs text-text-soft leading-relaxed">
            <strong className="text-text">
              Códon {active.codon} ({active.aaName}):
            </strong>{" "}
            {active.note}
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 306"
        className="w-full h-auto block"
        role="img"
        aria-label="Animação da tradução no ribossomo: leitura dos códons AUG, GCU, UAC, GGA e códon de parada UGA com tRNAs trazendo os aminoácidos Met, Ala, Tyr e Gly ligados por ligações peptídicas."
      >
        {/* Ribosome Large Subunit */}
        <path
          d="M 190 198 C 190 92, 232 58, 340 58 C 448 58, 490 92, 490 198 Z"
          fill="#171B24"
          stroke="#3A4152"
          strokeWidth="2.2"
        />
        <text
          x="340"
          y="78"
          textAnchor="middle"
          fill="#8A93A6"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          SUBUNIDADE MAIOR DO RIBOSSOMO
        </text>

        {/* E / P / A Site chambers */}
        <g fontSize="11" fontWeight="700" textAnchor="middle">
          <rect x="218" y="102" width="66" height="90" rx="12" fill="#0B0D12" stroke="#262B36" />
          <text x="251" y="118" fill="#6B7484">Sítio E</text>

          <rect x="302" y="96" width="76" height="98" rx="12" fill="#0B0D12" stroke="#34D399" strokeOpacity="0.55" />
          <text x="340" y="113" fill="#A7F3D0">Leitura</text>

          <rect x="396" y="102" width="66" height="90" rx="12" fill="#0B0D12" stroke="#262B36" />
          <text x="429" y="118" fill="#6B7484">Sítio A</text>
        </g>

        {/* Ribosome Small Subunit */}
        <rect
          x="212"
          y="236"
          width="256"
          height="42"
          rx="20"
          fill="#171B24"
          stroke="#3A4152"
          strokeWidth="2"
        />
        <text
          x="340"
          y="262"
          textAnchor="middle"
          fill="#8A93A6"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          SUBUNIDADE MENOR DO RIBOSSOMO
        </text>

        {/* Growing polypeptide chain emerging from top of Ribosome */}
        <g>
          <text
            x="92"
            y="36"
            textAnchor="middle"
            fill="#A7F3D0"
            fontSize="11"
            fontWeight="700"
          >
            {isStop ? "Polipeptídeo Liberado!" : "Cadeia Polipeptídica"}
          </text>

          {/* Peptide bond connectors */}
          {chain.map((aa, i) => {
            const cx = isStop ? 260 + i * 54 : 108 + i * 54;
            const cy = isStop ? 36 : 58 + (i % 2 === 0 ? 0 : -8);
            const nextX = isStop ? 260 + (i + 1) * 54 : 108 + (i + 1) * 54;
            const nextY = isStop ? 36 : 58 + ((i + 1) % 2 === 0 ? 0 : -8);

            return (
              <g key={`chain-${aa.codon}`}>
                {i < chain.length - 1 ? (
                  <line
                    x1={cx + 18}
                    y1={cy}
                    x2={nextX - 18}
                    y2={nextY}
                    stroke="#F2F4F8"
                    strokeWidth="2.5"
                  />
                ) : null}

                {/* Tether from last amino acid down to active tRNA when not stopped */}
                {!isStop && i === chain.length - 1 ? (
                  <path
                    d={`M ${cx + 16} ${cy + 6} Q 315 74 340 124`}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                ) : null}

                <circle
                  cx={cx}
                  cy={cy}
                  r="19"
                  fill={aa.color}
                  stroke="#0B0D12"
                  strokeWidth="2.2"
                />
                <text
                  x={cx}
                  y={cy + 4}
                  textAnchor="middle"
                  fill="#07080C"
                  fontSize="11.5"
                  fontWeight="800"
                >
                  {aa.aaShort}
                </text>
              </g>
            );
          })}

          {chain.length > 1 ? (
            <text x="150" y="92" textAnchor="middle" fill="#8A93A6" fontSize="10">
              Ligações peptídicas
            </text>
          ) : null}
        </g>

        {/* Active tRNA molecule or Release Factor inside Ribosome */}
        {!isStop && active.anticodon ? (
          <g>
            {/* tRNA clover-like body */}
            <path
              d="M 326 126 L 354 126 L 354 148 C 368 148 368 164 354 164 L 354 186 L 326 186 L 326 164 C 312 164 312 148 326 148 Z"
              fill="#1E232E"
              stroke={active.color}
              strokeWidth="2"
            />
            <text x="340" y="150" textAnchor="middle" fill="#A7AFBF" fontSize="9.5" fontWeight="700">
              tRNA
            </text>
            {/* Anticodon badge */}
            <rect
              x="312"
              y="168"
              width="56"
              height="20"
              rx="6"
              fill={active.color}
            />
            <text
              x="340"
              y="182"
              textAnchor="middle"
              fill="#07080C"
              fontSize="11"
              fontWeight="800"
              fontFamily="monospace"
            >
              {active.anticodon}
            </text>
            {/* Hydrogen bond pairing dots to mRNA */}
            <line x1="324" y1="190" x2="324" y2="204" stroke="#F2F4F8" strokeWidth="1.8" strokeDasharray="2 2" />
            <line x1="340" y1="190" x2="340" y2="204" stroke="#F2F4F8" strokeWidth="1.8" strokeDasharray="2 2" />
            <line x1="356" y1="190" x2="356" y2="204" stroke="#F2F4F8" strokeWidth="1.8" strokeDasharray="2 2" />
          </g>
        ) : (
          <g>
            <rect
              x="306"
              y="124"
              width="68"
              height="62"
              rx="14"
              fill="#FB7185"
              fillOpacity="0.2"
              stroke="#FB7185"
              strokeWidth="2"
            />
            <text x="340" y="150" textAnchor="middle" fill="#FDA4AF" fontSize="10.5" fontWeight="800">
              Fator de
            </text>
            <text x="340" y="166" textAnchor="middle" fill="#FDA4AF" fontSize="10.5" fontWeight="800">
              Liberação
            </text>
          </g>
        )}

        {/* Sliding mRNA ribbon */}
        <line x1="26" y1="216" x2="654" y2="216" stroke="#34D399" strokeWidth="4" opacity="0.45" />
        <text x="20" y="210" fill="#A7F3D0" fontSize="11" fontWeight="800">
          5&apos;
        </text>
        <text x="646" y="210" fill="#A7F3D0" fontSize="11" fontWeight="800">
          3&apos;
        </text>

        <g style={{ transition: "transform 420ms cubic-bezier(0.2,0,0,1)" }}>
          {CODON_STEPS.map((item, idx) => {
            const cx = mrnaOffsetX + idx * codonWidth;
            if (cx < 50 || cx > 630) return null;
            const isCurrent = idx === codonIdx;
            return (
              <g
                key={item.codon}
                onClick={() => {
                  setIsPlaying(false);
                  setCodonIdx(idx);
                }}
                className="cursor-pointer"
              >
                <rect
                  x={cx - 42}
                  y="202"
                  width="84"
                  height="28"
                  rx="8"
                  fill={isCurrent ? "#171B24" : "#12151C"}
                  stroke={isCurrent ? item.color : "#3A4152"}
                  strokeWidth={isCurrent ? "2.4" : "1.2"}
                />
                <text
                  x={cx}
                  y="220"
                  textAnchor="middle"
                  fill={isCurrent ? "#F2F4F8" : "#A7AFBF"}
                  fontSize="13"
                  fontWeight="800"
                  letterSpacing="0.16em"
                  fontFamily="monospace"
                >
                  {item.codon}
                </text>
              </g>
            );
          })}
        </g>

        <text x="340" y="297" textAnchor="middle" fill="#8A93A6" fontSize="11">
          Sentido de leitura do ribossomo no mRNA: 5&apos; → 3&apos; (cada 3 bases = 1 códon = 1 aminoácido)
        </text>
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 4. MitosisChromatidsInlineVisual
 * ============================================================================ */

interface MitosisPhase {
  id: string;
  label: string;
  ploidy: string;
  dna: string;
  chromatidsPerChr: string;
  headline: string;
  explanation: string;
}

const MITOSIS_PHASES: readonly MitosisPhase[] = [
  {
    id: "interfase",
    label: "Intérfase (S)",
    ploidy: "2n = 4",
    dna: "2C → 4C",
    chromatidsPerChr: "2 cromátides-irmãs",
    headline: "Duplicação do DNA antes da divisão",
    explanation:
      "Na fase S da Intérfase, cada cromossomo faz uma cópia idêntica de si mesmo. As duas cópias (cromátides-irmãs) permanecem unidas pelo centrômero.",
  },
  {
    id: "profase",
    label: "Prófase",
    ploidy: "2n = 4",
    dna: "4C",
    chromatidsPerChr: "2 cromátides-irmãs",
    headline: "Condensação máxima e quebra da carioteca",
    explanation:
      "Os cromossomos duplicados (em formato de X) condensam-se, o envelope nuclear se fragmenta e os centrossomos formam as fibras do fuso nos polos.",
  },
  {
    id: "metafase",
    label: "Metáfase",
    ploidy: "2n = 4",
    dna: "4C",
    chromatidsPerChr: "2 cromátides-irmãs",
    headline: "Alinhamento individual na placa equatorial",
    explanation:
      "Todos os 4 cromossomos duplicados alinham-se um a um no equador da célula. Cada cromátide-irmã liga-se às fibras do fuso de polos opostos.",
  },
  {
    id: "anafase",
    label: "Anáfase",
    ploidy: "2n → 2n",
    dna: "4C (dividindo)",
    chromatidsPerChr: "1 cromátide (separadas!)",
    headline: "CENTRÔMEROS SE DIVIDEM: cromátides-irmãs se separam!",
    explanation:
      "Evento central da mitose! O encurtamento das fibras do fuso rompe os centrômeros e puxa cada cromátide-irmã para um polo oposto (agora cromossomos simples).",
  },
  {
    id: "telofase",
    label: "Telófase e Citocinese",
    ploidy: "2 células 2n = 4",
    dna: "2C em cada",
    chromatidsPerChr: "1 cromátide",
    headline: "Duas células-filhas diploides idênticas à mãe",
    explanation:
      "As cariotecas se reconstituem ao redor de cada conjunto completo (2n = 4) e a citocinese divide o citoplasma em duas células geneticamente iguais.",
  },
];

function XChromosome({
  x,
  y,
  color,
  size = 1,
}: {
  x: number;
  y: number;
  color: string;
  size?: number;
}): ReactNode {
  const h = 19 * size;
  const w = 10 * size;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M ${-w} ${-h} Q ${-w * 0.2} 0 ${-w} ${h}`}
        fill="none"
        stroke={color}
        strokeWidth={4.2 * size}
        strokeLinecap="round"
      />
      <path
        d={`M ${w} ${-h} Q ${w * 0.2} 0 ${w} ${h}`}
        fill="none"
        stroke={color}
        strokeWidth={4.2 * size}
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r={3.8 * size} fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.2" />
    </g>
  );
}

function SingleChromatid({
  x,
  y,
  color,
  direction,
  size = 1,
}: {
  x: number;
  y: number;
  color: string;
  direction: "left" | "right";
  size?: number;
}): ReactNode {
  const h = 17 * size;
  const bend = direction === "left" ? 8 * size : -8 * size;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M ${bend} ${-h} Q ${-bend * 0.5} 0 ${bend} ${h}`}
        fill="none"
        stroke={color}
        strokeWidth={4.2 * size}
        strokeLinecap="round"
      />
      <circle cx={0} cy={0} r={3.2 * size} fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1" />
    </g>
  );
}

export function MitosisChromatidsInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const [phaseIdx, setPhaseIdx] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % MITOSIS_PHASES.length);
    }, 2200);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const phase = MITOSIS_PHASES[phaseIdx];
  const chrColors = ["#34D399", "#34D399", "#38BDF8", "#38BDF8"];
  const chrSizes = [1, 1, 0.78, 0.78];

  return (
    <VisualCard
      className={className}
      badge="Divisão Celular • Mitose (Equacional 2n → 2n)"
      title="Mitose Passo a Passo: Foco nas Cromátides-Irmãs"
      subtitle="Acompanhe como uma célula 2n = 4 duplica o DNA, alinha os cromossomos no equador e separa as cromátides-irmãs em 2 células idênticas."
      controls={
        <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
      }
      footer={
        <div className="space-y-3">
          {/* Phase selector pills */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Fases da Mitose">
            {MITOSIS_PHASES.map((item, idx) => {
              const active = idx === phaseIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setIsPlaying(false);
                    setPhaseIdx(idx);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {idx + 1}. {item.label}
                </button>
              );
            })}
          </div>

          {/* Live ploidy/DNA readout + explanation */}
          <div className="rounded-xl border border-line bg-surface-2 p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-md bg-emerald-500/15 border border-emerald-400/40 px-2 py-0.5 text-[#A7F3D0]">
                Ploidia: {phase.ploidy}
              </span>
              <span className="rounded-md bg-sky-500/15 border border-sky-400/40 px-2 py-0.5 text-sky-200">
                DNA: {phase.dna}
              </span>
              <span className="rounded-md bg-[#0B0D12] border border-line px-2 py-0.5 text-text-soft">
                Estrutura: {phase.chromatidsPerChr}
              </span>
            </div>
            <p className="text-xs text-text-soft leading-relaxed">
              <strong className="text-text">{phase.headline}:</strong> {phase.explanation}
            </p>
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 286"
        className="w-full h-auto block"
        role="img"
        aria-label={`Diagrama animado da Mitose na fase ${phase.label}: ${phase.headline}.`}
      >
        {/* Phase Banner */}
        <text
          x="340"
          y="24"
          textAnchor="middle"
          fill="#A7F3D0"
          fontSize="12.5"
          fontWeight="700"
        >
          {phase.label.toUpperCase()} — {phase.headline}
        </text>

        {/* Cell Membrane(s) */}
        {phaseIdx < 4 ? (
          <ellipse
            cx="340"
            cy="154"
            rx={phaseIdx === 3 ? 236 : 196}
            ry="104"
            fill="#12151C"
            stroke="#3A4152"
            strokeWidth="2.4"
          />
        ) : (
          <g>
            {/* Two daughter cells after cytokinesis */}
            <circle cx="206" cy="154" r="100" fill="#12151C" stroke="#34D399" strokeWidth="2.4" />
            <circle cx="474" cy="154" r="100" fill="#12151C" stroke="#34D399" strokeWidth="2.4" />
            {/* Reforming nuclear envelopes */}
            <circle cx="206" cy="154" r="66" fill="#171B24" stroke="#34D399" strokeDasharray="4 3" strokeOpacity="0.65" />
            <circle cx="474" cy="154" r="66" fill="#171B24" stroke="#34D399" strokeDasharray="4 3" strokeOpacity="0.65" />
            <text x="206" y="274" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
              Célula-filha 1 (2n = 4)
            </text>
            <text x="474" y="274" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
              Célula-filha 2 (2n = 4)
            </text>
          </g>
        )}

        {/* Centrosomes & Spindle Fibers (Prophase, Metaphase, Anaphase) */}
        {phaseIdx >= 1 && phaseIdx <= 3 ? (
          <g>
            {/* Left & Right centrosomes */}
            <circle cx={phaseIdx === 3 ? 132 : 168} cy="154" r="8" fill="#F59E0B" />
            <circle cx={phaseIdx === 3 ? 548 : 512} cy="154" r="8" fill="#F59E0B" />
            <text x={phaseIdx === 3 ? 132 : 168} y="180" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="600">
              Polo
            </text>
            <text x={phaseIdx === 3 ? 548 : 512} y="180" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="600">
              Polo
            </text>
          </g>
        ) : null}

        {/* PHASE 0: Interphase (S) */}
        {phaseIdx === 0 ? (
          <g>
            <circle cx="340" cy="154" r="76" fill="#171B24" stroke="#38BDF8" strokeWidth="2" />
            <text x="340" y="96" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
              Carioteca íntegra (DNA duplicado)
            </text>
            <XChromosome x={305} y={136} color="#34D399" size={0.85} />
            <XChromosome x={372} y={136} color="#34D399" size={0.85} />
            <XChromosome x={315} y={182} color="#38BDF8" size={0.72} />
            <XChromosome x={365} y={182} color="#38BDF8" size={0.72} />
            <text x="340" y="274" textAnchor="middle" fill="#8A93A6" fontSize="11">
              Cada cromossomo já possui 2 cromátides-irmãs idênticas unidas pelo centrômero.
            </text>
          </g>
        ) : null}

        {/* PHASE 1: Prophase */}
        {phaseIdx === 1 ? (
          <g>
            {/* Fragmenting nuclear envelope */}
            <circle
              cx="340"
              cy="154"
              r="76"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.8"
              strokeDasharray="8 8"
              opacity="0.6"
            />
            {[96, 134, 174, 212].map((y, i) => (
              <g key={i}>
                <line x1="176" y1="154" x2={290 + (i % 2) * 80} y2={y} stroke="#F59E0B" strokeOpacity="0.28" strokeDasharray="3 3" />
                <line x1="504" y1="154" x2={290 + (i % 2) * 80} y2={y} stroke="#F59E0B" strokeOpacity="0.28" strokeDasharray="3 3" />
              </g>
            ))}
            <XChromosome x={294} y={122} color="#34D399" size={0.95} />
            <XChromosome x={384} y={128} color="#34D399" size={0.95} />
            <XChromosome x={306} y={184} color="#38BDF8" size={0.8} />
            <XChromosome x={378} y={188} color="#38BDF8" size={0.8} />
            <text x="340" y="274" textAnchor="middle" fill="#8A93A6" fontSize="11">
              Carioteca fragmenta-se e fibras do fuso começam a capturar os centrômeros.
            </text>
          </g>
        ) : null}

        {/* PHASE 2: Metaphase */}
        {phaseIdx === 2 ? (
          <g>
            {/* Equatorial plate line */}
            <line x1="340" y1="62" x2="340" y2="246" stroke="#34D399" strokeOpacity="0.45" strokeDasharray="5 5" strokeWidth="1.6" />
            <text x="340" y="274" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="600">
              Placa Equatorial: cromossomos alinhados individualmente (1 por fila!)
            </text>
            {[92, 134, 174, 212].map((y, i) => (
              <g key={i}>
                <line x1="176" y1="154" x2="340" y2={y} stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1.4" />
                <line x1="504" y1="154" x2="340" y2={y} stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1.4" />
                <XChromosome x={340} y={y} color={chrColors[i]} size={chrSizes[i]} />
              </g>
            ))}
          </g>
        ) : null}

        {/* PHASE 3: Anaphase — Sister Chromatids Separating! */}
        {phaseIdx === 3 ? (
          <g>
            {/* Split highlight zone in the center */}
            <line x1="340" y1="68" x2="340" y2="240" stroke="#FB7185" strokeDasharray="4 4" strokeWidth="1.6" opacity="0.7" />
            {[96, 134, 174, 210].map((y, i) => (
              <g key={i}>
                <line x1="140" y1="154" x2="236" y2={y} stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="1.5" />
                <line x1="540" y1="154" x2="444" y2={y} stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="1.5" />
                <SingleChromatid x={242} y={y} color={chrColors[i]} direction="left" size={chrSizes[i]} />
                <SingleChromatid x={438} y={y} color={chrColors[i]} direction="right" size={chrSizes[i]} />
              </g>
            ))}
            {/* Direction arrows */}
            <text x="292" y="158" textAnchor="middle" fill="#A7F3D0" fontSize="14" fontWeight="800">
              ←
            </text>
            <text x="388" y="158" textAnchor="middle" fill="#A7F3D0" fontSize="14" fontWeight="800">
              →
            </text>
            <rect x="196" y="254" width="288" height="24" rx="12" fill="#064E3B" stroke="#34D399" strokeWidth="1.2" />
            <text x="340" y="270" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
              Cromátides-irmãs separadas rumo aos polos opostos!
            </text>
          </g>
        ) : null}

        {/* PHASE 4: Telophase & Cytokinesis */}
        {phaseIdx === 4 ? (
          <g>
            {[118, 146, 174, 198].map((y, i) => (
              <g key={i}>
                <SingleChromatid
                  x={186 + (i % 2) * 38}
                  y={y - 4}
                  color={chrColors[i]}
                  direction="left"
                  size={chrSizes[i] * 0.85}
                />
                <SingleChromatid
                  x={454 + (i % 2) * 38}
                  y={y - 4}
                  color={chrColors[i]}
                  direction="right"
                  size={chrSizes[i] * 0.85}
                />
              </g>
            ))}
          </g>
        ) : null}
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 5. MeiosisHomologuesInlineVisual
 * ============================================================================ */

interface MeiosisPhase {
  id: string;
  label: string;
  division: "Meiose I (Reducional)" | "Meiose II (Equacional)";
  ploidy: string;
  headline: string;
  explanation: string;
}

const MEIOSIS_PHASES: readonly MeiosisPhase[] = [
  {
    id: "profase1",
    label: "Prófase I (Crossing-Over)",
    division: "Meiose I (Reducional)",
    ploidy: "2n (par homólogo pareado)",
    headline: "Sinapse e Permutação (Crossing-Over) no Quiasma",
    explanation:
      "Os cromossomos homólogos — materno (ciano) e paterno (âmbar) — emparelham-se e trocam segmentos de DNA nas cromátides internas, gerando variabilidade genética!",
  },
  {
    id: "metafase1",
    label: "Metáfase I",
    division: "Meiose I (Reducional)",
    ploidy: "2n",
    headline: "Homólogos pareados lado a lado na placa equatorial",
    explanation:
      "Diferente da mitose, os cromossomos NÃO ficam em fila única: os pares homólogos ficam pareados frente a frente no equador da célula.",
  },
  {
    id: "anafase1",
    label: "Anáfase I",
    division: "Meiose I (Reducional)",
    ploidy: "2n → n (redução!)",
    headline: "CROMOSSOMOS HOMÓLOGOS se separam — centrômero INTACTO!",
    explanation:
      "Cada polo recebe um cromossomo duplicado inteiro (com 2 cromátides). O centrômero NÃO se divide agora! A ploidia cai pela metade (2n → n).",
  },
  {
    id: "meiose2",
    label: "Metáfase II & Anáfase II",
    division: "Meiose II (Equacional)",
    ploidy: "n → n",
    headline: "CROMÁTIDES-IRMÃS recombinadas se separam (centrômero divide!)",
    explanation:
      "Dentro de cada uma das 2 células haploides, os cromossomos alinham-se e agora os centrômeros se rompem, separando cromátides puras e recombinadas.",
  },
  {
    id: "telofase2",
    label: "Telófase II",
    division: "Meiose II (Equacional)",
    ploidy: "4 células haploides (n)",
    headline: "4 células haploides (n) geneticamente distintas!",
    explanation:
      "Resultado final: 4 gametas/esporos haploides diferentes entre si — 2 cromossomos parentais puros e 2 cromossomos recombinantes bicolores!",
  },
];

/**
 * Draws a duplicated homologous chromosome (2 chromatids) where the inner chromatid
 * optionally carries a recombinant tip of the partner color!
 */
function RecombinantXChromosome({
  x,
  y,
  baseColor,
  swappedColor,
  recombinedSide,
}: {
  x: number;
  y: number;
  baseColor: string;
  swappedColor: string;
  recombinedSide: "none" | "right" | "left";
}): ReactNode {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Left chromatid */}
      <path
        d="M -11 -26 Q -2 0 -11 26"
        fill="none"
        stroke={baseColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {recombinedSide === "left" ? (
        <path
          d="M -7.5 11 Q -9 19 -11 26"
          fill="none"
          stroke={swappedColor}
          strokeWidth="5.4"
          strokeLinecap="round"
        />
      ) : null}

      {/* Right chromatid */}
      <path
        d="M 11 -26 Q 2 0 11 26"
        fill="none"
        stroke={baseColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {recombinedSide === "right" ? (
        <path
          d="M 7.5 11 Q 9 19 11 26"
          fill="none"
          stroke={swappedColor}
          strokeWidth="5.4"
          strokeLinecap="round"
        />
      ) : null}

      {/* Intact Centromere */}
      <circle cx="0" cy="0" r="4.5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.4" />
    </g>
  );
}

function RecombinantSingleChromatid({
  x,
  y,
  baseColor,
  tipColor,
  bendDir = "left",
}: {
  x: number;
  y: number;
  baseColor: string;
  tipColor?: string;
  bendDir?: "left" | "right";
}): ReactNode {
  const b = bendDir === "left" ? 6 : -6;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M ${b} -22 Q ${-b * 0.4} 0 ${b} 22`}
        fill="none"
        stroke={baseColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {tipColor ? (
        <path
          d={`M ${b * 0.35} 9 Q ${b * 0.7} 16 ${b} 22`}
          fill="none"
          stroke={tipColor}
          strokeWidth="5.4"
          strokeLinecap="round"
        />
      ) : null}
      <circle cx="0" cy="0" r="3.6" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.2" />
    </g>
  );
}

export function MeiosisHomologuesInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const [phaseIdx, setPhaseIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % MEIOSIS_PHASES.length);
    }, 2600);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const phase = MEIOSIS_PHASES[phaseIdx];
  const maternal = "#38BDF8"; // Cyan
  const paternal = "#F59E0B"; // Amber

  return (
    <VisualCard
      className={className}
      badge="Divisão Celular • Meiose I & II (2n → 4×n)"
      title="Meiose: Crossing-Over, Homólogos vs. Cromátides-Irmãs"
      subtitle="Veja o cromossomo materno (ciano) e o paterno (âmbar) trocarem segmentos na Prófase I e se separarem em duas etapas distintas."
      controls={
        <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
      }
      footer={
        <div className="space-y-3">
          {/* Phase pills */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Fases da Meiose">
            {MEIOSIS_PHASES.map((item, idx) => {
              const active = idx === phaseIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setIsPlaying(false);
                    setPhaseIdx(idx);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Current step description */}
          <div className="rounded-xl border border-line bg-surface-2 p-3 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-md bg-sky-500/15 border border-sky-400/40 px-2 py-0.5 text-sky-200">
                {phase.division}
              </span>
              <span className="rounded-md bg-emerald-500/15 border border-emerald-400/40 px-2 py-0.5 text-[#A7F3D0]">
                Ploidia: {phase.ploidy}
              </span>
            </div>
            <p className="text-xs text-text-soft leading-relaxed">
              <strong className="text-text">{phase.headline}:</strong> {phase.explanation}
            </p>
          </div>

          {/* Permanent contrast box: Meiose I vs Meiose II */}
          <div className="grid gap-2 sm:grid-cols-2 text-xs">
            <div
              className={`rounded-xl border p-2.5 transition-colors ${
                phaseIdx <= 2
                  ? "border-sky-400/50 bg-sky-500/10"
                  : "border-line bg-[#0B0D12]"
              }`}
            >
              <div className="font-bold text-sky-200 mb-0.5">
                Meiose I — Divisão Reducional (2n → n)
              </div>
              <p className="text-text-muted">
                Separa <strong className="text-text">cromossomos homólogos</strong>. Centrômeros
                permanecem intactos. Ocorre <em>crossing-over</em>.
              </p>
            </div>
            <div
              className={`rounded-xl border p-2.5 transition-colors ${
                phaseIdx >= 3
                  ? "border-emerald-400/50 bg-emerald-500/10"
                  : "border-line bg-[#0B0D12]"
              }`}
            >
              <div className="font-bold text-[#A7F3D0] mb-0.5">
                Meiose II — Divisão Equacional (n → n)
              </div>
              <p className="text-text-muted">
                Separa <strong className="text-text">cromátides-irmãs</strong> (já recombinadas!).
                Centrômeros se dividem, formando 4 células distintas.
              </p>
            </div>
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 296"
        className="w-full h-auto block"
        role="img"
        aria-label={`Animação da Meiose na etapa ${phase.label}: ${phase.headline}.`}
      >
        {/* Top legend */}
        <g fontSize="11" fontWeight="600">
          <circle cx="195" cy="20" r="5" fill={maternal} />
          <text x="206" y="24" fill="#BAE6FD">Homólogo Materno</text>
          <circle cx="375" cy="20" r="5" fill={paternal} />
          <text x="386" y="24" fill="#FDE68A">Homólogo Paterno</text>
        </g>

        {/* PHASE 0: Prophase I — Crossing-over (Chiasma!) */}
        {phaseIdx === 0 ? (
          <g>
            <ellipse cx="340" cy="158" rx="188" ry="102" fill="#12151C" stroke="#3A4152" strokeWidth="2.2" />
            <circle cx="340" cy="158" r="78" fill="#171B24" stroke="#3A4152" strokeDasharray="6 6" />

            {/* Maternal homologue (left) crossing right chromatid over */}
            <path d="M 304 114 Q 316 158 304 202" fill="none" stroke={maternal} strokeWidth="6" strokeLinecap="round" />
            <path d="M 328 114 Q 318 158 352 200" fill="none" stroke={maternal} strokeWidth="6" strokeLinecap="round" />
            <circle cx="316" cy="152" r="5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.5" />

            {/* Paternal homologue (right) crossing left chromatid over */}
            <path d="M 376 114 Q 364 158 376 202" fill="none" stroke={paternal} strokeWidth="6" strokeLinecap="round" />
            <path d="M 352 114 Q 362 158 328 200" fill="none" stroke={paternal} strokeWidth="6" strokeLinecap="round" />
            <circle cx="364" cy="152" r="5" fill="#F2F4F8" stroke="#0B0D12" strokeWidth="1.5" />

            {/* Glowing Chiasma exchange ring */}
            <circle
              cx="340"
              cy="177"
              r="16"
              fill="#10B981"
              fillOpacity="0.22"
              stroke="#34D399"
              strokeWidth="2"
              strokeDasharray="3 2"
            />
            <line x1="356" y1="177" x2="432" y2="177" stroke="#34D399" strokeWidth="1.5" />
            <rect x="432" y="160" width="176" height="36" rx="10" fill="#064E3B" stroke="#34D399" strokeWidth="1.2" />
            <text x="520" y="175" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
              Quiasma (Crossing-Over)
            </text>
            <text x="520" y="189" textAnchor="middle" fill="#D1FAE5" fontSize="9.5">
              Troca de segmentos de DNA!
            </text>

            <text x="340" y="280" textAnchor="middle" fill="#A7AFBF" fontSize="11.5" fontWeight="600">
              Cromátides não-irmãs trocam pontas de cores diferentes → recombinação gênica
            </text>
          </g>
        ) : null}

        {/* PHASE 1: Metaphase I — Homologues side by side */}
        {phaseIdx === 1 ? (
          <g>
            <ellipse cx="340" cy="158" rx="206" ry="102" fill="#12151C" stroke="#3A4152" strokeWidth="2.2" />
            <line x1="340" y1="64" x2="340" y2="252" stroke="#34D399" strokeOpacity="0.5" strokeDasharray="5 5" strokeWidth="1.6" />

            {/* Poles & Spindle Fibers */}
            <circle cx="156" cy="158" r="8" fill="#A78BFA" />
            <circle cx="524" cy="158" r="8" fill="#A78BFA" />
            <line x1="164" y1="158" x2="310" y2="158" stroke="#A78BFA" strokeOpacity="0.55" strokeWidth="1.8" />
            <line x1="516" y1="158" x2="370" y2="158" stroke="#A78BFA" strokeOpacity="0.55" strokeWidth="1.8" />

            {/* Side-by-side recombinant homologous pair */}
            <RecombinantXChromosome
              x={312}
              y={158}
              baseColor={maternal}
              swappedColor={paternal}
              recombinedSide="right"
            />
            <RecombinantXChromosome
              x={368}
              y={158}
              baseColor={paternal}
              swappedColor={maternal}
              recombinedSide="left"
            />

            <text x="340" y="280" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="600">
              Pares homólogos alinhados LADO A LADO (cada homólogo preso a um único polo)
            </text>
          </g>
        ) : null}

        {/* PHASE 2: Anaphase I — Homologues separate, Centromeres intact! */}
        {phaseIdx === 2 ? (
          <g>
            <ellipse cx="340" cy="158" rx="240" ry="102" fill="#12151C" stroke="#38BDF8" strokeWidth="2.2" />
            <line x1="340" y1="68" x2="340" y2="248" stroke="#38BDF8" strokeDasharray="5 5" strokeOpacity="0.6" />

            <circle cx="126" cy="158" r="8" fill="#A78BFA" />
            <circle cx="554" cy="158" r="8" fill="#A78BFA" />
            <line x1="134" y1="158" x2="226" y2="158" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="2" />
            <line x1="546" y1="158" x2="454" y2="158" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="2" />

            <RecombinantXChromosome
              x={232}
              y={158}
              baseColor={maternal}
              swappedColor={paternal}
              recombinedSide="right"
            />
            <RecombinantXChromosome
              x={448}
              y={158}
              baseColor={paternal}
              swappedColor={maternal}
              recombinedSide="left"
            />

            <text x="292" y="162" textAnchor="middle" fill="#38BDF8" fontSize="16" fontWeight="800">
              ←
            </text>
            <text x="388" y="162" textAnchor="middle" fill="#F59E0B" fontSize="16" fontWeight="800">
              →
            </text>

            <rect x="172" y="262" width="336" height="24" rx="12" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="340" y="278" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
              Homólogos separados (centrômero intacto!) → Ploidia cai 2n → n
            </text>
          </g>
        ) : null}

        {/* PHASE 3: Metaphase II & Anaphase II — Sister chromatids split in BOTH cells */}
        {phaseIdx === 3 ? (
          <g>
            {/* Left haploid cell undergoing Anaphase II */}
            <ellipse cx="182" cy="158" rx="136" ry="92" fill="#12151C" stroke="#34D399" strokeWidth="2.2" />
            <text x="182" y="88" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
              Célula Haploide A (n)
            </text>
            <circle cx="72" cy="158" r="6" fill="#A78BFA" />
            <circle cx="292" cy="158" r="6" fill="#A78BFA" />
            <line x1="78" y1="158" x2="132" y2="158" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="1.6" />
            <line x1="286" y1="158" x2="232" y2="158" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="1.6" />
            <RecombinantSingleChromatid x={136} y={158} baseColor={maternal} bendDir="left" />
            <RecombinantSingleChromatid x={228} y={158} baseColor={maternal} tipColor={paternal} bendDir="right" />
            <text x="182" y="162" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="800">
              ← | →
            </text>

            {/* Right haploid cell undergoing Anaphase II */}
            <ellipse cx="498" cy="158" rx="136" ry="92" fill="#12151C" stroke="#34D399" strokeWidth="2.2" />
            <text x="498" y="88" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">
              Célula Haploide B (n)
            </text>
            <circle cx="388" cy="158" r="6" fill="#A78BFA" />
            <circle cx="608" cy="158" r="6" fill="#A78BFA" />
            <line x1="394" y1="158" x2="448" y2="158" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="1.6" />
            <line x1="602" y1="158" x2="548" y2="158" stroke="#A78BFA" strokeOpacity="0.6" strokeWidth="1.6" />
            <RecombinantSingleChromatid x={452} y={158} baseColor={paternal} tipColor={maternal} bendDir="left" />
            <RecombinantSingleChromatid x={544} y={158} baseColor={paternal} bendDir="right" />
            <text x="498" y="162" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="800">
              ← | →
            </text>

            <rect x="176" y="262" width="328" height="24" rx="12" fill="#064E3B" stroke="#34D399" strokeWidth="1.2" />
            <text x="340" y="278" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
              Centrômeros se dividem: cromátides-irmãs se separam!
            </text>
          </g>
        ) : null}

        {/* PHASE 4: Telophase II — 4 Genetically Distinct Haploid Cells */}
        {phaseIdx === 4 ? (
          <g>
            {[
              { x: 108, label: "Célula 1 (n)", sub: "Materno puro", base: maternal, tip: undefined },
              { x: 262, label: "Célula 2 (n)", sub: "Recombinante!", base: maternal, tip: paternal },
              { x: 418, label: "Célula 3 (n)", sub: "Recombinante!", base: paternal, tip: maternal },
              { x: 572, label: "Célula 4 (n)", sub: "Paterno puro", base: paternal, tip: undefined },
            ].map((cell) => (
              <g key={cell.label}>
                <circle
                  cx={cell.x}
                  cy="148"
                  r="64"
                  fill="#12151C"
                  stroke={cell.tip ? "#34D399" : "#3A4152"}
                  strokeWidth={cell.tip ? "2.4" : "2"}
                />
                <circle
                  cx={cell.x}
                  cy="148"
                  r="42"
                  fill="#171B24"
                  stroke={cell.tip ? "#34D399" : "#6B7484"}
                  strokeDasharray="4 3"
                  strokeOpacity="0.6"
                />
                <RecombinantSingleChromatid
                  x={cell.x}
                  y={148}
                  baseColor={cell.base}
                  tipColor={cell.tip}
                />
                <text
                  x={cell.x}
                  y="234"
                  textAnchor="middle"
                  fill="#F2F4F8"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  {cell.label}
                </text>
                <text
                  x={cell.x}
                  y="250"
                  textAnchor="middle"
                  fill={cell.tip ? "#A7F3D0" : "#8A93A6"}
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {cell.sub}
                </text>
              </g>
            ))}

            <text x="340" y="280" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
              Todas as 4 células haploides (n) possuem combinações genéticas únicas!
            </text>
          </g>
        ) : null}
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 6. MembraneTransportInlineVisual
 * ============================================================================ */

type TransportTab = "simples" | "osmose" | "facilitada" | "bomba";

interface TransportMeta {
  id: TransportTab;
  label: string;
  energy: "Passivo • Sem gasto de ATP" | "Ativo • COM gasto de ATP";
  gradient: string;
  description: string;
}

const TRANSPORT_MODES: readonly TransportMeta[] = [
  {
    id: "simples",
    label: "Difusão Simples",
    energy: "Passivo • Sem gasto de ATP",
    gradient: "A favor do gradiente ([maior] → [menor])",
    description:
      "Moléculas pequenas e apolares como O₂ e CO₂ atravessam diretamente a bicamada fosfolipídica sem precisar de proteínas.",
  },
  {
    id: "osmose",
    label: "Osmose",
    energy: "Passivo • Sem gasto de ATP",
    gradient: "Água: Meio Hipotônico → Meio Hipertônico",
    description:
      "Solutos grandes não cruzam a membrana; então a água (H₂O) atravessa pelas aquaporinas para diluir o lado mais concentrado (hipertônico).",
  },
  {
    id: "facilitada",
    label: "Difusão Facilitada",
    energy: "Passivo • Sem gasto de ATP",
    gradient: "A favor do gradiente com proteína canal/carreadora",
    description:
      "Moléculas polares ou maiores, como a Glicose, são repelidas pelas caudas hidrofóbicas e dependem de proteínas específicas (ex.: GLUT) para entrar.",
  },
  {
    id: "bomba",
    label: "Bomba Na⁺/K⁺ (Ativo)",
    energy: "Ativo • COM gasto de ATP",
    gradient: "Contra o gradiente (3 Na⁺ saem / 2 K⁺ entram)",
    description:
      "A hidrólise de ATP → ADP + Pi muda o formato da bomba, expulsando 3 Na⁺ para fora e trazendo 2 K⁺ para dentro — essencial no impulso nervoso!",
  },
];

export function MembraneTransportInlineVisual({
  className = "",
  initialTab = "simples",
}: {
  className?: string;
  initialTab?: "simples" | "osmose" | "facilitada" | "bomba" | "ativa";
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const normalizedInitialTab: TransportTab = initialTab === "ativa" ? "bomba" : initialTab;
  const [mode, setMode] = useState<TransportTab>(normalizedInitialTab);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  const phase = useAnimationPhase(isPlaying, 1.2);
  const current = TRANSPORT_MODES.find((m) => m.id === mode) ?? TRANSPORT_MODES[0];

  // Progress cyclic values [0..1) — offset so paused t=0 frame is balanced and mid-action
  const p1 = (phase * 0.25 + 0.12) % 1;
  const p2 = (phase * 0.25 + 0.47) % 1;
  const p3 = (phase * 0.25 + 0.82) % 1;
  // Pump cycle phase [0..4): 0=bind 3Na inside, 1=ATP->ADP+Pi flip out, 2=release Na & bind 2K outside, 3=flip in release K
  const pumpCycle = (phase * 0.45 + 1.35) % 4;
  const pumpOpenOut = pumpCycle >= 1.1 && pumpCycle < 3.0;
  const atpHydrolyzing = pumpCycle >= 0.85 && pumpCycle < 1.9;

  // Phospholipid columns across the bilayer (leave a gap at center when channel/pump is shown)
  const lipidPositions: number[] = [];
  for (let x = 44; x <= 636; x += 24) {
    const inChannelGap = mode !== "simples" && x >= 292 && x <= 388;
    if (!inChannelGap) {
      lipidPositions.push(x);
    }
  }

  return (
    <VisualCard
      className={className}
      badge="Citologia • Membrana Plasmática"
      title="Transporte Através da Bicamada Fosfolipídica"
      subtitle="Alterne entre os 4 mecanismos de transporte para comparar transporte passivo (sem ATP) e transporte ativo (com ATP)."
      controls={
        <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
      }
      footer={
        <div className="space-y-3">
          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Tipos de transporte de membrana">
            {TRANSPORT_MODES.map((item) => {
              const active = item.id === mode;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(item.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? item.id === "bomba"
                        ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                        : "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-line bg-surface-2 p-3 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span
                className={`rounded-md border px-2 py-0.5 ${
                  mode === "bomba"
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                    : "border-emerald-400/40 bg-emerald-500/15 text-[#A7F3D0]"
                }`}
              >
                {current.energy}
              </span>
              <span className="rounded-md border border-line bg-[#0B0D12] px-2 py-0.5 text-text-soft">
                {current.gradient}
              </span>
            </div>
            <p className="text-xs text-text-soft leading-relaxed">{current.description}</p>
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 300"
        className="w-full h-auto block"
        role="img"
        aria-label={`Animação de transporte pela membrana plasmática no modo ${current.label}: ${current.description}`}
      >
        {/* Extracellular & Cytoplasm background tints */}
        <rect x="0" y="0" width="680" height="110" fill="#0EA5E9" fillOpacity="0.04" />
        <rect x="0" y="190" width="680" height="110" fill="#10B981" fillOpacity="0.04" />

        {/* Region labels */}
        <text x="18" y="24" fill="#BAE6FD" fontSize="11" fontWeight="700">
          MEIO EXTRACELULAR{" "}
          {mode === "osmose"
            ? "(HIPOTÔNICO — menos soluto)"
            : mode === "bomba"
              ? "(ALTO Na⁺ / BAIXO K⁺)"
              : "(Maior concentração)"}
        </text>
        <text x="18" y="286" fill="#A7F3D0" fontSize="11" fontWeight="700">
          CITOPLASMA{" "}
          {mode === "osmose"
            ? "(HIPERTÔNICO — mais soluto)"
            : mode === "bomba"
              ? "(BAIXO Na⁺ / ALTO K⁺)"
              : "(Menor concentração)"}
        </text>

        {/* Phospholipid bilayer */}
        {lipidPositions.map((x) => (
          <g key={x}>
            {/* Hydrophobic tails */}
            <path
              d={`M ${x - 3} 118 Q ${x - 6} 134 ${x - 2} 148`}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.6"
              opacity="0.7"
            />
            <path
              d={`M ${x + 3} 118 Q ${x + 6} 134 ${x + 2} 148`}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.6"
              opacity="0.7"
            />
            <path
              d={`M ${x - 3} 182 Q ${x - 6} 166 ${x - 2} 152`}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.6"
              opacity="0.7"
            />
            <path
              d={`M ${x + 3} 182 Q ${x + 6} 166 ${x + 2} 152`}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.6"
              opacity="0.7"
            />
            {/* Hydrophilic polar heads */}
            <circle cx={x} cy="112" r="8.5" fill="#171B24" stroke="#34D399" strokeWidth="1.8" />
            <circle cx={x} cy="188" r="8.5" fill="#171B24" stroke="#34D399" strokeWidth="1.8" />
          </g>
        ))}

        {/* Bilayer structural label on right */}
        <g fontSize="9.5" fill="#8A93A6" textAnchor="end">
          <text x="668" y="102">Cabeças hidrofílicas</text>
          <text x="668" y="153">Caudas hidrofóbicas</text>
        </g>

        {/* MODE 1: Simple Diffusion (O2 / CO2) */}
        {mode === "simples" ? (
          <g>
            {/* Concentrated O2 outside */}
            {[110, 175, 250, 420, 495, 550].map((mx, i) => (
              <g key={`o2-top-${i}`} transform={`translate(${mx}, ${48 + (i % 2) * 24})`}>
                <circle cx="-4" cy="0" r="6" fill="#38BDF8" />
                <circle cx="4" cy="0" r="6" fill="#0EA5E9" />
                <text x="0" y="3.5" textAnchor="middle" fill="#07080C" fontSize="8" fontWeight="800">
                  O₂
                </text>
              </g>
            ))}

            {/* Animated molecules crossing straight through lipid bilayer */}
            {[
              { x: 210, p: p1, label: "O₂", color: "#38BDF8" },
              { x: 340, p: p2, label: "O₂", color: "#38BDF8" },
              { x: 465, p: p3, label: "CO₂", color: "#A78BFA" },
            ].map((m, idx) => {
              const y = m.label === "CO₂" ? 256 - m.p * 204 : 52 + m.p * 204;
              return (
                <g key={idx}>
                  <line
                    x1={m.x}
                    y1={64}
                    x2={m.x}
                    y2={240}
                    stroke={m.color}
                    strokeOpacity="0.22"
                    strokeDasharray="4 4"
                  />
                  <circle cx={m.x} cy={y} r="12" fill={m.color} stroke="#0B0D12" strokeWidth="2" />
                  <text x={m.x} y={y + 4} textAnchor="middle" fill="#07080C" fontSize="9.5" fontWeight="800">
                    {m.label}
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}

        {/* MODE 2: Osmosis (Aquaporin + H2O hypo -> hyper) */}
        {mode === "osmose" ? (
          <g>
            {/* Aquaporin protein channel */}
            <rect x="296" y="96" width="28" height="108" rx="12" fill="#1E232E" stroke="#38BDF8" strokeWidth="2" />
            <rect x="356" y="96" width="28" height="108" rx="12" fill="#1E232E" stroke="#38BDF8" strokeWidth="2" />
            <text x="340" y="90" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
              Aquaporina (canal de H₂O)
            </text>

            {/* Few solutes top (hypotonic), MANY solutes bottom (hypertonic) */}
            {[160, 515].map((sx) => (
              <circle key={`sol-top-${sx}`} cx={sx} cy="64" r="10" fill="#A78BFA" opacity="0.7" />
            ))}
            {[115, 185, 245, 420, 485, 545, 595].map((sx, i) => (
              <g key={`sol-bot-${sx}`}>
                <circle cx={sx} cy={226 + (i % 2) * 26} r="11" fill="#A78BFA" stroke="#0B0D12" strokeWidth="1.5" />
                <text x={sx} y={230 + (i % 2) * 26} textAnchor="middle" fill="#07080C" fontSize="8" fontWeight="800">
                  Sol
                </text>
              </g>
            ))}

            {/* Animated H2O droplets moving down into hypertonic side */}
            {[p1, p2, p3].map((p, idx) => {
              const y = 52 + p * 204;
              return (
                <g key={idx}>
                  <circle cx="340" cy={y} r="11.5" fill="#38BDF8" stroke="#0B0D12" strokeWidth="1.8" />
                  <text x="340" y={y + 3.5} textAnchor="middle" fill="#07080C" fontSize="9" fontWeight="800">
                    H₂O
                  </text>
                </g>
              );
            })}
            <text x="415" y="154" fill="#BAE6FD" fontSize="11" fontWeight="700">
              Fluxo líquido ↓
            </text>
          </g>
        ) : null}

        {/* MODE 3: Facilitated Diffusion (Glucose via GLUT) */}
        {mode === "facilitada" ? (
          <g>
            {/* Carrier/Channel Protein */}
            <path
              d="M 294 98 C 314 98 320 132 320 150 C 320 168 314 202 294 202 L 290 198 L 290 102 Z"
              fill="#1E232E"
              stroke="#34D399"
              strokeWidth="2.2"
            />
            <path
              d="M 386 98 C 366 98 360 132 360 150 C 360 168 366 202 386 202 L 390 198 L 390 102 Z"
              fill="#1E232E"
              stroke="#34D399"
              strokeWidth="2.2"
            />
            <text x="340" y="90" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
              Proteína Carreadora (GLUT)
            </text>

            {/* Glucose hexagons bouncing off lipid bilayer vs passing through GLUT */}
            {[170, 510].map((gx) => (
              <g key={gx} transform={`translate(${gx}, 72)`}>
                <polygon
                  points="0,-13 12,-6 12,6 0,13 -12,6 -12,-6"
                  fill="#F59E0B"
                  fillOpacity="0.25"
                  stroke="#F59E0B"
                  strokeWidth="1.8"
                />
                <text x="0" y="3.5" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontWeight="800">
                  Gli
                </text>
              </g>
            ))}

            {/* Animated Glucose passing through protein */}
            {[p1, (p1 + 0.5) % 1].map((p, idx) => {
              const y = 46 + p * 212;
              return (
                <g key={idx} transform={`translate(340, ${y})`}>
                  <polygon
                    points="0,-14 13,-7 13,7 0,14 -13,7 -13,-7"
                    fill="#F59E0B"
                    stroke="#0B0D12"
                    strokeWidth="2"
                  />
                  <text x="0" y="3.5" textAnchor="middle" fill="#07080C" fontSize="9" fontWeight="800">
                    Gli
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}

        {/* MODE 4: Na+/K+ ATPase Pump (Active Transport) */}
        {mode === "bomba" ? (
          <g>
            {/* Conformational pump halves */}
            {pumpOpenOut ? (
              <g>
                {/* Open upward (Extracellular) */}
                <path
                  d="M 288 94 L 318 94 L 330 176 L 306 206 L 286 196 Z"
                  fill="#1E232E"
                  stroke="#F59E0B"
                  strokeWidth="2.4"
                />
                <path
                  d="M 392 94 L 362 94 L 350 176 L 374 206 L 394 196 Z"
                  fill="#1E232E"
                  stroke="#F59E0B"
                  strokeWidth="2.4"
                />
              </g>
            ) : (
              <g>
                {/* Open downward (Cytoplasm) */}
                <path
                  d="M 306 94 L 330 124 L 318 206 L 288 206 L 286 104 Z"
                  fill="#1E232E"
                  stroke="#F59E0B"
                  strokeWidth="2.4"
                />
                <path
                  d="M 374 94 L 350 124 L 362 206 L 392 206 L 394 104 Z"
                  fill="#1E232E"
                  stroke="#F59E0B"
                  strokeWidth="2.4"
                />
              </g>
            )}

            {/* 3 Na+ ions pumped OUT */}
            {[-18, 0, 18].map((dx, i) => {
              const naY = pumpOpenOut
                ? Math.max(46, 134 - (pumpCycle - 1.1) * 65)
                : Math.max(150, 232 - pumpCycle * 75);
              return (
                <g key={`na-${i}`} transform={`translate(${340 + dx}, ${naY})`}>
                  <circle cx="0" cy="0" r="10.5" fill="#F59E0B" stroke="#0B0D12" strokeWidth="1.6" />
                  <text x="0" y="3.5" textAnchor="middle" fill="#07080C" fontSize="8.5" fontWeight="800">
                    Na⁺
                  </text>
                </g>
              );
            })}

            {/* 2 K+ ions pumped IN */}
            {[-14, 14].map((dx, i) => {
              const kY = pumpOpenOut
                ? Math.min(132, 48 + Math.max(0, pumpCycle - 1.8) * 70)
                : Math.min(248, 168 + Math.max(0, pumpCycle - 3.0) * 85);
              return (
                <g key={`k-${i}`} transform={`translate(${340 + dx}, ${kY})`}>
                  <circle cx="0" cy="0" r="10.5" fill="#A78BFA" stroke="#0B0D12" strokeWidth="1.6" />
                  <text x="0" y="3.5" textAnchor="middle" fill="#07080C" fontSize="9" fontWeight="800">
                    K⁺
                  </text>
                </g>
              );
            })}

            {/* ATP -> ADP + Pi Hydrolysis Callout */}
            <g transform="translate(455, 224)">
              <rect
                x="0"
                y="0"
                width="196"
                height="44"
                rx="10"
                fill={atpHydrolyzing ? "#451A03" : "#171B24"}
                stroke={atpHydrolyzing ? "#F59E0B" : "#3A4152"}
                strokeWidth="1.8"
              />
              <text x="98" y="19" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="800">
                ATP → ADP + Pi
              </text>
              <text x="98" y="35" textAnchor="middle" fill="#A7AFBF" fontSize="9.5">
                {atpHydrolyzing ? "Energia muda formato da bomba!" : "Aguardando novo ciclo de ATP"}
              </text>
            </g>

            {/* Stoichiometry pill */}
            <rect x="42" y="224" width="194" height="44" rx="10" fill="#171B24" stroke="#3A4152" />
            <text x="139" y="243" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">
              3 Na⁺ para FORA ↑
            </text>
            <text x="139" y="259" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="700">
              2 K⁺ para DENTRO ↓
            </text>
          </g>
        ) : null}
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 7. PhotosynthesisRespirationInlineVisual
 * ============================================================================ */

type EnergyFocus = "ciclo" | "cloroplasto" | "mitocondria";

export function PhotosynthesisRespirationInlineVisual({
  className = "",
  initialFocus = "ciclo",
}: {
  className?: string;
  initialFocus?: "ciclo" | "cloroplasto" | "mitocondria";
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const [focus, setFocus] = useState<EnergyFocus>(initialFocus);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const uid = useId();

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  const phase = useAnimationPhase(isPlaying, 0.9);
  const tFlow = (phase * 0.3 + 0.25) % 1;
  const tFlow2 = (tFlow + 0.5) % 1;

  // Quadratic curve evaluator for flowing particles between organelles
  const quadPoint = (
    t: number,
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number
  ): { x: number; y: number } => {
    const u = 1 - t;
    return {
      x: u * u * x0 + 2 * u * t * cx + t * t * x1,
      y: u * u * y0 + 2 * u * t * cy + t * t * y1,
    };
  };

  const topP1 = quadPoint(tFlow, 232, 78, 340, 26, 448, 78);
  const topP2 = quadPoint(tFlow2, 232, 78, 340, 26, 448, 78);
  const botP1 = quadPoint(tFlow, 448, 234, 340, 286, 232, 234);
  const botP2 = quadPoint(tFlow2, 448, 234, 340, 286, 232, 234);

  const chloroOpacity = focus === "mitocondria" ? 0.38 : 1;
  const mitoOpacity = focus === "cloroplasto" ? 0.38 : 1;

  return (
    <VisualCard
      className={className}
      badge="Bioenergética • Cloroplasto ↔ Mitocôndria"
      title="Ciclo Energético: Fotossíntese e Respiração Celular"
      subtitle="Os produtos da fotossíntese (Glicose + O₂) alimentam a respiração celular, que devolve CO₂ + H₂O e gera ~32 ATP para a célula."
      controls={
        <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Foco do ciclo energético">
            {(
              [
                { id: "ciclo", label: "Ciclo Completo" },
                { id: "cloroplasto", label: "Foco: Cloroplasto" },
                { id: "mitocondria", label: "Foco: Mitocôndria" },
              ] as const
            ).map((tab) => {
              const active = focus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFocus(tab.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-line bg-surface-2 p-3 text-xs text-text-soft leading-relaxed">
            {focus === "cloroplasto" ? (
              <>
                <strong className="text-[#A7F3D0]">Fotossíntese (Anabolismo • Endergônica):</strong>{" "}
                <span className="font-mono text-text">6 CO₂ + 6 H₂O + Luz → C₆H₁₂O₆ + 6 O₂</span>.{" "}
                Na <strong>Fase Clara (Tilacoides)</strong> ocorre a fotólise da água (libera O₂) e
                síntese de ATP/NADPH. No <strong>Ciclo de Calvin (Estroma)</strong> o CO₂ é fixado em
                glicose.
              </>
            ) : focus === "mitocondria" ? (
              <>
                <strong className="text-amber-200">Respiração Celular (Catabolismo • Exergônica):</strong>{" "}
                <span className="font-mono text-text">C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ~32 ATP</span>.{" "}
                Inicia na <strong>Glicólise (citosol)</strong>, segue pelo{" "}
                <strong>Ciclo de Krebs (matriz mitocondrial)</strong> e gera a maior parte do ATP na{" "}
                <strong>Cadeia Respiratória (cristas)</strong>.
              </>
            ) : (
              <>
                <strong className="text-text">Acoplamento Vital:</strong> A energia luminosa do Sol é
                convertida em energia química (glicose) no <strong className="text-[#A7F3D0]">Cloroplasto</strong>{" "}
                e depois transferida para moléculas de <strong className="text-amber-200">ATP</strong>{" "}
                na <strong className="text-amber-200">Mitocôndria</strong>. Plantas possuem{" "}
                <em>ambas</em> as organelas!
              </>
            )}
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 314"
        className="w-full h-auto block"
        role="img"
        aria-label="Ciclo energético entre Cloroplasto (fotossíntese nos tilacoides e estroma) e Mitocôndria (glicólise, ciclo de Krebs e cadeia respiratória gerando cerca de 32 ATP), trocando glicose e oxigênio por gás carbônico e água."
      >
        <defs>
          <marker
            id={`${uid}-arrow-green`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
          </marker>
          <marker
            id={`${uid}-arrow-sky`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
          </marker>
        </defs>

        {/* Sunlight rays entering Chloroplast */}
        <g opacity={chloroOpacity}>
          <circle cx="48" cy="40" r="18" fill="#F59E0B" fillOpacity="0.25" stroke="#F59E0B" strokeWidth="1.8" />
          <text x="48" y="44" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="800">
            LUZ
          </text>
          <line x1="66" y1="54" x2="96" y2="82" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
        </g>

        {/* CHLOROPLAST (Left) */}
        <g opacity={chloroOpacity} style={{ transition: "opacity 240ms ease" }}>
          <ellipse cx="144" cy="156" rx="116" ry="86" fill="#064E3B" fillOpacity="0.32" stroke="#34D399" strokeWidth="2.4" />
          <ellipse cx="144" cy="156" rx="108" ry="78" fill="none" stroke="#10B981" strokeOpacity="0.45" strokeWidth="1.2" />
          <text x="144" y="98" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="800">
            CLOROPLASTO
          </text>

          {/* Thylakoid stacks (Grana) */}
          <g fill="#10B981" fillOpacity="0.45" stroke="#34D399" strokeWidth="1.2">
            {[124, 134, 144, 154].map((y) => (
              <rect key={`g1-${y}`} x="62" y={y} width="54" height="7" rx="3.5" />
            ))}
          </g>
          <text x="89" y="118" textAnchor="middle" fill="#D1FAE5" fontSize="9.5" fontWeight="700">
            Tilacoides
          </text>
          <text x="89" y="176" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="600">
            Fase Clara
          </text>

          {/* Stroma / Calvin Cycle */}
          <circle cx="192" cy="152" r="32" fill="#0B0D12" fillOpacity="0.55" stroke="#34D399" strokeDasharray="4 3" strokeWidth="1.4" />
          <text x="192" y="148" textAnchor="middle" fill="#F2F4F8" fontSize="10" fontWeight="700">
            Ciclo de
          </text>
          <text x="192" y="161" textAnchor="middle" fill="#F2F4F8" fontSize="10" fontWeight="700">
            Calvin
          </text>
          <text x="192" y="198" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="600">
            Estroma
          </text>

          {/* Internal ATP/NADPH link */}
          <line x1="120" y1="146" x2="156" y2="146" stroke="#FDE68A" strokeWidth="1.5" />
          <text x="138" y="140" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontWeight="700">
            ATP/NADPH
          </text>
        </g>

        {/* MITOCHONDRIA (Right) */}
        <g opacity={mitoOpacity} style={{ transition: "opacity 240ms ease" }}>
          <ellipse cx="536" cy="156" rx="116" ry="86" fill="#451A03" fillOpacity="0.34" stroke="#F59E0B" strokeWidth="2.4" />
          {/* Folded cristae inner outline */}
          <path
            d="M 442 156 C 442 108 486 98 536 98 C 586 98 630 108 630 156 C 630 204 586 214 536 214 C 486 214 442 204 442 156 Z"
            fill="#12151C"
            fillOpacity="0.55"
            stroke="#F59E0B"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeDasharray="6 3"
          />
          <text x="536" y="92" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">
            MITOCÔNDRIA
          </text>

          {/* Stages inside & entering Mitochondria */}
          <rect x="448" y="114" width="76" height="32" rx="8" fill="#171B24" stroke="#F59E0B" strokeOpacity="0.5" />
          <text x="486" y="128" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700">
            Glicólise
          </text>
          <text x="486" y="140" textAnchor="middle" fill="#A7AFBF" fontSize="8.5">
            (citosol → Piruv.)
          </text>

          <rect x="536" y="114" width="84" height="32" rx="8" fill="#171B24" stroke="#F59E0B" strokeOpacity="0.6" />
          <text x="578" y="128" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700">
            Ciclo de Krebs
          </text>
          <text x="578" y="140" textAnchor="middle" fill="#A7AFBF" fontSize="8.5">
            (matriz)
          </text>

          <rect x="466" y="160" width="142" height="36" rx="9" fill="#78350F" fillOpacity="0.45" stroke="#F59E0B" strokeWidth="1.4" />
          <text x="537" y="176" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="800">
            Cadeia Respiratória
          </text>
          <text x="537" y="190" textAnchor="middle" fill="#FEF3C7" fontSize="9">
            Cristas → Saldo: ~32 ATP!
          </text>

          {/* ATP burst badge */}
          <rect x="578" y="248" width="86" height="28" rx="14" fill="#F59E0B" />
          <text x="621" y="266" textAnchor="middle" fill="#07080C" fontSize="11.5" fontWeight="900">
            ~32 ATP
          </text>
        </g>

        {/* TOP FLOW BRIDGE: Glucose + O2 (Chloroplast -> Mitochondria) */}
        <path
          d="M 232 78 Q 340 26 448 78"
          fill="none"
          stroke="#34D399"
          strokeWidth="2.5"
          markerEnd={`url(#${uid}-arrow-green)`}
        />
        <rect x="266" y="14" width="148" height="26" rx="13" fill="#064E3B" stroke="#34D399" strokeWidth="1.2" />
        <text x="340" y="31" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="800">
          Glicose (C₆H₁₂O₆) + O₂
        </text>
        <circle cx={topP1.x} cy={topP1.y} r="6" fill="#34D399" stroke="#0B0D12" strokeWidth="1.5" />
        <circle cx={topP2.x} cy={topP2.y} r="6" fill="#A7F3D0" stroke="#0B0D12" strokeWidth="1.5" />

        {/* BOTTOM FLOW BRIDGE: CO2 + H2O (Mitochondria -> Chloroplast) */}
        <path
          d="M 448 234 Q 340 286 232 234"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.5"
          markerEnd={`url(#${uid}-arrow-sky)`}
        />
        <rect x="282" y="274" width="116" height="26" rx="13" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.2" />
        <text x="340" y="291" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="800">
          CO₂ + H₂O
        </text>
        <circle cx={botP1.x} cy={botP1.y} r="6" fill="#38BDF8" stroke="#0B0D12" strokeWidth="1.5" />
        <circle cx={botP2.x} cy={botP2.y} r="6" fill="#BAE6FD" stroke="#0B0D12" strokeWidth="1.5" />
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 8. PlantLifeCycleInlineVisual
 * ============================================================================ */

type PlantGroup = "briofitas" | "pteridofitas" | "angiospermas";

interface PlantGroupInfo {
  id: PlantGroup;
  label: string;
  dominantPhase: "gametofito" | "esporofito";
  dominantText: string;
  waterDependency: string;
  summary: string;
}

const PLANT_GROUPS: readonly PlantGroupInfo[] = [
  {
    id: "briofitas",
    label: "Briófitas (Musgos)",
    dominantPhase: "gametofito",
    dominantText: "Gametófito (n) é a fase DOMINANTE e duradoura",
    waterDependency: "Depende de água para fecundação (anterozoides flagelados)",
    summary:
      "Único grupo vegetal em que o gametófito haploide (n) é mais desenvolvido e fotossintetizante; o esporófito (2n) cresce sobre ele e é dependente.",
  },
  {
    id: "pteridofitas",
    label: "Pteridófitas (Samambaias)",
    dominantPhase: "esporofito",
    dominantText: "Esporófito (2n) é a fase DOMINANTE e vascularizada",
    waterDependency: "Ainda depende de água para fecundação",
    summary:
      "A planta que vemos (samambaia) é o esporófito (2n) com vasos condutores. O gametófito (prótalo, n) é pequeno, independente e transitório.",
  },
  {
    id: "angiospermas",
    label: "Angiospermas (Com Flor)",
    dominantPhase: "esporofito",
    dominantText: "Esporófito (2n) é AMPLAMENTE DOMINANTE (árvore/flor/fruto)",
    waterDependency: "INDEPENDE de água (tubo polínico / sifonogamia)",
    summary:
      "O gametófito (n) fica microscópico e protegido dentro da flor (grão de pólen e saco embrionário). A fecundação independe de água graças ao tubo polínico!",
  },
];

interface CycleNode {
  id: string;
  label: string;
  ploidy: "2n" | "n";
  x: number;
  y: number;
  detail: string;
}

const CYCLE_NODES: readonly CycleNode[] = [
  {
    id: "zigoto",
    label: "Zigoto",
    ploidy: "2n",
    x: 168,
    y: 84,
    detail: "Primeira célula diploide (2n) após a união dos gametas. Sofre sucessivas MITOSES para formar o esporófito.",
  },
  {
    id: "esporofito",
    label: "Esporófito",
    ploidy: "2n",
    x: 492,
    y: 84,
    detail: "Geração diploide produtora de esporos. Em seus esporângios ocorre a MEIOSE ESPÓRICA (2n → n).",
  },
  {
    id: "esporos",
    label: "Esporos",
    ploidy: "n",
    x: 562,
    y: 214,
    detail: "Células haploides (n) formadas por meiose! Germinam por MITOSE dando origem ao gametófito.",
  },
  {
    id: "gametofito",
    label: "Gametófito",
    ploidy: "n",
    x: 340,
    y: 256,
    detail: "Geração haploide produtora de gametas. Atenção de prova: produz gametas por MITOSE (n → n)!",
  },
  {
    id: "gametas",
    label: "Gametas",
    ploidy: "n",
    x: 118,
    y: 214,
    detail: "Células reprodutivas haploides (n). Fundem-se na FECUNDAÇÃO (n + n → 2n) restaurando a diploidia.",
  },
];

export function PlantLifeCycleInlineVisual({ className }: InlineVisualProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const [group, setGroup] = useState<PlantGroup>("briofitas");
  const [activeNodeIdx, setActiveNodeIdx] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const uid = useId();

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveNodeIdx((prev) => (prev + 1) % CYCLE_NODES.length);
    }, 1900);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const groupMeta = PLANT_GROUPS.find((g) => g.id === group) ?? PLANT_GROUPS[0];
  const activeNode = CYCLE_NODES[activeNodeIdx];

  return (
    <VisualCard
      className={className}
      badge="Botânica • Metagênese (Ciclo Haplodiplobionte)"
      title="Alternância de Gerações nas Plantas"
      subtitle="Clique nos estágios do ciclo ou compare Briófitas, Pteridófitas e Angiospermas para visualizar qual fase (2n ou n) é dominante."
      controls={
        <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
      }
      footer={
        <div className="space-y-3">
          {/* Group comparison tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Comparar grupos vegetais">
            {PLANT_GROUPS.map((item) => {
              const active = item.id === group;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGroup(item.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Active group comparison card */}
          <div className="rounded-xl border border-line bg-surface-2 p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span
                className={`rounded-md border px-2 py-0.5 ${
                  groupMeta.dominantPhase === "gametofito"
                    ? "border-sky-400/50 bg-sky-500/15 text-sky-200"
                    : "border-emerald-400/50 bg-emerald-500/15 text-[#A7F3D0]"
                }`}
              >
                {groupMeta.dominantText}
              </span>
              <span className="rounded-md border border-line bg-[#0B0D12] px-2 py-0.5 text-text-soft">
                {groupMeta.waterDependency}
              </span>
            </div>
            <p className="text-xs text-text-soft leading-relaxed">{groupMeta.summary}</p>
            <div className="border-t border-line pt-2 text-xs text-text-muted">
              <strong className="text-text">
                Etapa selecionada ({activeNode.label} {activeNode.ploidy}):
              </strong>{" "}
              {activeNode.detail}
            </div>
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 304"
        className="w-full h-auto block"
        role="img"
        aria-label={`Diagrama da alternância de gerações em ${groupMeta.label}, mostrando fase diploide 2n com zigoto e esporófito, meiose espórica, fase haploide n com esporos, gametófito e gametas formados por mitose, e fecundação.`}
      >
        <defs>
          <marker
            id={`${uid}-arrow`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#A7AFBF" />
          </marker>
        </defs>

        {/* Diploid (2n) Top Hemisphere & Haploid (n) Bottom Hemisphere */}
        <rect x="12" y="12" width="656" height="134" rx="14" fill="#10B981" fillOpacity="0.06" />
        <rect x="12" y="156" width="656" height="136" rx="14" fill="#0EA5E9" fillOpacity="0.06" />

        {/* Ploidy Horizon */}
        <line x1="18" y1="151" x2="662" y2="151" stroke="#3A4152" strokeDasharray="6 5" strokeWidth="1.5" />
        <text x="26" y="32" fill="#A7F3D0" fontSize="11" fontWeight="800">
          FASE DIPLOIDE (2n) — Geração Esporofítica
        </text>
        <text x="26" y="176" fill="#BAE6FD" fontSize="11" fontWeight="800">
          FASE HAPLOIDE (n) — Geração Gametofítica
        </text>

        {/* Cycle connecting paths */}
        {/* Zigoto -> Esporófito (Mitose) */}
        <path
          d="M 230 84 L 420 84"
          fill="none"
          stroke="#34D399"
          strokeWidth="2.2"
          markerEnd={`url(#${uid}-arrow)`}
        />
        <text x="325" y="74" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
          Mitose (desenvolvimento)
        </text>

        {/* Esporófito -> Esporos (MEIOSE ESPÓRICA!) */}
        <path
          d="M 548 106 Q 584 146 572 184"
          fill="none"
          stroke="#FB7185"
          strokeWidth="2.8"
          markerEnd={`url(#${uid}-arrow)`}
        />
        <rect x="466" y="135" width="126" height="24" rx="12" fill="#4C0519" stroke="#FB7185" strokeWidth="1.2" />
        <text x="529" y="151" textAnchor="middle" fill="#FDA4AF" fontSize="10.5" fontWeight="800">
          MEIOSE ESPÓRICA ↓
        </text>

        {/* Esporos -> Gametófito (Mitose) */}
        <path
          d="M 508 228 Q 460 256 414 256"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.2"
          markerEnd={`url(#${uid}-arrow)`}
        />
        <text x="476" y="264" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">
          Mitose
        </text>

        {/* Gametófito -> Gametas (Mitose — key exam note!) */}
        <path
          d="M 266 256 Q 216 256 172 228"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.2"
          markerEnd={`url(#${uid}-arrow)`}
        />
        <text x="200" y="264" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="800">
          MITOSE (n → n)!
        </text>

        {/* Gametas -> Zigoto (Fecundação!) */}
        <path
          d="M 108 184 Q 98 144 134 106"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.8"
          markerEnd={`url(#${uid}-arrow)`}
        />
        <rect x="78" y="135" width="114" height="24" rx="12" fill="#451A03" stroke="#F59E0B" strokeWidth="1.2" />
        <text x="135" y="151" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="800">
          FECUNDAÇÃO ↑
        </text>

        {/* Interactive Cycle Nodes */}
        {CYCLE_NODES.map((node, idx) => {
          const isSelected = idx === activeNodeIdx;
          const isDominant =
            (node.id === "gametofito" && groupMeta.dominantPhase === "gametofito") ||
            (node.id === "esporofito" && groupMeta.dominantPhase === "esporofito");
          const strokeColor =
            node.ploidy === "2n"
              ? isDominant || isSelected
                ? "#34D399"
                : "#10B981"
              : isDominant || isSelected
                ? "#38BDF8"
                : "#0EA5E9";

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => {
                setIsPlaying(false);
                setActiveNodeIdx(idx);
              }}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`${node.label} (${node.ploidy}): ${node.detail}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsPlaying(false);
                  setActiveNodeIdx(idx);
                }
              }}
            >
              {isDominant ? (
                <rect
                  x="-74"
                  y="-30"
                  width="148"
                  height="60"
                  rx="18"
                  fill={node.ploidy === "2n" ? "#10B981" : "#0EA5E9"}
                  fillOpacity="0.16"
                  stroke={strokeColor}
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
              ) : null}

              <rect
                x="-62"
                y="-22"
                width="124"
                height="44"
                rx="13"
                fill={isSelected ? "#1E232E" : "#12151C"}
                stroke={isSelected ? "#F2F4F8" : strokeColor}
                strokeWidth={isSelected ? "2.5" : "1.8"}
              />
              <text
                x="0"
                y="-2"
                textAnchor="middle"
                fill="#F2F4F8"
                fontSize="12"
                fontWeight="800"
              >
                {node.label} ({node.ploidy})
              </text>
              <text
                x="0"
                y="13"
                textAnchor="middle"
                fill={isDominant ? "#FDE68A" : "#8A93A6"}
                fontSize="9.5"
                fontWeight="700"
              >
                {isDominant ? "★ FASE DOMINANTE" : node.ploidy === "2n" ? "Diploide" : "Haploide"}
              </text>
            </g>
          );
        })}
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 9. LysosomeDigestionInlineVisual
 * ============================================================================ */

type LysosomeMode = "heterofagia" | "autofagia";

interface LysosomeStepSpec {
  id: number;
  shortLabel: string;
  headline: string;
  phLabel: string;
  description: string;
}

const LYSOSOME_STEPS: Record<LysosomeMode, readonly LysosomeStepSpec[]> = {
  heterofagia: [
    {
      id: 0,
      shortLabel: "1. Englobamento / Fagossomo",
      headline: "Pseudópodes englobam a partícula externa formando o Fagossomo",
      phLabel: "Lisossomo primário: pH ≈ 5,0",
      description:
        "A membrana plasmática projeta pseudópodes ao redor de uma bactéria ou partícula alimentar (fagocitose), isolando-a numa vesícula chamada fagossomo.",
    },
    {
      id: 1,
      shortLabel: "2. Fusão com Lisossomo",
      headline: "O lisossomo primário funde-se ao fagossomo",
      phLabel: "Acidificação ativa (Bombas H⁺)",
      description:
        "O lisossomo oriundo do Complexo de Golgi une sua membrana à do fagossomo, despejando hidrolases ácidas (proteases, lipases, nucleases) no interior da vesícula.",
    },
    {
      id: 2,
      shortLabel: "3. Digestão Enzimática (pH ≈ 5)",
      headline: "Hidrolases ácidas degradam o alvo no Fagolisossomo",
      phLabel: "Fagolisossomo: pH ≈ 5,0 · Citosol: pH ≈ 7,2",
      description:
        "Bombas de prótons (H⁺) mantêm o interior ácido (pH ≈ 5), faixa ótima das hidrolases. O citosol neutro (pH ≈ 7,2) serve como proteção caso alguma enzima vaze!",
    },
    {
      id: 3,
      shortLabel: "4. Absorção + Clasmocitose",
      headline: "Nutrientes úteis são absorvidos e restos são eliminados",
      phLabel: "Monômeros → Citosol · Restos → Exocitose",
      description:
        "Aminoácidos, açúcares e nucleotídeos atravessam a membrana do vacúolo para nutrir o citosol. O que não foi digerido fica no vacúolo residual e sai por clasmocitose (exocitose).",
    },
  ],
  autofagia: [
    {
      id: 0,
      shortLabel: "1. Englobamento / Autofagossomo",
      headline: "Membrana interna envolve uma organela envelhecida (Autofagossomo)",
      phLabel: "Controle de qualidade celular",
      description:
        "Quando uma mitocôndria envelhece ou perde eficiência, membranas do retículo endoplasmático a isolam dentro de uma bolsa dupla chamada autofagossomo.",
    },
    {
      id: 1,
      shortLabel: "2. Fusão com Lisossomo",
      headline: "Lisossomo funde-se ao autofagossomo formando o Autofagolisossomo",
      phLabel: "Entrega de hidrolases ácidas",
      description:
        "O lisossomo primário acopla-se ao autofagossomo e libera suas enzimas digestivas no compartimento interno, ativando bombas de H⁺ para acidificar o meio.",
    },
    {
      id: 2,
      shortLabel: "3. Digestão Enzimática (pH ≈ 5)",
      headline: "Enzimas desmontam a organela desgastada em peças reaproveitáveis",
      phLabel: "Autofagolisossomo: pH ≈ 5,0 · Citosol: pH ≈ 7,2",
      description:
        "No lúmen ácido (pH ≈ 5), proteínas e lipídios da mitocôndria velha são desmontados em blocos menores sem agredir o restante da célula (citosol neutro em pH ≈ 7,2).",
    },
    {
      id: 3,
      shortLabel: "4. Absorção + Clasmocitose",
      headline: "Reciclagem molecular para novas organelas e eliminação de resíduos",
      phLabel: "Reciclagem ativa • Economia de energia",
      description:
        "Os monômeros reciclados voltam ao citosol para construir novas proteínas e organelas (essencial em jejum e renovação tecidual). Eventuais resíduos saem por clasmocitose.",
    },
  ],
};

function HydrolyticEnzyme({
  x,
  y,
  angle,
  mouthDeg,
  color = "#F59E0B",
  radius = 10.5,
}: {
  x: number;
  y: number;
  angle: number;
  mouthDeg: number;
  color?: string;
  radius?: number;
}): ReactNode {
  const rad = (mouthDeg * Math.PI) / 180;
  const x1 = (radius * Math.cos(rad)).toFixed(2);
  const y1 = (-radius * Math.sin(rad)).toFixed(2);
  const x2 = (radius * Math.cos(rad)).toFixed(2);
  const y2 = (radius * Math.sin(rad)).toFixed(2);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}>
      <path
        d={`M 0 0 L ${x1} ${y1} A ${radius} ${radius} 0 1 0 ${x2} ${y2} Z`}
        fill={color}
        stroke="#0B0D12"
        strokeWidth="1.4"
      />
      <circle cx={radius + 4.5} cy="0" r="2.2" fill="#FDE68A" opacity="0.9" />
      <circle cx={radius + 9} cy="-3" r="1.4" fill="#A7F3D0" opacity="0.75" />
    </g>
  );
}

export function LysosomeDigestionInlineVisual({
  className = "",
}: {
  className?: string;
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState<LysosomeMode>("heterofagia");
  const [step, setStep] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const uid = useId();

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % 4);
    }, 2400);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const phase = useAnimationPhase(isPlaying, 3.4);
  const chompDeg = isPlaying ? 16 + Math.abs(Math.sin(phase * 2.4)) * 22 : 28;
  const wobble = isPlaying ? Math.sin(phase * 1.8) * 3.5 : 0;

  const steps = LYSOSOME_STEPS[mode];
  const current = steps[step];

  return (
    <VisualCard
      className={className}
      badge="Citologia • Digestão Intracelular (Lisossomos)"
      title="Digestão Intracelular: Heterofagia e Autofagia"
      subtitle="Alterne entre Heterofagia (fagocitose de partícula externa) e Autofagia (reciclagem de organela velha) e percorra as 4 etapas."
      controls={
        <>
          <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
          <IconButton
            label="Etapa anterior"
            disabled={step <= 0}
            onClick={() => {
              setIsPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Próxima etapa"
            disabled={step >= 3}
            onClick={() => {
              setIsPlaying(false);
              setStep((s) => Math.min(3, s + 1));
            }}
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Reiniciar para etapa 1"
            onClick={() => {
              setIsPlaying(false);
              setStep(0);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
        </>
      }
      footer={
        <div className="space-y-3">
          {/* Mode selector tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Tipo de digestão lisossômica">
            {(
              [
                { id: "heterofagia", label: "Heterofagia (Fagocitose)" },
                { id: "autofagia", label: "Autofagia (Reciclagem)" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-emerald-400/60 bg-emerald-500/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 4 interactive step buttons */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Etapas da digestão intracelular">
            {steps.map((item, idx) => {
              const active = idx === step;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setIsPlaying(false);
                    setStep(idx);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-amber-400/60 bg-amber-500/15 text-[#FDE68A]"
                      : "border-line bg-[#0B0D12] text-text-muted hover:text-text"
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Contextual pedagogical card */}
          <div className="rounded-xl border border-line bg-surface-2 p-3 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-md border border-amber-400/45 bg-amber-500/15 px-2 py-0.5 text-[#FDE68A]">
                {current.phLabel}
              </span>
              <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[#A7F3D0]">
                {mode === "heterofagia" ? "Alvo externo (ex.: bactéria)" : "Alvo interno (organela velha)"}
              </span>
            </div>
            <p className="text-xs text-text-soft leading-relaxed">
              <strong className="text-text">{current.headline}:</strong> {current.description}
            </p>
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 310"
        className="w-full h-auto block"
        role="img"
        aria-label={`Animação de digestão intracelular por lisossomos no modo ${
          mode === "heterofagia" ? "Heterofagia por fagocitose" : "Autofagia por reciclagem"
        }, etapa ${step + 1} de 4: ${current.headline}.`}
      >
        <defs>
          <radialGradient id={`${uid}-acid`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.30" />
            <stop offset="70%" stopColor="#FB7185" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.05" />
          </radialGradient>
          <marker
            id={`${uid}-arr-emerald`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
          </marker>
          <marker
            id={`${uid}-arr-amber`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
          </marker>
        </defs>

        {/* Extracellular (left) vs Cytoplasm (right) backdrop */}
        <rect x="0" y="0" width="128" height="310" fill="#0EA5E9" fillOpacity="0.05" />
        <rect x="128" y="0" width="552" height="310" fill="#10B981" fillOpacity="0.04" />

        {/* Region labels & pH safety pill */}
        <text x="14" y="24" fill="#BAE6FD" fontSize="10.5" fontWeight="800">
          MEIO EXTERNO
        </text>
        <text x="150" y="24" fill="#A7F3D0" fontSize="10.5" fontWeight="800">
          CITOPLASMA / CITOSOL
        </text>

        {/* Neutral Cytosol safety badge */}
        <rect
          x="432"
          y="10"
          width="234"
          height="26"
          rx="13"
          fill="#064E3B"
          fillOpacity="0.65"
          stroke="#34D399"
          strokeWidth="1.2"
        />
        <text x="549" y="27" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
          Citosol neutro (pH ≈ 7,2) — Seguro!
        </text>

        {/* Plasma membrane vertical boundary (adapts for engulfment in step 0 or exocytosis in step 3) */}
        {mode === "heterofagia" && step === 0 ? (
          <path
            d="M 128 0 L 128 92 C 128 112, 74 102, 74 128 C 74 140, 96 142, 114 146 C 148 152, 148 184, 114 190 C 96 194, 74 196, 74 208 C 74 234, 128 224, 128 244 L 128 310"
            fill="none"
            stroke="#34D399"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ) : step === 3 ? (
          <path
            d="M 128 0 L 128 116 C 128 134, 160 132, 174 146 C 188 160, 188 182, 174 196 C 160 210, 128 208, 128 226 L 128 310"
            fill="none"
            stroke="#34D399"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M 128 0 Q 134 155 128 310"
            fill="none"
            stroke="#34D399"
            strokeWidth="4"
          />
        )}
        <text x="140" y="298" fill="#8A93A6" fontSize="9.5" fontWeight="600">
          Membrana plasmática
        </text>

        {/* STEP 0: Englobamento / Fagossomo OR Isolamento / Autofagossomo */}
        {step === 0 ? (
          <g>
            {mode === "heterofagia" ? (
              <g>
                {/* Invading bacterium being engulfed by pseudopods */}
                <g transform={`translate(${104 + wobble * 0.4}, 168)`}>
                  <rect
                    x="-22"
                    y="-12"
                    width="44"
                    height="24"
                    rx="12"
                    fill="#4C0519"
                    stroke="#FB7185"
                    strokeWidth="2.2"
                  />
                  <line x1="-10" y1="0" x2="10" y2="0" stroke="#FDA4AF" strokeWidth="2" strokeDasharray="3 2" />
                </g>
                <text x="64" y="102" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">
                  Pseudópodes
                </text>
                <text x="64" y="248" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="700">
                  Bactéria / Alvo
                </text>

                {/* Newly formed Phagosome moving inward */}
                <line
                  x1="154"
                  y1="168"
                  x2="218"
                  y2="168"
                  stroke="#34D399"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  markerEnd={`url(#${uid}-arr-emerald)`}
                />
                <circle cx="284" cy="168" r="50" fill="#171B24" stroke="#38BDF8" strokeWidth="2.4" />
                <rect x="262" y="156" width="44" height="24" rx="12" fill="#4C0519" stroke="#FB7185" strokeWidth="2" />
                <text x="284" y="108" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="800">
                  Fagossomo
                </text>
                <text x="284" y="236" textAnchor="middle" fill="#8A93A6" fontSize="10">
                  (sem enzimas ainda)
                </text>
              </g>
            ) : (
              <g>
                {/* Aged mitochondrion wrapped by double-membrane phagophore -> Autophagosome */}
                <circle
                  cx="276"
                  cy="168"
                  r="58"
                  fill="#171B24"
                  stroke="#38BDF8"
                  strokeWidth="2.4"
                  strokeDasharray="10 5"
                />
                <circle cx="276" cy="168" r="50" fill="none" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.4" />
                {/* Old mitochondrion inside */}
                <g transform={`translate(276, ${168 + wobble * 0.3}) rotate(-12)`}>
                  <ellipse cx="0" cy="0" rx="34" ry="20" fill="#451A03" stroke="#F59E0B" strokeWidth="2" />
                  <path
                    d="M -22 -4 Q -12 8 -4 -4 Q 4 8 12 -4 Q 20 8 24 -2"
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth="1.6"
                    opacity="0.7"
                  />
                </g>
                <text x="276" y="96" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="800">
                  Autofagossomo
                </text>
                <text x="276" y="244" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="600">
                  Mitocôndria envelhecida isolada
                </text>
              </g>
            )}

            {/* Primary Lysosome approaching from the right */}
            <line
              x1="468"
              y1="168"
              x2="378"
              y2="168"
              stroke="#F59E0B"
              strokeWidth="2.2"
              strokeDasharray="5 4"
              markerEnd={`url(#${uid}-arr-amber)`}
            />
            <g transform={`translate(${528 - wobble * 0.5}, 168)`}>
              <circle cx="0" cy="0" r="46" fill={`url(#${uid}-acid)`} stroke="#F59E0B" strokeWidth="2.4" />
              <HydrolyticEnzyme x={-14} y={-12} angle={190} mouthDeg={chompDeg} color="#F59E0B" radius={9} />
              <HydrolyticEnzyme x={14} y={-8} angle={160} mouthDeg={chompDeg} color="#34D399" radius={9} />
              <HydrolyticEnzyme x={0} y={16} angle={210} mouthDeg={chompDeg} color="#FB7185" radius={9} />
              <text x="0" y="-56" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="800">
                Lisossomo Primário
              </text>
              <text x="0" y="64" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">
                pH ≈ 5 · Hidrolases ácidas
              </text>
            </g>
          </g>
        ) : null}

        {/* STEP 1: Fusão com Lisossomo */}
        {step === 1 ? (
          <g>
            {/* Fusing figure-8 / peanut membrane */}
            <path
              d="M 244 168 C 244 106, 336 106, 366 138 C 394 108, 490 108, 490 168 C 490 228, 394 228, 366 198 C 336 230, 244 230, 244 168 Z"
              fill={`url(#${uid}-acid)`}
              stroke="#F59E0B"
              strokeWidth="2.6"
            />

            {/* Target on left lobe */}
            {mode === "heterofagia" ? (
              <g transform="translate(304, 168)">
                <rect x="-26" y="-14" width="52" height="28" rx="14" fill="#4C0519" stroke="#FB7185" strokeWidth="2.2" />
                <line x1="-12" y1="0" x2="12" y2="0" stroke="#FDA4AF" strokeWidth="2" strokeDasharray="3 2" />
              </g>
            ) : (
              <g transform="translate(304, 168) rotate(-10)">
                <ellipse cx="0" cy="0" rx="32" ry="18" fill="#451A03" stroke="#F59E0B" strokeWidth="2" />
                <path d="M -20 -4 Q -10 8 -2 -4 Q 6 8 14 -4" fill="none" stroke="#FDE68A" strokeWidth="1.6" />
              </g>
            )}

            {/* Enzymes rushing from right lobe into left lobe */}
            <HydrolyticEnzyme x={428 - wobble} y={146} angle={175} mouthDeg={chompDeg} color="#F59E0B" radius={10} />
            <HydrolyticEnzyme x={402 - wobble} y={170} angle={180} mouthDeg={chompDeg} color="#34D399" radius={10} />
            <HydrolyticEnzyme x={432 - wobble} y={194} angle={190} mouthDeg={chompDeg} color="#FB7185" radius={10} />

            {/* Proton pump H+ badge */}
            <rect x="330" y="72" width="150" height="26" rx="13" fill="#451A03" stroke="#F59E0B" strokeWidth="1.4" />
            <text x="405" y="89" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="800">
              Bomba H⁺ → Acidifica (pH ≈ 5)
            </text>
            <line
              x1="405"
              y1="98"
              x2="405"
              y2="126"
              stroke="#F59E0B"
              strokeWidth="2"
              markerEnd={`url(#${uid}-arr-amber)`}
            />

            <text x="368" y="256" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">
              Fusão das membranas: enzimas hidrolíticas invadem o vacúolo!
            </text>
            <text x="368" y="274" textAnchor="middle" fill="#8A93A6" fontSize="10.5">
              Forma-se o {mode === "heterofagia" ? "Fagolisossomo (Vacúolo Digestivo)" : "Autofagolisossomo"}
            </text>
          </g>
        ) : null}

        {/* STEP 2: Digestão Enzimática no Fagolisossomo (pH ≈ 5) — Rich Default Paused Frame! */}
        {step === 2 ? (
          <g>
            {/* Large acidic digestive vacuole */}
            <circle
              cx="374"
              cy="166"
              r="96"
              fill={`url(#${uid}-acid)`}
              stroke="#F59E0B"
              strokeWidth="2.8"
            />
            <circle
              cx="374"
              cy="166"
              r="88"
              fill="none"
              stroke="#FB7185"
              strokeOpacity="0.45"
              strokeWidth="1.4"
              strokeDasharray="6 4"
            />

            {/* Proton pump channel on vacuole membrane */}
            <g transform="translate(278, 166)">
              <rect x="-18" y="-14" width="36" height="28" rx="8" fill="#451A03" stroke="#F59E0B" strokeWidth="1.8" />
              <text x="0" y="4" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="800">
                H⁺ →
              </text>
            </g>
            <text x="210" y="162" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">
              Bomba H⁺
            </text>
            <text x="210" y="176" textAnchor="middle" fill="#8A93A6" fontSize="9.5">
              (gasta ATP)
            </text>

            {/* Target breaking down into fragments at center */}
            <g transform="translate(374, 166)">
              {mode === "heterofagia" ? (
                <>
                  <path
                    d="M -26 -14 L -4 -14 L -8 12 L -26 12 A 13 13 0 0 1 -26 -14 Z"
                    fill="#4C0519"
                    stroke="#FB7185"
                    strokeWidth="2"
                  />
                  <path
                    d="M 6 -12 L 26 -12 A 12 12 0 0 1 26 12 L 4 12 L 10 -2 Z"
                    fill="#4C0519"
                    stroke="#FB7185"
                    strokeWidth="2"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M -30 -4 A 24 16 0 0 1 -2 -14 L -6 14 A 24 16 0 0 1 -30 -4 Z"
                    fill="#451A03"
                    stroke="#F59E0B"
                    strokeWidth="2"
                  />
                  <path
                    d="M 6 -14 A 24 16 0 0 1 32 0 A 24 16 0 0 1 8 14 L 10 0 Z"
                    fill="#451A03"
                    stroke="#F59E0B"
                    strokeWidth="2"
                  />
                </>
              )}
              {/* Small digested fragments & glowing catalytic sparks */}
              <circle cx="0" cy="-2" r="4" fill="#FDA4AF" />
              <circle cx="4" cy="18" r="3.5" fill="#A7F3D0" />
              <circle cx="-12" cy="22" r="3.5" fill="#BAE6FD" />
              <circle cx="16" cy="-18" r="3.5" fill="#FDE68A" />
            </g>

            {/* 5 Hydrolytic Pac-Man enzymes actively digesting from all angles */}
            <HydrolyticEnzyme x={324 + wobble * 0.6} y={122} angle={38} mouthDeg={chompDeg} color="#F59E0B" />
            <HydrolyticEnzyme x={426 - wobble * 0.6} y={124} angle={142} mouthDeg={chompDeg} color="#34D399" />
            <HydrolyticEnzyme x={434 - wobble * 0.5} y={182} angle={196} mouthDeg={chompDeg} color="#FB7185" />
            <HydrolyticEnzyme x={374} y={228 - wobble * 0.5} angle={-90} mouthDeg={chompDeg} color="#A78BFA" />
            <HydrolyticEnzyme x={316 + wobble * 0.5} y={196} angle={-22} mouthDeg={chompDeg} color="#38BDF8" />

            {/* pH ≈ 5 badge */}
            <rect x="304" y="54" width="140" height="26" rx="13" fill="#451A03" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="374" y="71" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="800">
              {mode === "heterofagia" ? "Fagolisossomo · pH ≈ 5" : "Autofagolisossomo · pH ≈ 5"}
            </text>

            {/* Right callout explaining neutral cytosol protection */}
            <rect x="494" y="132" width="170" height="72" rx="12" fill="#12151C" stroke="#34D399" strokeOpacity="0.5" />
            <text x="579" y="152" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="800">
              Por que a célula não se
            </text>
            <text x="579" y="166" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="800">
              autodestrói?
            </text>
            <text x="579" y="184" textAnchor="middle" fill="#A7AFBF" fontSize="9.5">
              Enzimas só agem em pH ≈ 5!
            </text>
            <text x="579" y="197" textAnchor="middle" fill="#8A93A6" fontSize="9">
              No citosol (pH ≈ 7,2) inativam.
            </text>

            <text x="374" y="286" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="600">
              Hidrolases ácidas (Pac-Man) quebram macromoléculas em aminoácidos, açúcares e nucleotídeos.
            </text>
          </g>
        ) : null}

        {/* STEP 3: Absorção de Nutrientes + Clasmocitose */}
        {step === 3 ? (
          <g>
            {/* Right side: Nutrient absorption into Cytosol */}
            <circle cx="468" cy="166" r="64" fill="#171B24" stroke="#34D399" strokeWidth="2.4" strokeDasharray="5 3" />
            <text x="468" y="86" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="800">
              Absorção / Reciclagem
            </text>
            <text x="468" y="162" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
              Nutrientes úteis
            </text>
            <text x="468" y="177" textAnchor="middle" fill="#8A93A6" fontSize="9.5">
              cruzam p/ o citosol
            </text>

            {/* Monomers exiting into cytoplasm */}
            {[
              { x: 562 + wobble, y: 122, lbl: "AA", color: "#34D399" },
              { x: 582 + wobble, y: 168, lbl: "Gli", color: "#38BDF8" },
              { x: 558 + wobble, y: 214, lbl: "Lip", color: "#F59E0B" },
            ].map((m) => (
              <g key={m.lbl}>
                <line
                  x1="518"
                  y1={m.y}
                  x2={m.x - 18}
                  y2={m.y}
                  stroke={m.color}
                  strokeWidth="1.8"
                  markerEnd={`url(#${uid}-arr-emerald)`}
                />
                <circle cx={m.x} cy={m.y} r="13" fill={m.color} stroke="#0B0D12" strokeWidth="1.6" />
                <text x={m.x} y={m.y + 4} textAnchor="middle" fill="#07080C" fontSize="9.5" fontWeight="800">
                  {m.lbl}
                </text>
              </g>
            ))}

            {/* Left side: Residual vacuole fusing with plasma membrane -> Clasmocitose (Exocitose) */}
            <text x="236" y="116" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="800">
              Vacúolo Residual
            </text>
            <line
              x1="158"
              y1="171"
              x2="88"
              y2="171"
              stroke="#F59E0B"
              strokeWidth="2.4"
              strokeDasharray="4 3"
              markerEnd={`url(#${uid}-arr-amber)`}
            />
            {/* Expelled undigested debris */}
            <g transform={`translate(${62 - wobble * 0.6}, 171)`}>
              <polygon points="-10,-6 2,-10 8,0 -2,8" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.2" />
              <circle cx="14" cy="-12" r="5" fill="#475569" stroke="#94A3B8" strokeWidth="1.2" />
              <circle cx="12" cy="14" r="4.5" fill="#475569" stroke="#94A3B8" strokeWidth="1.2" />
            </g>
            <rect x="10" y="214" width="112" height="36" rx="10" fill="#171B24" stroke="#F59E0B" strokeOpacity="0.6" />
            <text x="66" y="230" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="800">
              Clasmocitose
            </text>
            <text x="66" y="243" textAnchor="middle" fill="#A7AFBF" fontSize="9">
              (Exocitose de restos)
            </text>

            <text x="392" y="280" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="600">
              Blocos úteis nutrem/renovam a célula; dejetos não digeridos são expulsos para fora.
            </text>
          </g>
        ) : null}
      </svg>
    </VisualCard>
  );
}

/* ============================================================================
 * 10. ApoptosisPathwayInlineVisual
 * ============================================================================ */

interface ApoptosisStepSpec {
  id: number;
  shortLabel: string;
  badge: string;
  headline: string;
  explanation: string;
}

const APOPTOSIS_STEPS: readonly ApoptosisStepSpec[] = [
  {
    id: 0,
    shortLabel: "1. Sinal & Mitocôndria",
    badge: "Ativação (Via Intrínseca)",
    headline: "Sinal pró-apoptótico abre poros Bax/Bak na membrana mitocondrial",
    explanation:
      "Diante de dano irreparável no DNA (ou sinal de desenvolvimento embrionário), a proteína p53 ativa Bax e Bak, que formam canais na membrana externa da mitocôndria.",
  },
  {
    id: 1,
    shortLabel: "2. Citocromo c & Caspases",
    badge: "Cascata Proteolítica",
    headline: "Mitocôndria libera Citocromo c e dispara a cascata de Caspases",
    explanation:
      "O Citocromo c escapa para o citosol, monta o complexo Apoptossomo e ativa as Caspases (proteases que agem como 'tesouras moleculares'), desmontando a célula de forma controlada.",
  },
  {
    id: 2,
    shortLabel: "3. Corpos Apoptóticos",
    badge: "Empacotamento Seguro",
    headline: "Cromatina condensa e a célula se fragmenta em Corpos Apoptóticos selados",
    explanation:
      "O núcleo sofre condensação (picnose) e fragmentação do DNA. A membrana forma brotamentos (blebbing) e empacota tudo em vesículas íntegras — nada vaza para o tecido!",
  },
  {
    id: 3,
    shortLabel: "4. Fagocitose Limpa",
    badge: "Zero Inflamação",
    headline: "Macrófago fagocita os corpos apoptóticos sem provocar inflamação",
    explanation:
      "Os corpos apoptóticos expõem sinais 'coma-me' (fosfatidilserina). Macrófagos recolhem esses pacotes silenciosamente, preservando 100% das células vizinhas saudáveis.",
  },
];

export function ApoptosisPathwayInlineVisual({
  className = "",
}: {
  className?: string;
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const uid = useId();

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % APOPTOSIS_STEPS.length);
    }, 2500);
    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying]);

  const phase = useAnimationPhase(isPlaying, 2.2);
  const pulse = isPlaying ? 0.5 + 0.5 * Math.sin(phase * 2.5) : 0.65;
  const drift = isPlaying ? (phase * 0.35) % 1 : 0.45;
  const active = APOPTOSIS_STEPS[step];

  return (
    <VisualCard
      className={className}
      badge="Biologia Celular • Apoptose (Via Intrínseca Mitocondrial)"
      title="Apoptose: Morte Celular Programada Passo a Passo"
      subtitle="Acompanhe como a mitocôndria coordena o desligamento ordenado da célula via Citocromo c e Caspases — sem romper a membrana nem causar inflamação."
      controls={
        <>
          <PlayPauseButton isPlaying={isPlaying} onToggle={() => setIsPlaying((p) => !p)} />
          <IconButton
            label="Etapa anterior"
            disabled={step <= 0}
            onClick={() => {
              setIsPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Próxima etapa"
            disabled={step >= APOPTOSIS_STEPS.length - 1}
            onClick={() => {
              setIsPlaying(false);
              setStep((s) => Math.min(APOPTOSIS_STEPS.length - 1, s + 1));
            }}
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Reiniciar para etapa 1"
            onClick={() => {
              setIsPlaying(false);
              setStep(0);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
        </>
      }
      footer={
        <div className="space-y-3">
          {/* 4 interactive step pills */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Etapas da apoptose mitocondrial">
            {APOPTOSIS_STEPS.map((item, idx) => {
              const selected = idx === step;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setIsPlaying(false);
                    setStep(idx);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    selected
                      ? "border-violet-400/60 bg-violet-500/20 text-[#DDD6FE]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Current step description */}
          <div className="rounded-xl border border-line bg-surface-2 p-3 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-md border border-violet-400/45 bg-violet-500/15 px-2 py-0.5 text-[#DDD6FE]">
                Etapa {step + 1}/4 · {active.badge}
              </span>
              <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[#A7F3D0]">
                Processo fisiológico controlado (requer ATP)
              </span>
            </div>
            <p className="text-xs text-text-soft leading-relaxed">
              <strong className="text-text">{active.headline}:</strong> {active.explanation}
            </p>
          </div>

          {/* Side-by-side comparison box: Apoptose vs. Necrose */}
          <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[#A7F3D0] font-bold">
                  Apoptose (Ordenada)
                </strong>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-[#A7F3D0]">
                  SEM inflamação
                </span>
              </div>
              <p className="text-text-soft leading-relaxed">
                Morte programada dependente de <strong className="text-text">Caspases</strong>. A
                membrana permanece íntegra formando{" "}
                <strong className="text-text">corpos apoptóticos</strong> fagocitados com limpeza
                (ex.: separação dos dedos no embrião).
              </p>
            </div>
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-rose-200 font-bold">
                  Necrose (Lise Desordenada)
                </strong>
                <span className="rounded-full bg-rose-500/20 border border-rose-400/40 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                  COM inflamação
                </span>
              </div>
              <p className="text-text-soft leading-relaxed">
                Morte acidental por trauma, toxinas ou falta de O₂. A célula incha e{" "}
                <strong className="text-text">rompe a membrana (lise)</strong>, extravasando enzimas
                que lesionam e inflamam o tecido vizinho.
              </p>
            </div>
          </div>
        </div>
      }
    >
      <svg
        viewBox="0 0 680 304"
        className="w-full h-auto block"
        role="img"
        aria-label={`Animação da via intrínseca mitocondrial da apoptose na etapa ${step + 1} de 4: ${active.headline}.`}
      >
        <defs>
          <radialGradient id={`${uid}-cyto-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.32 + pulse * 0.22} />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0" />
          </radialGradient>
          <marker
            id={`${uid}-arr-violet`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#A78BFA" />
          </marker>
          <marker
            id={`${uid}-arr-rose`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#FB7185" />
          </marker>
        </defs>

        {/* Top phase header */}
        <text x="340" y="22" textAnchor="middle" fill="#DDD6FE" fontSize="12" fontWeight="800">
          ETAPA {step + 1}/4 — {active.shortLabel.toUpperCase()}
        </text>

        {/* STEP 0: Sinal Pró-Apoptótico & Mitocôndria */}
        {step === 0 ? (
          <g>
            {/* Intact cell boundary */}
            <ellipse cx="340" cy="162" rx="250" ry="114" fill="#12151C" stroke="#3A4152" strokeWidth="2.4" />

            {/* Nucleus with irreparable DNA damage -> p53 */}
            <circle cx="210" cy="162" r="66" fill="#171B24" stroke="#A78BFA" strokeWidth="2.2" />
            <text x="210" y="118" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="800">
              NÚCLEO
            </text>
            {/* Broken DNA strand icon */}
            <path d="M 176 150 Q 194 136 206 152" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 218 152 Q 230 136 244 150" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 176 168 Q 194 182 206 166" fill="none" stroke="#FB7185" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 218 166 Q 230 182 244 168" fill="none" stroke="#FB7185" strokeWidth="2.6" strokeLinecap="round" />
            <text x="212" y="164" textAnchor="middle" fill="#FB7185" fontSize="14" fontWeight="900">
              ⚡
            </text>
            <rect x="158" y="186" width="104" height="24" rx="12" fill="#4C0519" stroke="#FB7185" strokeWidth="1.2" />
            <text x="210" y="202" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="800">
              Dano DNA → p53 ↑
            </text>

            {/* Signaling arrow Bax/Bak to Mitochondria */}
            <line
              x1="284"
              y1="162"
              x2="386"
              y2="162"
              stroke="#A78BFA"
              strokeWidth="2.8"
              strokeDasharray="6 4"
              markerEnd={`url(#${uid}-arr-violet)`}
            />
            <rect x="292" y="128" width="88" height="24" rx="10" fill="#2E1065" stroke="#A78BFA" strokeWidth="1.2" />
            <text x="336" y="144" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="800">
              Bax / Bak
            </text>

            {/* Mitochondria with forming Bax/Bak pores (purple/rose apoptotic theme) */}
            <g transform="translate(476, 162)">
              <ellipse cx="0" cy="0" rx="82" ry="48" fill="#2E1065" fillOpacity="0.45" stroke="#A78BFA" strokeWidth="2.6" />
              <path
                d="M -56 -4 C -44 -26, -24 22, -10 -4 C 4 -26, 22 22, 36 -4 C 46 -22, 56 12, 62 0"
                fill="none"
                stroke="#C4B5FD"
                strokeOpacity="0.65"
                strokeWidth="2"
              />
              {/* Opening Bax/Bak pores on outer membrane */}
              <circle cx="-46" cy="-38" r={7 + pulse * 2} fill="#FB7185" stroke="#0B0D12" strokeWidth="1.6" />
              <circle cx="-18" cy="-46" r={7 + pulse * 2} fill="#FB7185" stroke="#0B0D12" strokeWidth="1.6" />
              <text x="0" y="68" textAnchor="middle" fill="#DDD6FE" fontSize="11.5" fontWeight="800">
                Mitocôndria (Poros Bax/Bak)
              </text>
              <text x="-32" y="-60" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="700">
                Abertura de poros!
              </text>
            </g>

            <text x="340" y="294" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="600">
              Sinais internos de estresse ou genéticos tornam a membrana mitocondrial permeável.
            </text>
          </g>
        ) : null}

        {/* STEP 1: Liberação de Citocromo c & Cascata de Caspases — Rich Default Paused Frame! */}
        {step === 1 ? (
          <g>
            {/* Cell boundary */}
            <ellipse cx="340" cy="162" rx="268" ry="116" fill="#12151C" stroke="#A78BFA" strokeOpacity="0.55" strokeWidth="2.4" />

            {/* Left: Mitochondrion releasing glowing Cytochrome c */}
            <g transform="translate(174, 166)">
              <ellipse cx="0" cy="0" rx="74" ry="44" fill="#2E1065" fillOpacity="0.52" stroke="#A78BFA" strokeWidth="2.5" />
              <path
                d="M -48 -4 C -36 -22, -18 18, -6 -4 C 6 -22, 24 18, 36 -4 C 44 -16, 52 10, 56 0"
                fill="none"
                stroke="#C4B5FD"
                strokeOpacity="0.55"
                strokeWidth="1.8"
              />
              {/* Open pores */}
              <rect x="34" y="-36" width="16" height="10" rx="4" fill="#0B0D12" stroke="#FB7185" strokeWidth="1.6" />
              <rect x="52" y="-20" width="16" height="10" rx="4" fill="#0B0D12" stroke="#FB7185" strokeWidth="1.6" />
              <text x="0" y="64" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="800">
                Mitocôndria
              </text>
            </g>

            {/* Cytochrome c particles streaming out of mitochondria -> Apoptosome */}
            {[0, 0.33, 0.66].map((off, idx) => {
              const p = (drift + off) % 1;
              const cx = 230 + p * 84;
              const cy = 136 - Math.sin(p * Math.PI) * 20 + idx * 14;
              return (
                <g key={idx} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                  <circle r="11" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.8" />
                  <text y="3.5" textAnchor="middle" fill="#BAE6FD" fontSize="8.5" fontWeight="800">
                    Cit c
                  </text>
                </g>
              );
            })}
            <text x="274" y="102" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="800">
              Liberação de Citocromo c →
            </text>

            {/* Center: Apoptosome 7-spoke wheel (Apaf-1 + Cit c + Caspase-9) */}
            <g transform="translate(362, 162)">
              <circle r="54" fill={`url(#${uid}-cyto-glow)`} />
              {[0, 51, 103, 154, 206, 257, 309].map((deg) => {
                const r = (deg * Math.PI) / 180;
                const x2 = Math.cos(r) * 34;
                const y2 = Math.sin(r) * 34;
                return (
                  <g key={deg}>
                    <line x1="0" y1="0" x2={x2} y2={y2} stroke="#A78BFA" strokeWidth="3.2" strokeLinecap="round" />
                    <circle cx={x2} cy={y2} r="5.5" fill="#38BDF8" stroke="#0B0D12" strokeWidth="1.2" />
                  </g>
                );
              })}
              <circle r="16" fill="#2E1065" stroke="#DDD6FE" strokeWidth="2" />
              <text y="3.5" textAnchor="middle" fill="#F2F4F8" fontSize="9" fontWeight="800">
                Casp-9
              </text>
              <text x="0" y="-50" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="800">
                Apoptossomo
              </text>
              <text x="0" y="56" textAnchor="middle" fill="#8A93A6" fontSize="9.5">
                (Apaf-1 + Cit c)
              </text>
            </g>

            {/* Arrow to Caspase Cascade */}
            <line
              x1="414"
              y1="162"
              x2="462"
              y2="162"
              stroke="#FB7185"
              strokeWidth="2.8"
              markerEnd={`url(#${uid}-arr-rose)`}
            />

            {/* Right: Active Executioner Caspases (3 & 7) cascade */}
            <g transform="translate(530, 162)">
              <rect
                x="-60"
                y="-64"
                width="120"
                height="128"
                rx="16"
                fill="#4C0519"
                fillOpacity="0.45"
                stroke="#FB7185"
                strokeWidth="2"
              />
              <text x="0" y="-42" textAnchor="middle" fill="#FDA4AF" fontSize="11" fontWeight="800">
                CASCATA DE
              </text>
              <text x="0" y="-28" textAnchor="middle" fill="#FDA4AF" fontSize="11" fontWeight="800">
                CASPASES (3 e 7)
              </text>

              {/* Molecular scissors badges */}
              {[
                { x: -24, y: 2, lbl: "Casp-3" },
                { x: 24, y: 12, lbl: "Casp-7" },
                { x: 0, y: 40, lbl: "Casp-6" },
              ].map((c) => (
                <g key={c.lbl} transform={`translate(${c.x}, ${c.y})`}>
                  <rect x="-25" y="-11" width="50" height="22" rx="11" fill="#FB7185" stroke="#0B0D12" strokeWidth="1.4" />
                  <text y="3.5" textAnchor="middle" fill="#07080C" fontSize="9.5" fontWeight="900">
                    {c.lbl}
                  </text>
                </g>
              ))}
            </g>

            <text x="340" y="294" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="600">
              Caspases desmontam o citoesqueleto e ativam endonucleases que fragmentam o DNA de forma ordenada.
            </text>
          </g>
        ) : null}

        {/* STEP 2: Condensação Nuclear & Corpos Apoptóticos (Blebbing) */}
        {step === 2 ? (
          <g>
            {/* Central blebbing cell membrane — intact, never lysed! */}
            <path
              d="M 270 112 C 296 86, 362 82, 392 108 C 430 100, 462 134, 444 166 C 464 198, 424 236, 386 220 C 358 248, 296 244, 276 216 C 236 226, 214 188, 234 162 C 216 132, 240 102, 270 112 Z"
              fill="#171B24"
              stroke="#A78BFA"
              strokeWidth="2.8"
            />
            <text x="340" y="72" textAnchor="middle" fill="#DDD6FE" fontSize="11.5" fontWeight="800">
              Retração celular e &quot;Blebbing&quot; (Membrana 100% íntegra!)
            </text>

            {/* Condensed, fragmented chromatin clumps inside */}
            <g fill="#6D28D9" stroke="#C4B5FD" strokeWidth="1.8">
              <circle cx="312" cy="144" r="18" />
              <circle cx="362" cy="140" r="14" />
              <circle cx="342" cy="182" r="16" />
              <circle cx="384" cy="176" r="11" />
            </g>
            <text x="344" y="210" textAnchor="middle" fill="#DDD6FE" fontSize="10" fontWeight="700">
              Cromatina condensada
            </text>

            {/* Pinching off Apoptotic Bodies (sealed vesicles!) */}
            {[
              { x: 152, y: 124, r: 28, inner: "#6D28D9" },
              { x: 146, y: 204, r: 24, inner: "#38BDF8" },
              { x: 528, y: 132, r: 26, inner: "#6D28D9" },
              { x: 536, y: 206, r: 28, inner: "#34D399" },
            ].map((b, idx) => (
              <g key={idx} transform={`translate(${b.x}, ${b.y + (idx % 2 === 0 ? pulse * 3 : -pulse * 3)})`}>
                <circle r={b.r} fill="#12151C" stroke="#34D399" strokeWidth="2.2" />
                <circle cx="-5" cy="-3" r={b.r * 0.36} fill={b.inner} opacity="0.85" />
                <circle cx="8" cy="6" r={b.r * 0.24} fill="#A78BFA" opacity="0.8" />
                {/* Phosphatidylserine "eat-me" surface dots */}
                <circle cx={b.r} cy="0" r="3.2" fill="#FDE68A" />
                <circle cx={-b.r} cy="0" r="3.2" fill="#FDE68A" />
              </g>
            ))}

            <rect x="466" y="76" width="178" height="24" rx="12" fill="#064E3B" stroke="#34D399" strokeWidth="1.2" />
            <text x="555" y="92" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="800">
              Corpos Apoptóticos selados
            </text>

            <text x="340" y="286" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
              Nenhum conteúdo celular vaza para fora — sinalizadores amarelos (&quot;coma-me&quot;) atraem macrófagos!
            </text>
          </g>
        ) : null}

        {/* STEP 3: Fagocitose Limpa por Macrófago — Sem Inflamação */}
        {step === 3 ? (
          <g>
            {/* Friendly Macrophage on left/center engulfing apoptotic bodies */}
            <path
              d="M 116 102 C 166 56, 276 62, 326 104 C 358 130, 398 110, 412 132 C 424 150, 364 152, 360 172 C 356 192, 416 202, 402 224 C 384 252, 336 226, 298 248 C 232 280, 128 264, 96 212 C 74 174, 82 132, 116 102 Z"
              fill="#064E3B"
              fillOpacity="0.42"
              stroke="#34D399"
              strokeWidth="2.8"
            />
            {/* Macrophage kidney-shaped nucleus */}
            <path
              d="M 152 138 C 176 120, 212 134, 210 166 C 208 198, 174 214, 150 198 C 138 190, 158 176, 158 166 C 158 156, 140 148, 152 138 Z"
              fill="#0F766E"
              fillOpacity="0.65"
              stroke="#5EEAD4"
              strokeWidth="1.8"
            />
            <text x="218" y="96" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="800">
              MACRÓFAGO (Fagocitose Limpa)
            </text>

            {/* Apoptotic bodies being cleanly engulfed inside & at mouth of macrophage */}
            <g transform="translate(274, 152)">
              <circle r="20" fill="#171B24" stroke="#A78BFA" strokeWidth="2" />
              <circle r="8" fill="#6D28D9" />
            </g>
            <g transform="translate(314, 198)">
              <circle r="17" fill="#171B24" stroke="#A78BFA" strokeWidth="2" />
              <circle r="6.5" fill="#38BDF8" />
            </g>
            <g transform={`translate(${404 - pulse * 10}, 172)`}>
              <circle r="20" fill="#171B24" stroke="#34D399" strokeWidth="2.2" />
              <circle r="7.5" fill="#6D28D9" />
              <circle cx="-20" cy="0" r="3" fill="#FDE68A" />
              <circle cx="20" cy="0" r="3" fill="#FDE68A" />
            </g>
            <text x="404" y="138" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700">
              Corpo apoptótico
            </text>

            {/* Right side: Healthy intact neighboring tissue cells */}
            <rect
              x="474"
              y="62"
              width="184"
              height="196"
              rx="16"
              fill="#12151C"
              stroke="#34D399"
              strokeOpacity="0.45"
              strokeDasharray="5 4"
            />
            <text x="566" y="84" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="800">
              TECIDO VIZINHO SAUDÁVEL
            </text>
            {[
              { x: 528, y: 128 },
              { x: 604, y: 128 },
              { x: 528, y: 196 },
              { x: 604, y: 196 },
            ].map((cell, i) => (
              <g key={i} transform={`translate(${cell.x}, ${cell.y})`}>
                <rect x="-28" y="-24" width="56" height="48" rx="14" fill="#171B24" stroke="#38BDF8" strokeWidth="1.6" />
                <circle r="10" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.2" />
              </g>
            ))}
            <rect x="492" y="230" width="148" height="22" rx="11" fill="#064E3B" stroke="#34D399" strokeWidth="1.2" />
            <text x="566" y="245" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="800">
              ✓ ZERO INFLAMAÇÃO!
            </text>

            <text x="340" y="292" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="600">
              Macrófagos reciclam os corpos apoptóticos sem disparar resposta inflamatória no organismo.
            </text>
          </g>
        ) : null}
      </svg>
    </VisualCard>
  );
}
