"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import {
  Activity,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Sparkles,
  Zap,
} from "lucide-react";

type InlineVisualProps = {
  className?: string;
};

/* ============================================================================
   UTILITÁRIOS COMPARTILHADOS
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

function fmtPt(value: number, decimals = 2): string {
  const cleaned = Math.abs(value) < 1e-9 ? 0 : value;
  return cleaned.toFixed(decimals).replace(".", ",");
}

/* ============================================================================
   1. EFEITO FOTOELÉTRICO (E_cin = h·ν − φ)
   ============================================================================ */

type MetalKey = "cesio" | "sodio" | "zinco";

interface MetalSpec {
  id: MetalKey;
  name: string;
  symbol: string;
  phiEv: number;
  plateColor: string;
  plateEdge: string;
}

const METALS: Record<MetalKey, MetalSpec> = {
  cesio: {
    id: "cesio",
    name: "Césio",
    symbol: "Cs",
    phiEv: 2.1,
    plateColor: "#3B4254",
    plateEdge: "#94A3B8",
  },
  sodio: {
    id: "sodio",
    name: "Sódio",
    symbol: "Na",
    phiEv: 2.3,
    plateColor: "#374151",
    plateEdge: "#CBD5E1",
  },
  zinco: {
    id: "zinco",
    name: "Zinco",
    symbol: "Zn",
    phiEv: 4.3,
    plateColor: "#2E3646",
    plateEdge: "#7DD3FC",
  },
};

const PHOTO_PRESETS: Array<{ label: string; nm: number }> = [
  { label: "700 nm · Vermelho", nm: 700 },
  { label: "530 nm · Verde", nm: 530 },
  { label: "440 nm · Azul", nm: 440 },
  { label: "240 nm · UV", nm: 240 },
];

const HC_EV_NM = 1239.84;

function wavelengthToSpectrum(nm: number): {
  color: string;
  glow: string;
  bandName: string;
  isUv: boolean;
} {
  if (nm < 380) {
    return {
      color: "#A855F7",
      glow: "rgba(168, 85, 247, 0.45)",
      bandName: "Ultravioleta (UV)",
      isUv: true,
    };
  }
  if (nm < 430) {
    return {
      color: "#8B5CF6",
      glow: "rgba(139, 92, 246, 0.45)",
      bandName: "Violeta",
      isUv: false,
    };
  }
  if (nm < 475) {
    return {
      color: "#38BDF8",
      glow: "rgba(56, 189, 248, 0.45)",
      bandName: "Azul",
      isUv: false,
    };
  }
  if (nm < 505) {
    return {
      color: "#06B6D4",
      glow: "rgba(6, 182, 212, 0.42)",
      bandName: "Ciano",
      isUv: false,
    };
  }
  if (nm < 560) {
    return {
      color: "#22C55E",
      glow: "rgba(34, 197, 94, 0.42)",
      bandName: "Verde",
      isUv: false,
    };
  }
  if (nm < 590) {
    return {
      color: "#EAB308",
      glow: "rgba(234, 179, 8, 0.42)",
      bandName: "Amarelo",
      isUv: false,
    };
  }
  if (nm < 625) {
    return {
      color: "#F97316",
      glow: "rgba(249, 115, 22, 0.42)",
      bandName: "Laranja",
      isUv: false,
    };
  }
  return {
    color: "#EF4444",
    glow: "rgba(239, 68, 68, 0.42)",
    bandName: "Vermelho",
    isUv: false,
  };
}

