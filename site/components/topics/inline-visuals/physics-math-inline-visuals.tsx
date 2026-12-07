"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Flame, Pause, Play, RotateCcw, Snowflake } from "lucide-react";

interface InlineVisualProps {
  className?: string;
}

/* ============================================================================
 * Utilitários compartilhados (formatação PT-BR e prefers-reduced-motion)
 * ========================================================================== */

function formatBR(value: number, digits = 1): string {
  const normalized = Math.abs(value) < 1e-9 ? 0 : value;
  return normalized.toFixed(digits).replace(".", ",");
}

function formatSignedBR(value: number, digits = 1): string {
  const normalized = Math.abs(value) < 1e-9 ? 0 : value;
  const formatted = Math.abs(normalized).toFixed(digits).replace(".", ",");
  if (normalized > 0) return `+${formatted}`;
  if (normalized < 0) return `−${formatted}`;
  return formatted;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

function useAnimationClock(playing: boolean): number {
  const [timeSec, setTimeSec] = useState(0);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = Math.min((now - lastFrameRef.current) / 1000, 0.05);
        setTimeSec((prev) => prev + dt);
      }
      lastFrameRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [playing]);

  return timeSec;
}

/* ============================================================================
 * 1. EFEITO FOTOELÉTRICO (PhotoelectricEffectInlineVisual)
 *    E_cinética = h·ν − φ
 * ========================================================================== */

interface MetalSpec {
  id: "cs" | "na" | "zn";
  name: string;
  symbol: string;
  phi: number; // eV
  plateFill: string;
  plateStroke: string;
}

const METALS: readonly MetalSpec[] = [
  {
    id: "cs",
    name: "Césio",
    symbol: "Cs",
    phi: 2.1,
    plateFill: "#334155",
    plateStroke: "#94A3B8",
  },
  {
    id: "na",
    name: "Sódio",
    symbol: "Na",
    phi: 2.3,
    plateFill: "#3B4252",
    plateStroke: "#CBD5E1",
  },
  {
    id: "zn",
    name: "Zinco",
    symbol: "Zn",
    phi: 4.3,
    plateFill: "#2B3445",
    plateStroke: "#7DD3FC",
  },
];

const HC_EV_NM = 1239.84198;

function wavelengthToVisual(nm: number): { hex: string; label: string; isUV: boolean } {
  if (nm < 380) {
    return { hex: "#C084FC", label: "Ultravioleta (UV)", isUV: true };
  }
  if (nm < 435) {
    return { hex: "#8B5CF6", label: "Violeta", isUV: false };
  }
  if (nm < 475) {
    return { hex: "#38BDF8", label: "Azul", isUV: false };
  }
  if (nm < 500) {
    return { hex: "#06B6D4", label: "Ciano", isUV: false };
  }
  if (nm < 565) {
    return { hex: "#10B981", label: "Verde", isUV: false };
  }
  if (nm < 590) {
    return { hex: "#FACC15", label: "Amarelo", isUV: false };
  }
  if (nm < 625) {
    return { hex: "#F97316", label: "Laranja", isUV: false };
  }
  return { hex: "#EF4444", label: "Vermelho", isUV: false };
}

