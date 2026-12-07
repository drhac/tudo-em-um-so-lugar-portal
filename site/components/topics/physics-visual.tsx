"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { Activity, Eye, Orbit, Pause, Play, RotateCcw, Zap } from "lucide-react";

type PhysicsVisualProps = {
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
   1. CINEMÁTICA: SIMULADOR DE LANÇAMENTO OBLÍQUO
   ============================================================================ */

type GravityKey = "terra" | "marte" | "lua";

const GRAVITY_PRESETS: Record<GravityKey, { label: string; g: number }> = {
  terra: { label: "Terra (9,8 m/s²)", g: 9.8 },
  marte: { label: "Marte (3,7 m/s²)", g: 3.7 },
  lua: { label: "Lua (1,6 m/s²)", g: 1.6 },
};

function ProjectileLab({ className }: { className: string }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [v0, setV0] = useState<number>(30);
  const [angleDeg, setAngleDeg] = useState<number>(45);
  const [gravKey, setGravKey] = useState<GravityKey>("terra");
  const [playing, setPlaying] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0.35);

  const g = GRAVITY_PRESETS[gravKey].g;
  const rad = (angleDeg * Math.PI) / 180;
  const vx = v0 * Math.cos(rad);
  const v0y = v0 * Math.sin(rad);
  const totalTime = (2 * v0y) / g;
  const maxHeight = (v0y * v0y) / (2 * g);
  const range = (v0 * v0 * Math.sin(2 * rad)) / g;

  useEffect(() => {
    if (!playing || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      // Normalize visual cycle to ~3.2s regardless of planet gravity
      setProgress((prev) => (prev + dt / 3.2) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reducedMotion]);

  const t = progress * totalTime;
  const xPos = vx * t;
  const yPos = Math.max(0, v0y * t - 0.5 * g * t * t);
  const vy = v0y - g * t;

  // Dynamic coordinate mapping into SVG viewport (460 x 260)
  const padL = 46;
  const padR = 26;
  const padT = 26;
  const padB = 34;
  const plotW = 460 - padL - padR;
  const plotH = 260 - padT - padB;

  const maxXScale = Math.max(range * 1.12, 20);
  const maxYScale = Math.max(maxHeight * 1.28, 10);

  const toSvgX = (x: number) => padL + (x / maxXScale) * plotW;
  const toSvgY = (y: number) => padT + plotH - (y / maxYScale) * plotH;

  const trajectoryPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const ti = (i / steps) * totalTime;
      const xi = vx * ti;
      const yi = Math.max(0, v0y * ti - 0.5 * g * ti * ti);
      pts.push(`${i === 0 ? "M" : "L"} ${toSvgX(xi).toFixed(1)} ${toSvgY(yi).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [totalTime, vx, v0y, g, maxXScale, maxYScale]);

  const px = toSvgX(xPos);
  const py = toSvgY(yPos);
  const vecScale = 1.25;
  const vxEnd = Math.min(448, px + vx * vecScale);
  const vyEnd = Math.max(14, Math.min(246, py - vy * vecScale));

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Simulador de Lançamento Oblíquo"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
            <Orbit size={14} aria-hidden="true" />
            Laboratório de Cinemática 2D
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Simulador de Lançamento Oblíquo
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            disabled={reducedMotion}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-2 px-3 py-1.5 text-xs font-semibold text-text-soft hover:text-text focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-50"
          >
            {playing && !reducedMotion ? <Pause size={13} /> : <Play size={13} />}
            {reducedMotion ? "Estático" : playing ? "Pausar" : "Simular"}
          </button>
          <button
            type="button"
            onClick={() => {
              setV0(30);
              setAngleDeg(45);
              setGravKey("terra");
              setProgress(0.35);
            }}
            aria-label="Restaurar parâmetros iniciais"
            className="grid h-8 w-8 place-items-center rounded-full border border-line-strong bg-surface-2 text-text-muted hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)]">
        <div className="space-y-3">
          <svg
            viewBox="0 0 460 260"
            className="h-auto w-full rounded-xl border border-line bg-deep"
            role="img"
            aria-label={`Trajetória parabólica com velocidade inicial ${v0} metros por segundo e ângulo ${angleDeg} graus`}
          >
            <defs>
              <pattern id={`${uid}-grid`} width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(148,163,184,0.07)" strokeWidth="1" />
              </pattern>
              <marker id={`${uid}-vx`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
              </marker>
              <marker id={`${uid}-vy`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
              </marker>
            </defs>

            <rect width="460" height="260" fill={`url(#${uid}-grid)`} />

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.4" />
            <line x1={padL} y1={padT + plotH} x2={460 - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.8" />

            {/* Max Height Dashed Guide */}
            <line
              x1={toSvgX(range / 2)}
              y1={toSvgY(maxHeight)}
              x2={toSvgX(range / 2)}
              y2={padT + plotH}
              stroke="rgba(56,189,248,0.45)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text
              x={toSvgX(range / 2)}
              y={toSvgY(maxHeight) - 7}
              textAnchor="middle"
              fill="#BAE6FD"
              fontSize="10"
              fontWeight="700"
            >
              H_max = {maxHeight.toFixed(1)} m
            </text>

            {/* Range marker */}
            <circle cx={toSvgX(range)} cy={padT + plotH} r="3.5" fill="#34D399" />
            <text
              x={Math.min(430, toSvgX(range))}
              y={padT + plotH + 16}
              textAnchor="middle"
              fill="#A7F3D0"
              fontSize="10"
              fontWeight="700"
            >
              A = {range.toFixed(1)} m
            </text>

            {/* Parabola */}
            <path d={trajectoryPath} fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />

            {/* Velocity Vectors */}
            <line x1={px} y1={py} x2={vxEnd} y2={py} stroke="#34D399" strokeWidth="2.2" markerEnd={`url(#${uid}-vx)`} />
            <line x1={px} y1={py} x2={px} y2={vyEnd} stroke="#F59E0B" strokeWidth="2.2" markerEnd={`url(#${uid}-vy)`} />

            {/* Projectile */}
            <circle cx={px} cy={py} r="6.5" fill="#F2F4F8" stroke="#0EA5E9" strokeWidth="2.4" />

            {/* Labels */}
            <text x="12" y={padT + 8} fill="#8A93A6" fontSize="10" fontWeight="600">y (m)</text>
            <text x="424" y={padT + plotH - 6} fill="#8A93A6" fontSize="10" fontWeight="600">x (m)</text>
            <g fontSize="10" fontWeight="600">
              <circle cx="54" cy="248" r="3.5" fill="#34D399" />
              <text x="62" y="251" fill="#A7F3D0">Vₓ = {vx.toFixed(1)} m/s (cte)</text>
              <circle cx="186" cy="248" r="3.5" fill="#F59E0B" />
              <text x="194" y="251" fill="#FDE68A">Vᵧ = {vy.toFixed(1)} m/s</text>
              <text x="322" y="251" fill="#A7AFBF">t = {t.toFixed(2)} s</text>
            </g>
          </svg>

          {/* Gravity Selector */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selecionar gravidade">
            {(Object.keys(GRAVITY_PRESETS) as GravityKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setGravKey(key)}
                aria-pressed={gravKey === key}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                  gravKey === key
                    ? "border-exatas/60 bg-exatas/20 text-[#BAE6FD]"
                    : "border-line bg-surface-2 text-text-muted hover:text-text"
                }`}
              >
                {GRAVITY_PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3.5">
          <div className="rounded-xl border border-line bg-surface-2/85 p-3.5 space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={`${uid}-v0`} className="font-semibold uppercase tracking-wider text-text-muted">
                  Velocidade inicial (v₀)
                </label>
                <output htmlFor={`${uid}-v0`} className="font-mono font-bold text-[#BAE6FD]">
                  {v0} m/s
                </output>
              </div>
              <input
                id={`${uid}-v0`}
                type="range"
                min={10}
                max={50}
                step={1}
                value={v0}
                onChange={(e) => setV0(Number(e.target.value))}
                className="mt-1.5 h-7 w-full cursor-pointer accent-exatas"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={`${uid}-ang`} className="font-semibold uppercase tracking-wider text-text-muted">
                  Ângulo de lançamento (θ)
                </label>
                <output htmlFor={`${uid}-ang`} className="font-mono font-bold text-[#FDE68A]">
                  {angleDeg}°
                </output>
              </div>
              <input
                id={`${uid}-ang`}
                type="range"
                min={15}
                max={80}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="mt-1.5 h-7 w-full cursor-pointer accent-outros"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">Altura H_max</span>
              <span className="font-mono text-xs font-bold text-text">{maxHeight.toFixed(1)} m</span>
            </div>
            <div className="rounded-xl border border-naturezas/30 bg-naturezas/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#A7F3D0]">Alcance A</span>
              <span className="font-mono text-xs font-bold text-text">{range.toFixed(1)} m</span>
            </div>
            <div className="rounded-xl border border-outros/30 bg-outros/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#FDE68A]">Tempo T</span>
              <span className="font-mono text-xs font-bold text-text">{totalTime.toFixed(2)} s</span>
            </div>
          </div>

          <p className="rounded-xl border border-line bg-deep/80 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-text-soft">
            H_max = (v₀²·sen²θ)/(2g) · A = (v₀²·sen 2θ)/g · T = (2v₀·senθ)/g. No vácuo, θ = 45° maximiza o alcance horizontal.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   2. CIRCUITOS ELÉTRICOS: LABORATÓRIO DE CIRCUITOS & LEI DE OHM
   ============================================================================ */

function CircuitsLab({ className }: { className: string }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [mode, setMode] = useState<"serie" | "paralelo">("serie");
  const [voltage, setVoltage] = useState<number>(12);
  const [r1, setR1] = useState<number>(4);
  const [r2, setR2] = useState<number>(8);
  const [playing, setPlaying] = useState<boolean>(true);
  const [phase, setPhase] = useState<number>(0);

  const req = mode === "serie" ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const iTotal = voltage / req;
  const i1 = mode === "serie" ? iTotal : voltage / r1;
  const i2 = mode === "serie" ? iTotal : voltage / r2;
  const u1 = mode === "serie" ? i1 * r1 : voltage;
  const u2 = mode === "serie" ? i2 * r2 : voltage;
  const power = voltage * iTotal;

  useEffect(() => {
    if (!playing || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      // Speed proportional to total current (clamped for visual comfort)
      const speed = Math.min(2.6, Math.max(0.2, iTotal * 0.28));
      setPhase((p) => (p + dt * speed) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reducedMotion, iTotal]);

  const seriesPoint = (frac: number): [number, number] => {
    // Perimeter loop: (64,195) -> (64,55) -> (396,55) -> (396,195) -> (64,195)
    const f = ((frac % 1) + 1) % 1;
    const p = f * 944;
    if (p < 140) return [64, 195 - p];
    if (p < 472) return [64 + (p - 140), 55];
    if (p < 612) return [396, 55 + (p - 472)];
    return [396 - (p - 612), 195];
  };

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Laboratório de Circuitos Elétricos e Lei de Ohm"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
            <Zap size={14} aria-hidden="true" />
            Eletrodinâmica &amp; Lei de Ohm
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Laboratório de Circuitos: Série vs. Paralelo
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Tipo de associação" className="inline-flex rounded-xl border border-line bg-surface-2 p-1">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "serie"}
              onClick={() => setMode("serie")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                mode === "serie"
                  ? "bg-exatas/20 text-[#BAE6FD] ring-1 ring-exatas/45"
                  : "text-text-muted hover:text-text"
              }`}
            >
              Série
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "paralelo"}
              onClick={() => setMode("paralelo")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                mode === "paralelo"
                  ? "bg-exatas/20 text-[#BAE6FD] ring-1 ring-exatas/45"
                  : "text-text-muted hover:text-text"
              }`}
            >
              Paralelo
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            disabled={reducedMotion}
            aria-label={playing ? "Pausar corrente" : "Animar corrente"}
            className="grid h-8 w-8 place-items-center rounded-full border border-line-strong bg-surface-2 text-text-soft hover:text-text focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-50"
          >
            {playing && !reducedMotion ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)]">
        <svg
          viewBox="0 0 460 250"
          className="h-auto w-full rounded-xl border border-line bg-deep"
          role="img"
          aria-label={`Circuito elétrico em ${mode} com fonte de ${voltage} volts e resistores de ${r1} e ${r2} ohms`}
        >
          {/* Main Wires */}
          {mode === "serie" ? (
            <g>
              <rect x="64" y="55" width="332" height="140" rx="8" fill="none" stroke="#475569" strokeWidth="3" />
              {/* R1 zigzag */}
              <rect x="130" y="42" width="76" height="26" fill="#07080C" />
              <polyline
                points="130,55 139,45 149,65 159,45 169,65 179,45 189,65 198,55 206,55"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <text x="168" y="34" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
                R₁ = {r1} Ω ({u1.toFixed(1)} V)
              </text>

              {/* R2 zigzag */}
              <rect x="256" y="42" width="76" height="26" fill="#07080C" />
              <polyline
                points="256,55 265,45 275,65 285,45 295,65 305,45 315,65 324,55 332,55"
                fill="none"
                stroke="#A78BFA"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <text x="294" y="34" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="700">
                R₂ = {r2} Ω ({u2.toFixed(1)} V)
              </text>

              {/* Current Particles */}
              {Array.from({ length: 12 }).map((_, i) => {
                const [cx, cy] = seriesPoint(phase + i / 12);
                return <circle key={i} cx={cx} cy={cy} r="4.2" fill="#FDE68A" stroke="#07080C" strokeWidth="1" />;
              })}
            </g>
          ) : (
            <g>
              {/* Outer Frame */}
              <rect x="64" y="55" width="332" height="140" rx="8" fill="none" stroke="#475569" strokeWidth="3" />
              {/* Inner Branch 1 (x=220) and Branch 2 (x=340) */}
              <line x1="220" y1="55" x2="220" y2="195" stroke="#475569" strokeWidth="3" />
              <line x1="340" y1="55" x2="340" y2="195" stroke="#475569" strokeWidth="3" />
              {/* Hide right edge past x=340 */}
              <rect x="342" y="46" width="66" height="158" fill="#07080C" />

              {/* R1 vertical zigzag */}
              <rect x="206" y="88" width="28" height="74" fill="#07080C" />
              <polyline
                points="220,88 210,96 230,106 210,116 230,126 210,136 230,146 220,154 220,162"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <text x="172" y="120" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
                R₁ = {r1} Ω
              </text>
              <text x="172" y="135" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="600">
                I₁ = {i1.toFixed(2)} A
              </text>

              {/* R2 vertical zigzag */}
              <rect x="326" y="88" width="28" height="74" fill="#07080C" />
              <polyline
                points="340,88 330,96 350,106 330,116 350,126 330,136 350,146 340,154 340,162"
                fill="none"
                stroke="#A78BFA"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <text x="394" y="120" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
                R₂ = {r2} Ω
              </text>
              <text x="394" y="135" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="600">
                I₂ = {i2.toFixed(2)} A
              </text>

              {/* Particles on main trunk & branches */}
              {[0, 0.25, 0.5, 0.75].map((off, idx) => {
                const p = (phase + off) % 1;
                return (
                  <g key={idx}>
                    <circle cx={64 + p * 156} cy={55} r="4.2" fill="#FDE68A" />
                    <circle cx={220 - p * 156} cy={195} r="4.2" fill="#FDE68A" />
                    <circle
                      cx={220}
                      cy={55 + ((phase * (i1 / Math.max(0.1, iTotal)) * 1.4 + off) % 1) * 140}
                      r="3.8"
                      fill="#38BDF8"
                    />
                    <circle
                      cx={340}
                      cy={55 + ((phase * (i2 / Math.max(0.1, iTotal)) * 1.4 + off) % 1) * 140}
                      r="3.8"
                      fill="#C4B5FD"
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Battery Symbol on left wire (x=64) */}
          <rect x="46" y="106" width="36" height="38" fill="#07080C" />
          <line x1="48" y1="118" x2="80" y2="118" stroke="#34D399" strokeWidth="3" />
          <line x1="56" y1="132" x2="72" y2="132" stroke="#F87171" strokeWidth="3.5" />
          <text x="32" y="116" fill="#A7F3D0" fontSize="11" fontWeight="800">+</text>
          <text x="33" y="137" fill="#FCA5A5" fontSize="12" fontWeight="800">−</text>
          <text x="26" y="160" fill="#F2F4F8" fontSize="11" fontWeight="700">{voltage} V</text>

          {/* Bottom current legend */}
          <text x="230" y="230" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="600">
            Corrente total I = {iTotal.toFixed(2)} A · Potência dissipada P = {power.toFixed(1)} W
          </text>
        </svg>

        <div className="space-y-3.5">
          <div className="rounded-xl border border-line bg-surface-2/85 p-3.5 space-y-2.5">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-u`} className="font-semibold uppercase text-text-muted">Tensão (U)</label>
                <output htmlFor={`${uid}-u`} className="font-mono font-bold text-[#A7F3D0]">{voltage} V</output>
              </div>
              <input
                id={`${uid}-u`}
                type="range"
                min={3}
                max={24}
                step={1}
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-naturezas"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-r1`} className="font-semibold uppercase text-text-muted">Resistor R₁</label>
                <output htmlFor={`${uid}-r1`} className="font-mono font-bold text-[#BAE6FD]">{r1} Ω</output>
              </div>
              <input
                id={`${uid}-r1`}
                type="range"
                min={2}
                max={20}
                step={1}
                value={r1}
                onChange={(e) => setR1(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-exatas"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-r2`} className="font-semibold uppercase text-text-muted">Resistor R₂</label>
                <output htmlFor={`${uid}-r2`} className="font-mono font-bold text-[#DDD6FE]">{r2} Ω</output>
              </div>
              <input
                id={`${uid}-r2`}
                type="range"
                min={2}
                max={20}
                step={1}
                value={r2}
                onChange={(e) => setR2(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-humanas"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-2.5 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">R_eq</span>
              <span className="font-mono text-xs font-bold text-text">{req.toFixed(2)} Ω</span>
            </div>
            <div className="rounded-xl border border-outros/30 bg-outros/10 px-2.5 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#FDE68A]">I_total</span>
              <span className="font-mono text-xs font-bold text-text">{iTotal.toFixed(2)} A</span>
            </div>
            <div className="rounded-xl border border-naturezas/30 bg-naturezas/10 px-2.5 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#A7F3D0]">I₁ / I₂</span>
              <span className="font-mono text-[11px] font-bold text-text">
                {i1.toFixed(2)} / {i2.toFixed(2)} A
              </span>
            </div>
            <div className="rounded-xl border border-humanas/30 bg-humanas/10 px-2.5 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#DDD6FE]">U₁ / U₂</span>
              <span className="font-mono text-[11px] font-bold text-text">
                {u1.toFixed(1)} / {u2.toFixed(1)} V
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-deep/80 px-3 py-2 font-mono text-[11px] text-text-soft">
            U = R·I · Potência P = U·I = <strong className="text-[#FDE68A]">{power.toFixed(1)} W</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   3. ÓPTICA GEOMÉTRICA: BANCO ÓPTICO INTERATIVO
   ============================================================================ */

type OpticalDevice = "concavo" | "convexo" | "convergente" | "divergente";

const DEVICE_LABELS: Record<OpticalDevice, string> = {
  concavo: "Espelho Côncavo",
  convexo: "Espelho Convexo",
  convergente: "Lente Convergente",
  divergente: "Lente Divergente",
};

function OpticsBenchLab({ className }: { className: string }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const [device, setDevice] = useState<OpticalDevice>("convergente");
  const [p, setP] = useState<number>(45);
  const [fAbs, setFAbs] = useState<number>(20);

  const isMirror = device === "concavo" || device === "convexo";
  const f = device === "concavo" || device === "convergente" ? fAbs : -fAbs;

  // Gauss: 1/f = 1/p + 1/p' => p' = (p * f) / (p - f)
  const denom = p - f;
  const isInfinity = Math.abs(denom) < 0.01;
  const pPrime = isInfinity ? Infinity : (p * f) / denom;
  const magnification = isInfinity ? Infinity : -pPrime / p;

  const nature = isInfinity ? "Imprópria (∞)" : pPrime > 0 ? "Real" : "Virtual";
  const orientation = isInfinity ? "—" : magnification > 0 ? "Direita" : "Invertida";
  const sizeLabel = isInfinity
    ? "—"
    : Math.abs(Math.abs(magnification) - 1) < 0.06
    ? "Igual"
    : Math.abs(magnification) > 1
    ? "Maior"
    : "Menor";

  // SVG coordinate system: Optical center at x=230, y=135; scale = 2.4 px/cm
  const cx = 230;
  const cy = 135;
  const scale = 2.3;
  const objH = 44;
  const objX = cx - p * scale;
  const objTopY = cy - objH;

  // Image x-position:
  // For lenses: real (p' > 0) is on the right (+p'); virtual (p' < 0) is on the left (+p').
  // For mirrors: real (p' > 0) is on the left (-p'); virtual (p' < 0) is on the right (-p').
  const rawImgX = isInfinity ? cx : isMirror ? cx - pPrime * scale : cx + pPrime * scale;
  const clampedImgX = Math.max(20, Math.min(440, rawImgX));
  const rawImgH = isInfinity ? 0 : objH * magnification;
  const clampedImgTopY = Math.max(18, Math.min(252, cy - rawImgH));

  const fLeftX = cx - fAbs * scale;
  const fRightX = cx + fAbs * scale;
  const cLeftX = cx - 2 * fAbs * scale;
  const cRightX = cx + 2 * fAbs * scale;

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Banco Óptico Interativo"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
            <Eye size={14} aria-hidden="true" />
            Óptica Geométrica &amp; Equação de Gauss
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Banco Óptico: Espelhos Esféricos &amp; Lentes Delgadas
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selecionar instrumento óptico">
          {(Object.keys(DEVICE_LABELS) as OpticalDevice[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setDevice(key)}
              aria-pressed={device === key}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                device === key
                  ? "border-exatas/60 bg-exatas/20 text-[#BAE6FD]"
                  : "border-line bg-surface-2 text-text-muted hover:text-text"
              }`}
            >
              {DEVICE_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.22fr)_minmax(16rem,0.78fr)]">
        <svg
          viewBox="0 0 460 270"
          className="h-auto w-full rounded-xl border border-line bg-deep"
          role="img"
          aria-label={`Diagrama de raios notáveis para ${DEVICE_LABELS[device]} com objeto a ${p} centímetros e foco de ${fAbs} centímetros`}
        >
          {/* Principal Axis */}
          <line x1="12" y1={cy} x2="448" y2={cy} stroke="#475569" strokeWidth="1.2" strokeDasharray="5 4" />

          {/* Focal & Center Points */}
          {[
            [fLeftX, isMirror ? "F" : "F"],
            [fRightX, isMirror ? "F'" : "F'"],
            [cLeftX, isMirror ? "C" : "2F"],
            [cRightX, isMirror ? "C'" : "2F'"],
          ].map(([x, lbl], idx) => {
            const nx = Number(x);
            if (nx < 16 || nx > 444) return null;
            return (
              <g key={idx}>
                <circle cx={nx} cy={cy} r="3" fill="#FDE68A" />
                <text x={nx} y={cy + 15} textAnchor="middle" fill="#8A93A6" fontSize="10" fontWeight="700">
                  {lbl}
                </text>
              </g>
            );
          })}

          {/* Optical Element (Mirror or Lens) */}
          {device === "concavo" && (
            <path d={`M ${cx - 10} 36 Q ${cx + 12} ${cy} ${cx - 10} 234`} fill="none" stroke="#38BDF8" strokeWidth="4" />
          )}
          {device === "convexo" && (
            <path d={`M ${cx + 10} 36 Q ${cx - 12} ${cy} ${cx + 10} 234`} fill="none" stroke="#38BDF8" strokeWidth="4" />
          )}
          {device === "convergente" && (
            <path
              d={`M ${cx} 34 Q ${cx + 16} ${cy} ${cx} 236 Q ${cx - 16} ${cy} ${cx} 34 Z`}
              fill="rgba(56,189,248,0.18)"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
          )}
          {device === "divergente" && (
            <path
              d={`M ${cx - 12} 34 L ${cx + 12} 34 Q ${cx + 2} ${cy} ${cx + 12} 236 L ${cx - 12} 236 Q ${cx - 2} ${cy} ${cx - 12} 34 Z`}
              fill="rgba(56,189,248,0.18)"
              stroke="#38BDF8"
              strokeWidth="2.2"
            />
          )}

          {/* Notable Ray 1: Parallel to axis -> through focus */}
          <line x1={objX} y1={objTopY} x2={cx} y2={objTopY} stroke="#F59E0B" strokeWidth="1.8" />
          {!isInfinity ? (
            <>
              <line
                x1={cx}
                y1={objTopY}
                x2={clampedImgX}
                y2={clampedImgTopY}
                stroke="#F59E0B"
                strokeWidth="1.8"
                strokeDasharray={pPrime < 0 ? "5 4" : undefined}
              />
              {/* Ray 2: Through optical center / vertex */}
              <line x1={objX} y1={objTopY} x2={cx} y2={cy} stroke="#34D399" strokeWidth="1.6" />
              <line
                x1={cx}
                y1={cy}
                x2={clampedImgX}
                y2={clampedImgTopY}
                stroke="#34D399"
                strokeWidth="1.6"
                strokeDasharray={pPrime < 0 ? "5 4" : undefined}
              />
            </>
          ) : (
            <text x="230" y="250" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">
              Objeto sobre o foco (p = f): raios emergem paralelos — Imagem imprópria (no infinito)
            </text>
          )}

          {/* Object Arrow */}
          <g>
            <line x1={objX} y1={cy} x2={objX} y2={objTopY} stroke="#A7F3D0" strokeWidth="3.2" />
            <polygon points={`${objX},${objTopY - 4} ${objX - 5},${objTopY + 6} ${objX + 5},${objTopY + 6}`} fill="#A7F3D0" />
            <text x={objX} y={objTopY - 10} textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
              Objeto
            </text>
          </g>

          {/* Image Arrow */}
          {!isInfinity && (
            <g>
              <line
                x1={clampedImgX}
                y1={cy}
                x2={clampedImgX}
                y2={clampedImgTopY}
                stroke="#C4B5FD"
                strokeWidth="3.2"
                strokeDasharray={pPrime < 0 ? "5 3" : undefined}
              />
              <circle cx={clampedImgX} cy={clampedImgTopY} r="4" fill="#C4B5FD" />
              <text
                x={clampedImgX}
                y={clampedImgTopY + (clampedImgTopY < cy ? -10 : 16)}
                textAnchor="middle"
                fill="#DDD6FE"
                fontSize="10.5"
                fontWeight="700"
              >
                Imagem ({nature})
              </text>
            </g>
          )}
        </svg>

        <div className="space-y-3.5">
          <div className="rounded-xl border border-line bg-surface-2/85 p-3.5 space-y-3">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-p`} className="font-semibold uppercase text-text-muted">Distância do objeto (p)</label>
                <output htmlFor={`${uid}-p`} className="font-mono font-bold text-[#A7F3D0]">{p} cm</output>
              </div>
              <input
                id={`${uid}-p`}
                type="range"
                min={5}
                max={80}
                step={1}
                value={p}
                onChange={(e) => setP(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-naturezas"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-f`} className="font-semibold uppercase text-text-muted">Distância focal (|f|)</label>
                <output htmlFor={`${uid}-f`} className="font-mono font-bold text-[#FDE68A]">
                  f = {f > 0 ? `+${f}` : f} cm
                </output>
              </div>
              <input
                id={`${uid}-f`}
                type="range"
                min={10}
                max={35}
                step={1}
                value={fAbs}
                onChange={(e) => setFAbs(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-outros"
              />
            </div>
          </div>

          {/* Automatic Image Classification */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-humanas/30 bg-humanas/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#DDD6FE]">Natureza</span>
              <span className="text-xs font-bold text-text">{nature}</span>
            </div>
            <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">Orientação</span>
              <span className="text-xs font-bold text-text">{orientation}</span>
            </div>
            <div className="rounded-xl border border-outros/30 bg-outros/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#FDE68A]">Tamanho</span>
              <span className="text-xs font-bold text-text">{sizeLabel}</span>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-deep/80 p-3 font-mono text-[11px] leading-relaxed text-text-soft space-y-1">
            <div>Equação de Gauss: 1/f = 1/p + 1/p&apos;</div>
            <div className="text-[#BAE6FD]">
              p&apos; = {isInfinity ? "∞" : `${pPrime.toFixed(1)} cm`} · Aumento A ={" "}
              {isInfinity ? "∞" : `${magnification.toFixed(2)}×`}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   4. ONDULATÓRIA: SIMULADOR DE ONDAS
   ============================================================================ */

function WaveSimulatorLab({ className }: { className: string }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [freq, setFreq] = useState<number>(1.5);
  const [wavelength, setWavelength] = useState<number>(3.0);
  const [amplitude, setAmplitude] = useState<number>(1.8);
  const [playing, setPlaying] = useState<boolean>(true);
  const [time, setTime] = useState<number>(0);

  const velocity = wavelength * freq;
  const period = 1 / freq;

  useEffect(() => {
    if (!playing || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((prev) => prev + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reducedMotion]);

  // SVG mapping: x from 0 to 12m across [36..436], y center at 125
  const xMin = 36;
  const xMax = 436;
  const spanM = 12;
  const pxPerM = (xMax - xMin) / spanM;
  const cy = 125;
  const pxPerAmp = 26;

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    const samples = 140;
    for (let i = 0; i <= samples; i++) {
      const xm = (i / samples) * spanM;
      const yVal = amplitude * Math.sin(2 * Math.PI * (xm / wavelength - freq * time));
      const sx = xMin + xm * pxPerM;
      const sy = cy - yVal * pxPerAmp;
      pts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [amplitude, wavelength, freq, time, pxPerM]);

  // Find first crest and trough in view for clear labels
  const phaseShift = ((freq * time) % 1 + 1) % 1;
  const firstCrestM = ((0.25 + phaseShift) % 1) * wavelength;
  const secondCrestM = firstCrestM + wavelength;
  const firstTroughM = ((0.75 + phaseShift) % 1) * wavelength;

  const crest1X = xMin + firstCrestM * pxPerM;
  const crest2X = xMin + secondCrestM * pxPerM;
  const troughX = xMin + firstTroughM * pxPerM;
  const crestY = cy - amplitude * pxPerAmp;
  const troughY = cy + amplitude * pxPerAmp;

  // Transverse oscillating particle fixed at x = 6m
  const particleM = 6;
  const particleY = cy - amplitude * Math.sin(2 * Math.PI * (particleM / wavelength - freq * time)) * pxPerAmp;

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Simulador de Ondas"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
            <Activity size={14} aria-hidden="true" />
            Ondulatória &amp; Equação Fundamental
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Simulador Interativo de Ondas Harmônicas
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          disabled={reducedMotion}
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-2 px-3 py-1.5 text-xs font-semibold text-text-soft hover:text-text focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-50"
        >
          {playing && !reducedMotion ? <Pause size={13} /> : <Play size={13} />}
          {reducedMotion ? "Estático" : playing ? "Pausar onda" : "Animar onda"}
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)]">
        <svg
          viewBox="0 0 460 250"
          className="h-auto w-full rounded-xl border border-line bg-deep"
          role="img"
          aria-label={`Onda senoidal com frequência ${freq} hertz, comprimento de onda ${wavelength} metros e amplitude ${amplitude} metros`}
        >
          {/* Equilibrium Line */}
          <line x1={xMin} y1={cy} x2={xMax} y2={cy} stroke="#475569" strokeWidth="1.2" strokeDasharray="5 4" />
          <line x1={xMin} y1="24" x2={xMin} y2="226" stroke="#475569" strokeWidth="1.2" />

          {/* Wavelength λ bracket between two consecutive crests */}
          {crest2X <= xMax && (
            <g>
              <line x1={crest1X} y1={crestY - 12} x2={crest2X} y2={crestY - 12} stroke="#FDE68A" strokeWidth="1.8" />
              <line x1={crest1X} y1={crestY - 16} x2={crest1X} y2={crestY - 4} stroke="#FDE68A" strokeWidth="1.4" />
              <line x1={crest2X} y1={crestY - 16} x2={crest2X} y2={crestY - 4} stroke="#FDE68A" strokeWidth="1.4" />
              <text
                x={(crest1X + crest2X) / 2}
                y={crestY - 18}
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="11"
                fontWeight="700"
              >
                λ = {wavelength.toFixed(1)} m
              </text>
            </g>
          )}

          {/* Amplitude A vertical marker */}
          <line x1={crest1X} y1={cy} x2={crest1X} y2={crestY} stroke="#34D399" strokeWidth="1.6" strokeDasharray="3 3" />
          <text x={crest1X + 6} y={(cy + crestY) / 2 + 3} fill="#A7F3D0" fontSize="10" fontWeight="700">
            A
          </text>

          {/* Sine Wave */}
          <path d={wavePath} fill="none" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />

          {/* Crest & Trough dots */}
          <circle cx={crest1X} cy={crestY} r="4.2" fill="#FDE68A" />
          <text x={crest1X} y={crestY + 15} textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontWeight="700">
            Crista
          </text>

          {troughX >= xMin && troughX <= xMax && (
            <>
              <circle cx={troughX} cy={troughY} r="4.2" fill="#C4B5FD" />
              <text x={troughX} y={troughY + 14} textAnchor="middle" fill="#DDD6FE" fontSize="9.5" fontWeight="700">
                Vale
              </text>
            </>
          )}

          {/* Transverse oscillating marker at x=6m */}
          <line x1={xMin + particleM * pxPerM} y1={cy - 80} x2={xMin + particleM * pxPerM} y2={cy + 80} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
          <circle cx={xMin + particleM * pxPerM} cy={particleY} r="5.5" fill="#F2F4F8" stroke="#10B981" strokeWidth="2.2" />

          <text x="236" y="240" textAnchor="middle" fill="#8A93A6" fontSize="10">
            O ponto branco oscila apenas na vertical (onda transversal), enquanto a energia propaga-se na horizontal.
          </text>
        </svg>

        <div className="space-y-3.5">
          <div className="rounded-xl border border-line bg-surface-2/85 p-3.5 space-y-2.5">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-f`} className="font-semibold uppercase text-text-muted">Frequência (f)</label>
                <output htmlFor={`${uid}-f`} className="font-mono font-bold text-[#BAE6FD]">{freq.toFixed(1)} Hz</output>
              </div>
              <input
                id={`${uid}-f`}
                type="range"
                min={0.5}
                max={4.0}
                step={0.1}
                value={freq}
                onChange={(e) => setFreq(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-exatas"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-l`} className="font-semibold uppercase text-text-muted">Comprimento (λ)</label>
                <output htmlFor={`${uid}-l`} className="font-mono font-bold text-[#FDE68A]">{wavelength.toFixed(1)} m</output>
              </div>
              <input
                id={`${uid}-l`}
                type="range"
                min={1.5}
                max={6.0}
                step={0.1}
                value={wavelength}
                onChange={(e) => setWavelength(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-outros"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor={`${uid}-a`} className="font-semibold uppercase text-text-muted">Amplitude (A)</label>
                <output htmlFor={`${uid}-a`} className="font-mono font-bold text-[#A7F3D0]">{amplitude.toFixed(1)} m</output>
              </div>
              <input
                id={`${uid}-a`}
                type="range"
                min={0.5}
                max={2.6}
                step={0.1}
                value={amplitude}
                onChange={(e) => setAmplitude(Number(e.target.value))}
                className="mt-1 h-7 w-full cursor-pointer accent-naturezas"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-3 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">Velocidade (v = λ·f)</span>
              <span className="font-mono text-sm font-bold text-text">{velocity.toFixed(2)} m/s</span>
            </div>
            <div className="rounded-xl border border-humanas/30 bg-humanas/10 px-3 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#DDD6FE]">Período (T = 1/f)</span>
              <span className="font-mono text-sm font-bold text-text">{period.toFixed(2)} s</span>
            </div>
          </div>

          <p className="rounded-xl border border-line bg-deep/80 px-3.5 py-2.5 text-xs leading-relaxed text-text-soft">
            A velocidade <strong className="font-mono text-text">v = λ·f</strong> depende do meio; aumentar a amplitude <strong className="font-mono text-[#A7F3D0]">A</strong> aumenta a energia transportada sem alterar a velocidade de propagação.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   EXPORT PRINCIPAL
   ============================================================================ */

export function PhysicsVisual({ slug, className = "" }: PhysicsVisualProps): ReactNode {
  if (slug === "cinematica") {
    return <ProjectileLab className={className} />;
  }
  if (slug === "circuitos-eletricos") {
    return <CircuitsLab className={className} />;
  }
  if (slug === "optica-geometrica") {
    return <OpticsBenchLab className={className} />;
  }
  if (slug === "ondulatoria") {
    return <WaveSimulatorLab className={className} />;
  }
  return null;
}