export function PhotoelectricEffectInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [metalKey, setMetalKey] = useState<MetalKey>("sodio");
  const [wavelengthNm, setWavelengthNm] = useState<number>(440);
  const [playing, setPlaying] = useState<boolean>(true);
  const [clock, setClock] = useState<number>(0.42);

  useEffect(() => {
    if (reducedMotion) {
      setPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setClock((prev) => (prev + dt * 0.55) % 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const metal = METALS[metalKey];
  const photonEnergyEv = HC_EV_NM / wavelengthNm;
  const freq14Hz = 2997.92 / wavelengthNm; // em 10^14 Hz
  const cutoffNm = HC_EV_NM / metal.phiEv;
  const isEmitting = photonEnergyEv > metal.phiEv + 1e-6;
  const kineticEv = isEmitting ? photonEnergyEv - metal.phiEv : 0;
  const spectrum = wavelengthToSpectrum(wavelengthNm);

  // Velocidade relativa dos elétrons ejetados: v proporcional a sqrt(E_cin)
  const electronSpeed = isEmitting ? 0.45 + Math.sqrt(kineticEv) * 0.62 : 0;

  // Slider vai de 0 (700 nm, baixa energia) até 460 (240 nm, alta energia UV)
  const sliderVal = 700 - wavelengthNm;

  // Trajetória dos 4 fótons do emissor de luz até a placa metálica
  const lampX = 76;
  const lampY = 56;
  const plateHitX = 216;
  const photonOffsetsY = [-28, -9, 10, 29];

  // Barras de energia para comparação visual (escala até 5,5 eV)
  const maxBarEv = 5.5;
  const phiBarPct = Math.min(100, (metal.phiEv / maxBarEv) * 100);
  const photonBarPct = Math.min(100, (photonEnergyEv / maxBarEv) * 100);

  return (
    <section
      className={`my-6 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 ${className}`}
      aria-label="Laboratório interativo do Efeito Fotoelétrico"
    >
      {/* Cabeçalho */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
            <Zap size={14} aria-hidden="true" />
            Física Moderna · Efeito Fotoelétrico
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Equação de Einstein: E<sub>cin</sub> = h·ν − φ
          </h3>
          <p className="mt-0.5 text-xs text-text-soft">
            Teste diferentes metais e comprimentos de onda para ver quando os fótons arrancam elétrons da placa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text transition-colors hover:border-line-strong focus-visible:shadow-focus"
        >
          {playing ? (
            <>
              <Pause size={14} aria-hidden="true" />
              Pausar
            </>
          ) : (
            <>
              <Play size={14} aria-hidden="true" />
              Animar
            </>
          )}
        </button>
      </div>

      {/* Seleção de Metal + Controles de Luz */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted">
            1. Escolha a placa metálica (função trabalho φ)
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Seleção de metal">
            {(Object.keys(METALS) as MetalKey[]).map((key) => {
              const item = METALS[key];
              const active = key === metalKey;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMetalKey(key)}
                  aria-pressed={active}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:shadow-focus ${
                    active
                      ? "border-[#10B981]/60 bg-[#10B981]/15 text-[#A7F3D0]"
                      : "border-line bg-surface text-text-soft hover:border-line-strong hover:text-text"
                  }`}
                >
                  {item.name} (φ = {fmtPt(item.phiEv, 1)} eV)
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-text-muted">
            Limite do {metal.name}: precisa de luz com λ &lt; {Math.round(cutoffNm)} nm.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${uid}-wl`}
              className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted"
            >
              2. Comprimento de onda (λ) e frequência (ν)
            </label>
            <span
              className="rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: `${spectrum.color}22`,
                color: spectrum.color,
                border: `1px solid ${spectrum.color}55`,
              }}
            >
              {wavelengthNm} nm · {spectrum.bandName}
            </span>
          </div>

          <input
            id={`${uid}-wl`}
            type="range"
            min={0}
            max={460}
            step={5}
            value={sliderVal}
            onChange={(e) => setWavelengthNm(700 - Number(e.target.value))}
            aria-valuetext={`${wavelengthNm} nanômetros, ${spectrum.bandName}, energia do fóton ${fmtPt(photonEnergyEv, 2)} elétron-volts`}
            className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#10B981] focus-visible:shadow-focus"
          />

          {/* Faixa espectral visual */}
          <div
            className="mt-1.5 h-2 w-full rounded-full opacity-90"
            style={{
              background:
                "linear-gradient(90deg, #EF4444 0%, #F97316 18%, #EAB308 28%, #22C55E 39%, #06B6D4 50%, #38BDF8 58%, #8B5CF6 70%, #A855F7 100%)",
            }}
            aria-hidden="true"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted tabular-nums">
            <span>700 nm (Vermelho · baixa f)</span>
            <span>240 nm (UV · alta f)</span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {PHOTO_PRESETS.map((preset) => (
              <button
                key={preset.nm}
                type="button"
                onClick={() => setWavelengthNm(preset.nm)}
                className={`rounded-md border px-2 py-0.5 text-[11px] transition-colors focus-visible:shadow-focus ${
                  wavelengthNm === preset.nm
                    ? "border-line-ui bg-surface-3 text-text"
                    : "border-line bg-surface text-text-soft hover:border-line-strong hover:text-text"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ilustração SVG Principal */}
      <div className="overflow-hidden rounded-xl border border-line bg-[#0B0D12]">
        <svg
          viewBox="0 0 640 272"
          className="block h-auto w-full"
          role="img"
          aria-label={`Simulação do efeito fotoelétrico com placa de ${metal.name} (função trabalho ${fmtPt(metal.phiEv, 1)} eV) iluminada por luz de ${wavelengthNm} nm (${fmtPt(photonEnergyEv, 2)} eV). ${
            isEmitting
              ? `Elétrons estão sendo ejetados com energia cinética máxima de ${fmtPt(kineticEv, 2)} eV.`
              : "Nenhum elétron é emitido porque a energia do fóton é menor ou igual à função trabalho."
          }`}
        >
          <defs>
            <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor={spectrum.color} stopOpacity="0.45" />
              <stop offset="100%" stopColor={spectrum.color} stopOpacity="0.09" />
            </linearGradient>
            <radialGradient id={`${uid}-impact`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={spectrum.color} stopOpacity="0.7" />
              <stop offset="100%" stopColor={spectrum.color} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-tube`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#0F172A" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#1E293B" stopOpacity="0.36" />
            </linearGradient>
          </defs>

          {/* Câmara de vácuo (ampola de vidro) */}
          <rect
            x="176"
            y="42"
            width="430"
            height="174"
            rx="28"
            fill={`url(#${uid}-tube)`}
            stroke="#334155"
            strokeWidth="1.5"
          />
          <text
            x="390"
            y="62"
            textAnchor="middle"
            fill="#8A93A6"
            fontSize="10.5"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            CÂMARA A VÁCUO (FOTOCÉLULA)
          </text>

          {/* Cone de luz incidindo na placa */}
          <polygon
            points={`${lampX + 18},${lampY - 8} ${plateHitX},${84} ${plateHitX},${176} ${lampX + 6},${lampY + 14}`}
            fill={`url(#${uid}-beam)`}
          />

          {/* Lanterna / Fonte de luz */}
          <g transform={`translate(${lampX}, ${lampY}) rotate(27)`}>
            <rect
              x="-34"
              y="-15"
              width="46"
              height="30"
              rx="6"
              fill="#1E232E"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <rect
              x="12"
              y="-12"
              width="8"
              height="24"
              rx="2"
              fill={spectrum.color}
            />
            <text
              x="-12"
              y="4"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="10"
              fontWeight="700"
            >
              h·ν
            </text>
          </g>
          <text
            x="66"
            y="28"
            textAnchor="middle"
            fill={spectrum.color}
            fontSize="11"
            fontWeight="700"
          >
            {spectrum.isUv ? "FEIXE UV" : `LUZ ${spectrum.bandName.toUpperCase()}`}
          </text>

          {/* Placa Metálica Emissora (Cátodo) */}
          <rect
            x="212"
            y="78"
            width="24"
            height="104"
            rx="4"
            fill={metal.plateColor}
            stroke={metal.plateEdge}
            strokeWidth="2"
          />
          <text
            x="224"
            y="128"
            textAnchor="middle"
            fill="#F2F4F8"
            fontSize="12"
            fontWeight="700"
          >
            {metal.symbol}
          </text>
          <text
            x="224"
            y="142"
            textAnchor="middle"
            fill="#A7AFBF"
            fontSize="9"
          >
            Cátodo
          </text>

          {/* Barreira visual da função trabalho φ */}
          <line
            x1="244"
            y1="78"
            x2="244"
            y2="182"
            stroke={isEmitting ? "#10B981" : "#F87171"}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.8"
          />
          <text
            x="252"
            y="88"
            fill={isEmitting ? "#A7F3D0" : "#FCA5A5"}
            fontSize="10"
            fontWeight="600"
          >
            φ = {fmtPt(metal.phiEv, 1)} eV
          </text>

          {/* Placa Coletora (Ânodo) */}
          <rect
            x="558"
            y="82"
            width="16"
            height="96"
            rx="4"
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth="1.8"
          />
          <text
            x="566"
            y="134"
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize="12"
            fontWeight="700"
          >
            +
          </text>
          <text
            x="566"
            y="194"
            textAnchor="middle"
            fill="#8A93A6"
            fontSize="9.5"
          >
            Coletor
          </text>

          {/* Fótons animados viajando da fonte até a placa */}
          {photonOffsetsY.map((dy, i) => {
            const p = (clock * 1.05 + i * 0.25) % 1;
            const startX = lampX + 18;
            const startY = lampY + 4 + dy * 0.16;
            const targetX = plateHitX - 3;
            const targetY = 130 + dy;
            const cx = startX + (targetX - startX) * p;
            const cy = startY + (targetY - startY) * p;
            const angleRad = Math.atan2(targetY - startY, targetX - startX);
            const angleDeg = (angleRad * 180) / Math.PI;

            // Pequeno pacote ondulatório senoidal
            const wavePath =
              "M -14 0 Q -10.5 -5 -7 0 T 0 0 T 7 0 T 14 0";

            return (
              <g key={i}>
                <g transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`}>
                  <path
                    d={wavePath}
                    fill="none"
                    stroke={spectrum.color}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <polygon points="15,0 10,-3.5 10,3.5" fill={spectrum.color} />
                </g>

                {/* Quando hν <= φ: fóton rebate/dissipa sem ejetar elétron */}
                {!isEmitting && p > 0.72 && (
                  <g opacity={(1 - (p - 0.72) / 0.28) * 0.85}>
                    <circle
                      cx={targetX - (p - 0.72) * 55}
                      cy={targetY + (i % 2 === 0 ? -1 : 1) * (p - 0.72) * 35}
                      r={3.5}
                      fill="none"
                      stroke="#F87171"
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                    />
                  </g>
                )}
              </g>
            );
          })}

          {/* Brilho de impacto na placa */}
          <circle
            cx="216"
            cy="130"
            r="34"
            fill={`url(#${uid}-impact)`}
            opacity={isEmitting ? 0.85 : 0.4}
          />

          {/* Elétrons: ejetados se hν > φ, ou presos vibrando na placa se hν <= φ */}
          {isEmitting
            ? [0, 1, 2, 3, 4].map((idx) => {
                const phase = (clock * electronSpeed + idx * 0.2) % 1;
                const ex = 240 + phase * (554 - 240);
                const baseY = 98 + idx * 16;
                const ey = baseY + Math.sin(phase * Math.PI * 2 + idx) * 2.5;
                const tailLen = Math.min(34, 10 + kineticEv * 9);
                return (
                  <g key={idx}>
                    <line
                      x1={Math.max(238, ex - tailLen)}
                      y1={ey}
                      x2={ex - 6}
                      y2={ey}
                      stroke="#38BDF8"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      opacity="0.55"
                    />
                    <circle
                      cx={ex}
                      cy={ey}
                      r="7"
                      fill="#0EA5E9"
                      stroke="#BAE6FD"
                      strokeWidth="1.5"
                    />
                    <text
                      x={ex}
                      y={ey + 3}
                      textAnchor="middle"
                      fill="#0B0D12"
                      fontSize="8.5"
                      fontWeight="800"
                    >
                      e⁻
                    </text>
                  </g>
                );
              })
            : [0, 1, 2, 3].map((idx) => {
                const jitterX = Math.sin(clock * 14 + idx * 1.7) * 2.2;
                const ey = 96 + idx * 22;
                return (
                  <g key={idx}>
                    <circle
                      cx={224 + jitterX}
                      cy={ey}
                      r="6"
                      fill="#1E293B"
                      stroke="#F87171"
                      strokeWidth="1.4"
                    />
                    <text
                      x={224 + jitterX}
                      y={ey + 2.8}
                      textAnchor="middle"
                      fill="#FCA5A5"
                      fontSize="7.5"
                      fontWeight="700"
                    >
                      e⁻
                    </text>
                  </g>
                );
              })}

          {/* Banner central de status dentro da câmara quando bloqueado */}
          {!isEmitting && (
            <g>
              <rect
                x="286"
                y="108"
                width="244"
                height="48"
                rx="10"
                fill="#171B24"
                stroke="#F87171"
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
              <text
                x="408"
                y="128"
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize="11.5"
                fontWeight="700"
              >
                ZERO EMISSÃO (h·ν ≤ φ)
              </text>
              <text
                x="408"
                y="145"
                textAnchor="middle"
                fill="#A7AFBF"
                fontSize="10"
              >
                {fmtPt(photonEnergyEv, 2)} eV não vence a barreira de {fmtPt(metal.phiEv, 1)} eV
              </text>
            </g>
          )}

          {/* Circuito externo + Microamperímetro na parte inferior */}
          <path
            d="M 224 182 L 224 244 L 352 244 M 436 244 L 566 244 L 566 178"
            fill="none"
            stroke={isEmitting ? "#10B981" : "#3A4152"}
            strokeWidth="2"
          />
          <rect
            x="352"
            y="224"
            width="84"
            height="36"
            rx="8"
            fill="#12151C"
            stroke={isEmitting ? "#10B981" : "#3A4152"}
            strokeWidth="1.5"
          />
          <text
            x="394"
            y="239"
            textAnchor="middle"
            fill={isEmitting ? "#A7F3D0" : "#8A93A6"}
            fontSize="10"
            fontWeight="700"
          >
            {isEmitting ? "CORRENTE ON" : "0,0 µA"}
          </text>
          <text
            x="394"
            y="252"
            textAnchor="middle"
            fill="#8A93A6"
            fontSize="9"
          >
            Amperímetro
          </text>

          {/* Legenda de velocidade quando emitindo */}
          {isEmitting && (
            <text
              x="404"
              y="198"
              textAnchor="middle"
              fill="#BAE6FD"
              fontSize="10.5"
              fontWeight="600"
            >
              e⁻ ejetados com E_cin = {fmtPt(kineticEv, 2)} eV →
            </text>
          )}
        </svg>
      </div>

      {/* Painel de Leituras + Barra de Balanço Energético */}
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="text-[11px] text-text-muted">Frequência (ν)</div>
          <div className="mt-0.5 text-sm font-semibold text-text tabular-nums">
            {fmtPt(freq14Hz, 2)} × 10¹⁴ Hz
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="text-[11px] text-text-muted">Energia do fóton (h·ν)</div>
          <div
            className="mt-0.5 text-sm font-semibold tabular-nums"
            style={{ color: spectrum.color }}
          >
            {fmtPt(photonEnergyEv, 2)} eV
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="text-[11px] text-text-muted">Função trabalho (φ)</div>
          <div className="mt-0.5 text-sm font-semibold text-[#FDE68A] tabular-nums">
            {fmtPt(metal.phiEv, 1)} eV
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="text-[11px] text-text-muted">E_cinética máxima</div>
          <div
            className={`mt-0.5 text-sm font-semibold tabular-nums ${
              isEmitting ? "text-[#A7F3D0]" : "text-danger"
            }`}
          >
            {isEmitting ? `${fmtPt(kineticEv, 2)} eV` : "0,00 eV (bloqueado)"}
          </div>
        </div>
      </div>

      {/* Comparação visual hν vs φ */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2 p-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-text-soft">
          <span>Balanço energético de 1 fóton</span>
          <span className="tabular-nums">
            {fmtPt(photonEnergyEv, 2)} eV {isEmitting ? ">" : "≤"} {fmtPt(metal.phiEv, 1)} eV
          </span>
        </div>
        <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-[#0B0D12]">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${photonBarPct}%`,
              backgroundColor: isEmitting ? "#10B981" : "#F87171",
            }}
          />
          <div
            className="absolute bottom-0 top-0 w-0.5 bg-[#FDE68A]"
            style={{ left: `${phiBarPct}%` }}
            title={`Função trabalho φ = ${fmtPt(metal.phiEv, 1)} eV`}
          />
        </div>
        <p
          className={`mt-2.5 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
            isEmitting
              ? "border-[#10B981]/35 bg-[#10B981]/10 text-[#D1FAE5]"
              : "border-danger/35 bg-danger/10 text-[#FECACA]"
          }`}
        >
          {isEmitting ? (
            <>
              <strong>Emissão ativa!</strong> Cada fóton entrega{" "}
              <strong className="tabular-nums">{fmtPt(photonEnergyEv, 2)} eV</strong>. O {metal.name}{" "}
              retém <strong className="tabular-nums">{fmtPt(metal.phiEv, 1)} eV</strong> para liberar o
              elétron e os{" "}
              <strong className="tabular-nums">{fmtPt(kineticEv, 2)} eV</strong> restantes viram
              velocidade (E<sub>cin</sub>). Diminua ainda mais λ para acelerar os elétrons!
            </>
          ) : (
            <>
              <strong>Por que nenhum elétron sai?</strong> Cada fóton tem apenas{" "}
              <strong className="tabular-nums">{fmtPt(photonEnergyEv, 2)} eV</strong>, menos que a
              barreira φ = <strong className="tabular-nums">{fmtPt(metal.phiEv, 1)} eV</strong> do{" "}
              {metal.name}. Mesmo aumentando o brilho (intensidade = mais fótons), um fóton fraco não
              arranca elétron sozinho — só aumentando a <strong>frequência (ν)</strong> a luz destrava
              a emissão!
            </>
          )}
        </p>
      </div>
    </section>
  );
}

/* ============================================================================
   2. PLANO INCLINADO E DECOMPOSIÇÃO DE FORÇAS (LEIS DE NEWTON)
   ============================================================================ */

export function NewtonInclinedPlaneInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [angleDeg, setAngleDeg] = useState<number>(30);
  const [massKg, setMassKg] = useState<number>(4);
  const [mu, setMu] = useState<number>(0.25);
  const [playing, setPlaying] = useState<boolean>(true);
  const [slidePhase, setSlidePhase] = useState<number>(0);

  useEffect(() => {
    if (reducedMotion) {
      setPlaying(false);
    }
  }, [reducedMotion]);

  // Física rigorosa (g = 10 m/s², padrão ENEM/UFPR/FUVEST)
  const g = 10;
  const rad = (angleDeg * Math.PI) / 180;
  const sinT = Math.sin(rad);
  const cosT = Math.cos(rad);

  const P = massKg * g;
  const Px = P * sinT;
  const Py = P * cosT;
  const N = Py;
  const fatMax = mu * N;

  const isSliding = Px > fatMax + 1e-6;
  const Fat = isSliding ? fatMax : Px;
  const Fres = isSliding ? Px - Fat : 0;
  const accel = Fres / massKg;

  useEffect(() => {
    if (!playing || !isSliding) {
      setSlidePhase(0);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Velocidade visual suave proporcional a sqrt(a)
      const rate = 0.22 + Math.sqrt(accel) * 0.14;
      setSlidePhase((prev) => (prev + dt * rate) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, isSliding, accel]);

  // Geometria SVG (viewBox 640 x 340): rampa desce da esquerda para a direita
  const baseRightX = 492;
  const groundY = 248;
  const rampLen = 248;

  const topX = baseRightX - rampLen * cosT;
  const topY = groundY - rampLen * sinT;

  // Vetores unitários em coordenadas SVG (+x direita, +y baixo)
  const uxDown = cosT;
  const uyDown = sinT;
  const uxNorm = sinT;
  const uyNorm = -cosT;

  // Posição do bloco ao longo da rampa (s de 0,44 a 0,62 quando deslizando)
  const sPos = isSliding && playing ? 0.38 + slidePhase * 0.24 : 0.48;
  const contactX = topX + sPos * rampLen * uxDown;
  const contactY = topY + sPos * rampLen * uyDown;

  const blockW = 54;
  const blockH = 34;
  const cx = contactX + (blockH / 2) * uxNorm;
  const cy = contactY + (blockH / 2) * uyNorm;

  // Escala dos vetores preservando proporção exata entre P, Px, Py, N e Fat
  const pLen = 54 + (massKg - 1) * 3.2; // 54px a 82.8px
  const pxLen = pLen * sinT;
  const pyLen = pLen * cosT;
  const nLen = pyLen;
  const fatLen = P > 0 ? pLen * (Fat / P) : 0;

  // Pontas dos vetores
  const pEndX = cx;
  const pEndY = cy + pLen;

  const pxEndX = cx + pxLen * uxDown;
  const pxEndY = cy + pxLen * uyDown;

  const pyEndX = cx - pyLen * uxNorm;
  const pyEndY = cy - pyLen * uyNorm;

  const nEndX = cx + nLen * uxNorm;
  const nEndY = cy + nLen * uyNorm;

  const fatEndX = cx - fatLen * uxDown;
  const fatEndY = cy - fatLen * uyDown;

  // Arco do ângulo θ no vértice inferior direito
  const arcR = 46;
  const arcStartX = baseRightX - arcR;
  const arcStartY = groundY;
  const arcEndX = baseRightX - arcR * cosT;
  const arcEndY = groundY - arcR * sinT;

  return (
    <section
      className={`my-6 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 ${className}`}
      aria-label="Simulador interativo de Plano Inclinado e Decomposição de Forças"
    >
      {/* Cabeçalho */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
            <Scale size={14} aria-hidden="true" />
            Dinâmica · Leis de Newton (g = 10 m/s²)
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Plano Inclinado e Decomposição do Peso
          </h3>
          <p className="mt-0.5 text-xs text-text-soft">
            Ajuste inclinação (θ), massa (m) e atrito (μ) para ver P se dividir em P<sub>x</sub> e P<sub>y</sub> em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              isSliding
                ? "border-[#38BDF8]/50 bg-[#0EA5E9]/15 text-[#BAE6FD]"
                : "border-[#10B981]/50 bg-[#10B981]/15 text-[#A7F3D0]"
            }`}
          >
            {isSliding
              ? `Deslizando com a = ${fmtPt(accel, 2)} m/s²`
              : "Em repouso — atrito estático segura"}
          </span>

          {isSliding && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={playing}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-xs font-medium text-text hover:border-line-strong focus-visible:shadow-focus"
            >
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              {playing ? "Pausar" : "Mover"}
            </button>
          )}
        </div>
      </div>

      {/* Sliders */}
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-theta`} className="font-medium text-text-soft">
              Ângulo da rampa (θ)
            </label>
            <span className="font-semibold text-[#BAE6FD] tabular-nums">{angleDeg}°</span>
          </div>
          <input
            id={`${uid}-theta`}
            type="range"
            min={10}
            max={60}
            step={1}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            aria-valuetext={`${angleDeg} graus`}
            className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#0EA5E9] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted tabular-nums">
            <span>sen θ = {fmtPt(sinT, 2)}</span>
            <span>cos θ = {fmtPt(cosT, 2)}</span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-mass`} className="font-medium text-text-soft">
              Massa do bloco (m)
            </label>
            <span className="font-semibold text-[#FDE68A] tabular-nums">{massKg} kg</span>
          </div>
          <input
            id={`${uid}-mass`}
            type="range"
            min={1}
            max={10}
            step={1}
            value={massKg}
            onChange={(e) => setMassKg(Number(e.target.value))}
            aria-valuetext={`${massKg} quilogramas`}
            className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#F59E0B] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted tabular-nums">
            <span>1 kg</span>
            <span>P = {fmtPt(P, 1)} N</span>
            <span>10 kg</span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-mu`} className="font-medium text-text-soft">
              Coeficiente de atrito (μ)
            </label>
            <span className="font-semibold text-[#FCA5A5] tabular-nums">{fmtPt(mu, 2)}</span>
          </div>
          <input
            id={`${uid}-mu`}
            type="range"
            min={0}
            max={0.8}
            step={0.05}
            value={mu}
            onChange={(e) => setMu(Number(e.target.value))}
            aria-valuetext={`coeficiente de atrito ${fmtPt(mu, 2)}`}
            className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#F87171] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted tabular-nums">
            <span>0,00 (liso)</span>
            <span>Fat_máx = {fmtPt(fatMax, 1)} N</span>
            <span>0,80</span>
          </div>
        </div>
      </div>

      {/* Diagrama Vetorial SVG */}
      <div className="overflow-hidden rounded-xl border border-line bg-[#0B0D12]">
        <svg
          viewBox="0 0 640 338"
          className="block h-auto w-full"
          role="img"
          aria-label={`Diagrama de forças em um plano inclinado de ${angleDeg} graus com bloco de ${massKg} kg e coeficiente de atrito ${fmtPt(mu, 2)}. Peso ${fmtPt(P, 1)} N, Px ${fmtPt(Px, 1)} N, Py e Normal ${fmtPt(N, 1)} N, atrito ${fmtPt(Fat, 1)} N. ${
            isSliding ? `O bloco desliza com aceleração de ${fmtPt(accel, 2)} metros por segundo ao quadrado.` : "O bloco permanece em repouso."
          }`}
        >
          <defs>
            <marker id={`${uid}-arr-p`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
            </marker>
            <marker id={`${uid}-arr-px`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
            </marker>
            <marker id={`${uid}-arr-py`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#FDE68A" />
            </marker>
            <marker id={`${uid}-arr-n`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
            </marker>
            <marker id={`${uid}-arr-fat`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#F87171" />
            </marker>
          </defs>

          {/* Solo horizontal */}
          <line x1="56" y1={groundY} x2="584" y2={groundY} stroke="#3A4152" strokeWidth="2" />
          {Array.from({ length: 18 }).map((_, idx) => {
            const hx = 74 + idx * 29;
            return (
              <line
                key={idx}
                x1={hx}
                y1={groundY}
                x2={hx - 8}
                y2={groundY + 10}
                stroke="#262B36"
                strokeWidth="1.4"
              />
            );
          })}

          {/* Triângulo da rampa */}
          <polygon
            points={`${topX.toFixed(1)},${topY.toFixed(1)} ${baseRightX},${groundY} ${topX.toFixed(1)},${groundY}`}
            fill="#171B24"
            stroke="#475569"
            strokeWidth="2"
          />

          {/* Marcador de ângulo reto */}
          <rect
            x={topX}
            y={groundY - 12}
            width="12"
            height="12"
            fill="none"
            stroke="#64748B"
            strokeWidth="1.2"
          />

          {/* Arco do ângulo θ */}
          <path
            d={`M ${arcStartX} ${arcStartY} A ${arcR} ${arcR} 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1.8"
          />
          <text
            x={baseRightX - 72}
            y={groundY - 8}
            fill="#BAE6FD"
            fontSize="11.5"
            fontWeight="700"
          >
            θ = {angleDeg}°
          </text>

          {/* Rastro sutil de movimento quando deslizando */}
          {isSliding && (
            <g opacity="0.55">
              <line
                x1={cx - 46 * uxDown}
                y1={cy - 46 * uyDown}
                x2={cx - 28 * uxDown}
                y2={cy - 28 * uyDown}
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="4 4"
              />
              <text
                x={topX + 8}
                y={Math.max(22, topY - 10)}
                fill="#BAE6FD"
                fontSize="10.5"
                fontWeight="600"
              >
                ↘ Deslizando (a = {fmtPt(accel, 2)} m/s²)
              </text>
            </g>
          )}

          {/* Bloco sobre a rampa */}
          <g transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${angleDeg})`}>
            <rect
              x={-blockW / 2}
              y={-blockH / 2}
              width={blockW}
              height={blockH}
              rx="5"
              fill="#1E293B"
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#F2F4F8"
              fontSize="11"
              fontWeight="700"
            >
              {massKg} kg
            </text>
          </g>

          {/* Linhas pontilhadas do retângulo de decomposição (Px e Py -> P) */}
          <line
            x1={pxEndX}
            y1={pxEndY}
            x2={pEndX}
            y2={pEndY}
            stroke="#64748B"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1={pyEndX}
            y1={pyEndY}
            x2={pEndX}
            y2={pEndY}
            stroke="#64748B"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Vetor Py (perpendicular para dentro) */}
          <line
            x1={cx}
            y1={cy}
            x2={pyEndX}
            y2={pyEndY}
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeDasharray="5 3"
            markerEnd={`url(#${uid}-arr-py)`}
          />
          <text
            x={pyEndX - 18}
            y={pyEndY + 14}
            textAnchor="end"
            fill="#FDE68A"
            fontSize="10.5"
            fontWeight="700"
          >
            Py ({fmtPt(Py, 1)} N)
          </text>

          {/* Vetor Peso P (vertical para baixo) */}
          <line
            x1={cx}
            y1={cy}
            x2={pEndX}
            y2={pEndY}
            stroke="#F59E0B"
            strokeWidth="2.8"
            markerEnd={`url(#${uid}-arr-p)`}
          />
          <text
            x={pEndX + 8}
            y={pEndY + 6}
            fill="#F59E0B"
            fontSize="11.5"
            fontWeight="800"
          >
            P ({fmtPt(P, 0)} N)
          </text>

          {/* Vetor Px (paralelo descendo a rampa) */}
          <line
            x1={cx}
            y1={cy}
            x2={pxEndX}
            y2={pxEndY}
            stroke="#38BDF8"
            strokeWidth="2.6"
            markerEnd={`url(#${uid}-arr-px)`}
          />
          <text
            x={pxEndX + 10}
            y={pxEndY + 4}
            fill="#38BDF8"
            fontSize="11"
            fontWeight="700"
          >
            Px ({fmtPt(Px, 1)} N)
          </text>

          {/* Vetor Normal N (perpendicular para fora) */}
          <line
            x1={cx}
            y1={cy}
            x2={nEndX}
            y2={nEndY}
            stroke="#10B981"
            strokeWidth="2.6"
            markerEnd={`url(#${uid}-arr-n)`}
          />
          <text
            x={nEndX + 8}
            y={nEndY - 2}
            fill="#A7F3D0"
            fontSize="11"
            fontWeight="700"
          >
            N ({fmtPt(N, 1)} N)
          </text>

          {/* Vetor Atrito Fat (subindo a rampa, se > 0) */}
          {Fat > 0.05 && (
            <g>
              <line
                x1={cx}
                y1={cy}
                x2={fatEndX}
                y2={fatEndY}
                stroke="#F87171"
                strokeWidth="2.6"
                markerEnd={`url(#${uid}-arr-fat)`}
              />
              <text
                x={fatEndX - 8}
                y={fatEndY - 6}
                textAnchor="end"
                fill="#FCA5A5"
                fontSize="11"
                fontWeight="700"
              >
                Fat ({fmtPt(Fat, 1)} N)
              </text>
            </g>
          )}

          {/* Centro de massa */}
          <circle cx={cx} cy={cy} r="3.5" fill="#F2F4F8" />

          {/* Legenda compacta no canto superior esquerdo */}
          <g transform="translate(18, 18)">
            <rect
              x="0"
              y="0"
              width="176"
              height="108"
              rx="10"
              fill="#12151C"
              stroke="#262B36"
              strokeWidth="1"
            />
            <text x="12" y="19" fill="#F2F4F8" fontSize="10.5" fontWeight="700">
              LEGENDA DOS VETORES
            </text>
            <circle cx="16" cy="35" r="3.5" fill="#F59E0B" />
            <text x="26" y="38.5" fill="#A7AFBF" fontSize="10">P = m·g (vertical)</text>
            <circle cx="16" cy="52" r="3.5" fill="#38BDF8" />
            <text x="26" y="55.5" fill="#A7AFBF" fontSize="10">Px = P·sen θ (desce)</text>
            <circle cx="16" cy="69" r="3.5" fill="#FDE68A" />
            <text x="26" y="72.5" fill="#A7AFBF" fontSize="10">Py = P·cos θ (pressiona)</text>
            <circle cx="16" cy="86" r="3.5" fill="#10B981" />
            <text x="26" y="89.5" fill="#A7AFBF" fontSize="10">N = Py (reação normal)</text>
            <circle cx="16" cy="101" r="3.5" fill="#F87171" />
            <text x="26" y="104.5" fill="#A7AFBF" fontSize="10">Fat (opõe-se à descida)</text>
          </g>
        </svg>
      </div>

      {/* Leituras numéricas ao vivo */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        <div className="rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <div className="text-[10.5px] text-text-muted">Peso (P)</div>
          <div className="text-sm font-semibold text-[#F59E0B] tabular-nums">{fmtPt(P, 1)} N</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <div className="text-[10.5px] text-text-muted">P<sub>x</sub> = P·sen θ</div>
          <div className="text-sm font-semibold text-[#38BDF8] tabular-nums">{fmtPt(Px, 1)} N</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <div className="text-[10.5px] text-text-muted">P<sub>y</sub> = P·cos θ</div>
          <div className="text-sm font-semibold text-[#FDE68A] tabular-nums">{fmtPt(Py, 1)} N</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <div className="text-[10.5px] text-text-muted">Normal (N)</div>
          <div className="text-sm font-semibold text-[#A7F3D0] tabular-nums">{fmtPt(N, 1)} N</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <div className="text-[10.5px] text-text-muted">Atrito (F<sub>at</sub>)</div>
          <div className="text-sm font-semibold text-[#FCA5A5] tabular-nums">{fmtPt(Fat, 1)} N</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <div className="text-[10.5px] text-text-muted">Resultante (F<sub>res</sub>)</div>
          <div className="text-sm font-semibold text-text tabular-nums">{fmtPt(Fres, 1)} N</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-2.5 py-2">
          <div className="text-[10.5px] text-text-muted">Aceleração (a)</div>
          <div className="text-sm font-semibold text-[#BAE6FD] tabular-nums">{fmtPt(accel, 2)} m/s²</div>
        </div>
      </div>

      {/* Explicação didática */}
      <p className="mt-3 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs leading-relaxed text-text-soft">
        {isSliding ? (
          <>
            <strong className="text-text">Por que o bloco desce?</strong> A componente paralela{" "}
            <strong className="text-[#38BDF8] tabular-nums">P<sub>x</sub> = {fmtPt(Px, 1)} N</strong>{" "}
            vence o atrito máximo{" "}
            <strong className="text-[#FCA5A5] tabular-nums">μ·N = {fmtPt(fatMax, 1)} N</strong>. Sobra
            uma força resultante{" "}
            <strong className="text-text tabular-nums">F<sub>res</sub> = {fmtPt(Fres, 1)} N</strong>,
            acelerando o bloco pela 2ª Lei de Newton (a = F<sub>res</sub>/m ={" "}
            <strong className="text-[#BAE6FD] tabular-nums">{fmtPt(accel, 2)} m/s²</strong>).
          </>
        ) : (
          <>
            <strong className="text-text">Pegadinha clássica evitada!</strong> Como{" "}
            <strong className="text-[#38BDF8] tabular-nums">P<sub>x</sub> = {fmtPt(Px, 1)} N</strong>{" "}
            é menor ou igual ao atrito estático máximo{" "}
            <strong className="text-[#FCA5A5] tabular-nums">μ·N = {fmtPt(fatMax, 1)} N</strong>, o
            bloco fica parado e o atrito estático vale exatamente{" "}
            <strong className="text-[#FCA5A5] tabular-nums">F<sub>at</sub> = P<sub>x</sub> = {fmtPt(Fat, 1)} N</strong>{" "}
            (equilibrando F<sub>res</sub> = 0). Aumente o ângulo θ ou reduza μ para fazê-lo deslizar!
          </>
        )}
      </p>
    </section>
  );
}

/* ============================================================================
   3. TRANSFORMAÇÕES GASOSAS (DIAGRAMA P × V + PISTÃO ANIMADO)
   ============================================================================ */

type ThermoMode = "isotermica" | "isobarica" | "isocorica" | "adiabatica";

interface ThermoInfo {
  id: ThermoMode;
  tabLabel: string;
  title: string;
  law: string;
  deltaUSign: "zero" | "pos" | "neg";
  qSign: "zero" | "pos" | "neg";
  wSign: "zero" | "pos" | "neg";
  deltaUText: string;
  qText: string;
  wText: string;
  summary: string;
}

const THERMO_MODES: Record<ThermoMode, ThermoInfo> = {
  isotermica: {
    id: "isotermica",
    tabLabel: "Isotérmica (T cte)",
    title: "Transformação Isotérmica (Temperatura constante)",
    law: "P · V = constante (Lei de Boyle)",
    deltaUSign: "zero",
    qSign: "pos",
    wSign: "pos",
    deltaUText: "ΔU = 0 (T não muda)",
    qText: "Q > 0 (absorve calor)",
    wText: "W > 0 (gás expande)",
    summary:
      "Como a temperatura fica constante, a energia interna não muda (ΔU = 0). Todo o calor recebido (Q) vira trabalho (W = Q) para empurrar o pistão enquanto a pressão cai inversamente ao volume.",
  },
  isobarica: {
    id: "isobarica",
    tabLabel: "Isobárica (P cte)",
    title: "Transformação Isobárica (Pressão constante)",
    law: "V / T = constante (Lei de Charles)",
    deltaUSign: "pos",
    qSign: "pos",
    wSign: "pos",
    deltaUText: "ΔU > 0 (T aumenta)",
    qText: "Q > 0 (recebe muito calor)",
    wText: "W = P·ΔV > 0 (área retangular)",
    summary:
      "O pistão móvel com peso constante mantém a pressão fixa. Ao aquecer, as moléculas se agitam mais (ΔU > 0) e empurram o pistão para cima (W > 0). A área sob a reta horizontal é um retângulo: W = P·ΔV.",
  },
  isocorica: {
    id: "isocorica",
    tabLabel: "Isocórica (V cte)",
    title: "Transformação Isocórica / Isovolumétrica (Volume constante)",
    law: "P / T = constante (Lei de Gay-Lussac)",
    deltaUSign: "pos",
    qSign: "pos",
    wSign: "zero",
    deltaUText: "ΔU > 0 (T aumenta)",
    qText: "Q = ΔU > 0 (calor aquece)",
    wText: "W = 0 (pistão travado)",
    summary:
      "Com o pistão travado, o volume não varia (ΔV = 0), logo o gás não realiza trabalho (W = 0, área zero no gráfico). Todo o calor fornecido vira energia interna (Q = ΔU), elevando temperatura e pressão.",
  },
  adiabatica: {
    id: "adiabatica",
    tabLabel: "Adiabática (Q = 0)",
    title: "Transformação Adiabática (Sem troca de calor)",
    law: "P · V^γ = constante (γ = 5/3)",
    deltaUSign: "neg",
    qSign: "zero",
    wSign: "pos",
    deltaUText: "ΔU < 0 (gás esfria!)",
    qText: "Q = 0 (parede isolante)",
    wText: "W > 0 (expansão rápida)",
    summary:
      "O cilindro é termicamente isolado (Q = 0). Para expandir e realizar trabalho (W > 0), o gás consome sua própria energia interna (ΔU = −W < 0), esfriando rapidamente — por isso a curva cai mais íngreme que a isoterma!",
  },
};

const MOLECULE_SEEDS = [
  { x0: 0.14, y0: 0.22, vx: 0.72, vy: 0.55 },
  { x0: 0.31, y0: 0.68, vx: -0.61, vy: 0.83 },
  { x0: 0.48, y0: 0.35, vx: 0.88, vy: -0.49 },
  { x0: 0.65, y0: 0.76, vx: -0.77, vy: -0.64 },
  { x0: 0.82, y0: 0.28, vx: -0.52, vy: 0.79 },
  { x0: 0.23, y0: 0.84, vx: 0.69, vy: -0.71 },
  { x0: 0.57, y0: 0.19, vx: -0.84, vy: 0.46 },
  { x0: 0.76, y0: 0.56, vx: 0.58, vy: 0.67 },
  { x0: 0.39, y0: 0.51, vx: -0.66, vy: -0.58 },
  { x0: 0.86, y0: 0.81, vx: -0.79, vy: -0.52 },
  { x0: 0.18, y0: 0.47, vx: 0.81, vy: 0.42 },
  { x0: 0.69, y0: 0.38, vx: -0.48, vy: 0.85 },
];

function triangleWave01(val: number): number {
  const m = ((val % 2) + 2) % 2;
  return m <= 1 ? m : 2 - m;
}

function signBadgeClasses(sign: "zero" | "pos" | "neg"): string {
  if (sign === "pos") return "border-[#10B981]/45 bg-[#10B981]/15 text-[#A7F3D0]";
  if (sign === "neg") return "border-[#38BDF8]/45 bg-[#0EA5E9]/15 text-[#BAE6FD]";
  return "border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#FDE68A]";
}

function computeThermoState(
  mode: ThermoMode,
  s: number
): { V: number; P: number; T: number } {
  if (mode === "isotermica") {
    const V = 1.1 + s * 1.7;
    const k = 3.52;
    const P = k / V;
    return { V, P, T: k };
  }
  if (mode === "isobarica") {
    const V = 1.1 + s * 1.7;
    const P = 2.4;
    return { V, P, T: P * V };
  }
  if (mode === "isocorica") {
    const V = 1.65;
    const P = 1.2 + s * 2.2;
    return { V, P, T: P * V };
  }
  const V0 = 1.1;
  const P0 = 3.5;
  const gamma = 5 / 3;
  const V = V0 + s * 1.7;
  const P = P0 * Math.pow(V0 / V, gamma);
  return { V, P, T: P * V };
}

export function ThermodynamicsPvInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [mode, setMode] = useState<ThermoMode>("isotermica");
  const [playing, setPlaying] = useState<boolean>(true);
  const [phase, setPhase] = useState<number>(0.65); // 0 -> estado A, 1 -> estado B
  const [molClock, setMolClock] = useState<number>(1.2);

  useEffect(() => {
    if (reducedMotion) {
      setPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setPhase((prev) => (prev + dt * 0.28) % 1);
      setMolClock((prev) => prev + dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const info = THERMO_MODES[mode];

  const cur = computeThermoState(mode, phase);
  const startSt = computeThermoState(mode, 0);
  const endSt = computeThermoState(mode, 1);

  // Coordenadas do diagrama P x V (lado direito do SVG: x 340..608, y 34..222)
  const plotL = 344;
  const plotR = 606;
  const plotT = 36;
  const plotB = 220;
  const plotW = plotR - plotL;
  const plotH = plotB - plotT;

  const toPvX = (v: number) => plotL + ((v - 0.6) / 2.6) * plotW;
  const toPvY = (p: number) => plotB - ((p - 0.3) / 3.6) * plotH;

  const { fullCurvePath, areaPath, refIsothermPath, arrowX, arrowY, arrowDeg } = useMemo(() => {
    const steps = 40;
    const curvePts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const st = computeThermoState(mode, i / steps);
      curvePts.push(
        `${i === 0 ? "M" : "L"} ${toPvX(st.V).toFixed(1)} ${toPvY(st.P).toFixed(1)}`
      );
    }

    // Seta direcional no meio da curva (A -> B)
    const stMidA = computeThermoState(mode, 0.46);
    const stMidB = computeThermoState(mode, 0.54);
    const midX = toPvX((stMidA.V + stMidB.V) / 2);
    const midY = toPvY((stMidA.P + stMidB.P) / 2);
    const dirDeg =
      (Math.atan2(toPvY(stMidB.P) - toPvY(stMidA.P), toPvX(stMidB.V) - toPvX(stMidA.V)) *
        180) /
      Math.PI;

    // Área de trabalho sombreada de 0 até phase
    const areaPts: string[] = [];
    if (mode !== "isocorica") {
      const subSteps = 28;
      const st0 = computeThermoState(mode, 0);
      areaPts.push(`M ${toPvX(st0.V).toFixed(1)} ${plotB}`);
      for (let i = 0; i <= subSteps; i++) {
        const st = computeThermoState(mode, (i / subSteps) * phase);
        areaPts.push(`L ${toPvX(st.V).toFixed(1)} ${toPvY(st.P).toFixed(1)}`);
      }
      const stNow = computeThermoState(mode, phase);
      areaPts.push(`L ${toPvX(stNow.V).toFixed(1)} ${plotB} Z`);
    }

    // Isoterma de referência passando pelo ponto A para comparar com Adiabática
    const isoPts: string[] = [];
    const stStart = computeThermoState(mode, 0);
    const kRef = stStart.P * stStart.V;
    for (let i = 0; i <= 32; i++) {
      const v = 1.0 + (i / 32) * 1.9;
      const p = kRef / v;
      if (p >= 0.45 && p <= 3.85) {
        isoPts.push(
          `${isoPts.length === 0 ? "M" : "L"} ${toPvX(v).toFixed(1)} ${toPvY(p).toFixed(1)}`
        );
      }
    }

    return {
      fullCurvePath: curvePts.join(" "),
      areaPath: areaPts.join(" "),
      refIsothermPath: isoPts.join(" "),
      arrowX: midX,
      arrowY: midY,
      arrowDeg: dirDeg,
    };
  }, [mode, phase, plotB, plotL, plotW, plotH]);

  // Geometria do cilindro (lado esquerdo do SVG: x 66..214, y 42..226)
  const cylLeft = 72;
  const cylRight = 212;
  const cylInnerL = cylLeft + 8;
  const cylInnerR = cylRight - 8;
  const cylBottom = 224;
  const cylTop = 52;

  // Altura da câmara de gás proporcional ao volume V ∈ [1.1, 2.8]
  const vNorm = (cur.V - 0.8) / 2.2; // ~0.13 a 0.91
  const gasH = 44 + vNorm * 106;
  const pistonY = cylBottom - gasH;

  // Cor térmica das moléculas baseada em T
  const tNorm = Math.max(0, Math.min(1, (cur.T - 1.5) / 5.5));
  const molColor = tNorm > 0.62 ? "#FB923C" : tNorm > 0.35 ? "#38BDF8" : "#60A5FA";
  const speedFactor = 0.45 + tNorm * 1.35;

  const curX = toPvX(cur.V);
  const curY = toPvY(cur.P);

  return (
    <section
      className={`my-6 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 ${className}`}
      aria-label="Simulador interativo de Transformações Gasosas e Diagrama P por V"
    >
      {/* Cabeçalho */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FDE68A]">
            <Flame size={14} aria-hidden="true" />
            Termodinâmica · 1ª Lei (ΔU = Q − W)
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Transformações Gasosas: Pistão &amp; Diagrama P × V
          </h3>
          <p className="mt-0.5 text-xs text-text-soft">
            Compare o movimento real do gás no cilindro com a curva e a área de trabalho (W) no gráfico.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text hover:border-line-strong focus-visible:shadow-focus"
        >
          {playing ? (
            <>
              <Pause size={14} aria-hidden="true" />
              Pausar
            </>
          ) : (
            <>
              <Play size={14} aria-hidden="true" />
              Animar
            </>
          )}
        </button>
      </div>

      {/* Abas das 4 transformações */}
      <div
        className="mb-4 flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Tipos de transformação gasosa"
      >
        {(Object.keys(THERMO_MODES) as ThermoMode[]).map((key) => {
          const item = THERMO_MODES[key];
          const active = key === mode;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(key);
                setPhase(0.65);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:shadow-focus ${
                active
                  ? "border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FDE68A]"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              {item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* SVG Lado a Lado: Pistão + Diagrama P x V */}
      <div className="overflow-hidden rounded-xl border border-line bg-[#0B0D12]">
        <svg
          viewBox="0 0 640 274"
          className="block h-auto w-full"
          role="img"
          aria-label={`${info.title}. ${info.law}. ${info.deltaUText}, ${info.qText}, ${info.wText}.`}
        >
          <defs>
            <linearGradient id={`${uid}-work`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id={`${uid}-gas`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={molColor} stopOpacity="0.12" />
              <stop offset="100%" stopColor={molColor} stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Divisor central sutil */}
          <line x1="292" y1="20" x2="292" y2="254" stroke="#1E232E" strokeWidth="1.5" />

          {/* ---- PAINEL ESQUERDO: CILINDRO E PISTÃO ---- */}
          <text
            x="142"
            y="24"
            textAnchor="middle"
            fill="#A7AFBF"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.05em"
          >
            CILINDRO COM GÁS IDEAL
          </text>

          {/* Camada isolante térmica visível na Adiabática */}
          {mode === "adiabatica" && (
            <rect
              x={cylLeft - 11}
              y={cylTop - 4}
              width={cylRight - cylLeft + 22}
              height={cylBottom - cylTop + 18}
              rx="10"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="4"
              strokeDasharray="6 4"
              opacity="0.75"
            />
          )}

          {/* Fundo interno do gás */}
          <rect
            x={cylInnerL}
            y={pistonY}
            width={cylInnerR - cylInnerL}
            height={cylBottom - pistonY}
            fill={`url(#${uid}-gas)`}
          />

          {/* Paredes metálicas do cilindro (em formato U) */}
          <path
            d={`M ${cylLeft} ${cylTop} L ${cylLeft} ${cylBottom + 4} L ${cylRight} ${cylBottom + 4} L ${cylRight} ${cylTop}`}
            fill="none"
            stroke="#64748B"
            strokeWidth="7"
            strokeLinejoin="round"
          />

          {/* Moléculas quicando dentro do gás */}
          {MOLECULE_SEEDS.map((m, i) => {
            const tx = triangleWave01(m.x0 + molClock * m.vx * speedFactor);
            const ty = triangleWave01(m.y0 + molClock * m.vy * speedFactor);
            const mx = cylInnerL + 8 + tx * (cylInnerR - cylInnerL - 16);
            const my = pistonY + 8 + ty * Math.max(12, cylBottom - pistonY - 16);
            return (
              <circle
                key={i}
                cx={mx.toFixed(1)}
                cy={my.toFixed(1)}
                r="4"
                fill={molColor}
                opacity="0.92"
              />
            );
          })}

          {/* Pistão móvel + haste */}
          <rect
            x={cylInnerL - 2}
            y={pistonY - 12}
            width={cylInnerR - cylInnerL + 4}
            height="12"
            rx="2"
            fill="#94A3B8"
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />
          <rect
            x={(cylLeft + cylRight) / 2 - 5}
            y={Math.max(30, pistonY - 40)}
            width="10"
            height={pistonY - 12 - Math.max(30, pistonY - 40)}
            fill="#64748B"
          />

          {/* Peso constante em cima do pistão na Isobárica */}
          {mode === "isobarica" && (
            <g transform={`translate(${(cylLeft + cylRight) / 2}, ${pistonY - 14})`}>
              <rect x="-26" y="-16" width="52" height="14" rx="3" fill="#F59E0B" />
              <text x="0" y="-6" textAnchor="middle" fill="#0B0D12" fontSize="9" fontWeight="800">
                P = cte
              </text>
            </g>
          )}

          {/* Pinos de trava na Isocórica */}
          {mode === "isocorica" && (
            <g>
              <rect x={cylLeft - 10} y={pistonY - 10} width="16" height="8" rx="2" fill="#F87171" />
              <rect x={cylRight - 6} y={pistonY - 10} width="16" height="8" rx="2" fill="#F87171" />
              <text x="234" y={pistonY - 3} fill="#FCA5A5" fontSize="9.5" fontWeight="700">
                TRAVADO
              </text>
            </g>
          )}

          {/* Fonte de calor (Chama) ou Isolamento na base */}
          {mode === "adiabatica" ? (
            <g transform="translate(142, 248)">
              <rect x="-64" y="-11" width="128" height="22" rx="6" fill="#171B24" stroke="#F59E0B" strokeOpacity="0.6" />
              <text x="0" y="3.5" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">
                ISOLADO (Q = 0)
              </text>
            </g>
          ) : (
            <g transform="translate(142, 248)">
              {/* Chamas estilizadas */}
              {[-24, 0, 24].map((fx, idx) => (
                <path
                  key={idx}
                  d={`M ${fx} 8 C ${fx - 7} 2 ${fx - 5} -8 ${fx} -13 C ${fx + 5} -8 ${fx + 7} 2 ${fx} 8 Z`}
                  fill={idx === 1 ? "#F59E0B" : "#EF4444"}
                  opacity="0.9"
                />
              ))}
              <text x="0" y="21" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700">
                {mode === "isotermica" ? "Fonte térmica (Q = W)" : "Calor entrando (Q > 0)"}
              </text>
            </g>
          )}

          {/* Termômetro lateral simples */}
          <g transform="translate(26, 78)">
            <rect x="6" y="0" width="10" height="122" rx="5" fill="#171B24" stroke="#3A4152" />
            <rect
              x="8"
              y={118 - tNorm * 102}
              width="6"
              height={tNorm * 102 + 4}
              rx="3"
              fill={molColor}
            />
            <circle cx="11" cy="126" r="9" fill={molColor} />
            <text x="11" y="148" textAnchor="middle" fill="#A7AFBF" fontSize="9.5" fontWeight="700">
              T
            </text>
          </g>

          {/* ---- PAINEL DIREITO: DIAGRAMA P × V ---- */}
          <text
            x="475"
            y="24"
            textAnchor="middle"
            fill="#A7AFBF"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.05em"
          >
            DIAGRAMA PRESSÃO × VOLUME (P × V)
          </text>

          {/* Grade sutil */}
          {[1, 2, 3].map((pTick) => (
            <line
              key={`pg-${pTick}`}
              x1={plotL}
              y1={toPvY(pTick)}
              x2={plotR}
              y2={toPvY(pTick)}
              stroke="#1E232E"
              strokeWidth="1"
            />
          ))}
          {[1, 2, 3].map((vTick) => (
            <line
              key={`vg-${vTick}`}
              x1={toPvX(vTick)}
              y1={plotT}
              x2={toPvX(vTick)}
              y2={plotB}
              stroke="#1E232E"
              strokeWidth="1"
            />
          ))}

          {/* Área sombreada = Trabalho W */}
          {areaPath && <path d={areaPath} fill={`url(#${uid}-work)`} />}

          {/* Isoterma tracejada de referência na Adiabática */}
          {mode === "adiabatica" && (
            <g>
              <path
                d={refIsothermPath}
                fill="none"
                stroke="#64748B"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <text
                x={toPvX(2.55)}
                y={toPvY((startSt.P * startSt.V) / 2.55) - 6}
                fill="#8A93A6"
                fontSize="9.5"
              >
                Isoterma (ref.)
              </text>
            </g>
          )}

          {/* Eixos P e V */}
          <line x1={plotL} y1={plotB} x2={plotR + 8} y2={plotB} stroke="#94A3B8" strokeWidth="1.8" />
          <line x1={plotL} y1={plotB} x2={plotL} y2={plotT - 8} stroke="#94A3B8" strokeWidth="1.8" />
          <text x={plotL - 14} y={plotT - 2} fill="#F2F4F8" fontSize="11.5" fontWeight="700">
            P
          </text>
          <text x={plotR + 4} y={plotB + 16} fill="#F2F4F8" fontSize="11.5" fontWeight="700">
            V
          </text>

          {/* Curva completa da transformação + seta direcional A -> B */}
          <path
            d={fullCurvePath}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <g transform={`translate(${arrowX.toFixed(1)}, ${arrowY.toFixed(1)}) rotate(${arrowDeg.toFixed(1)})`}>
            <polygon points="7,0 -5,-5 -2,0 -5,5" fill="#F2F4F8" stroke="#0EA5E9" strokeWidth="1" />
          </g>

          {/* Pontos A (início) e B (fim) */}
          <circle cx={toPvX(startSt.V)} cy={toPvY(startSt.P)} r="4.5" fill="#171B24" stroke="#FDE68A" strokeWidth="2" />
          <text
            x={toPvX(startSt.V) - 10}
            y={toPvY(startSt.P) - 8}
            fill="#FDE68A"
            fontSize="10.5"
            fontWeight="700"
          >
            A
          </text>

          <circle cx={toPvX(endSt.V)} cy={toPvY(endSt.P)} r="4.5" fill="#171B24" stroke="#A7F3D0" strokeWidth="2" />
          <text
            x={toPvX(endSt.V) + 8}
            y={toPvY(endSt.P) - 6}
            fill="#A7F3D0"
            fontSize="10.5"
            fontWeight="700"
          >
            B
          </text>

          {/* Ponto atual animado em sincronia com o pistão */}
          <circle cx={curX} cy={curY} r="7" fill="#0EA5E9" stroke="#F2F4F8" strokeWidth="2" />

          {/* Rótulo da Área = Trabalho W */}
          {mode !== "isocorica" ? (
            <text
              x={toPvX((startSt.V + cur.V) / 2)}
              y={plotB - 14}
              textAnchor="middle"
              fill="#BAE6FD"
              fontSize="11"
              fontWeight="700"
            >
              Área = W &gt; 0
            </text>
          ) : (
            <text
              x={toPvX(startSt.V) + 54}
              y={plotB - 30}
              textAnchor="middle"
              fill="#FDE68A"
              fontSize="10.5"
              fontWeight="700"
            >
              Área = 0 ⇒ W = 0
            </text>
          )}

          {/* Barra de fórmula no rodapé do gráfico */}
          <text
            x="475"
            y="252"
            textAnchor="middle"
            fill="#A7AFBF"
            fontSize="11"
            fontWeight="600"
          >
            {info.law}
          </text>
        </svg>
      </div>

      {/* Painel da 1ª Lei da Termodinâmica */}
      <div className="mt-4 rounded-xl border border-line bg-surface-2 p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
            <Gauge size={14} className="text-[#FDE68A]" aria-hidden="true" />
            1ª Lei da Termodinâmica nesta transformação: ΔU = Q − W
          </span>
          <span className="text-[11px] text-text-muted tabular-nums">
            Progresso A → B: {Math.round(phase * 100)}%
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <div className={`rounded-lg border px-3 py-2 text-xs font-semibold ${signBadgeClasses(info.deltaUSign)}`}>
            <div className="text-[10px] uppercase tracking-wider opacity-80">Energia Interna</div>
            <div className="mt-0.5">{info.deltaUText}</div>
          </div>
          <div className={`rounded-lg border px-3 py-2 text-xs font-semibold ${signBadgeClasses(info.qSign)}`}>
            <div className="text-[10px] uppercase tracking-wider opacity-80">Calor Trocado</div>
            <div className="mt-0.5">{info.qText}</div>
          </div>
          <div className={`rounded-lg border px-3 py-2 text-xs font-semibold ${signBadgeClasses(info.wSign)}`}>
            <div className="text-[10px] uppercase tracking-wider opacity-80">Trabalho Mecânico</div>
            <div className="mt-0.5">{info.wText}</div>
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-text-soft">{info.summary}</p>
      </div>
    </section>
  );
}

/* ============================================================================
   4. LABORATÓRIO VISUAL DE FUNÇÕES NO PLANO CARTESIANO
   ============================================================================ */

type FunctionKind = "afim" | "quadratica" | "exponencial" | "logaritmica" | "seno";

interface FunctionTab {
  id: FunctionKind;
  label: string;
}

const FUNCTION_TABS: FunctionTab[] = [
  { id: "afim", label: "Afim (ax + b)" },
  { id: "quadratica", label: "Quadrática (ax² + bx + c)" },
  { id: "exponencial", label: "Exponencial (a·bˣ)" },
  { id: "logaritmica", label: "Logarítmica (log_b x)" },
  { id: "seno", label: "Seno (A·sen(Bx))" },
];

const GRID_MIN = -6;
const GRID_MAX = 6;
const SVG_SIZE = 420;
const GRID_PAD = 30;
const UNIT_PX = (SVG_SIZE - GRID_PAD * 2) / (GRID_MAX - GRID_MIN); // 30 px / unidade

function toGridX(x: number): number {
  return SVG_SIZE / 2 + x * UNIT_PX;
}

function toGridY(y: number): number {
  return SVG_SIZE / 2 - y * UNIT_PX;
}

function inGrid(x: number, y: number): boolean {
  return x >= GRID_MIN && x <= GRID_MAX && y >= GRID_MIN && y <= GRID_MAX;
}

export function MathFunctionsInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");

  const [kind, setKind] = useState<FunctionKind>("quadratica");

  // Parâmetros por tipo de função
  const [afimA, setAfimA] = useState<number>(1);
  const [afimB, setAfimB] = useState<number>(1);

  const [quadA, setQuadA] = useState<number>(0.5);
  const [quadB, setQuadB] = useState<number>(-1);
  const [quadC, setQuadC] = useState<number>(-1.5);

  const [expA, setExpA] = useState<number>(1);
  const [expB, setExpB] = useState<number>(2);

  const [logB, setLogB] = useState<number>(2);
  const [logC, setLogC] = useState<number>(0);

  const [sinA, setSinA] = useState<number>(2);
  const [sinB, setSinB] = useState<number>(1);

  const resetCurrent = () => {
    if (kind === "afim") {
      setAfimA(1);
      setAfimB(1);
    } else if (kind === "quadratica") {
      setQuadA(0.5);
      setQuadB(-1);
      setQuadC(-1.5);
    } else if (kind === "exponencial") {
      setExpA(1);
      setExpB(2);
    } else if (kind === "logaritmica") {
      setLogB(2);
      setLogC(0);
    } else {
      setSinA(2);
      setSinB(1);
    }
  };

  // Avaliação f(x)
  const evalFn = (x: number): number | null => {
    if (kind === "afim") return afimA * x + afimB;
    if (kind === "quadratica") return quadA * x * x + quadB * x + quadC;
    if (kind === "exponencial") return expA * Math.pow(expB, x);
    if (kind === "logaritmica") {
      if (x <= 0.0001 || Math.abs(logB - 1) < 1e-6 || logB <= 0) return null;
      return Math.log(x) / Math.log(logB) + logC;
    }
    return sinA * Math.sin(sinB * x);
  };

  // Construção do caminho SVG da curva (com quebras limpas fora do domínio/limites)
  const curvePath = useMemo(() => {
    const samples = 260;
    const segments: string[] = [];
    let drawing = false;

    for (let i = 0; i <= samples; i++) {
      const x = GRID_MIN + (i / samples) * (GRID_MAX - GRID_MIN);
      const y = evalFn(x);
      if (y === null || !Number.isFinite(y) || y < GRID_MIN - 2.5 || y > GRID_MAX + 2.5) {
        drawing = false;
        continue;
      }
      const sx = toGridX(x).toFixed(1);
      const sy = toGridY(y).toFixed(1);
      segments.push(`${drawing ? "L" : "M"} ${sx} ${sy}`);
      drawing = true;
    }

    return segments.join(" ");
  }, [kind, afimA, afimB, quadA, quadB, quadC, expA, expB, logB, logC, sinA, sinB]);

  // Pontos especiais + fórmula + explicação
  const analysis = useMemo(() => {
    type MarkerDot = { x: number; y: number; color: string; label: string; dx?: number; dy?: number };
    const dots: MarkerDot[] = [];
    let formula = "";
    let badges: Array<{ label: string; value: string; tone: string }> = [];
    let explanation = "";

    if (kind === "afim") {
      const signB = afimB >= 0 ? `+ ${fmtPt(afimB, 1)}` : `− ${fmtPt(Math.abs(afimB), 1)}`;
      formula = `f(x) = ${fmtPt(afimA, 1)}·x ${signB}`;
      dots.push({ x: 0, y: afimB, color: "#F59E0B", label: `(0; ${fmtPt(afimB, 1)})`, dx: 8, dy: -8 });
      const hasRoot = Math.abs(afimA) > 1e-6;
      const rootX = hasRoot ? -afimB / afimA : null;
      if (rootX !== null && inGrid(rootX, 0)) {
        dots.push({ x: rootX, y: 0, color: "#10B981", label: `Raiz (${fmtPt(rootX, 2)}; 0)`, dx: 6, dy: 16 });
      }
      badges = [
        { label: "Intercepto Y", value: `(0; ${fmtPt(afimB, 1)})`, tone: "text-[#FDE68A]" },
        {
          label: "Raiz (f(x) = 0)",
          value: hasRoot && rootX !== null ? `x = ${fmtPt(rootX, 2)}` : afimB === 0 ? "Todos os reais" : "Nenhuma",
          tone: "text-[#A7F3D0]",
        },
        {
          label: "Comportamento",
          value: afimA > 0 ? "Crescente (a > 0)" : afimA < 0 ? "Decrescente (a < 0)" : "Constante (a = 0)",
          tone: "text-[#BAE6FD]",
        },
      ];
      explanation =
        afimA === 0
          ? `Com a = 0, a reta fica horizontal na altura y = ${fmtPt(afimB, 1)} (função constante).`
          : `Cada vez que x avança +1 unidade, y varia ${afimA > 0 ? "+" : ""}${fmtPt(afimA, 1)} (inclinação a). O coeficiente linear b = ${fmtPt(afimB, 1)} mostra exatamente onde a reta corta o eixo Y.`;
    } else if (kind === "quadratica") {
      const sB = quadB >= 0 ? `+ ${fmtPt(quadB, 1)}x` : `− ${fmtPt(Math.abs(quadB), 1)}x`;
      const sC = quadC >= 0 ? `+ ${fmtPt(quadC, 1)}` : `− ${fmtPt(Math.abs(quadC), 1)}`;
      formula = `f(x) = ${fmtPt(quadA, 2)}x² ${sB} ${sC}`;

      if (Math.abs(quadA) < 1e-6) {
        dots.push({ x: 0, y: quadC, color: "#F59E0B", label: `(0; ${fmtPt(quadC, 1)})`, dx: 8, dy: -8 });
        badges = [
          { label: "Atenção", value: "a = 0 (virou reta!)", tone: "text-danger" },
          { label: "Intercepto Y", value: `(0; ${fmtPt(quadC, 1)})`, tone: "text-[#FDE68A]" },
          { label: "Concavidade", value: "Não há parábola", tone: "text-text-soft" },
        ];
        explanation =
          "Para existir parábola (função do 2º grau), precisamos de a ≠ 0. Com a = 0, o termo x² some e sobra uma reta.";
      } else {
        const delta = quadB * quadB - 4 * quadA * quadC;
        const xv = -quadB / (2 * quadA);
        const yv = -delta / (4 * quadA);

        if (inGrid(0, quadC)) {
          dots.push({ x: 0, y: quadC, color: "#F59E0B", label: `Y (0; ${fmtPt(quadC, 1)})`, dx: 8, dy: -8 });
        }
        if (inGrid(xv, yv)) {
          dots.push({
            x: xv,
            y: yv,
            color: "#A855F7",
            label: `V(${fmtPt(xv, 2)}; ${fmtPt(yv, 2)})`,
            dx: 8,
            dy: quadA > 0 ? 16 : -10,
          });
        }
        let rootsText = "Sem raízes reais (Δ < 0)";
        if (delta > 1e-6) {
          const r1 = (-quadB - Math.sqrt(delta)) / (2 * quadA);
          const r2 = (-quadB + Math.sqrt(delta)) / (2 * quadA);
          rootsText = `x₁ = ${fmtPt(r1, 2)}, x₂ = ${fmtPt(r2, 2)}`;
          if (inGrid(r1, 0)) dots.push({ x: r1, y: 0, color: "#10B981", label: `x₁`, dx: -14, dy: -8 });
          if (inGrid(r2, 0)) dots.push({ x: r2, y: 0, color: "#10B981", label: `x₂`, dx: 6, dy: -8 });
        } else if (Math.abs(delta) <= 1e-6) {
          rootsText = `Raiz dupla x = ${fmtPt(xv, 2)}`;
        }

        badges = [
          { label: "Vértice (xv; yv)", value: `(${fmtPt(xv, 2)}; ${fmtPt(yv, 2)})`, tone: "text-[#D8B4FE]" },
          { label: "Discriminante Δ", value: `Δ = ${fmtPt(delta, 2)}`, tone: delta >= 0 ? "text-[#A7F3D0]" : "text-danger" },
          { label: "Raízes reais", value: rootsText, tone: "text-[#BAE6FD]" },
        ];
        explanation = `Como a ${quadA > 0 ? "> 0, a concavidade é para CIMA (V é ponto de mínimo)" : "< 0, a concavidade é para BAIXO (V é ponto de máximo)"}. O termo c = ${fmtPt(quadC, 1)} fixa o corte no eixo Y e Δ = ${fmtPt(delta, 2)} decide quantas vezes a parábola toca o eixo X.`;
      }
    } else if (kind === "exponencial") {
      formula = `f(x) = ${fmtPt(expA, 1)} · (${fmtPt(expB, 2)})ˣ`;
      if (inGrid(0, expA)) {
        dots.push({ x: 0, y: expA, color: "#F59E0B", label: `(0; ${fmtPt(expA, 1)})`, dx: 8, dy: -8 });
      }
      if (inGrid(1, expA * expB)) {
        dots.push({ x: 1, y: expA * expB, color: "#38BDF8", label: `(1; ${fmtPt(expA * expB, 2)})`, dx: 8, dy: -6 });
      }
      badges = [
        { label: "Intercepto Y", value: `(0; ${fmtPt(expA, 1)})`, tone: "text-[#FDE68A]" },
        { label: "Assíntota", value: "Horizontal: y = 0", tone: "text-[#FCA5A5]" },
        {
          label: "Tendência",
          value:
            expB > 1
              ? "Cresce rápido (b > 1)"
              : expB < 1
                ? "Decai para 0 (0 < b < 1)"
                : "Constante (b = 1)",
          tone: "text-[#BAE6FD]",
        },
      ];
      explanation = `Como b⁰ = 1, a curva sempre passa por (0; ${fmtPt(expA, 1)}). A cada passo +1 em x, o valor de y é multiplicado por ${fmtPt(expB, 2)}. A reta tracejada y = 0 é a assíntota: a curva chega pertinho sem jamais cruzar!`;
    } else if (kind === "logaritmica") {
      const shiftStr =
        Math.abs(logC) < 1e-6
          ? ""
          : logC > 0
            ? ` + ${fmtPt(logC, 1)}`
            : ` − ${fmtPt(Math.abs(logC), 1)}`;
      formula = `f(x) = log_${fmtPt(logB, 2)}(x)${shiftStr}`;
      const invalidBase = Math.abs(logB - 1) < 1e-6;
      const rootX = !invalidBase ? Math.pow(logB, -logC) : null;
      if (rootX !== null && inGrid(rootX, 0)) {
        dots.push({ x: rootX, y: 0, color: "#10B981", label: `Raiz (${fmtPt(rootX, 2)}; 0)`, dx: 6, dy: 16 });
      }
      if (!invalidBase && inGrid(logB, 1 + logC)) {
        dots.push({
          x: logB,
          y: 1 + logC,
          color: "#38BDF8",
          label: `(${fmtPt(logB, 2)}; ${fmtPt(1 + logC, 1)})`,
          dx: 6,
          dy: -8,
        });
      }
      badges = [
        { label: "Domínio", value: "x > 0 (só lado direito)", tone: "text-[#FDE68A]" },
        { label: "Assíntota", value: "Vertical: x = 0", tone: "text-[#FCA5A5]" },
        {
          label: "Raiz (f(x) = 0)",
          value: rootX !== null ? `x = ${fmtPt(rootX, 2)}` : "Base b = 1 inválida",
          tone: "text-[#A7F3D0]",
        },
      ];
      explanation = invalidBase
        ? "Na função logarítmica, a base b precisa ser positiva e diferente de 1 (b > 0 e b ≠ 1)."
        : `O logaritmo só existe para x > 0 (a reta vertical x = 0 é a assíntota). Com base b = ${fmtPt(logB, 2)} (${logB > 1 ? "b > 1 → crescente" : "0 < b < 1 → decrescente"}), a curva corta o eixo X em x = ${fmtPt(rootX ?? 1, 2)}.`;
    } else {
      formula = `f(x) = ${fmtPt(sinA, 1)} · sen(${fmtPt(sinB, 2)}·x)`;
      const period = (2 * Math.PI) / sinB;
      const peakX = Math.PI / (2 * sinB);
      dots.push({ x: 0, y: 0, color: "#10B981", label: "(0; 0)", dx: 6, dy: 15 });
      if (inGrid(peakX, sinA)) {
        dots.push({
          x: peakX,
          y: sinA,
          color: "#F59E0B",
          label: `Máx (${fmtPt(peakX, 2)}; ${fmtPt(sinA, 1)})`,
          dx: 6,
          dy: -8,
        });
      }
      const halfPeriod = Math.PI / sinB;
      if (inGrid(halfPeriod, 0)) {
        dots.push({ x: halfPeriod, y: 0, color: "#10B981", label: `Raiz`, dx: 4, dy: 15 });
      }
      badges = [
        { label: "Amplitude (|A|)", value: `${fmtPt(sinA, 1)} u`, tone: "text-[#FDE68A]" },
        { label: "Período (T = 2π/B)", value: `${fmtPt(period, 2)} rad`, tone: "text-[#BAE6FD]" },
        { label: "Imagem", value: `[−${fmtPt(sinA, 1)}; +${fmtPt(sinA, 1)}]`, tone: "text-[#A7F3D0]" },
      ];
      explanation = `A amplitude A = ${fmtPt(sinA, 1)} controla a altura máxima e mínima da onda. O fator B = ${fmtPt(sinB, 2)} comprime ou estica a onda na horizontal: quanto maior B, menor o período T = 2π/B = ${fmtPt(period, 2)}!`;
    }

    return { dots, formula, badges, explanation };
  }, [kind, afimA, afimB, quadA, quadB, quadC, expA, expB, logB, logC, sinA, sinB]);

  const quadXv = kind === "quadratica" && Math.abs(quadA) > 1e-6 ? -quadB / (2 * quadA) : null;
  const sinPeriod = (2 * Math.PI) / sinB;

  return (
    <section
      className={`my-6 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 ${className}`}
      aria-label="Laboratório Visual de Funções no Plano Cartesiano"
    >
      {/* Cabeçalho */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
            <Activity size={14} aria-hidden="true" />
            Matemática · Funções no Plano Cartesiano
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Laboratório Visual de Funções
          </h3>
          <p className="mt-0.5 text-xs text-text-soft">
            Mova os parâmetros e veja instantaneamente o efeito em raízes, vértice, assíntotas, amplitude e período.
          </p>
        </div>

        <button
          type="button"
          onClick={resetCurrent}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text hover:border-line-strong focus-visible:shadow-focus"
        >
          <RotateCcw size={13} aria-hidden="true" />
          Resetar
        </button>
      </div>

      {/* Abas das 5 famílias de funções */}
      <div
        className="mb-4 flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Famílias de funções matemáticas"
      >
        {FUNCTION_TABS.map((tab) => {
          const active = tab.id === kind;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setKind(tab.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:shadow-focus ${
                active
                  ? "border-[#0EA5E9]/60 bg-[#0EA5E9]/15 text-[#BAE6FD]"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Grid principal: Plano Cartesiano SVG + Painel de Parâmetros e Pontos */}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,380px)_1fr]">
        {/* Plano Cartesiano SVG */}
        <div className="overflow-hidden rounded-xl border border-line bg-[#0B0D12]">
          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="block h-auto w-full"
            role="img"
            aria-label={`Gráfico no plano cartesiano da função ${analysis.formula}. ${analysis.explanation}`}
          >
            <defs>
              <clipPath id={`${uid}-clip`}>
                <rect
                  x={GRID_PAD}
                  y={GRID_PAD}
                  width={SVG_SIZE - GRID_PAD * 2}
                  height={SVG_SIZE - GRID_PAD * 2}
                />
              </clipPath>
            </defs>

            {/* Região fora do domínio na Logarítmica (x <= 0) */}
            {kind === "logaritmica" && (
              <rect
                x={GRID_PAD}
                y={GRID_PAD}
                width={toGridX(0) - GRID_PAD}
                height={SVG_SIZE - GRID_PAD * 2}
                fill="#F87171"
                opacity="0.07"
              />
            )}

            {/* Malha cartesiana (-6 a 6) */}
            {Array.from({ length: 13 }).map((_, idx) => {
              const v = GRID_MIN + idx;
              const isAxis = v === 0;
              const px = toGridX(v);
              const py = toGridY(v);
              return (
                <g key={v}>
                  <line
                    x1={px}
                    y1={GRID_PAD}
                    x2={px}
                    y2={SVG_SIZE - GRID_PAD}
                    stroke={isAxis ? "#64748B" : "#1C212C"}
                    strokeWidth={isAxis ? 1.6 : 1}
                  />
                  <line
                    x1={GRID_PAD}
                    y1={py}
                    x2={SVG_SIZE - GRID_PAD}
                    y2={py}
                    stroke={isAxis ? "#64748B" : "#1C212C"}
                    strokeWidth={isAxis ? 1.6 : 1}
                  />
                  {v !== 0 && v % 2 === 0 && (
                    <>
                      <text
                        x={px}
                        y={toGridY(0) + 14}
                        textAnchor="middle"
                        fill="#8A93A6"
                        fontSize="9.5"
                      >
                        {v}
                      </text>
                      <text
                        x={toGridX(0) - 10}
                        y={py + 3}
                        textAnchor="end"
                        fill="#8A93A6"
                        fontSize="9.5"
                      >
                        {v}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Rótulos dos eixos */}
            <text x={SVG_SIZE - GRID_PAD + 10} y={toGridY(0) + 4} fill="#F2F4F8" fontSize="11" fontWeight="700">
              x
            </text>
            <text x={toGridX(0) + 8} y={GRID_PAD - 8} fill="#F2F4F8" fontSize="11" fontWeight="700">
              y
            </text>

            {/* Guias especiais dentro do clip */}
            <g clipPath={`url(#${uid}-clip)`}>
              {/* Triângulo de inclinação na função Afim */}
              {kind === "afim" && Math.abs(afimA) > 1e-6 && inGrid(0, afimB) && inGrid(1, afimA + afimB) && (
                <g>
                  <line
                    x1={toGridX(0)}
                    y1={toGridY(afimB)}
                    x2={toGridX(1)}
                    y2={toGridY(afimB)}
                    stroke="#38BDF8"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={toGridX(1)}
                    y1={toGridY(afimB)}
                    x2={toGridX(1)}
                    y2={toGridY(afimA + afimB)}
                    stroke="#38BDF8"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={toGridX(1) + 5}
                    y={toGridY(afimB + afimA / 2) + 3}
                    fill="#BAE6FD"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    Δy = {fmtPt(afimA, 1)}
                  </text>
                </g>
              )}

              {/* Eixo de simetria na Quadrática */}
              {kind === "quadratica" && quadXv !== null && quadXv >= GRID_MIN && quadXv <= GRID_MAX && (
                <line
                  x1={toGridX(quadXv)}
                  y1={GRID_PAD}
                  x2={toGridX(quadXv)}
                  y2={SVG_SIZE - GRID_PAD}
                  stroke="#A855F7"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                  opacity="0.7"
                />
              )}

              {/* Assíntota horizontal na Exponencial */}
              {kind === "exponencial" && (
                <g>
                  <line
                    x1={GRID_PAD}
                    y1={toGridY(0)}
                    x2={SVG_SIZE - GRID_PAD}
                    y2={toGridY(0)}
                    stroke="#F87171"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={GRID_PAD + 8}
                    y={toGridY(0) - 7}
                    fill="#FCA5A5"
                    fontSize="10"
                    fontWeight="700"
                  >
                    Assíntota y = 0
                  </text>
                </g>
              )}

              {/* Assíntota vertical na Logarítmica */}
              {kind === "logaritmica" && (
                <g>
                  <line
                    x1={toGridX(0)}
                    y1={GRID_PAD}
                    x2={toGridX(0)}
                    y2={SVG_SIZE - GRID_PAD}
                    stroke="#F87171"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={toGridX(0) - 6}
                    y={GRID_PAD + 16}
                    textAnchor="end"
                    fill="#FCA5A5"
                    fontSize="10"
                    fontWeight="700"
                  >
                    Assíntota x = 0
                  </text>
                </g>
              )}

              {/* Faixas de Amplitude e Período no Seno */}
              {kind === "seno" && (
                <g>
                  <line
                    x1={GRID_PAD}
                    y1={toGridY(sinA)}
                    x2={SVG_SIZE - GRID_PAD}
                    y2={toGridY(sinA)}
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    opacity="0.75"
                  />
                  <line
                    x1={GRID_PAD}
                    y1={toGridY(-sinA)}
                    x2={SVG_SIZE - GRID_PAD}
                    y2={toGridY(-sinA)}
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    opacity="0.75"
                  />
                  {/* Indicador vertical de Amplitude |A| no primeiro pico */}
                  {Math.PI / (2 * sinB) <= 5.5 && (
                    <g>
                      <line
                        x1={toGridX(Math.PI / (2 * sinB))}
                        y1={toGridY(0)}
                        x2={toGridX(Math.PI / (2 * sinB))}
                        y2={toGridY(sinA)}
                        stroke="#F59E0B"
                        strokeWidth="1.8"
                        strokeDasharray="3 2"
                      />
                      <text
                        x={toGridX(Math.PI / (2 * sinB)) + 6}
                        y={toGridY(sinA / 2) + 3}
                        fill="#FDE68A"
                        fontSize="10"
                        fontWeight="700"
                      >
                        A = {fmtPt(sinA, 1)}
                      </text>
                    </g>
                  )}
                  {/* Indicador horizontal de Período T (centrado em [-T/2, T/2] quando T <= 11.4) */}
                  {(() => {
                    const useFull = sinPeriod <= 11.4;
                    const xStart = useFull ? -sinPeriod / 2 : -Math.PI;
                    const xEnd = useFull ? sinPeriod / 2 : Math.PI;
                    const guideY = Math.max(-5.1, -sinA - 0.65);
                    return (
                      <g>
                        <line
                          x1={toGridX(xStart)}
                          y1={toGridY(guideY)}
                          x2={toGridX(xEnd)}
                          y2={toGridY(guideY)}
                          stroke="#38BDF8"
                          strokeWidth="1.8"
                        />
                        <line
                          x1={toGridX(xStart)}
                          y1={toGridY(guideY + 0.22)}
                          x2={toGridX(xStart)}
                          y2={toGridY(guideY - 0.22)}
                          stroke="#38BDF8"
                          strokeWidth="1.6"
                        />
                        <line
                          x1={toGridX(xEnd)}
                          y1={toGridY(guideY + 0.22)}
                          x2={toGridX(xEnd)}
                          y2={toGridY(guideY - 0.22)}
                          stroke="#38BDF8"
                          strokeWidth="1.6"
                        />
                        <text
                          x={toGridX((xStart + xEnd) / 2)}
                          y={toGridY(guideY - 0.38)}
                          textAnchor="middle"
                          fill="#BAE6FD"
                          fontSize="10"
                          fontWeight="700"
                        >
                          {useFull ? `Período T = ${fmtPt(sinPeriod, 2)}` : `½ Período = ${fmtPt(sinPeriod / 2, 2)}`}
                        </text>
                      </g>
                    );
                  })()}
                </g>
              )}

              {/* Curva da função */}
              {curvePath && (
                <path
                  d={curvePath}
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Pontos especiais destacados */}
              {analysis.dots.map((dot, idx) => (
                <g key={idx}>
                  <circle
                    cx={toGridX(dot.x)}
                    cy={toGridY(dot.y)}
                    r="5"
                    fill={dot.color}
                    stroke="#0B0D12"
                    strokeWidth="1.6"
                  />
                  <text
                    x={toGridX(dot.x) + (dot.dx ?? 6)}
                    y={toGridY(dot.y) + (dot.dy ?? -8)}
                    fill={dot.color}
                    fontSize="10"
                    fontWeight="700"
                  >
                    {dot.label}
                  </text>
                </g>
              ))}
            </g>

            {/* Borda da área do plano */}
            <rect
              x={GRID_PAD}
              y={GRID_PAD}
              width={SVG_SIZE - GRID_PAD * 2}
              height={SVG_SIZE - GRID_PAD * 2}
              fill="none"
              stroke="#262B36"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Painel direito: Expressão, Sliders e Explicação */}
        <div className="flex flex-col gap-3">
          {/* Expressão algébrica ao vivo */}
          <div className="rounded-xl border border-[#0EA5E9]/35 bg-[#0EA5E9]/10 px-3.5 py-2.5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#BAE6FD]">
              Expressão atual
            </div>
            <div className="mt-0.5 font-display text-lg font-semibold text-text tabular-nums">
              {analysis.formula}
            </div>
          </div>

          {/* Sliders contextuais por função */}
          <div className="space-y-3 rounded-xl border border-line bg-surface-2 p-3.5">
            {kind === "afim" && (
              <>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-afim-a`} className="font-medium text-text-soft">
                      Coeficiente angular (a)
                    </label>
                    <span className="font-semibold text-[#BAE6FD] tabular-nums">{fmtPt(afimA, 1)}</span>
                  </div>
                  <input
                    id={`${uid}-afim-a`}
                    type="range"
                    min={-3}
                    max={3}
                    step={0.5}
                    value={afimA}
                    onChange={(e) => setAfimA(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#0EA5E9] focus-visible:shadow-focus"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-afim-b`} className="font-medium text-text-soft">
                      Coeficiente linear (b)
                    </label>
                    <span className="font-semibold text-[#FDE68A] tabular-nums">{fmtPt(afimB, 1)}</span>
                  </div>
                  <input
                    id={`${uid}-afim-b`}
                    type="range"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={afimB}
                    onChange={(e) => setAfimB(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#F59E0B] focus-visible:shadow-focus"
                  />
                </div>
              </>
            )}

            {kind === "quadratica" && (
              <>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-quad-a`} className="font-medium text-text-soft">
                      Concavidade (a)
                    </label>
                    <span className="font-semibold text-[#BAE6FD] tabular-nums">{fmtPt(quadA, 2)}</span>
                  </div>
                  <input
                    id={`${uid}-quad-a`}
                    type="range"
                    min={-2}
                    max={2}
                    step={0.25}
                    value={quadA}
                    onChange={(e) => setQuadA(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#0EA5E9] focus-visible:shadow-focus"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-quad-b`} className="font-medium text-text-soft">
                      Termo linear (b)
                    </label>
                    <span className="font-semibold text-[#D8B4FE] tabular-nums">{fmtPt(quadB, 1)}</span>
                  </div>
                  <input
                    id={`${uid}-quad-b`}
                    type="range"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={quadB}
                    onChange={(e) => setQuadB(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#A855F7] focus-visible:shadow-focus"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-quad-c`} className="font-medium text-text-soft">
                      Intercepto Y (c)
                    </label>
                    <span className="font-semibold text-[#FDE68A] tabular-nums">{fmtPt(quadC, 1)}</span>
                  </div>
                  <input
                    id={`${uid}-quad-c`}
                    type="range"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={quadC}
                    onChange={(e) => setQuadC(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#F59E0B] focus-visible:shadow-focus"
                  />
                </div>
              </>
            )}

            {kind === "exponencial" && (
              <>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-exp-a`} className="font-medium text-text-soft">
                      Valor inicial (a)
                    </label>
                    <span className="font-semibold text-[#FDE68A] tabular-nums">{fmtPt(expA, 1)}</span>
                  </div>
                  <input
                    id={`${uid}-exp-a`}
                    type="range"
                    min={-3}
                    max={3}
                    step={0.5}
                    value={expA}
                    onChange={(e) => setExpA(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#F59E0B] focus-visible:shadow-focus"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-exp-b`} className="font-medium text-text-soft">
                      Base (b &gt; 0)
                    </label>
                    <span className="font-semibold text-[#BAE6FD] tabular-nums">{fmtPt(expB, 2)}</span>
                  </div>
                  <input
                    id={`${uid}-exp-b`}
                    type="range"
                    min={0.25}
                    max={3}
                    step={0.25}
                    value={expB}
                    onChange={(e) => setExpB(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#0EA5E9] focus-visible:shadow-focus"
                  />
                </div>
              </>
            )}

            {kind === "logaritmica" && (
              <>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-log-b`} className="font-medium text-text-soft">
                      Base do logaritmo (b &gt; 0, b ≠ 1)
                    </label>
                    <span className="font-semibold text-[#BAE6FD] tabular-nums">{fmtPt(logB, 2)}</span>
                  </div>
                  <input
                    id={`${uid}-log-b`}
                    type="range"
                    min={0.25}
                    max={4}
                    step={0.25}
                    value={logB}
                    onChange={(e) => setLogB(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#0EA5E9] focus-visible:shadow-focus"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-log-c`} className="font-medium text-text-soft">
                      Deslocamento vertical (+c)
                    </label>
                    <span className="font-semibold text-[#A7F3D0] tabular-nums">{fmtPt(logC, 1)}</span>
                  </div>
                  <input
                    id={`${uid}-log-c`}
                    type="range"
                    min={-2.5}
                    max={2.5}
                    step={0.5}
                    value={logC}
                    onChange={(e) => setLogC(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#10B981] focus-visible:shadow-focus"
                  />
                </div>
              </>
            )}

            {kind === "seno" && (
              <>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-sin-a`} className="font-medium text-text-soft">
                      Amplitude (A)
                    </label>
                    <span className="font-semibold text-[#FDE68A] tabular-nums">{fmtPt(sinA, 1)}</span>
                  </div>
                  <input
                    id={`${uid}-sin-a`}
                    type="range"
                    min={0.5}
                    max={4}
                    step={0.5}
                    value={sinA}
                    onChange={(e) => setSinA(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#F59E0B] focus-visible:shadow-focus"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`${uid}-sin-b`} className="font-medium text-text-soft">
                      Frequência angular (B)
                    </label>
                    <span className="font-semibold text-[#BAE6FD] tabular-nums">{fmtPt(sinB, 2)}</span>
                  </div>
                  <input
                    id={`${uid}-sin-b`}
                    type="range"
                    min={0.5}
                    max={3}
                    step={0.25}
                    value={sinB}
                    onChange={(e) => setSinB(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface accent-[#0EA5E9] focus-visible:shadow-focus"
                  />
                </div>
              </>
            )}
          </div>

          {/* Pontos especiais resumidos */}
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {analysis.badges.map((b) => (
              <div key={b.label} className="rounded-xl border border-line bg-surface-2 px-3 py-2">
                <div className="text-[10.5px] text-text-muted">{b.label}</div>
                <div className={`mt-0.5 text-xs font-semibold tabular-nums ${b.tone}`}>
                  {b.value}
                </div>
              </div>
            ))}
          </div>

          {/* Explicação em português simples */}
          <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs leading-relaxed text-text-soft">
            <span className="mb-1 inline-flex items-center gap-1 font-semibold text-text">
              <Sparkles size={13} className="text-[#38BDF8]" aria-hidden="true" />
              O que os parâmetros estão fazendo?
            </span>
            <p>{analysis.explanation}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