export function PhotoelectricEffectInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [metalId, setMetalId] = useState<MetalSpec["id"]>("cs");
  // Slider vai de 0 (700 nm - Vermelho, menor energia) até 460 (240 nm - UV, maior energia)
  const [energySlider, setEnergySlider] = useState<number>(280); // 420 nm (Violeta)
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  const timeSec = useAnimationClock(playing);

  const metal = METALS.find((m) => m.id === metalId) ?? METALS[0];
  const wavelength = 700 - energySlider; // 700 nm -> 240 nm
  const spectral = wavelengthToVisual(wavelength);

  const photonEnergy = HC_EV_NM / wavelength; // eV
  const frequency14Hz = 2997.92458 / wavelength; // × 10¹⁴ Hz
  const cutoffNm = HC_EV_NM / metal.phi;
  const hasEmission = photonEnergy > metal.phi;
  const kineticEnergy = hasEmission ? photonEnergy - metal.phi : 0; // eV
  // v = sqrt(2 * Ec * e / m_e) em km/s
  const maxSpeedKmS = hasEmission
    ? Math.sqrt((2 * kineticEnergy * 1.602176634e-19) / 9.1093837e-31) / 1000
    : 0;

  // Velocidade visual dos elétrons (proporcional à raiz de E_cin)
  const visualElectronSpeed = hasEmission
    ? 0.28 + 0.72 * Math.min(1, Math.sqrt(kineticEnergy / 3.07))
    : 0;

  // 3 feixes de fótons saindo da fonte (x=88, y=72) até a placa metálica (x=242, y=132..204)
  const photonStreams = [
    { startX: 88, startY: 66, endX: 244, endY: 122, offset: 0.0 },
    { startX: 82, startY: 78, endX: 244, endY: 162, offset: 0.33 },
    { startX: 76, startY: 90, endX: 244, endY: 202, offset: 0.67 },
  ];

  // 5 elétrons emitidos a partir da placa (x=258) até o ânodo coletor (x=548)
  const electronTracks = [
    { y0: 122, dy: -8, phase: 0.05 },
    { y0: 142, dy: 4, phase: 0.27 },
    { y0: 162, dy: -4, phase: 0.49 },
    { y0: 182, dy: 8, phase: 0.71 },
    { y0: 202, dy: -6, phase: 0.91 },
  ];

  const ariaDescription = `Simulação do Efeito Fotoelétrico em placa de ${metal.name} com função trabalho ${formatBR(metal.phi, 1)} elétron-volts. Luz incidente de ${wavelength} nanômetros (${spectral.label}), energia do fóton ${formatBR(photonEnergy, 2)} eV. ${
    hasEmission
      ? `Há emissão de elétrons com energia cinética máxima de ${formatBR(kineticEnergy, 2)} eV.`
      : `Sem emissão de elétrons pois a energia do fóton é menor ou igual à função trabalho.`
  }`;

  return (
    <section
      aria-label="Laboratório interativo de Efeito Fotoelétrico"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className}`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            Física Moderna · Simulador
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-text">
            Efeito Fotoelétrico:{" "}
            <span className="font-mono text-[#BAE6FD]">
              E<sub>cin</sub> = h·ν − φ
            </span>
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-text-soft">
            Escolha o metal e deslize a cor da luz para testar quando os fótons arrancam elétrons da placa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text hover:border-line-strong focus-visible:shadow-focus"
        >
          {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {/* Controles: Metal + Comprimento de Onda */}
      <div className="mt-4 grid gap-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-text-muted">
            1. Placa metálica (função trabalho φ)
          </span>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Selecionar metal da placa">
            {METALS.map((item) => {
              const active = item.id === metal.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMetalId(item.id)}
                  aria-pressed={active}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition focus-visible:shadow-focus ${
                    active
                      ? "border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#BAE6FD]"
                      : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                  }`}
                >
                  {item.name}{" "}
                  <span className="font-mono text-[11px] opacity-85">
                    φ={formatBR(item.phi, 1)} eV
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${uid}-wl`}
              className="text-xs font-semibold uppercase tracking-wider text-text-muted"
            >
              2. Comprimento de onda (λ) e cor da luz
            </label>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-xs font-semibold"
              style={{ color: spectral.hex }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: spectral.hex }}
                aria-hidden="true"
              />
              {wavelength} nm · {spectral.label}
            </span>
          </div>

          <div className="mt-2.5">
            <input
              id={`${uid}-wl`}
              type="range"
              min={0}
              max={460}
              step={5}
              value={energySlider}
              onChange={(e) => setEnergySlider(Number(e.target.value))}
              aria-valuetext={`${wavelength} nanômetros, ${spectral.label}, energia ${formatBR(photonEnergy, 2)} elétron-volts`}
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full focus-visible:shadow-focus"
              style={{
                background:
                  "linear-gradient(90deg, #EF4444 0%, #F97316 18%, #FACC15 28%, #10B981 42%, #06B6D4 50%, #38BDF8 58%, #8B5CF6 70%, #C084FC 100%)",
              }}
            />
            <div className="mt-1 flex justify-between text-[11px] text-text-muted">
              <span>700 nm (Vermelho · menos energia)</span>
              <span>λ corte ≈ {Math.round(cutoffNm)} nm</span>
              <span>240 nm (UV · mais energia)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Ilustração SVG */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-[#0B0D12] p-2">
        <svg
          viewBox="0 0 640 280"
          role="img"
          aria-label={ariaDescription}
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id={`${uid}-beam`} x1="0%" y1="0%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={spectral.hex} stopOpacity="0.46" />
              <stop offset="100%" stopColor={spectral.hex} stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.01" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.04" />
            </linearGradient>
            <radialGradient id={`${uid}-electron`} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </radialGradient>
            <filter id={`${uid}-glow`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Câmara de vácuo (tubo de vidro) */}
          <rect
            x="210"
            y="84"
            width="370"
            height="146"
            rx="24"
            fill={`url(#${uid}-glass)`}
            stroke="#3A4152"
            strokeWidth="1.5"
          />
          <text
            x="395"
            y="102"
            textAnchor="middle"
            fill="#8A93A6"
            fontSize="11"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            CÂMARA A VÁCUO
          </text>

          {/* Feixe luminoso cônico */}
          <polygon
            points="72,62 92,94 244,212 244,112"
            fill={`url(#${uid}-beam)`}
          />
          {spectral.isUV && (
            <polygon
              points="72,62 92,94 244,212 244,112"
              fill="none"
              stroke="#C084FC"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.55"
            />
          )}

          {/* Lanterna / Fonte de luz */}
          <g transform="translate(56, 62) rotate(24)">
            <rect
              x="-24"
              y="-16"
              width="42"
              height="32"
              rx="6"
              fill="#1E232E"
              stroke="#6B7484"
              strokeWidth="1.5"
            />
            <polygon
              points="18,-16 32,-24 32,24 18,16"
              fill="#171B24"
              stroke="#6B7484"
              strokeWidth="1.5"
            />
            <rect
              x="29"
              y="-21"
              width="5"
              height="42"
              rx="2"
              fill={spectral.hex}
              filter={`url(#${uid}-glow)`}
            />
          </g>
          <text x="64" y="20" textAnchor="middle" fill="#F2F4F8" fontSize="11.5" fontWeight="600">
            Fonte de Luz
          </text>
          <text x="64" y="34" textAnchor="middle" fill={spectral.hex} fontSize="11" fontWeight="600">
            h·ν = {formatBR(photonEnergy, 2)} eV
          </text>

          {/* Fótons animados viajando da fonte até a placa metálica */}
          {photonStreams.map((stream, sIdx) =>
            [0, 0.5].map((halfOffset, pIdx) => {
              const progress = (timeSec * 0.65 + stream.offset + halfOffset) % 1;
              const px = stream.startX + (stream.endX - stream.startX) * progress;
              const py = stream.startY + (stream.endY - stream.startY) * progress;
              const angle =
                (Math.atan2(stream.endY - stream.startY, stream.endX - stream.startX) * 180) /
                Math.PI;
              return (
                <g
                  key={`${sIdx}-${pIdx}`}
                  transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${angle.toFixed(1)})`}
                >
                  <path
                    d="M -14 0 Q -10.5 -4.5 -7 0 T 0 0"
                    fill="none"
                    stroke={spectral.hex}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="3"
                    cy="0"
                    r="3.2"
                    fill={spectral.hex}
                    filter={`url(#${uid}-glow)`}
                  />
                </g>
              );
            })
          )}

          {/* Placa metálica (Cátodo) */}
          <rect
            x="244"
            y="110"
            width="16"
            height="104"
            rx="4"
            fill={metal.plateFill}
            stroke={metal.plateStroke}
            strokeWidth="2"
          />
          <text
            x="252"
            y="72"
            textAnchor="middle"
            fill="#F2F4F8"
            fontSize="11.5"
            fontWeight="600"
          >
            Placa de {metal.name} ({metal.symbol})
          </text>

          {/* Ânodo coletor */}
          <rect
            x="546"
            y="114"
            width="12"
            height="96"
            rx="3"
            fill="#1E232E"
            stroke={hasEmission ? "#10B981" : "#6B7484"}
            strokeWidth="2"
          />
          <text
            x="552"
            y="72"
            textAnchor="middle"
            fill="#A7AFBF"
            fontSize="11"
            fontWeight="600"
          >
            Coletor (+)
          </text>

          {/* Elétrons ejetados (SOMENTE se h·ν > φ) */}
          {hasEmission ? (
            electronTracks.map((track, idx) => {
              const p = (timeSec * visualElectronSpeed + track.phase) % 1;
              const ex = 264 + p * 276;
              const ey = track.y0 + track.dy * p;
              return (
                <g key={idx}>
                  {/* Rastro cinético */}
                  <line
                    x1={Math.max(264, ex - 16 - 16 * visualElectronSpeed)}
                    y1={ey}
                    x2={ex}
                    y2={ey}
                    stroke="#38BDF8"
                    strokeWidth="1.8"
                    strokeOpacity="0.45"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={ex}
                    cy={ey}
                    r="6.5"
                    fill={`url(#${uid}-electron)`}
                    filter={`url(#${uid}-glow)`}
                  />
                  <text
                    x={ex}
                    y={ey + 3.2}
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
          ) : (
            <g>
              {/* Aviso claro dentro da câmara quando hν ≤ φ */}
              <rect
                x="294"
                y="134"
                width="224"
                height="54"
                rx="10"
                fill="#171B24"
                stroke="#F87171"
                strokeOpacity="0.55"
                strokeWidth="1.2"
              />
              <text
                x="406"
                y="156"
                textAnchor="middle"
                fill="#F87171"
                fontSize="12"
                fontWeight="700"
              >
                ZERO elétrons ejetados
              </text>
              <text
                x="406"
                y="174"
                textAnchor="middle"
                fill="#A7AFBF"
                fontSize="10.5"
              >
                h·ν ({formatBR(photonEnergy, 2)} eV) ≤ φ ({formatBR(metal.phi, 1)} eV)
              </text>
            </g>
          )}

          {/* Circuito externo com amperímetro */}
          <path
            d="M 252 214 L 252 256 L 372 256 M 436 256 L 552 256 L 552 210"
            fill="none"
            stroke={hasEmission ? "#10B981" : "#3A4152"}
            strokeWidth="2"
            strokeDasharray={hasEmission ? "none" : "4 4"}
          />
          <circle
            cx="404"
            cy="256"
            r="17"
            fill="#12151C"
            stroke={hasEmission ? "#10B981" : "#6B7484"}
            strokeWidth="2"
          />
          <text
            x="404"
            y="260"
            textAnchor="middle"
            fill={hasEmission ? "#A7F3D0" : "#8A93A6"}
            fontSize="12"
            fontWeight="700"
          >
            A
          </text>
          <text
            x="505"
            y="246"
            textAnchor="middle"
            fill={hasEmission ? "#A7F3D0" : "#8A93A6"}
            fontSize="9.8"
            fontWeight="600"
          >
            {hasEmission ? "Corrente fotoelétrica (I > 0)" : "Sem corrente (I = 0)"}
          </text>
        </svg>
      </div>

      {/* Leituras numéricas */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Energia do fóton (h·ν)</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-text">
            {formatBR(photonEnergy, 2)} eV
          </div>
          <div className="text-[11px] text-text-muted">
            ν ≈ {formatBR(frequency14Hz, 2)}×10¹⁴ Hz
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Função trabalho (φ)</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-[#FDE68A]">
            {formatBR(metal.phi, 1)} eV
          </div>
          <div className="text-[11px] text-text-muted">
            Metal: {metal.name} ({metal.symbol})
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Energia cinética (E_cin)</div>
          <div
            className={`mt-0.5 font-mono text-sm font-semibold ${
              hasEmission ? "text-[#A7F3D0]" : "text-danger"
            }`}
          >
            {formatBR(kineticEnergy, 2)} eV
          </div>
          <div className="text-[11px] text-text-muted">
            {hasEmission ? "Emissão ativa" : "Abaixo do limiar"}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Velocidade máx. (e⁻)</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-[#BAE6FD]">
            {hasEmission ? `${Math.round(maxSpeedKmS).toLocaleString("pt-BR")} km/s` : "0 km/s"}
          </div>
          <div className="text-[11px] text-text-muted">v ∝ √E_cin</div>
        </div>
      </div>

      {/* Explicação didática */}
      <p className="mt-3 rounded-xl border border-line bg-[#0B0D12]/80 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft">
        <strong className="text-text">O que observar:</strong>{" "}
        {hasEmission ? (
          <>
            Cada fóton de <strong className="text-text">{wavelength} nm</strong> carrega{" "}
            <strong className="text-text">{formatBR(photonEnergy, 2)} eV</strong>, superando a
            barreira φ = {formatBR(metal.phi, 1)} eV do {metal.name}. O excedente (
            <strong className="text-[#A7F3D0]">{formatBR(kineticEnergy, 2)} eV</strong>) vira
            energia cinética dos fotoelétrons — quanto menor λ, mais rápidos eles saem!
          </>
        ) : (
          <>
            Mesmo que aumentássemos muito o brilho da lâmpada, nenhum elétron sairia do {metal.name}{" "}
            em <strong className="text-text">{wavelength} nm</strong>, porque cada fóton individual
            tem apenas {formatBR(photonEnergy, 2)} eV (menor que φ = {formatBR(metal.phi, 1)} eV).
            Reduza λ abaixo de <strong className="text-[#BAE6FD]">{Math.round(cutoffNm)} nm</strong>{" "}
            para iniciar a emissão.
          </>
        )}
      </p>
    </section>
  );
}

/* ============================================================================
 * 2. PLANO INCLINADO E DECOMPOSIÇÃO DE FORÇAS (NewtonInclinedPlaneInlineVisual)
 *    Leis de Newton: P, Px, Py, N, Fat
 * ========================================================================== */

const GRAVITY = 10; // m/s² (padrão ENEM/UFPR/FUVEST)

export function NewtonInclinedPlaneInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [angleDeg, setAngleDeg] = useState<number>(30);
  const [massKg, setMassKg] = useState<number>(4);
  const [mu, setMu] = useState<number>(0.25);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  const rad = (angleDeg * Math.PI) / 180;
  const sinA = Math.sin(rad);
  const cosA = Math.cos(rad);

  const P = massKg * GRAVITY;
  const Px = P * sinA;
  const Py = P * cosA;
  const N = Py;
  const fatMax = mu * N;
  const isSliding = Px > fatMax + 1e-6;
  const Fat = isSliding ? fatMax : Px;
  const Fres = isSliding ? Px - fatMax : 0;
  const accel = Fres / massKg;
  const criticalAngleDeg = (Math.atan(mu) * 180) / Math.PI;

  const timeSec = useAnimationClock(playing && isSliding);

  // Geometria da rampa (pivô no vértice inferior direito)
  const pivotX = 500;
  const pivotY = 266;
  const rampLen = 248;
  const topX = pivotX - rampLen * cosA;
  const topY = pivotY - rampLen * sinA;

  // Posição do bloco ao longo da rampa (0 = topo, 1 = base)
  const slideCycle = isSliding
    ? (0.24 + ((timeSec * (0.22 + accel * 0.06)) % 0.56))
    : 0.44;
  const distFromTop = slideCycle * rampLen;
  const blockW = 46;
  const blockH = 32;

  // Ponto de contato na superfície da rampa
  const surfX = topX + distFromTop * cosA;
  const surfY = topY + distFromTop * sinA;

  // Vetor unitário normal para fora da rampa: (+sinA, -cosA)
  // Vetor unitário paralelo descendo a rampa: (+cosA, +sinA)
  const cx = surfX + (blockH / 2) * sinA;
  const cy = surfY - (blockH / 2) * cosA;

  // Escala linear única por frame para preservar a geometria exata P = Px + Py
  const pxPerN = (56 + massKg * 2.8) / P;

  const vecP = { dx: 0, dy: P * pxPerN };
  const vecPx = { dx: Px * pxPerN * cosA, dy: Px * pxPerN * sinA };
  const vecPy = { dx: -Py * pxPerN * sinA, dy: Py * pxPerN * cosA };
  const vecN = { dx: N * pxPerN * sinA, dy: -N * pxPerN * cosA };
  const vecFat = { dx: -Fat * pxPerN * cosA, dy: -Fat * pxPerN * sinA };

  // Arco do ângulo θ no vértice inferior direito
  const arcR = 44;
  const arcStartX = pivotX - arcR;
  const arcStartY = pivotY;
  const arcEndX = pivotX - arcR * cosA;
  const arcEndY = pivotY - arcR * sinA;
  const arcLabelX = pivotX - (arcR + 18) * Math.cos(rad / 2);
  const arcLabelY = pivotY - (arcR + 18) * Math.sin(rad / 2) + 4;

  // Arco auxiliar de θ entre P e Py (mostrando semelhança de triângulos)
  const smallArcR = 26;
  const sArcStartX = cx;
  const sArcStartY = cy + smallArcR;
  const sArcEndX = cx - smallArcR * sinA;
  const sArcEndY = cy + smallArcR * cosA;

  const ariaDescription = `Simulação de plano inclinado com ângulo ${angleDeg} graus, massa ${formatBR(massKg, 1)} kg e coeficiente de atrito ${formatBR(mu, 2)}. Peso ${formatBR(P, 1)} N, componente Px ${formatBR(Px, 1)} N, Normal ${formatBR(N, 1)} N, Atrito ${formatBR(Fat, 1)} N. ${
    isSliding
      ? `Bloco deslizando com força resultante ${formatBR(Fres, 1)} N e aceleração ${formatBR(accel, 2)} metros por segundo ao quadrado.`
      : `Bloco em repouso porque Px não supera o atrito máximo de ${formatBR(fatMax, 1)} N.`
  }`;

  return (
    <section
      aria-label="Simulador interativo de Plano Inclinado e Leis de Newton"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className}`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
              Dinâmica · Leis de Newton
            </span>
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-text-muted">
              g = 10 m/s²
            </span>
          </div>
          <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-text">
            Plano Inclinado e Decomposição de Forças
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-text-soft">
            Ajuste o ângulo θ, a massa e o atrito μ para ver como <span className="font-mono text-[#BAE6FD]">Px</span> disputa com{" "}
            <span className="font-mono text-danger">Fat</span>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
              isSliding
                ? "border-amber-500/40 bg-amber-500/15 text-[#FDE68A]"
                : "border-emerald-500/40 bg-emerald-500/15 text-[#A7F3D0]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isSliding ? "bg-[#F59E0B]" : "bg-[#10B981]"
              }`}
              aria-hidden="true"
            />
            {isSliding ? "Deslizando (a > 0)" : "Em repouso (a = 0)"}
          </span>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            disabled={!isSliding}
            aria-pressed={playing && isSliding}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-45 focus-visible:shadow-focus"
          >
            {playing && isSliding ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {playing && isSliding ? "Pausar" : "Animar"}
          </button>
        </div>
      </div>

      {/* Sliders */}
      <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-theta`} className="font-semibold text-text-soft">
              Ângulo θ
            </label>
            <span className="font-mono font-semibold text-[#BAE6FD]">{angleDeg}°</span>
          </div>
          <input
            id={`${uid}-theta`}
            type="range"
            min={10}
            max={60}
            step={1}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-[#0EA5E9] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted">
            <span>10°</span>
            <span>θ crítico ≈ {formatBR(criticalAngleDeg, 1)}°</span>
            <span>60°</span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-mass`} className="font-semibold text-text-soft">
              Massa m
            </label>
            <span className="font-mono font-semibold text-[#FDE68A]">
              {formatBR(massKg, 1)} kg
            </span>
          </div>
          <input
            id={`${uid}-mass`}
            type="range"
            min={1}
            max={10}
            step={0.5}
            value={massKg}
            onChange={(e) => setMassKg(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-[#F59E0B] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted">
            <span>1 kg</span>
            <span>P = {formatBR(P, 1)} N</span>
            <span>10 kg</span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-mu`} className="font-semibold text-text-soft">
              Atrito μ
            </label>
            <span className="font-mono font-semibold text-danger">{formatBR(mu, 2)}</span>
          </div>
          <input
            id={`${uid}-mu`}
            type="range"
            min={0}
            max={0.8}
            step={0.05}
            value={mu}
            onChange={(e) => setMu(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-[#F87171] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted">
            <span>0,00 (liso)</span>
            <span>Fat,máx = {formatBR(fatMax, 1)} N</span>
            <span>0,80 (áspero)</span>
          </div>
        </div>
      </div>

      {/* Ilustração SVG */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-[#0B0D12] p-2">
        <svg
          viewBox="0 0 640 355"
          role="img"
          aria-label={ariaDescription}
          className="h-auto w-full select-none"
        >
          <defs>
            {[
              { id: "p", color: "#F59E0B" },
              { id: "px", color: "#38BDF8" },
              { id: "py", color: "#A78BFA" },
              { id: "n", color: "#10B981" },
              { id: "fat", color: "#F87171" },
              { id: "acc", color: "#FDE68A" },
            ].map((m) => (
              <marker
                key={m.id}
                id={`${uid}-arr-${m.id}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={m.color} />
              </marker>
            ))}
          </defs>

          {/* Legenda de cores no canto superior esquerdo */}
          <g transform="translate(18, 18)">
            <rect
              x="0"
              y="0"
              width="174"
              height="110"
              rx="10"
              fill="#12151C"
              stroke="#262B36"
            />
            {[
              { y: 20, color: "#F59E0B", label: "P = m·g (Peso)" },
              { y: 39, color: "#38BDF8", label: "Px = P·sen θ" },
              { y: 58, color: "#A78BFA", label: "Py = P·cos θ" },
              { y: 77, color: "#10B981", label: "N = Py (Normal)" },
              { y: 96, color: "#F87171", label: "Fat (Atrito)" },
            ].map((item) => (
              <g key={item.label}>
                <line
                  x1="12"
                  y1={item.y - 3}
                  x2="28"
                  y2={item.y - 3}
                  stroke={item.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <text x="36" y={item.y} fill="#E2E8F0" fontSize="11" fontWeight="600">
                  {item.label}
                </text>
              </g>
            ))}
          </g>

          {/* Solo horizontal */}
          <line
            x1="80"
            y1={pivotY}
            x2="585"
            y2={pivotY}
            stroke="#3A4152"
            strokeWidth="2"
          />
          {Array.from({ length: 24 }).map((_, i) => {
            const hx = 92 + i * 20;
            return (
              <line
                key={i}
                x1={hx}
                y1={pivotY}
                x2={hx - 8}
                y2={pivotY + 9}
                stroke="#262B36"
                strokeWidth="1.3"
              />
            );
          })}

          {/* Triângulo da rampa */}
          <polygon
            points={`${topX.toFixed(1)},${topY.toFixed(1)} ${topX.toFixed(1)},${pivotY} ${pivotX},${pivotY}`}
            fill="#171B24"
            stroke="#6B7484"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Superfície inclinada destacada */}
          <line
            x1={topX}
            y1={topY}
            x2={pivotX}
            y2={pivotY}
            stroke={mu > 0.4 ? "#94A3B8" : "#38BDF8"}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.8"
          />

          {/* Arco do ângulo θ na base */}
          <path
            d={`M ${arcStartX.toFixed(1)} ${arcStartY} A ${arcR} ${arcR} 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1.8"
          />
          <text
            x={arcLabelX}
            y={arcLabelY}
            textAnchor="middle"
            fill="#BAE6FD"
            fontSize="12.5"
            fontWeight="700"
          >
            {angleDeg}°
          </text>

          {/* Bloco rotacionado sobre a rampa */}
          <g
            transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${angleDeg})`}
          >
            <rect
              x={-blockW / 2}
              y={-blockH / 2}
              width={blockW}
              height={blockH}
              rx="5"
              fill="#1E232E"
              stroke={isSliding ? "#F59E0B" : "#10B981"}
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
              {formatBR(massKg, 1)} kg
            </text>
          </g>

          {/* Linhas pontilhadas de projeção retangular (mostrando P = Px + Py) */}
          <line
            x1={cx + vecP.dx}
            y1={cy + vecP.dy}
            x2={cx + vecPx.dx}
            y2={cy + vecPx.dy}
            stroke="#38BDF8"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.55"
          />
          <line
            x1={cx + vecP.dx}
            y1={cy + vecP.dy}
            x2={cx + vecPy.dx}
            y2={cy + vecPy.dy}
            stroke="#A78BFA"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.55"
          />

          {/* Arco auxiliar de θ entre P e Py */}
          <path
            d={`M ${sArcStartX.toFixed(1)} ${sArcStartY.toFixed(1)} A ${smallArcR} ${smallArcR} 0 0 1 ${sArcEndX.toFixed(1)} ${sArcEndY.toFixed(1)}`}
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.3"
            opacity="0.8"
          />
          <text
            x={cx - (smallArcR + 10) * Math.sin(rad / 2)}
            y={cy + (smallArcR + 11) * Math.cos(rad / 2)}
            textAnchor="middle"
            fill="#FDE68A"
            fontSize="10"
            fontWeight="700"
          >
            θ
          </text>

          {/* Vetor Py */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + vecPy.dx}
            y2={cy + vecPy.dy}
            stroke="#A78BFA"
            strokeWidth="2.5"
            markerEnd={`url(#${uid}-arr-py)`}
          />
          <text
            x={cx + vecPy.dx - 16}
            y={cy + vecPy.dy + 6}
            textAnchor="end"
            fill="#C4B5FD"
            fontSize="11.5"
            fontWeight="700"
          >
            Py
          </text>

          {/* Vetor Px */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + vecPx.dx}
            y2={cy + vecPx.dy}
            stroke="#38BDF8"
            strokeWidth="2.8"
            markerEnd={`url(#${uid}-arr-px)`}
          />
          <text
            x={cx + vecPx.dx + 10 * cosA + 6}
            y={cy + vecPx.dy + 10 * sinA + 4}
            fill="#BAE6FD"
            fontSize="11.5"
            fontWeight="700"
          >
            Px
          </text>

          {/* Vetor P (Peso vertical) */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + vecP.dx}
            y2={cy + vecP.dy}
            stroke="#F59E0B"
            strokeWidth="3"
            markerEnd={`url(#${uid}-arr-p)`}
          />
          <text
            x={cx + 9}
            y={cy + vecP.dy + 12}
            fill="#FDE68A"
            fontSize="12"
            fontWeight="700"
          >
            P
          </text>

          {/* Vetor Normal (N) */}
          <line
            x1={cx}
            y1={cy}
            x2={cx + vecN.dx}
            y2={cy + vecN.dy}
            stroke="#10B981"
            strokeWidth="2.8"
            markerEnd={`url(#${uid}-arr-n)`}
          />
          <text
            x={cx + vecN.dx + 12 * sinA + 4}
            y={cy + vecN.dy - 10 * cosA}
            fill="#A7F3D0"
            fontSize="12"
            fontWeight="700"
          >
            N
          </text>

          {/* Vetor Atrito (Fat), quando > 0 */}
          {Fat > 0.05 && (
            <>
              <line
                x1={cx}
                y1={cy}
                x2={cx + vecFat.dx}
                y2={cy + vecFat.dy}
                stroke="#F87171"
                strokeWidth="2.8"
                markerEnd={`url(#${uid}-arr-fat)`}
              />
              <text
                x={cx + vecFat.dx - 12 * cosA - 4}
                y={cy + vecFat.dy - 12 * sinA - 4}
                textAnchor="end"
                fill="#FCA5A5"
                fontSize="11.5"
                fontWeight="700"
              >
                Fat
              </text>
            </>
          )}

          {/* Centro de massa */}
          <circle cx={cx} cy={cy} r="3.5" fill="#F2F4F8" />

          {/* Seta de aceleração paralela à rampa quando deslizando */}
          {isSliding && (
            <g
              transform={`translate(${(topX + 0.56 * rampLen * cosA + 44 * sinA).toFixed(1)}, ${(topY + 0.56 * rampLen * sinA - 44 * cosA).toFixed(1)}) rotate(${angleDeg})`}
            >
              <line
                x1="-22"
                y1="0"
                x2="26"
                y2="0"
                stroke="#FDE68A"
                strokeWidth="2.4"
                strokeDasharray="5 3"
                markerEnd={`url(#${uid}-arr-acc)`}
              />
              <text
                x="0"
                y="-8"
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="11"
                fontWeight="700"
              >
                a = {formatBR(accel, 2)} m/s²
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Leituras calculadas ao vivo */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Peso (P)</div>
          <div className="font-mono text-sm font-semibold text-[#FDE68A]">
            {formatBR(P, 1)} N
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Px (P·sen θ)</div>
          <div className="font-mono text-sm font-semibold text-[#BAE6FD]">
            {formatBR(Px, 1)} N
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Normal (N = Py)</div>
          <div className="font-mono text-sm font-semibold text-[#A7F3D0]">
            {formatBR(N, 1)} N
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Atrito atuante</div>
          <div className="font-mono text-sm font-semibold text-danger">
            {formatBR(Fat, 1)} N
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Força result.</div>
          <div className="font-mono text-sm font-semibold text-text">
            {formatBR(Fres, 1)} N
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Aceleração (a)</div>
          <div
            className={`font-mono text-sm font-semibold ${
              isSliding ? "text-[#FDE68A]" : "text-[#A7F3D0]"
            }`}
          >
            {formatBR(accel, 2)} m/s²
          </div>
        </div>
      </div>

      {/* Explicação didática */}
      <p className="mt-3 rounded-xl border border-line bg-[#0B0D12]/80 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft">
        <strong className="text-text">Análise física:</strong>{" "}
        {isSliding ? (
          <>
            A componente paralela{" "}
            <strong className="text-[#BAE6FD]">Px = {formatBR(Px, 1)} N</strong> vence o atrito
            máximo <strong className="text-danger">Fat,máx = {formatBR(fatMax, 1)} N</strong>. Pela
            2ª Lei de Newton,{" "}
            <span className="font-mono text-text">
              a = (Px − Fat) / m = {formatBR(accel, 2)} m/s²
            </span>
            . Repare que a aceleração <strong className="text-text">independe da massa</strong>{" "}
            (<span className="font-mono">a = g·(sen θ − μ·cos θ)</span>)!
          </>
        ) : (
          <>
            O bloco permanece <strong className="text-[#A7F3D0]">em repouso</strong> porque{" "}
            <strong className="text-[#BAE6FD]">Px = {formatBR(Px, 1)} N</strong> não supera o atrito
            estático máximo (<strong className="text-danger">Fat,máx = {formatBR(fatMax, 1)} N</strong>).
            Logo, o atrito estático ajusta-se exatamente a {formatBR(Fat, 1)} N para equilibrar Px.
            Aumente θ acima de{" "}
            <strong className="text-text">{formatBR(criticalAngleDeg, 1)}°</strong> para iniciar o
            deslizamento!
          </>
        )}
      </p>
    </section>
  );
}

/* ============================================================================
 * 3. TRANSFORMAÇÕES GASOSAS (ThermodynamicsPvInlineVisual)
 *    Diagrama P × V + Pistão Animado + 1ª Lei (ΔU = Q − W)
 * ========================================================================== */

type ThermoMode = "isotermica" | "isobarica" | "isocorica" | "adiabatica";

interface ThermoConfig {
  id: ThermoMode;
  label: string;
  constantTag: string;
  lawFormula: string;
  color: string;
  summary: string;
}

const THERMO_TABS: readonly ThermoConfig[] = [
  {
    id: "isotermica",
    label: "Isotérmica",
    constantTag: "T = cte",
    lawFormula: "ΔU = 0  ⇒  Q = W",
    color: "#38BDF8",
    summary:
      "Na expansão isotérmica a temperatura não muda, logo a energia interna permanece constante (ΔU = 0). Todo o calor absorvido (Q > 0) é convertido integralmente em trabalho (W > 0).",
  },
  {
    id: "isobarica",
    label: "Isobárica",
    constantTag: "P = cte",
    lawFormula: "W = P·ΔV  |  Q = ΔU + W",
    color: "#10B981",
    summary:
      "Com pressão constante, o gráfico P×V é uma reta horizontal e o trabalho equivale à área de um retângulo (W = P·ΔV). Parte do calor aquece o gás (ΔU > 0) e parte move o pistão (W > 0).",
  },
  {
    id: "isocorica",
    label: "Isocórica",
    constantTag: "V = cte",
    lawFormula: "W = 0  ⇒  Q = ΔU",
    color: "#F59E0B",
    summary:
      "Com o pistão travado (volume fixo), não há deslocamento nem área sob a curva: o trabalho é nulo (W = 0). Todo o calor fornecido aumenta diretamente a temperatura e a energia interna (Q = ΔU).",
  },
  {
    id: "adiabatica",
    label: "Adiabática",
    constantTag: "Q = 0",
    lawFormula: "Q = 0  ⇒  ΔU = −W",
    color: "#C084FC",
    summary:
      "O cilindro é termicamente isolado (Q = 0). Ao expandir, o gás realiza trabalho (W > 0) consumindo sua própria energia interna (ΔU < 0) — por isso ele esfria e a curva cai mais rápido que uma isoterma!",
  },
];

// Gás ideal monoatômico com n·R = 1,0 J/K ⇒ P(kPa)·V(L) = T(K) e ΔU = (3/2)·ΔT (em Joules)
function computeThermoState(mode: ThermoMode, u: number) {
  const clamped = Math.max(0, Math.min(1, u));

  if (mode === "isotermica") {
    const V1 = 1.0;
    const V = V1 + 2.0 * clamped; // 1,0 L -> 3,0 L
    const T = 300; // K
    const P = T / V; // 300 kPa -> 100 kPa
    const W = T * Math.log(V / V1); // J
    const dU = 0;
    const Q = W;
    return { V, P, T, W, dU, Q };
  }

  if (mode === "isobarica") {
    const P = 200; // kPa
    const V1 = 1.5;
    const V = V1 + 1.5 * clamped; // 1,5 L -> 3,0 L
    const T1 = P * V1; // 300 K
    const T = P * V; // 300 K -> 600 K
    const W = P * (V - V1); // J
    const dU = 1.5 * (T - T1); // J
    const Q = dU + W;
    return { V, P, T, W, dU, Q };
  }

  if (mode === "isocorica") {
    const V = 2.0; // L (constante)
    const P1 = 150;
    const P = P1 + 150 * clamped; // 150 kPa -> 300 kPa
    const T1 = P1 * V; // 300 K
    const T = P * V; // 300 K -> 600 K
    const W = 0;
    const dU = 1.5 * (T - T1);
    const Q = dU;
    return { V, P, T, W, dU, Q };
  }

  // Adiabática (γ = 5/3): P·V^(5/3) = cte
  const V1 = 1.0;
  const P1 = 360;
  const T1 = P1 * V1; // 360 K
  const V = V1 + 1.5 * clamped; // 1,0 L -> 2,5 L
  const P = P1 * Math.pow(V1 / V, 5 / 3);
  const T = P * V; // 360 K -> 195,4 K
  const dU = 1.5 * (T - T1); // negativo
  const W = -dU; // positivo (Q = 0)
  const Q = 0;
  return { V, P, T, W, dU, Q };
}

function temperatureToColor(tempK: number): string {
  if (tempK < 250) return "#38BDF8";
  if (tempK < 340) return "#34D399";
  if (tempK < 470) return "#F59E0B";
  return "#F87171";
}

// Sementes determinísticas para partículas do gás (seguro para SSR/hidratação)
const GAS_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  xFrac: ((i * 37 + 13) % 86) / 100 + 0.07,
  yFrac: ((i * 53 + 19) % 82) / 100 + 0.09,
  vx: Math.cos(i * 1.37) * 0.9,
  vy: Math.sin(i * 1.91) * 0.9,
}));

export function ThermodynamicsPvInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [mode, setMode] = useState<ThermoMode>("isotermica");
  const [playing, setPlaying] = useState<boolean>(false);
  const [manualProgress, setManualProgress] = useState<number>(0.72);

  useEffect(() => {
    if (reducedMotion) {
      setPlaying(false);
      setManualProgress(0.75);
    }
  }, [reducedMotion]);

  const timeSec = useAnimationClock(playing);

  // Ciclo suave 0 -> 1 com breve pausa no final
  const cycleRaw = (timeSec * 0.24) % 1.25;
  const progress = playing ? Math.min(1, cycleRaw) : manualProgress;

  const activeTab = THERMO_TABS.find((t) => t.id === mode) ?? THERMO_TABS[0];
  const state = computeThermoState(mode, progress);
  const gasColor = temperatureToColor(state.T);

  // Mapeamento do Diagrama P × V (lado direito do SVG)
  const gx0 = 338;
  const gy0 = 244;
  const gw = 296;
  const gh = 200;
  const vMax = 3.5;
  const pMax = 400;

  const mapV = (v: number) => gx0 + (v / vMax) * gw;
  const mapP = (p: number) => gy0 - (p / pMax) * gh;

  // Curva completa (guia) e curva ativa + polígono de área W
  const { fullPath, activePath, areaPolygon, startPt, curPt } = useMemo(() => {
    const steps = 48;
    const fullPts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const s = computeThermoState(mode, i / steps);
      fullPts.push(`${mapV(s.V).toFixed(1)},${mapP(s.P).toFixed(1)}`);
    }

    const activePts: string[] = [];
    const activeSteps = Math.max(2, Math.round(steps * progress));
    for (let i = 0; i <= activeSteps; i++) {
      const u = (i / activeSteps) * progress;
      const s = computeThermoState(mode, u);
      activePts.push(`${mapV(s.V).toFixed(1)},${mapP(s.P).toFixed(1)}`);
    }

    const s0 = computeThermoState(mode, 0);
    const sCur = computeThermoState(mode, progress);
    const poly =
      mode === "isocorica"
        ? ""
        : `${mapV(s0.V).toFixed(1)},${gy0} ${activePts.join(" ")} ${mapV(sCur.V).toFixed(1)},${gy0}`;

    return {
      fullPath: `M ${fullPts.join(" L ")}`,
      activePath: `M ${activePts.join(" L ")}`,
      areaPolygon: poly,
      startPt: { x: mapV(s0.V), y: mapP(s0.P) },
      curPt: { x: mapV(sCur.V), y: mapP(sCur.P) },
    };
  }, [mode, progress]);

  // Isotermas de referência no fundo (T = 300 K e T = 600 K)
  const referenceIsotherms = useMemo(() => {
    return [300, 600].map((temp) => {
      const pts: string[] = [];
      for (let i = 0; i <= 40; i++) {
        const v = 0.75 + (i / 40) * 2.65;
        const p = temp / v;
        if (p <= pMax) {
          pts.push(`${mapV(v).toFixed(1)},${mapP(p).toFixed(1)}`);
        }
      }
      return { temp, d: `M ${pts.join(" L ")}` };
    });
  }, []);

  // Geometria do cilindro com pistão (lado esquerdo do SVG)
  const cylX = 64;
  const cylW = 152;
  const cylTop = 52;
  const cylBottom = 236;
  const chamberMaxH = cylBottom - cylTop - 22;
  const gasH = 34 + (state.V / vMax) * (chamberMaxH - 34);
  const pistonBottomY = cylBottom - gasH;

  // Movimento determinístico de partículas (oscilação triangular dentro da câmara)
  const speedScale = Math.sqrt(state.T / 300) * 0.9;
  const triangleWave = (val: number) => {
    const m = ((val % 2) + 2) % 2;
    return m <= 1 ? m : 2 - m;
  };

  const ariaDescription = `Simulação de transformação gasosa ${activeTab.label} (${activeTab.constantTag}). Estado atual: volume ${formatBR(state.V, 2)} litros, pressão ${formatBR(state.P, 0)} quilopascais, temperatura ${formatBR(state.T, 0)} kelvins. Pela Primeira Lei da Termodinâmica: calor Q igual a ${formatSignedBR(state.Q, 0)} joules, trabalho W igual a ${formatSignedBR(state.W, 0)} joules, variação de energia interna ΔU igual a ${formatSignedBR(state.dU, 0)} joules.`;

  return (
    <section
      aria-label="Simulador de Transformações Gasosas e Primeira Lei da Termodinâmica"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className}`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            Termodinâmica · 1ª Lei
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-text">
            Transformações Gasosas:{" "}
            <span className="font-mono text-[#BAE6FD]">ΔU = Q − W</span>
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-text-soft">
            Compare o movimento do pistão com a área sob a curva no diagrama{" "}
            <strong className="text-text">P × V</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (playing) {
              setManualProgress(progress);
              setPlaying(false);
            } else {
              setPlaying(true);
            }
          }}
          aria-pressed={playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text hover:border-line-strong focus-visible:shadow-focus"
        >
          {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {/* Abas de transformação */}
      <div
        role="tablist"
        aria-label="Selecionar transformação gasosa"
        className="mt-4 flex flex-wrap gap-2"
      >
        {THERMO_TABS.map((tab) => {
          const selected = tab.id === mode;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setMode(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:shadow-focus ${
                selected
                  ? "border-line-strong bg-surface-2 text-text shadow-hair"
                  : "border-line bg-[#0B0D12]/60 text-text-soft hover:border-line-strong hover:text-text"
              }`}
              style={
                selected
                  ? { borderColor: `${tab.color}88`, color: "#F2F4F8" }
                  : undefined
              }
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: tab.color }}
                aria-hidden="true"
              />
              {tab.label}
              <span className="font-mono text-[11px] opacity-75">({tab.constantTag})</span>
            </button>
          );
        })}
      </div>

      {/* Controle de progresso manual */}
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2">
        <label
          htmlFor={`${uid}-prog`}
          className="text-xs font-semibold text-text-soft"
        >
          Avanço da transformação (A → B)
        </label>
        <input
          id={`${uid}-prog`}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(progress * 100)}
          onChange={(e) => {
            setPlaying(false);
            setManualProgress(Number(e.target.value) / 100);
          }}
          className="h-2 flex-1 min-w-[140px] cursor-pointer accent-[#0EA5E9] focus-visible:shadow-focus"
        />
        <span className="font-mono text-xs font-semibold text-[#BAE6FD]">
          {Math.round(progress * 100)}%
        </span>
      </div>

      {/* SVG Lado a Lado: Cilindro/Pistão + Diagrama P×V */}
      <div className="mt-3.5 overflow-hidden rounded-xl border border-line bg-[#0B0D12] p-2">
        <svg
          viewBox="0 0 660 296"
          role="img"
          aria-label={ariaDescription}
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id={`${uid}-piston`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <pattern
              id={`${uid}-insul`}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="8" stroke="#C084FC" strokeWidth="2" opacity="0.45" />
            </pattern>
          </defs>

          {/* === LADO ESQUERDO: CILINDRO + PISTÃO === */}
          <text
            x={cylX + cylW / 2}
            y="24"
            textAnchor="middle"
            fill="#F2F4F8"
            fontSize="12.5"
            fontWeight="700"
          >
            Cilindro com Pistão
          </text>
          <text
            x={cylX + cylW / 2}
            y="40"
            textAnchor="middle"
            fill={activeTab.color}
            fontSize="11"
            fontWeight="600"
          >
            {activeTab.lawFormula}
          </text>

          {/* Isolamento térmico visível na adiabática */}
          {mode === "adiabatica" && (
            <path
              d={`M ${cylX - 12} ${cylTop} L ${cylX - 12} ${cylBottom + 12} L ${cylX + cylW + 12} ${cylBottom + 12} L ${cylX + cylW + 12} ${cylTop} L ${cylX + cylW} ${cylTop} L ${cylX + cylW} ${cylBottom} L ${cylX} ${cylBottom} L ${cylX} ${cylTop} Z`}
              fill={`url(#${uid}-insul)`}
              stroke="#C084FC"
              strokeWidth="1.2"
              strokeOpacity="0.7"
            />
          )}

          {/* Fundo da câmara de gás */}
          <rect
            x={cylX + 3}
            y={pistonBottomY}
            width={cylW - 6}
            height={cylBottom - pistonBottomY}
            fill={gasColor}
            fillOpacity="0.14"
          />

          {/* Partículas de gás animadas */}
          {GAS_PARTICLES.map((pt, idx) => {
            const tx = triangleWave(pt.xFrac + timeSec * pt.vx * speedScale * 0.45);
            const ty = triangleWave(pt.yFrac + timeSec * pt.vy * speedScale * 0.45);
            const px = cylX + 12 + tx * (cylW - 24);
            const py = pistonBottomY + 10 + ty * Math.max(12, cylBottom - pistonBottomY - 20);
            return (
              <circle
                key={idx}
                cx={px}
                cy={py}
                r="3.4"
                fill={gasColor}
                opacity="0.92"
              />
            );
          })}

          {/* Haste e cabeça do pistão */}
          <rect
            x={cylX + cylW / 2 - 7}
            y={Math.max(46, pistonBottomY - 56)}
            width="14"
            height={Math.min(44, pistonBottomY - 46)}
            fill="#64748B"
          />
          <rect
            x={cylX + 3}
            y={pistonBottomY - 14}
            width={cylW - 6}
            height="14"
            rx="2"
            fill={`url(#${uid}-piston)`}
            stroke="#CBD5E1"
            strokeWidth="1"
          />

          {/* Travas mecânicas na transformação Isocórica */}
          {mode === "isocorica" && (
            <g>
              <rect
                x={cylX - 10}
                y={pistonBottomY - 12}
                width="16"
                height="9"
                rx="2"
                fill="#F59E0B"
              />
              <rect
                x={cylX + cylW - 6}
                y={pistonBottomY - 12}
                width="16"
                height="9"
                rx="2"
                fill="#F59E0B"
              />
              <text
                x={cylX + cylW / 2}
                y={pistonBottomY - 20}
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="10"
                fontWeight="700"
              >
                PISTÃO TRAVADO
              </text>
            </g>
          )}

          {/* Paredes metálicas do cilindro */}
          <path
            d={`M ${cylX} ${cylTop} L ${cylX} ${cylBottom} L ${cylX + cylW} ${cylBottom} L ${cylX + cylW} ${cylTop}`}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Indicador de calor (Q) na base do cilindro */}
          {mode === "adiabatica" ? (
            <text
              x={cylX + cylW / 2}
              y={cylBottom + 28}
              textAnchor="middle"
              fill="#C084FC"
              fontSize="11"
              fontWeight="700"
            >
              Isolado termicamente (Q = 0)
            </text>
          ) : (
            <g>
              {[-32, 0, 32].map((dx, idx) => (
                <path
                  key={idx}
                  d={`M ${cylX + cylW / 2 + dx} ${cylBottom + 25} Q ${cylX + cylW / 2 + dx - 5} ${cylBottom + 16} ${cylX + cylW / 2 + dx} ${cylBottom + 9}`}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              ))}
              <text
                x={cylX + cylW / 2}
                y={cylBottom + 41}
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="11"
                fontWeight="700"
              >
                Calor entrando (Q &gt; 0)
              </text>
            </g>
          )}

          {/* Medidores instantâneos ao lado do cilindro */}
          <g transform="translate(18, 268)">
            <text x="0" y="16" fill="#A7AFBF" fontSize="11" fontWeight="600">
              V = <tspan fill="#F2F4F8">{formatBR(state.V, 2)} L</tspan> · P ={" "}
              <tspan fill="#F2F4F8">{Math.round(state.P)} kPa</tspan> · T ={" "}
              <tspan fill={gasColor}>{Math.round(state.T)} K</tspan>
            </text>
          </g>

          {/* Divisor vertical discreto */}
          <line
            x1="274"
            y1="26"
            x2="274"
            y2="274"
            stroke="#262B36"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* === LADO DIREITO: DIAGRAMA P × V === */}
          <text
            x={gx0 + gw / 2}
            y="24"
            textAnchor="middle"
            fill="#F2F4F8"
            fontSize="12.5"
            fontWeight="700"
          >
            Diagrama P × V (Área = Trabalho W)
          </text>

          {/* Grade de fundo */}
          {[100, 200, 300, 400].map((pTick) => (
            <g key={pTick}>
              <line
                x1={gx0}
                y1={mapP(pTick)}
                x2={gx0 + gw}
                y2={mapP(pTick)}
                stroke="#1E232E"
                strokeWidth="1"
              />
              <text
                x={gx0 - 7}
                y={mapP(pTick) + 3.5}
                textAnchor="end"
                fill="#8A93A6"
                fontSize="10"
              >
                {pTick}
              </text>
            </g>
          ))}
          {[1, 2, 3].map((vTick) => (
            <g key={vTick}>
              <line
                x1={mapV(vTick)}
                y1={gy0 - gh}
                x2={mapV(vTick)}
                y2={gy0}
                stroke="#1E232E"
                strokeWidth="1"
              />
              <text
                x={mapV(vTick)}
                y={gy0 + 15}
                textAnchor="middle"
                fill="#8A93A6"
                fontSize="10"
              >
                {vTick},0
              </text>
            </g>
          ))}

          {/* Isotermas de referência pontilhadas */}
          {referenceIsotherms.map((iso) => (
            <path
              key={iso.temp}
              d={iso.d}
              fill="none"
              stroke="#3A4152"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
          ))}
          <text x={mapV(3.15)} y={mapP(95) + 12} fill="#5C6474" fontSize="9.5">
            300 K
          </text>
          <text x={mapV(3.15)} y={mapP(190) - 4} fill="#5C6474" fontSize="9.5">
            600 K
          </text>

          {/* Área sombreada do Trabalho (W) */}
          {areaPolygon && progress > 0.01 && (
            <polygon
              points={areaPolygon}
              fill={activeTab.color}
              fillOpacity="0.22"
            />
          )}
          {mode !== "isocorica" && progress > 0.18 && (
            <text
              x={(startPt.x + curPt.x) / 2}
              y={gy0 - 16}
              textAnchor="middle"
              fill={activeTab.color}
              fontSize="11.5"
              fontWeight="700"
            >
              W = {Math.round(state.W)} J
            </text>
          )}
          {mode === "isocorica" && (
            <text
              x={startPt.x + 12}
              y={gy0 - 18}
              fill="#FDE68A"
              fontSize="11"
              fontWeight="700"
            >
              Área = 0 ⇒ W = 0
            </text>
          )}

          {/* Eixos P e V */}
          <line x1={gx0} y1={gy0} x2={gx0 + gw + 8} y2={gy0} stroke="#6B7484" strokeWidth="1.8" />
          <line x1={gx0} y1={gy0} x2={gx0} y2={gy0 - gh - 10} stroke="#6B7484" strokeWidth="1.8" />
          <text x={gx0 - 4} y={gy0 - gh - 15} textAnchor="middle" fill="#A7AFBF" fontSize="10.5" fontWeight="700">
            P (kPa)
          </text>
          <text x={gx0 + gw / 2} y={gy0 + 34} textAnchor="middle" fill="#A7AFBF" fontSize="10.5" fontWeight="700">
            Volume V (L)
          </text>

          {/* Guia da curva completa */}
          <path
            d={fullPath}
            fill="none"
            stroke={activeTab.color}
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.35"
          />

          {/* Curva percorrida até o estado atual */}
          <path
            d={activePath}
            fill="none"
            stroke={activeTab.color}
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Ponto inicial A */}
          <circle cx={startPt.x} cy={startPt.y} r="4.5" fill="#12151C" stroke="#F2F4F8" strokeWidth="2" />
          <text x={startPt.x - 10} y={startPt.y - 8} fill="#F2F4F8" fontSize="11" fontWeight="700">
            A
          </text>

          {/* Ponto móvel B */}
          <circle cx={curPt.x} cy={curPt.y} r="6.5" fill={activeTab.color} stroke="#0B0D12" strokeWidth="2" />
          <text x={curPt.x + 10} y={curPt.y - 6} fill={activeTab.color} fontSize="11.5" fontWeight="700">
            B
          </text>
        </svg>
      </div>

      {/* Painel da 1ª Lei da Termodinâmica */}
      <div className="mt-3.5 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Calor trocado (Q)</div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#FDE68A]">
            {formatSignedBR(state.Q, 0)} J
          </div>
          <div className="text-[11px] text-text-muted">
            {state.Q > 0.5 ? "Absorve calor" : "Sem troca térmica"}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Trabalho (W)</div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#BAE6FD]">
            {formatSignedBR(state.W, 0)} J
          </div>
          <div className="text-[11px] text-text-muted">
            {state.W > 0.5 ? "Gás expande" : "Volume constante"}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] text-text-muted">Energia interna (ΔU)</div>
          <div
            className={`mt-0.5 font-mono text-sm sm:text-base font-semibold ${
              state.dU > 0.5
                ? "text-[#A7F3D0]"
                : state.dU < -0.5
                  ? "text-danger"
                  : "text-text"
            }`}
          >
            {formatSignedBR(state.dU, 0)} J
          </div>
          <div className="text-[11px] text-text-muted">
            {state.dU > 0.5 ? "Gás aquece" : state.dU < -0.5 ? "Gás esfria" : "T constante"}
          </div>
        </div>
      </div>

      <p className="mt-3 rounded-xl border border-line bg-[#0B0D12]/80 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft">
        <strong className="text-text">{activeTab.label}:</strong> {activeTab.summary}
      </p>
    </section>
  );
}

/* ============================================================================
 * 4. LABORATÓRIO VISUAL DE FUNÇÕES NO PLANO CARTESIANO (MathFunctionsInlineVisual)
 *    Afim, Quadrática, Exponencial, Logarítmica, Seno
 * ========================================================================== */

type FuncKind = "afim" | "quadratica" | "exponencial" | "logaritmica" | "seno";

interface FuncTabSpec {
  id: FuncKind;
  label: string;
  formulaShort: string;
}

const FUNC_TABS: readonly FuncTabSpec[] = [
  { id: "afim", label: "Afim", formulaShort: "ax + b" },
  { id: "quadratica", label: "Quadrática", formulaShort: "ax² + bx + c" },
  { id: "exponencial", label: "Exponencial", formulaShort: "a·bˣ" },
  { id: "logaritmica", label: "Logarítmica", formulaShort: "log_b(x)" },
  { id: "seno", label: "Seno", formulaShort: "A·sen(Bx)" },
];

interface HighlightPoint {
  x: number;
  y: number;
  label: string;
  color: string;
}

export function MathFunctionsInlineVisual({
  className = "",
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");

  const [kind, setKind] = useState<FuncKind>("quadratica");

  // Parâmetros por função
  const [afimA, setAfimA] = useState<number>(1.5);
  const [afimB, setAfimB] = useState<number>(1);

  const [quadA, setQuadA] = useState<number>(0.5);
  const [quadB, setQuadB] = useState<number>(-1);
  const [quadC, setQuadC] = useState<number>(-1.5);

  const [expA, setExpA] = useState<number>(1);
  const [expB, setExpB] = useState<number>(2);

  const [logB, setLogB] = useState<number>(2);
  const [logH, setLogH] = useState<number>(0);

  const [sinA, setSinA] = useState<number>(2);
  const [sinB, setSinB] = useState<number>(1);

  const handleReset = () => {
    if (kind === "afim") {
      setAfimA(1.5);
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
      setLogH(0);
    } else {
      setSinA(2);
      setSinB(1);
    }
  };

  // Plano cartesiano [-6, 6] × [-6, 6]
  const svgW = 460;
  const svgH = 380;
  const padL = 36;
  const padR = 24;
  const padT = 22;
  const padB = 30;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const rangeMin = -6;
  const rangeMax = 6;

  const toSvgX = (x: number) => padL + ((x - rangeMin) / (rangeMax - rangeMin)) * plotW;
  const toSvgY = (y: number) => padT + ((rangeMax - y) / (rangeMax - rangeMin)) * plotH;

  // Avaliador da função + pontos notáveis + assíntotas + explicação didática
  const analysis = useMemo(() => {
    const evalFn = (x: number): number | null => {
      if (kind === "afim") return afimA * x + afimB;
      if (kind === "quadratica") return quadA * x * x + quadB * x + quadC;
      if (kind === "exponencial") return expA * Math.pow(expB, x);
      if (kind === "logaritmica") {
        if (Math.abs(logB - 1) < 1e-6 || x <= logH + 1e-4) return null;
        return Math.log(x - logH) / Math.log(logB);
      }
      return sinA * Math.sin(sinB * x);
    };

    const points: HighlightPoint[] = [];
    const hAsymptotes: { y: number; label: string; color: string }[] = [];
    const vAsymptotes: { x: number; label: string; color: string }[] = [];
    let formulaText = "";
    let insight = "";
    const badges: { title: string; value: string; accent: string }[] = [];

    if (kind === "afim") {
      const signB = afimB >= 0 ? `+ ${formatBR(afimB, 1)}` : `− ${formatBR(Math.abs(afimB), 1)}`;
      formulaText = `f(x) = ${formatBR(afimA, 1)}x ${signB}`;
      points.push({ x: 0, y: afimB, label: `(0; ${formatBR(afimB, 1)})`, color: "#38BDF8" });
      if (Math.abs(afimA) > 1e-6) {
        const root = -afimB / afimA;
        points.push({ x: root, y: 0, label: `Raiz (${formatBR(root, 2)}; 0)`, color: "#10B981" });
        badges.push({ title: "Raiz (f(x)=0)", value: `x = ${formatBR(root, 2)}`, accent: "text-[#A7F3D0]" });
      } else {
        badges.push({ title: "Raiz", value: afimB === 0 ? "Todos os reais" : "Não possui", accent: "text-text-muted" });
      }
      badges.push({ title: "Intercepto y", value: `(0; ${formatBR(afimB, 1)})`, accent: "text-[#BAE6FD]" });
      badges.push({
        title: "Comportamento",
        value: afimA > 0 ? "Crescente (a > 0)" : afimA < 0 ? "Decrescente (a < 0)" : "Constante (a = 0)",
        accent: "text-[#FDE68A]",
      });
      insight =
        afimA === 0
          ? `Com a = 0, a reta fica horizontal na altura y = ${formatBR(afimB, 1)}. Mude "a" para inclinar a reta!`
          : `O coeficiente angular a = ${formatBR(afimA, 1)} faz a reta ${afimA > 0 ? "subir" : "descer"} ${formatBR(Math.abs(afimA), 1)} unidade(s) em y a cada +1 passo em x. Já b = ${formatBR(afimB, 1)} move a reta verticalmente onde ela corta o eixo y.`;
    } else if (kind === "quadratica") {
      const sB = quadB >= 0 ? `+ ${formatBR(quadB, 1)}x` : `− ${formatBR(Math.abs(quadB), 1)}x`;
      const sC = quadC >= 0 ? `+ ${formatBR(quadC, 1)}` : `− ${formatBR(Math.abs(quadC), 1)}`;
      formulaText = `f(x) = ${formatBR(quadA, 2)}x² ${sB} ${sC}`;
      points.push({ x: 0, y: quadC, label: `c = ${formatBR(quadC, 1)}`, color: "#38BDF8" });

      if (Math.abs(quadA) < 1e-6) {
        badges.push({ title: "Tipo", value: "Degenera em Afim (a=0)", accent: "text-danger" });
        badges.push({ title: "Intercepto y", value: `(0; ${formatBR(quadC, 1)})`, accent: "text-[#BAE6FD]" });
        badges.push({ title: "Vértice", value: "Inexistente", accent: "text-text-muted" });
        insight = `Quando a = 0, o termo x² some e a parábola vira uma reta (${sB} ${sC}). Ajuste "a" para fora de zero para recuperar a parábola!`;
      } else {
        const delta = quadB * quadB - 4 * quadA * quadC;
        const xv = -quadB / (2 * quadA);
        const yv = -delta / (4 * quadA);
        points.push({ x: xv, y: yv, label: `V(${formatBR(xv, 2)}; ${formatBR(yv, 2)})`, color: "#F59E0B" });
        vAsymptotes.push({ x: xv, label: `Eixo x=${formatBR(xv, 1)}`, color: "#F59E0B" });

        if (delta > 1e-6) {
          const r1 = (-quadB - Math.sqrt(delta)) / (2 * quadA);
          const r2 = (-quadB + Math.sqrt(delta)) / (2 * quadA);
          points.push({ x: r1, y: 0, label: `x₁=${formatBR(r1, 2)}`, color: "#10B981" });
          points.push({ x: r2, y: 0, label: `x₂=${formatBR(r2, 2)}`, color: "#10B981" });
          badges.push({ title: "Raízes reais (Δ > 0)", value: `${formatBR(r1, 2)} e ${formatBR(r2, 2)}`, accent: "text-[#A7F3D0]" });
        } else if (Math.abs(delta) <= 1e-6) {
          points.push({ x: xv, y: 0, label: `x₁=x₂=${formatBR(xv, 2)}`, color: "#10B981" });
          badges.push({ title: "Raiz dupla (Δ = 0)", value: `x = ${formatBR(xv, 2)}`, accent: "text-[#A7F3D0]" });
        } else {
          badges.push({ title: "Raízes reais (Δ < 0)", value: "Nenhuma real", accent: "text-danger" });
        }
        badges.push({ title: "Vértice V(xv, yv)", value: `(${formatBR(xv, 2)}; ${formatBR(yv, 2)})`, accent: "text-[#FDE68A]" });
        badges.push({ title: "Discriminante Δ", value: formatBR(delta, 2), accent: "text-[#BAE6FD]" });

        insight = `Como a ${quadA > 0 ? "> 0, a concavidade é para cima (ponto de mínimo no vértice)" : "< 0, a concavidade é para baixo (ponto de máximo no vértice)"}. O parâmetro c = ${formatBR(quadC, 1)} desloca toda a parábola para cima/baixo, alterando Δ = ${formatBR(delta, 2)}.`;
      }
    } else if (kind === "exponencial") {
      formulaText = `f(x) = ${formatBR(expA, 1)} · (${formatBR(expB, 2)})ˣ`;
      hAsymptotes.push({ y: 0, label: "Assíntota y = 0", color: "#F87171" });
      points.push({ x: 0, y: expA, label: `(0; ${formatBR(expA, 1)})`, color: "#38BDF8" });
      if (expA !== 0) {
        points.push({ x: 1, y: expA * expB, label: `(1; ${formatBR(expA * expB, 2)})`, color: "#F59E0B" });
      }
      badges.push({ title: "Intercepto y", value: `(0; ${formatBR(expA, 1)})`, accent: "text-[#BAE6FD]" });
      badges.push({ title: "Assíntota horizontal", value: "y = 0 (nunca toca)", accent: "text-danger" });
      badges.push({
        title: "Tendência",
        value:
          expA === 0 || Math.abs(expB - 1) < 1e-6
            ? "Constante"
            : expB > 1
              ? expA > 0
                ? "Crescimento expon."
                : "Decrescente (a < 0)"
              : expA > 0
                ? "Decaimento expon."
                : "Crescente (a < 0)",
        accent: "text-[#A7F3D0]",
      });
      insight =
        Math.abs(expB - 1) < 1e-6
          ? `Com base b = 1, temos 1ˣ = 1 para todo x (função constante). Experimente b > 1 para crescimento ou 0 < b < 1 para decaimento!`
          : `A base b = ${formatBR(expB, 2)} multiplica o valor de y a cada +1 em x (${expB > 1 ? "crescimento acelerado" : "decaimento rápido"}). O fator a = ${formatBR(expA, 1)} define o valor inicial em x = 0 e inverte o gráfico se for negativo. A curva se aproxima de y = 0 sem jamais tocá-lo!`;
    } else if (kind === "logaritmica") {
      const argStr =
        logH === 0
          ? "x"
          : logH > 0
            ? `x − ${formatBR(logH, 1)}`
            : `x + ${formatBR(Math.abs(logH), 1)}`;
      formulaText = `f(x) = log_${formatBR(logB, 2)}(${argStr})`;
      vAsymptotes.push({ x: logH, label: `Assíntota x = ${formatBR(logH, 1)}`, color: "#F87171" });

      if (Math.abs(logB - 1) < 1e-6) {
        badges.push({ title: "Condição de existência", value: "Base b ≠ 1 obrigatória", accent: "text-danger" });
        badges.push({ title: "Domínio", value: `x > ${formatBR(logH, 1)}`, accent: "text-[#BAE6FD]" });
        badges.push({ title: "Assíntota vertical", value: `x = ${formatBR(logH, 1)}`, accent: "text-danger" });
        insight = `A base b = 1 não define função logarítmica (pois 1ʸ = 1 nunca varia). Escolha b > 1 (crescente) ou 0 < b < 1 (decrescente)!`;
      } else {
        const rootX = 1 + logH;
        points.push({ x: rootX, y: 0, label: `Raiz (${formatBR(rootX, 1)}; 0)`, color: "#10B981" });
        points.push({ x: logB + logH, y: 1, label: `(${formatBR(logB + logH, 2)}; 1)`, color: "#F59E0B" });
        badges.push({ title: "Raiz (log=0)", value: `(${formatBR(rootX, 1)}; 0)`, accent: "text-[#A7F3D0]" });
        badges.push({ title: "Domínio", value: `x > ${formatBR(logH, 1)}`, accent: "text-[#BAE6FD]" });
        badges.push({
          title: "Comportamento",
          value: logB > 1 ? "Crescente (b > 1)" : "Decrescente (0 < b < 1)",
          accent: "text-[#FDE68A]",
        });
        insight = `O logaritmo só existe para argumentos positivos (x > ${formatBR(logH, 1)}), criando a assíntota vertical x = ${formatBR(logH, 1)}. Ele sempre cruza o eixo x quando o argumento vale 1 (em x = ${formatBR(rootX, 1)}) e é a curva inversa da exponencial!`;
      }
    } else {
      formulaText = `f(x) = ${formatBR(sinA, 1)} · sen(${formatBR(sinB, 2)}x)`;
      const amp = Math.abs(sinA);
      const period = (2 * Math.PI) / Math.abs(sinB);
      if (amp > 0) {
        hAsymptotes.push({ y: amp, label: `Máx +${formatBR(amp, 1)}`, color: "#F59E0B" });
        hAsymptotes.push({ y: -amp, label: `Mín −${formatBR(amp, 1)}`, color: "#F59E0B" });
      }
      points.push({ x: 0, y: 0, label: "(0; 0)", color: "#38BDF8" });
      const firstPeakX = Math.PI / (2 * sinB);
      if (firstPeakX <= rangeMax) {
        points.push({
          x: firstPeakX,
          y: sinA,
          label: `(${formatBR(firstPeakX, 2)}; ${formatBR(sinA, 1)})`,
          color: "#F59E0B",
        });
      }
      const firstRootX = Math.PI / sinB;
      if (firstRootX <= rangeMax) {
        points.push({
          x: firstRootX,
          y: 0,
          label: `Raiz (${formatBR(firstRootX, 2)}; 0)`,
          color: "#10B981",
        });
      }
      badges.push({ title: "Amplitude |A|", value: formatBR(amp, 1), accent: "text-[#FDE68A]" });
      badges.push({ title: "Período T = 2π/B", value: `${formatBR(period, 2)} rad`, accent: "text-[#BAE6FD]" });
      badges.push({ title: "Imagem", value: `[−${formatBR(amp, 1)}; +${formatBR(amp, 1)}]`, accent: "text-[#A7F3D0]" });
      insight = `A amplitude |A| = ${formatBR(amp, 1)} estica ou comprime a onda na vertical (e A < 0 inverte picos com vales). Aumentar B = ${formatBR(sinB, 2)} encurta o período T = 2π/B ≈ ${formatBR(period, 2)}, gerando mais oscilações no mesmo intervalo!`;
    }

    // Amostragem de alta precisão para a curva SVG (quebrando segmentos se houver descontinuidade)
    const segments: string[] = [];
    let currentSeg: string[] = [];
    const samples = 260;
    for (let i = 0; i <= samples; i++) {
      const x = rangeMin + (i / samples) * (rangeMax - rangeMin);
      const y = evalFn(x);
      if (y === null || !Number.isFinite(y) || y < rangeMin - 6 || y > rangeMax + 6) {
        if (currentSeg.length > 1) {
          segments.push(`M ${currentSeg.join(" L ")}`);
        }
        currentSeg = [];
      } else {
        currentSeg.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    if (currentSeg.length > 1) {
      segments.push(`M ${currentSeg.join(" L ")}`);
    }

    return { segments, points, hAsymptotes, vAsymptotes, formulaText, insight, badges };
  }, [kind, afimA, afimB, quadA, quadB, quadC, expA, expB, logB, logH, sinA, sinB]);

  const ariaDescription = `Plano cartesiano de -6 a 6 exibindo a função ${analysis.formulaText}. ${analysis.insight}`;

  return (
    <section
      aria-label="Laboratório visual interativo de funções matemáticas no plano cartesiano"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className}`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
            Matemática · Funções
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-text">
            Laboratório Visual de Funções:{" "}
            <span className="font-mono text-[#BAE6FD]">{analysis.formulaText}</span>
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-text-soft">
            Mova os coeficientes para enxergar imediatamente raízes, vértices, interceptos e assíntotas.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text hover:border-line-strong focus-visible:shadow-focus"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Restaurar
        </button>
      </div>

      {/* Abas das 5 funções */}
      <div
        role="tablist"
        aria-label="Selecionar tipo de função matemática"
        className="mt-4 flex flex-wrap gap-2"
      >
        {FUNC_TABS.map((tab) => {
          const selected = tab.id === kind;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setKind(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:shadow-focus ${
                selected
                  ? "border-[#0EA5E9] bg-[#0EA5E9]/15 text-[#BAE6FD]"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
              }`}
            >
              {tab.label}
              <span className="font-mono text-[11px] opacity-80">{tab.formulaShort}</span>
            </button>
          );
        })}
      </div>

      {/* Grid principal: Plano Cartesiano + Controles/Análise */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* SVG Plano Cartesiano */}
        <div className="overflow-hidden rounded-xl border border-line bg-[#0B0D12] p-2 lg:col-span-7">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label={ariaDescription}
            className="h-auto w-full select-none"
          >
            <defs>
              <clipPath id={`${uid}-plot-clip`}>
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {/* Malha cartesiana [-6, 6] */}
            {Array.from({ length: 13 }, (_, idx) => idx - 6).map((n) => (
              <g key={n}>
                <line
                  x1={toSvgX(n)}
                  y1={padT}
                  x2={toSvgX(n)}
                  y2={padT + plotH}
                  stroke={n === 0 ? "#6B7484" : "#1E232E"}
                  strokeWidth={n === 0 ? 1.8 : 1}
                />
                <line
                  x1={padL}
                  y1={toSvgY(n)}
                  x2={padL + plotW}
                  y2={toSvgY(n)}
                  stroke={n === 0 ? "#6B7484" : "#1E232E"}
                  strokeWidth={n === 0 ? 1.8 : 1}
                />
                {n !== 0 && n % 2 === 0 && (
                  <>
                    <text
                      x={toSvgX(n)}
                      y={toSvgY(0) + 14}
                      textAnchor="middle"
                      fill="#8A93A6"
                      fontSize="10"
                    >
                      {n}
                    </text>
                    <text
                      x={toSvgX(0) - 8}
                      y={toSvgY(n) + 3.5}
                      textAnchor="end"
                      fill="#8A93A6"
                      fontSize="10"
                    >
                      {n}
                    </text>
                  </>
                )}
              </g>
            ))}

            {/* Rótulos dos eixos */}
            <text x={padL + plotW + 10} y={toSvgY(0) + 4} fill="#CBD5E1" fontSize="11.5" fontWeight="700">
              x
            </text>
            <text x={toSvgX(0)} y={padT - 8} textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontWeight="700">
              y
            </text>

            {/* Região proibida do domínio na Logarítmica (x ≤ h) */}
            {kind === "logaritmica" && (
              <rect
                x={padL}
                y={padT}
                width={Math.max(0, Math.min(plotW, toSvgX(logH) - padL))}
                height={plotH}
                fill="#F87171"
                fillOpacity="0.07"
                clipPath={`url(#${uid}-plot-clip)`}
              />
            )}

            {/* Assíntotas e linhas guias */}
            <g clipPath={`url(#${uid}-plot-clip)`}>
              {analysis.hAsymptotes.map((a, idx) => (
                <g key={`h-${idx}`}>
                  <line
                    x1={padL}
                    y1={toSvgY(a.y)}
                    x2={padL + plotW}
                    y2={toSvgY(a.y)}
                    stroke={a.color}
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    opacity="0.8"
                  />
                  <text
                    x={padL + plotW - 6}
                    y={toSvgY(a.y) - 6}
                    textAnchor="end"
                    fill={a.color}
                    fontSize="10"
                    fontWeight="700"
                  >
                    {a.label}
                  </text>
                </g>
              ))}

              {analysis.vAsymptotes.map((a, idx) => (
                <g key={`v-${idx}`}>
                  <line
                    x1={toSvgX(a.x)}
                    y1={padT}
                    x2={toSvgX(a.x)}
                    y2={padT + plotH}
                    stroke={a.color}
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    opacity="0.8"
                  />
                  <text
                    x={toSvgX(a.x) + 6}
                    y={padT + 14}
                    fill={a.color}
                    fontSize="10"
                    fontWeight="700"
                  >
                    {a.label}
                  </text>
                </g>
              ))}

              {/* Triângulo de inclinação (Δx=1, Δy=a) para a função Afim */}
              {kind === "afim" && Math.abs(afimA) > 0.05 && (
                <g opacity="0.85">
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(afimB)}
                    x2={toSvgX(1)}
                    y2={toSvgY(afimB)}
                    stroke="#FDE68A"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={toSvgX(1)}
                    y1={toSvgY(afimB)}
                    x2={toSvgX(1)}
                    y2={toSvgY(afimA + afimB)}
                    stroke="#FDE68A"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={toSvgX(1) + 6}
                    y={toSvgY(afimB + afimA / 2) + 3}
                    fill="#FDE68A"
                    fontSize="10"
                    fontWeight="700"
                  >
                    a = {formatSignedBR(afimA, 1)}
                  </text>
                </g>
              )}

              {/* Curva da função */}
              {analysis.segments.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

              {/* Pontos notáveis (raízes, vértice, intercepto y) */}
              {analysis.points
                .filter(
                  (pt) =>
                    pt.x >= rangeMin - 0.1 &&
                    pt.x <= rangeMax + 0.1 &&
                    pt.y >= rangeMin - 0.1 &&
                    pt.y <= rangeMax + 0.1
                )
                .map((pt, idx) => {
                  const sx = toSvgX(pt.x);
                  const sy = toSvgY(pt.y);
                  const anchorEnd = sx > padL + plotW - 95;
                  return (
                    <g key={idx}>
                      <circle
                        cx={sx}
                        cy={sy}
                        r="5.2"
                        fill={pt.color}
                        stroke="#0B0D12"
                        strokeWidth="2"
                      />
                      <text
                        x={anchorEnd ? sx - 9 : sx + 9}
                        y={sy - 7}
                        textAnchor={anchorEnd ? "end" : "start"}
                        fill={pt.color}
                        fontSize="10.5"
                        fontWeight="700"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
            </g>

            {/* Borda do quadro do gráfico */}
            <rect
              x={padL}
              y={padT}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#262B36"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Coluna Direita: Sliders + Propriedades + Explicação */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          {/* Sliders dinâmicos por função */}
          <div className="space-y-3 rounded-xl border border-line bg-surface-2 p-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Parâmetros da função
            </div>

            {kind === "afim" && (
              <>
                <ParameterSlider
                  id={`${uid}-afim-a`}
                  label="Coeficiente angular (a)"
                  value={afimA}
                  min={-4}
                  max={4}
                  step={0.5}
                  display={formatBR(afimA, 1)}
                  onChange={setAfimA}
                />
                <ParameterSlider
                  id={`${uid}-afim-b`}
                  label="Coeficiente linear (b)"
                  value={afimB}
                  min={-5}
                  max={5}
                  step={0.5}
                  display={formatBR(afimB, 1)}
                  onChange={setAfimB}
                />
              </>
            )}

            {kind === "quadratica" && (
              <>
                <ParameterSlider
                  id={`${uid}-quad-a`}
                  label="Concavidade (a)"
                  value={quadA}
                  min={-2}
                  max={2}
                  step={0.25}
                  display={formatBR(quadA, 2)}
                  onChange={setQuadA}
                />
                <ParameterSlider
                  id={`${uid}-quad-b`}
                  label="Inclinação no eixo y (b)"
                  value={quadB}
                  min={-4}
                  max={4}
                  step={0.5}
                  display={formatBR(quadB, 1)}
                  onChange={setQuadB}
                />
                <ParameterSlider
                  id={`${uid}-quad-c`}
                  label="Termo independente (c)"
                  value={quadC}
                  min={-5}
                  max={5}
                  step={0.5}
                  display={formatBR(quadC, 1)}
                  onChange={setQuadC}
                />
              </>
            )}

            {kind === "exponencial" && (
              <>
                <ParameterSlider
                  id={`${uid}-exp-a`}
                  label="Valor inicial (a)"
                  value={expA}
                  min={-3}
                  max={3}
                  step={0.5}
                  display={formatBR(expA, 1)}
                  onChange={setExpA}
                />
                <ParameterSlider
                  id={`${uid}-exp-b`}
                  label="Base (b > 0)"
                  value={expB}
                  min={0.25}
                  max={3.5}
                  step={0.25}
                  display={formatBR(expB, 2)}
                  onChange={setExpB}
                />
              </>
            )}

            {kind === "logaritmica" && (
              <>
                <ParameterSlider
                  id={`${uid}-log-b`}
                  label="Base (b > 0, b ≠ 1)"
                  value={logB}
                  min={0.25}
                  max={4}
                  step={0.25}
                  display={formatBR(logB, 2)}
                  onChange={setLogB}
                />
                <ParameterSlider
                  id={`${uid}-log-h`}
                  label="Deslocamento da assíntota (h)"
                  value={logH}
                  min={-3}
                  max={3}
                  step={0.5}
                  display={formatBR(logH, 1)}
                  onChange={setLogH}
                />
              </>
            )}

            {kind === "seno" && (
              <>
                <ParameterSlider
                  id={`${uid}-sin-a`}
                  label="Amplitude (A)"
                  value={sinA}
                  min={-4}
                  max={4}
                  step={0.5}
                  display={formatBR(sinA, 1)}
                  onChange={setSinA}
                />
                <ParameterSlider
                  id={`${uid}-sin-b`}
                  label="Frequência angular (B)"
                  value={sinB}
                  min={0.5}
                  max={3}
                  step={0.25}
                  display={formatBR(sinB, 2)}
                  onChange={setSinB}
                />
              </>
            )}
          </div>

          {/* Cartões de propriedades */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {analysis.badges.map((b) => (
              <div
                key={b.title}
                className="flex items-center justify-between rounded-xl border border-line bg-surface-2 px-3 py-2"
              >
                <span className="text-xs text-text-muted">{b.title}</span>
                <span className={`font-mono text-xs font-semibold ${b.accent}`}>
                  {b.value}
                </span>
              </div>
            ))}
          </div>

          {/* Explicação amigável */}
          <p className="rounded-xl border border-line bg-[#0B0D12]/80 px-3.5 py-2.5 text-xs leading-relaxed text-text-soft">
            <strong className="text-text">Como os controles movem o gráfico:</strong>{" "}
            {analysis.insight}
          </p>
        </div>
      </div>
    </section>
  );
}

interface ParameterSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (next: number) => void;
}

function ParameterSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: ParameterSliderProps): ReactNode {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <label htmlFor={id} className="font-medium text-text-soft">
          {label}
        </label>
        <span className="font-mono font-semibold text-[#BAE6FD]">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 h-2 w-full cursor-pointer accent-[#0EA5E9] focus-visible:shadow-focus"
      />
    </div>
  );
}

/* ============================================================================
 * 5. MÁQUINAS TÉRMICAS, CICLO DE CARNOT E 2ª LEI (HeatEngineCarnotInlineVisual)
 *    Motor Térmico (Kelvin-Planck) vs. Refrigerador / Bomba de Calor (Clausius)
 * ========================================================================== */

type HeatMachineMode = "engine" | "refrigerator";

export function HeatEngineCarnotInlineVisual({
  className = "",
}: {
  className?: string;
}): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [mode, setMode] = useState<HeatMachineMode>("engine");
  const [th, setTh] = useState<number>(600); // K (400..900)
  const [tc, setTc] = useState<number>(300); // K (200..380, sempre < Th)
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  const timeSec = useAnimationClock(playing);

  // Garantia rigorosa de Tc < Th
  const safeTc = Math.min(tc, th - 20);
  const deltaT = th - safeTc;
  const thC = th - 273;
  const tcC = safeTc - 273;

  // Grandezas termodinâmicas
  const etaCarnot = 1 - safeTc / th; // rendimento máximo teórico (0..1)
  const etaReal = etaCarnot * 0.62; // rendimento típico realista (< Carnot)

  const copRef = safeTc / deltaT; // COP do refrigerador ideal (Qc / W)
  const copPump = th / deltaT; // COP da bomba de calor ideal (Qh / W = COP_ref + 1)

  const isEngine = mode === "engine";

  // Fluxos energéticos por ciclo (em Joules) conservando Qh = W + Qc
  const qh = isEngine ? 1000 : Math.round(200 * copPump);
  const work = isEngine ? Math.round(qh * etaCarnot) : 200;
  const qc = Math.max(1, qh - work);

  // Comparação realista para motor (com irreversibilidades: ΔS_univ > 0)
  const workReal = Math.round(1000 * etaReal);
  const qcReal = 1000 - workReal;
  const deltaSReal = qcReal / safeTc - 1000 / th; // J/K > 0

  // Larguras proporcionais dos canais Sankey
  const wFrac = work / qh;
  const cFrac = qc / qh;
  const qhBandW = 46;
  const qcBandW = Math.max(14, Math.min(42, qhBandW * cFrac));
  const wBandH = Math.max(14, Math.min(42, qhBandW * wFrac));

  // Coordenadas do diagrama Sankey (lado direito do SVG 660x360)
  const sankeyCx = 382;
  const sankeyCy = 180;
  const cycleR = 46;
  const hotBottomY = 68;
  const coldTopY = 292;
  const workBoxLeftX = 526;

  // Movimento suave do pistão interno e pacotes de energia
  const pistonOffset = Math.sin(timeSec * 3.4 * (isEngine ? 1 : -1)) * 9;
  const packetPhases = [0.18, 0.52, 0.84];

  // Mini diagrama P × V do Ciclo de Carnot (lado esquerdo do SVG)
  const carnotLoop = useMemo(() => {
    const hotLevel = (th - 400) / 500; // 0..1
    const coldLevel = (safeTc - 200) / 180; // 0..1

    // 4 vértices esquemáticos do ciclo de Carnot no espaço (x: 42..196, y: 54..210)
    const p1 = { x: 64, y: 92 - hotLevel * 28 };
    const p2 = { x: 146, y: 120 - hotLevel * 24 };
    const p3 = { x: 184, y: 194 - coldLevel * 20 };
    const p4 = { x: 96, y: 170 - coldLevel * 22 };

    const sampleQuad = (
      a: { x: number; y: number },
      c: { x: number; y: number },
      b: { x: number; y: number },
      t: number
    ) => {
      const mt = 1 - t;
      return {
        x: mt * mt * a.x + 2 * mt * t * c.x + t * t * b.x,
        y: mt * mt * a.y + 2 * mt * t * c.y + t * t * b.y,
      };
    };

    const c12 = { x: (p1.x + p2.x) / 2 - 8, y: (p1.y + p2.y) / 2 + 10 };
    const c23 = { x: (p2.x + p3.x) / 2 - 10, y: (p2.y + p3.y) / 2 + 6 };
    const c34 = { x: (p3.x + p4.x) / 2 - 6, y: (p3.y + p4.y) / 2 + 12 };
    const c41 = { x: (p4.x + p1.x) / 2 - 10, y: (p4.y + p1.y) / 2 + 4 };

    const fillPath = `M ${p1.x} ${p1.y} Q ${c12.x} ${c12.y} ${p2.x} ${p2.y} Q ${c23.x} ${c23.y} ${p3.x} ${p3.y} Q ${c34.x} ${c34.y} ${p4.x} ${p4.y} Q ${c41.x} ${c41.y} ${p1.x} ${p1.y} Z`;
    const hotPath = `M ${p1.x} ${p1.y} Q ${c12.x} ${c12.y} ${p2.x} ${p2.y}`;
    const adExpPath = `M ${p2.x} ${p2.y} Q ${c23.x} ${c23.y} ${p3.x} ${p3.y}`;
    const coldPath = `M ${p3.x} ${p3.y} Q ${c34.x} ${c34.y} ${p4.x} ${p4.y}`;
    const adCompPath = `M ${p4.x} ${p4.y} Q ${c41.x} ${c41.y} ${p1.x} ${p1.y}`;

    const pointAt = (uRaw: number) => {
      const u = ((uRaw % 1) + 1) % 1;
      const seg = u * 4;
      if (seg < 1) return sampleQuad(p1, c12, p2, seg);
      if (seg < 2) return sampleQuad(p2, c23, p3, seg - 1);
      if (seg < 3) return sampleQuad(p3, c34, p4, seg - 2);
      return sampleQuad(p4, c41, p1, seg - 3);
    };

    const centerX = (p1.x + p2.x + p3.x + p4.x) / 4;
    const centerY = (p1.y + p2.y + p3.y + p4.y) / 4;

    return { fillPath, hotPath, adExpPath, coldPath, adCompPath, pointAt, centerX, centerY, p1, p3 };
  }, [th, safeTc]);

  const carnotPhase = isEngine ? 0.14 + timeSec * 0.22 : 0.86 - timeSec * 0.22;
  const carnotDot = carnotLoop.pointAt(carnotPhase);

  const ariaDescription = isEngine
    ? `Diagrama de Sankey e ciclo de Carnot de uma máquina térmica operando entre fonte quente a ${th} K e fonte fria a ${safeTc} K. Rendimento máximo de Carnot ${formatBR(etaCarnot * 100, 1)}%, rendimento realista ${formatBR(etaReal * 100, 1)}%. Absorve ${qh} J da fonte quente, realiza ${work} J de trabalho útil e rejeita ${qc} J para a fonte fria.`
    : `Diagrama de Sankey e ciclo inverso de Carnot de um refrigerador ou bomba de calor operando entre fonte fria a ${safeTc} K e fonte quente a ${th} K. Trabalho externo ${work} J retira ${qc} J da fonte fria e libera ${qh} J na fonte quente. COP de refrigerador ${formatBR(copRef, 2)} e COP de bomba de calor ${formatBR(copPump, 2)}.`;

  return (
    <section
      aria-label="Simulador interativo de Máquinas Térmicas, Refrigeradores e Ciclo de Carnot"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className}`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
            Termodinâmica · 2ª Lei &amp; Carnot
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-text">
            {isEngine ? (
              <>
                Máquina Térmica e Limite de Carnot:{" "}
                <span className="font-mono text-[#BAE6FD]">
                  η<sub>Carnot</sub> = 1 − T<sub>c</sub>/T<sub>h</sub>
                </span>
              </>
            ) : (
              <>
                Refrigerador e Bomba de Calor:{" "}
                <span className="font-mono text-[#BAE6FD]">
                  COP = T<sub>c</sub>/(T<sub>h</sub> − T<sub>c</sub>)
                </span>
              </>
            )}
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-text-soft">
            Alterne o sentido do ciclo e ajuste as temperaturas absolutas (em Kelvin) das fontes quente e fria.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-text hover:border-line-strong focus-visible:shadow-focus"
        >
          {playing ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {/* Seletor de Modo: Motor vs Refrigerador / Bomba de Calor */}
      <div
        role="tablist"
        aria-label="Selecionar modo da máquina térmica"
        className="mt-4 flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isEngine}
          onClick={() => setMode("engine")}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:shadow-focus ${
            isEngine
              ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#FDE68A]"
              : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
          }`}
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          Máquina Térmica (Motor)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isEngine}
          onClick={() => setMode("refrigerator")}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:shadow-focus ${
            !isEngine
              ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#BAE6FD]"
              : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
          }`}
        >
          <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
          Refrigerador / Bomba de Calor
        </button>
      </div>

      {/* Sliders das Fontes Térmicas */}
      <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-th`} className="font-semibold text-text-soft">
              Fonte Quente (T<sub>h</sub>)
            </label>
            <span className="font-mono font-semibold text-[#FDE68A]">
              {th} K <span className="text-[11px] text-text-muted">({thC} °C)</span>
            </span>
          </div>
          <input
            id={`${uid}-th`}
            type="range"
            min={400}
            max={900}
            step={10}
            value={th}
            onChange={(e) => {
              const nextTh = Number(e.target.value);
              setTh(nextTh);
              if (tc >= nextTh - 20) setTc(Math.max(200, nextTh - 20));
            }}
            aria-valuetext={`${th} kelvins, equivalente a ${thC} graus Celsius`}
            className="mt-2 h-2 w-full cursor-pointer accent-[#F59E0B] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted">
            <span>400 K (127 °C)</span>
            <span>ΔT = {deltaT} K</span>
            <span>900 K (627 °C)</span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor={`${uid}-tc`} className="font-semibold text-text-soft">
              Fonte Fria (T<sub>c</sub>)
            </label>
            <span className="font-mono font-semibold text-[#BAE6FD]">
              {safeTc} K <span className="text-[11px] text-text-muted">({tcC} °C)</span>
            </span>
          </div>
          <input
            id={`${uid}-tc`}
            type="range"
            min={200}
            max={380}
            step={10}
            value={safeTc}
            onChange={(e) => {
              const nextTc = Math.min(Number(e.target.value), th - 20);
              setTc(nextTc);
            }}
            aria-valuetext={`${safeTc} kelvins, equivalente a ${tcC} graus Celsius`}
            className="mt-2 h-2 w-full cursor-pointer accent-[#38BDF8] focus-visible:shadow-focus"
          />
          <div className="mt-1 flex justify-between text-[10px] text-text-muted">
            <span>200 K (−73 °C)</span>
            <span>Sempre T_c &lt; T_h</span>
            <span>380 K (107 °C)</span>
          </div>
        </div>
      </div>

      {/* Ilustração SVG: Ciclo de Carnot (Esq.) + Diagrama Sankey Animado (Dir.) */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-[#0B0D12] p-2">
        <svg
          viewBox="0 0 660 360"
          role="img"
          aria-label={ariaDescription}
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id={`${uid}-hot-box`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C2D12" />
              <stop offset="50%" stopColor="#B91C1C" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
            <linearGradient id={`${uid}-cold-box`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0C4A6E" />
              <stop offset="50%" stopColor="#0369A1" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#164E63" />
            </linearGradient>
            <linearGradient id={`${uid}-qh-flow`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id={`${uid}-qc-flow`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0.54" />
            </linearGradient>
            <linearGradient id={`${uid}-w-flow`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isEngine ? "#10B981" : "#A78BFA"} stopOpacity="0.34" />
              <stop offset="100%" stopColor={isEngine ? "#34D399" : "#C084FC"} stopOpacity="0.55" />
            </linearGradient>
            <filter id={`${uid}-carnot-glow`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* === COLUNA ESQUERDA: MINI CICLO DE CARNOT (P × V) === */}
          <rect
            x="14"
            y="14"
            width="212"
            height="332"
            rx="12"
            fill="#12151C"
            stroke="#262B36"
            strokeWidth="1.2"
          />
          <text x="120" y="35" textAnchor="middle" fill="#F2F4F8" fontSize="11.5" fontWeight="700">
            Ciclo Ideal de Carnot (P × V)
          </text>
          <text
            x="120"
            y="49"
            textAnchor="middle"
            fill={isEngine ? "#FDE68A" : "#BAE6FD"}
            fontSize="9.8"
            fontWeight="600"
          >
            {isEngine ? "Sentido horário (W > 0)" : "Sentido anti-horário (W entra)"}
          </text>

          {/* Eixos P e V */}
          <line x1="38" y1="216" x2="206" y2="216" stroke="#6B7484" strokeWidth="1.5" />
          <line x1="38" y1="216" x2="38" y2="62" stroke="#6B7484" strokeWidth="1.5" />
          <text x="34" y="68" textAnchor="end" fill="#CBD5E1" fontSize="9.5" fontWeight="700">
            P
          </text>
          <text x="206" y="229" textAnchor="end" fill="#CBD5E1" fontSize="9.5" fontWeight="700">
            V
          </text>

          {/* Área interna do ciclo = Trabalho W */}
          <path
            d={carnotLoop.fillPath}
            fill={isEngine ? "#10B981" : "#A78BFA"}
            fillOpacity="0.18"
          />
          {/* 2 Isotermas + 2 Adiabáticas */}
          <path d={carnotLoop.hotPath} fill="none" stroke="#F97316" strokeWidth="2.6" strokeLinecap="round" />
          <path d={carnotLoop.adExpPath} fill="none" stroke="#C084FC" strokeWidth="2.2" strokeDasharray="4 2" />
          <path d={carnotLoop.coldPath} fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
          <path d={carnotLoop.adCompPath} fill="none" stroke="#C084FC" strokeWidth="2.2" strokeDasharray="4 2" />

          {/* Rótulos das isotermas */}
          <text x={carnotLoop.p1.x + 28} y={carnotLoop.p1.y - 6} fill="#FDBA74" fontSize="9.5" fontWeight="700">
            T_h = {th} K
          </text>
          <text x={carnotLoop.p3.x - 50} y={carnotLoop.p3.y + 15} fill="#7DD3FC" fontSize="9.5" fontWeight="700">
            T_c = {safeTc} K
          </text>

          {/* Indicador central de sentido e trabalho */}
          <text
            x={carnotLoop.centerX}
            y={carnotLoop.centerY + 4}
            textAnchor="middle"
            fill={isEngine ? "#A7F3D0" : "#DDD6FE"}
            fontSize="11"
            fontWeight="700"
          >
            {isEngine ? "↻ W" : "↺ W"}
          </text>

          {/* Ponto de estado percorrendo o ciclo */}
          <circle
            cx={carnotDot.x}
            cy={carnotDot.y}
            r="5"
            fill="#F2F4F8"
            stroke={isEngine ? "#10B981" : "#38BDF8"}
            strokeWidth="2"
            filter={`url(#${uid}-carnot-glow)`}
          />

          {/* Legenda das curvas */}
          <g transform="translate(26, 240)">
            <line x1="0" y1="5" x2="14" y2="5" stroke="#F97316" strokeWidth="2.5" />
            <text x="20" y="8" fill="#CBD5E1" fontSize="9.2">
              Isoterma quente (Q_h)
            </text>
            <line x1="0" y1="20" x2="14" y2="20" stroke="#38BDF8" strokeWidth="2.5" />
            <text x="20" y="23" fill="#CBD5E1" fontSize="9.2">
              Isoterma fria (Q_c)
            </text>
            <line x1="0" y1="35" x2="14" y2="35" stroke="#C084FC" strokeWidth="2" strokeDasharray="3 2" />
            <text x="20" y="38" fill="#CBD5E1" fontSize="9.2">
              2 Adiabáticas (Q = 0)
            </text>
          </g>

          {/* Barra comparativa de Rendimento (Motor) ou COP (Refrigerador) */}
          <g transform="translate(26, 294)">
            {isEngine ? (
              <>
                <text x="0" y="0" fill="#CBD5E1" fontSize="9.5" fontWeight="600">
                  η_Carnot ({formatBR(etaCarnot * 100, 1)}%) vs η_real ({formatBR(etaReal * 100, 1)}%)
                </text>
                <rect x="0" y="8" width="188" height="10" rx="5" fill="#1E232E" />
                <rect
                  x="0"
                  y="8"
                  width={Math.max(6, 188 * etaCarnot)}
                  height="10"
                  rx="5"
                  fill="#10B981"
                  fillOpacity="0.45"
                />
                <rect
                  x="0"
                  y="8"
                  width={Math.max(4, 188 * etaReal)}
                  height="10"
                  rx="5"
                  fill="#34D399"
                />
                <text x="0" y="32" fill="#94A3B8" fontSize="8.8">
                  0% (impossível atingir 100%)
                </text>
                <text x="188" y="32" textAnchor="end" fill="#A7F3D0" fontSize="8.8" fontWeight="700">
                  100%
                </text>
              </>
            ) : (
              <>
                <text x="0" y="0" fill="#CBD5E1" fontSize="9.5" fontWeight="600">
                  COP_ref = {formatBR(copRef, 2)} · COP_bomba = {formatBR(copPump, 2)}
                </text>
                <rect x="0" y="8" width="188" height="10" rx="5" fill="#1E232E" />
                <rect
                  x="0"
                  y="8"
                  width={Math.min(188, Math.max(18, (copPump / 10) * 188))}
                  height="10"
                  rx="5"
                  fill="#F59E0B"
                  fillOpacity="0.55"
                />
                <rect
                  x="0"
                  y="8"
                  width={Math.min(188, Math.max(12, (copRef / 10) * 188))}
                  height="10"
                  rx="5"
                  fill="#38BDF8"
                />
                <text x="0" y="32" fill="#94A3B8" fontSize="8.8">
                  COP_bomba = COP_ref + 1
                </text>
              </>
            )}
          </g>

          {/* === COLUNA DIREITA: DIAGRAMA SANKEY ANIMADO === */}
          {/* 1. Canal Superior: Qh (Fonte Quente <-> Ciclo) */}
          <rect
            x={sankeyCx - qhBandW / 2}
            y={hotBottomY}
            width={qhBandW}
            height={sankeyCy - cycleR - hotBottomY + 4}
            fill={`url(#${uid}-qh-flow)`}
            stroke="#F97316"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {/* Seta estática de direção dentro do canal Qh */}
          <path
            d={
              isEngine
                ? `M ${sankeyCx} ${hotBottomY + 14} L ${sankeyCx} ${sankeyCy - cycleR - 14} M ${sankeyCx - 8} ${sankeyCy - cycleR - 22} L ${sankeyCx} ${sankeyCy - cycleR - 12} L ${sankeyCx + 8} ${sankeyCy - cycleR - 22}`
                : `M ${sankeyCx} ${sankeyCy - cycleR - 12} L ${sankeyCx} ${hotBottomY + 14} M ${sankeyCx - 8} ${hotBottomY + 22} L ${sankeyCx} ${hotBottomY + 12} L ${sankeyCx + 8} ${hotBottomY + 22}`
            }
            fill="none"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          {/* Pacotes térmicos animados em Qh */}
          {packetPhases.map((phase, idx) => {
            const p = (phase + timeSec * 0.52) % 1;
            const yPos = isEngine
              ? hotBottomY + 6 + p * (sankeyCy - cycleR - hotBottomY - 12)
              : sankeyCy - cycleR - 6 - p * (sankeyCy - cycleR - hotBottomY - 12);
            const xOff = (idx - 1) * 11;
            return (
              <circle
                key={`qh-${idx}`}
                cx={sankeyCx + xOff}
                cy={yPos}
                r="4.2"
                fill="#FDBA74"
                stroke="#EA580C"
                strokeWidth="1.2"
                filter={`url(#${uid}-carnot-glow)`}
              />
            );
          })}
          {/* Rótulo Qh */}
          <rect x="242" y="84" width="106" height="34" rx="8" fill="#171B24" stroke="#F97316" strokeOpacity="0.55" />
          <text x="295" y="99" textAnchor="middle" fill="#FDBA74" fontSize="10.5" fontWeight="700">
            Q_h = {qh.toLocaleString("pt-BR")} J
          </text>
          <text x="295" y="112" textAnchor="middle" fill="#CBD5E1" fontSize="9">
            {isEngine ? "Calor absorvido" : "Calor rejeitado"}
          </text>

          {/* 2. Canal Inferior: Qc (Ciclo <-> Fonte Fria) */}
          <rect
            x={sankeyCx - qcBandW / 2}
            y={sankeyCy + cycleR - 4}
            width={qcBandW}
            height={coldTopY - (sankeyCy + cycleR) + 4}
            fill={`url(#${uid}-qc-flow)`}
            stroke="#38BDF8"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {/* Seta estática de direção dentro do canal Qc */}
          <path
            d={
              isEngine
                ? `M ${sankeyCx} ${sankeyCy + cycleR + 12} L ${sankeyCx} ${coldTopY - 14} M ${sankeyCx - 7} ${coldTopY - 22} L ${sankeyCx} ${coldTopY - 12} L ${sankeyCx + 7} ${coldTopY - 22}`
                : `M ${sankeyCx} ${coldTopY - 12} L ${sankeyCx} ${sankeyCy + cycleR + 14} M ${sankeyCx - 7} ${sankeyCy + cycleR + 22} L ${sankeyCx} ${sankeyCy + cycleR + 12} L ${sankeyCx + 7} ${sankeyCy + cycleR + 22}`
            }
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
          {/* Pacotes térmicos animados em Qc */}
          {packetPhases.map((phase, idx) => {
            const p = (phase + timeSec * 0.48) % 1;
            const yPos = isEngine
              ? sankeyCy + cycleR + 6 + p * (coldTopY - (sankeyCy + cycleR) - 12)
              : coldTopY - 6 - p * (coldTopY - (sankeyCy + cycleR) - 12);
            const xOff = qcBandW > 22 ? (idx - 1) * 7 : 0;
            return (
              <circle
                key={`qc-${idx}`}
                cx={sankeyCx + xOff}
                cy={yPos}
                r="3.8"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="1.2"
                filter={`url(#${uid}-carnot-glow)`}
              />
            );
          })}
          {/* Rótulo Qc */}
          <rect x="242" y="242" width="106" height="34" rx="8" fill="#171B24" stroke="#38BDF8" strokeOpacity="0.55" />
          <text x="295" y="257" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
            Q_c = {qc.toLocaleString("pt-BR")} J
          </text>
          <text x="295" y="270" textAnchor="middle" fill="#CBD5E1" fontSize="9">
            {isEngine ? "Calor rejeitado" : "Calor retirado"}
          </text>

          {/* 3. Canal Lateral Direito: Trabalho W */}
          <rect
            x={sankeyCx + cycleR - 4}
            y={sankeyCy - wBandH / 2}
            width={workBoxLeftX - (sankeyCx + cycleR) + 4}
            height={wBandH}
            fill={`url(#${uid}-w-flow)`}
            stroke={isEngine ? "#10B981" : "#A78BFA"}
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          {/* Seta estática de direção dentro do canal W */}
          <path
            d={
              isEngine
                ? `M ${sankeyCx + cycleR + 12} ${sankeyCy} L ${workBoxLeftX - 12} ${sankeyCy} M ${workBoxLeftX - 20} ${sankeyCy - 7} L ${workBoxLeftX - 10} ${sankeyCy} L ${workBoxLeftX - 20} ${sankeyCy + 7}`
                : `M ${workBoxLeftX - 12} ${sankeyCy} L ${sankeyCx + cycleR + 12} ${sankeyCy} M ${sankeyCx + cycleR + 20} ${sankeyCy - 7} L ${sankeyCx + cycleR + 10} ${sankeyCy} L ${sankeyCx + cycleR + 20} ${sankeyCy + 7}`
            }
            fill="none"
            stroke={isEngine ? "#A7F3D0" : "#DDD6FE"}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
          />
          {/* Pacotes de trabalho W animados */}
          {packetPhases.map((phase, idx) => {
            const p = (phase + timeSec * 0.55) % 1;
            const xPos = isEngine
              ? sankeyCx + cycleR + 6 + p * (workBoxLeftX - (sankeyCx + cycleR) - 12)
              : workBoxLeftX - 6 - p * (workBoxLeftX - (sankeyCx + cycleR) - 12);
            const yOff = wBandH > 22 ? (idx - 1) * 6 : 0;
            return (
              <circle
                key={`w-${idx}`}
                cx={xPos}
                cy={sankeyCy + yOff}
                r="3.8"
                fill={isEngine ? "#A7F3D0" : "#DDD6FE"}
                stroke={isEngine ? "#059669" : "#7C3AED"}
                strokeWidth="1.2"
                filter={`url(#${uid}-carnot-glow)`}
              />
            );
          })}

          {/* 4. Fonte Quente (Topo) */}
          <rect
            x="252"
            y="14"
            width="260"
            height="54"
            rx="12"
            fill={`url(#${uid}-hot-box)`}
            stroke="#F97316"
            strokeWidth="1.8"
          />
          <text x="382" y="36" textAnchor="middle" fill="#FEF3C7" fontSize="12.5" fontWeight="700">
            FONTE QUENTE (T_h = {th} K)
          </text>
          <text x="382" y="54" textAnchor="middle" fill="#FDE68A" fontSize="10">
            {isEngine
              ? `Fornece calor Q_h ao motor (${thC} °C)`
              : `Recebe Q_h = Q_c + W na serpentina (${thC} °C)`}
          </text>

          {/* 5. Fonte Fria (Base) */}
          <rect
            x="252"
            y={coldTopY}
            width="260"
            height="54"
            rx="12"
            fill={`url(#${uid}-cold-box)`}
            stroke="#38BDF8"
            strokeWidth="1.8"
          />
          <text x="382" y={coldTopY + 22} textAnchor="middle" fill="#E0F2FE" fontSize="12.5" fontWeight="700">
            FONTE FRIA (T_c = {safeTc} K)
          </text>
          <text x="382" y={coldTopY + 40} textAnchor="middle" fill="#BAE6FD" fontSize="10">
            {isEngine
              ? `Absorve calor rejeitado Q_c (${tcC} °C)`
              : `Interior resfriado: perde Q_c (${tcC} °C)`}
          </text>

          {/* 6. Bloco Central: Cilindro / Pistão da Máquina Térmica */}
          <circle
            cx={sankeyCx}
            cy={sankeyCy}
            r={cycleR}
            fill="#171B24"
            stroke={isEngine ? "#F59E0B" : "#38BDF8"}
            strokeWidth="2.4"
          />
          <circle
            cx={sankeyCx}
            cy={sankeyCy}
            r={cycleR - 7}
            fill="none"
            stroke="#3A4152"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          {/* Mini cilindro e pistão interno */}
          <rect
            x={sankeyCx - 18}
            y={sankeyCy - 20}
            width="36"
            height="34"
            rx="4"
            fill="#0B0D12"
            stroke="#64748B"
            strokeWidth="1.4"
          />
          <rect
            x={sankeyCx - 16}
            y={sankeyCy - 2 + pistonOffset}
            width="32"
            height={Math.max(4, 15 - pistonOffset)}
            fill={isEngine ? "#F59E0B" : "#38BDF8"}
            fillOpacity="0.28"
          />
          <rect
            x={sankeyCx - 16}
            y={sankeyCy - 9 + pistonOffset}
            width="32"
            height="7"
            rx="1.5"
            fill="#94A3B8"
          />
          <line
            x1={sankeyCx}
            y1={sankeyCy - 20}
            x2={sankeyCx}
            y2={sankeyCy - 9 + pistonOffset}
            stroke="#CBD5E1"
            strokeWidth="2.4"
          />
          <text
            x={sankeyCx}
            y={sankeyCy + 28}
            textAnchor="middle"
            fill="#F2F4F8"
            fontSize="9.2"
            fontWeight="700"
          >
            {isEngine ? "MOTOR" : "COMPRESSOR"}
          </text>

          {/* 7. Terminal de Trabalho (W) à Direita */}
          <rect
            x={workBoxLeftX}
            y="138"
            width="120"
            height="84"
            rx="12"
            fill="#171B24"
            stroke={isEngine ? "#10B981" : "#A78BFA"}
            strokeWidth="1.8"
          />
          <text
            x={workBoxLeftX + 60}
            y="160"
            textAnchor="middle"
            fill={isEngine ? "#A7F3D0" : "#DDD6FE"}
            fontSize="11"
            fontWeight="700"
          >
            {isEngine ? "TRABALHO ÚTIL" : "TRABALHO (W)"}
          </text>
          <text
            x={workBoxLeftX + 60}
            y="181"
            textAnchor="middle"
            fill="#F2F4F8"
            fontSize="14"
            fontWeight="800"
          >
            W = {work.toLocaleString("pt-BR")} J
          </text>
          <text
            x={workBoxLeftX + 60}
            y="198"
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize="9.2"
          >
            {isEngine ? "W = Q_h − Q_c" : "Fornecido na tomada"}
          </text>
          <text
            x={workBoxLeftX + 60}
            y="212"
            textAnchor="middle"
            fill={isEngine ? "#A7F3D0" : "#DDD6FE"}
            fontSize="9"
            fontWeight="600"
          >
            {isEngine ? `η_Carnot = ${formatBR(etaCarnot * 100, 1)}%` : "Energia elétrica"}
          </text>
        </svg>
      </div>

      {/* Leituras calculadas ao vivo */}
      {isEngine ? (
        <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              Máx. teórico (η<sub>Carnot</sub>)
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#A7F3D0]">
              {formatBR(etaCarnot * 100, 1)}%
            </div>
            <div className="text-[11px] text-text-muted">
              1 − {safeTc}/{th} (reversível)
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              Rendimento real (η<sub>real</sub>)
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#FDE68A]">
              {formatBR(etaReal * 100, 1)}%
            </div>
            <div className="text-[11px] text-text-muted">
              Sempre η<sub>real</sub> &lt; η<sub>Carnot</sub>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              Calor (Q<sub>h</sub> → Q<sub>c</sub>)
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#BAE6FD]">
              {qh.toLocaleString("pt-BR")} → {qc.toLocaleString("pt-BR")} J
            </div>
            <div className="text-[11px] text-text-muted">
              Real rejeita {qcReal.toLocaleString("pt-BR")} J
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              Trabalho útil (W) &amp; ΔS
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-text">
              {work.toLocaleString("pt-BR")} J{" "}
              <span className="text-xs font-normal text-text-muted">({workReal} J real)</span>
            </div>
            <div className="text-[11px] text-text-muted">
              ΔS<sub>real</sub> = +{formatBR(deltaSReal, 2)} J/K
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              COP Refrigerador
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#BAE6FD]">
              {formatBR(copRef, 2)}
            </div>
            <div className="text-[11px] text-text-muted">
              T<sub>c</sub> / (T<sub>h</sub> − T<sub>c</sub>) = Q<sub>c</sub>/W
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              COP Bomba de Calor
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#FDE68A]">
              {formatBR(copPump, 2)}
            </div>
            <div className="text-[11px] text-text-muted">
              T<sub>h</sub> / (T<sub>h</sub> − T<sub>c</sub>) = Q<sub>h</sub>/W
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              Calor bombeado (Q<sub>c</sub> → Q<sub>h</sub>)
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-[#A7F3D0]">
              {qc.toLocaleString("pt-BR")} → {qh.toLocaleString("pt-BR")} J
            </div>
            <div className="text-[11px] text-text-muted">Para W = {work} J no compressor</div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
            <div className="text-[11px] font-medium text-text-muted">
              Diferença térmica (ΔT)
            </div>
            <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-text">
              {deltaT} K
            </div>
            <div className="text-[11px] text-text-muted">
              Menor ΔT ⇒ maior COP
            </div>
          </div>
        </div>
      )}

      {/* Callout da 2ª Lei da Termodinâmica */}
      <p className="mt-3 rounded-xl border border-line bg-[#0B0D12]/80 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft">
        {isEngine ? (
          <>
            <strong className="text-[#FDE68A]">
              2ª Lei da Termodinâmica (Kelvin-Planck &amp; Entropia ΔS ≥ 0):
            </strong>{" "}
            É impossível construir uma máquina térmica em ciclos que transforme 100% do calor{" "}
            <strong className="text-text">Q<sub>h</sub></strong> em trabalho (η &lt; 100%): parte da
            energia (<strong className="text-[#BAE6FD]">Q<sub>c</sub> &gt; 0</strong>) precisa ser
            cedida à fonte fria. No limite ideal reversível de Carnot, a entropia do universo se
            mantém constante (<span className="font-mono text-text">ΔS<sub>univ</sub> = 0</span>);
            em qualquer motor real, atritos e perdas geram{" "}
            <span className="font-mono text-[#A7F3D0]">
              ΔS<sub>univ</sub> = +{formatBR(deltaSReal, 2)} J/K &gt; 0
            </span>{" "}
            e <span className="font-mono text-text">η<sub>real</sub> &lt; η<sub>Carnot</sub></span>.
          </>
        ) : (
          <>
            <strong className="text-[#BAE6FD]">
              2ª Lei da Termodinâmica (Enunciado de Clausius):
            </strong>{" "}
            O calor <strong className="text-text">não flui espontaneamente</strong> de um corpo frio (
            {safeTc} K) para um corpo quente ({th} K). Para remover{" "}
            <strong className="text-[#BAE6FD]">{qc.toLocaleString("pt-BR")} J</strong> do interior
            refrigerado e dissipar{" "}
            <strong className="text-[#FDE68A]">{qh.toLocaleString("pt-BR")} J</strong> na traseira da
            geladeira (ou aquecer um ambiente como bomba de calor), o compressor precisa receber{" "}
            <strong className="text-[#DDD6FE]">W = {work} J</strong> de trabalho externo,
            garantindo sempre <span className="font-mono text-text">ΔS<sub>univ</sub> ≥ 0</span>.
          </>
        )}
      </p>
    </section>
  );
}
