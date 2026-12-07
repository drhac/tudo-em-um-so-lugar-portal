"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Pause, Play } from "lucide-react";

export type LandformTabId = "fiorde" | "falesia" | "canion" | "carstico" | "placas";
type TectonicBoundaryId = "convergente" | "divergente" | "transformante";

interface GeologicalLandformsInlineVisualProps {
  className?: string;
  initialTab?: LandformTabId;
}

/* ============================================================================
 * Utilitários de acessibilidade e animação (inicia sempre PAUSADO)
 * ========================================================================== */

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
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
 * Metadados pedagógicos das 5 abas de Geomorfologia
 * ========================================================================== */

interface LandformMeta {
  id: LandformTabId;
  label: string;
  shortTag: string;
  badge: string;
  accent: string;
  agent: string;
  process: string;
  examples: string;
  stages: readonly [
    { title: string; summary: string },
    { title: string; summary: string },
    { title: string; summary: string },
  ];
}

const LANDFORM_TABS: readonly LandformMeta[] = [
  {
    id: "fiorde",
    label: "Fiordes",
    shortTag: "Glaciar",
    badge: "Geomorfologia Glaciar · Erosão + Transgressão Marinha",
    accent: "#38BDF8",
    agent: "Geleiras quaternárias + elevação do nível do mar",
    process: "Abrasão glaciar em vale em U seguida de invasão marinha",
    examples: "Noruega (Geiranger), Sul do Chile (Patagônia), Nova Zelândia",
    stages: [
      {
        title: "Estágio 1 · Escavação Glaciar (Vale em U)",
        summary:
          "Uma espessa língua de gelo desliza lentamente pela montanha, exercendo enorme pressão e escavando um vale profundo de fundo largo e paredes íngremes (perfil em U).",
      },
      {
        title: "Estágio 2 · Degelo Pós-Glacial",
        summary:
          "Com o aquecimento climático do Holoceno, a geleira recua e derrete, revelando paredões rochosos estriados, morainas na base e uma soleira próxima à foz.",
      },
      {
        title: "Estágio 3 · Invasão Marinha (Fiorde Formado)",
        summary:
          "A elevação do nível dos oceanos (transgressão marinha) inunda o antigo vale em U, criando braços de mar profundos cercados por paredões submersos e escarpados.",
      },
    ],
  },
  {
    id: "falesia",
    label: "Falésias",
    shortTag: "Abrasão Marinha",
    badge: "Geomorfologia Costeira · Abrasão Marinha",
    accent: "#F59E0B",
    agent: "Ondas marinhas (abrasão) + gravidade",
    process: "Escavação de entalhe basal, desmoronamento e recuo costeiro",
    examples: "Litoral do Nordeste (Pipa/RN, Canoa Quebrada/CE, BA) e Torres/RS",
    stages: [
      {
        title: "Estágio 1 · Impacto das Ondas na Base",
        summary:
          "As ondas atingem continuamente a base do paredão sedimentar litorâneo (como a Formação Barreiras), concentrando pressão hidráulica e desgaste por areia e cascalho.",
      },
      {
        title: "Estágio 2 · Entalhe de Abrasão e Fraturas",
        summary:
          "A abrasão marinha aprofunda o entalhe (solapamento) na base da falésia. O bloco superior perde sustentação e desenvolve fendas de tração no topo.",
      },
      {
        title: "Estágio 3 · Desmoronamento e Plataforma de Abrasão",
        summary:
          "A gravidade provoca o colapso do paredão superior; a linha da falésia recua continente adentro e deixa uma superfície rochosa plana junto ao mar (plataforma de abrasão).",
      },
    ],
  },
  {
    id: "canion",
    label: "Cânions & Vales",
    shortTag: "V vs. U",
    badge: "Geomorfologia Fluvial · Incisão Vertical",
    accent: "#FB923C",
    agent: "Erosão fluvial (rios encaixados em planaltos)",
    process: "Entalhamento vertical prolongado em camadas sedimentares/basálticas",
    examples: "Cânion Guartelá (PR), Itaimbezinho e Fortaleza (RS/SC), Grand Canyon",
    stages: [
      {
        title: "Estágio 1 · Rio sobre Planalto Estratificado",
        summary:
          "Um rio corre sobre camadas horizontais de rochas sedimentares e derrames basálticos, iniciando o entalhamento vertical aproveitando fraturas geológicas.",
      },
      {
        title: "Estágio 2 · Entalhamento Vertical (Vale em V)",
        summary:
          "A força da correnteza aprofunda o leito durante milhões de anos, expondo estratos rochosos de idades distintas e esculpindo um vale estreito em forma de V.",
      },
      {
        title: "Estágio 3 · Cânion Profundo (Contraste V vs. U)",
        summary:
          "A incisão fluvial contínua gera paredões verticais escalonados. Note o contraste clássico de vestibular: rios escavam vales em V; geleiras escavam vales em U!",
      },
    ],
  },
  {
    id: "carstico",
    label: "Relevo Cárstico",
    shortTag: "Dissolução",
    badge: "Geomorfologia Cárstica · Intemperismo Químico",
    accent: "#10B981",
    agent: "Água da chuva levemente ácida (H₂CO₃) sobre rocha calcária",
    process: "Dissolução química (carbonatação) e reprecipitação de calcita",
    examples: "Alto Ribeira — PETAR (PR/SP), Bonito (MS), Lagoa Santa (MG)",
    stages: [
      {
        title: "Estágio 1 · Infiltração de Chuva Ácida em Fraturas",
        summary:
          "A água da chuva absorve CO₂ da atmosfera e do solo (H₂O + CO₂ → H₂CO₃) e infiltra-se pelas fendas da rocha calcária (CaCO₃), iniciando a dissolução química.",
      },
      {
        title: "Estágio 2 · Abertura de Galerias e Dolina Inicial",
        summary:
          "A dissolução alarga condutos subterrâneos e forma um fluxo d'água em profundidade. Na superfície, o abatimento do solo origina depressões circulares (dolinas).",
      },
      {
        title: "Estágio 3 · Caverna, Espeleotemas e Rio Subterrâneo",
        summary:
          "Grandes salões subterrâneos abrigam rios e gotejamento rico em cálcio que deposita estalactites (no teto), estalagmites (no piso) e colunas calcárias.",
      },
    ],
  },
  {
    id: "placas",
    label: "Tectônica & Dobramentos",
    shortTag: "Placas",
    badge: "Tectônica de Placas · Agentes Endógenos",
    accent: "#F87171",
    agent: "Correntes de convecção do manto (astenosfera)",
    process: "Subducção, expansão oceânica ou deslizamento lateral de placas",
    examples: "Andes e Himalaia · Dorsal Mesoatlântica · Falha de San Andreas",
    stages: [
      {
        title: "Estágio 1 · Início do Esforço Tectônico",
        summary:
          "As correntes de convecção térmicas no manto exercem arrasto sobre a litosfera rígida, acumulando tensão mecânica ao longo da borda das placas.",
      },
      {
        title: "Estágio 2 · Deformação, Magmatismo e Sismicidade",
        summary:
          "O movimento contínuo dobra estratos rochosos, abre fissuras ou subducta a placa mais densa, desencadeando terremotos e, nos limites convergentes/divergentes, vulcanismo.",
      },
      {
        title: "Estágio 3 · Grande Morfoestrutura Consolidada",
        summary:
          "Ao longo de dezenas de milhões de anos, erguem-se cordilheiras (dobramentos modernos), dorsais meso-oceânicas ou falhas transformantes de centenas de quilômetros.",
      },
    ],
  },
];

interface TectonicMeta {
  id: TectonicBoundaryId;
  label: string;
  example: string;
  shortRule: string;
  detail: string;
}

const TECTONIC_SUBMODES: readonly TectonicMeta[] = [
  {
    id: "convergente",
    label: "Convergente",
    example: "Andes / Himalaia",
    shortRule: "Colisão e Subducção (limite destrutivo)",
    detail:
      "A placa oceânica basáltica (mais densa) mergulha sob a placa continental granítica, originando fossas oceânicas, terremotos profundos, vulcanismo e dobramentos modernos (Cordilheira dos Andes). Entre duas placas continentais, o choque ergue cadeias como o Himalaia.",
  },
  {
    id: "divergente",
    label: "Divergente",
    example: "Dorsal Mesoatlântica",
    shortRule: "Afastamento e Rift (limite construtivo)",
    detail:
      "Correntes de convecção ascendentes separam duas placas litosféricas. O magma basáltico ascende pela fenda central (rift), solidifica-se criando nova crosta oceânica simétrica e constrói cadeias submarinas (Dorsal Mesoatlântica e Rift Valley africano).",
  },
  {
    id: "transformante",
    label: "Transformante",
    example: "Falha de San Andreas",
    shortRule: "Deslizamento lateral (limite conservativo)",
    detail:
      "As placas deslizam horizontalmente em sentidos opostos sem criar nem destruir crosta. O atrito trava o plano de falha até liberar energia bruscamente em terremotos rasos e intensos — deslocando rios e estradas, sem vulcanismo expressivo.",
  },
];

/* ============================================================================
 * Componente principal: GeologicalLandformsInlineVisual
 * ========================================================================== */

export function GeologicalLandformsInlineVisual({
  className = "",
  initialTab = "fiorde",
}: GeologicalLandformsInlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();

  const [activeTab, setActiveTab] = useState<LandformTabId>(initialTab);
  const [tectonicMode, setTectonicMode] = useState<TectonicBoundaryId>("convergente");
  const [playing, setPlaying] = useState<boolean>(false); // SEMPRE pausado por padrão
  const [manualProgress, setManualProgress] = useState<number>(0.86); // Estágio 3 inicial rico e nítido

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  const timeSec = useAnimationClock(playing);

  // Ciclo suave 0 -> 1 com pausa breve no estágio 3 quando em animação
  const animCycle = (timeSec * 0.14) % 1.28;
  const evolution = playing ? Math.min(1, animCycle) : manualProgress;
  const stageIndex: 0 | 1 | 2 = evolution < 0.34 ? 0 : evolution < 0.67 ? 1 : 2;

  const meta = LANDFORM_TABS.find((t) => t.id === activeTab) ?? LANDFORM_TABS[0];
  const stageInfo = meta.stages[stageIndex];
  const tectonicInfo =
    TECTONIC_SUBMODES.find((t) => t.id === tectonicMode) ?? TECTONIC_SUBMODES[0];

  const handleStageSelect = (targetProgress: number) => {
    setPlaying(false);
    setManualProgress(targetProgress);
  };

  const handleTogglePlay = () => {
    if (playing) {
      setManualProgress(evolution);
      setPlaying(false);
    } else {
      setPlaying(true);
    }
  };

  const ariaDescription =
    activeTab === "placas"
      ? `Corte geológico interativo de tectônica de placas: limite ${tectonicInfo.label} (${tectonicInfo.example}). ${tectonicInfo.shortRule}. ${stageInfo.title}.`
      : `Corte geológico interativo de ${meta.label} (${meta.shortTag}). ${stageInfo.title}: ${stageInfo.summary} Exemplos: ${meta.examples}.`;

  return (
    <section
      aria-label="Simulador interativo de Geomorfologia e Formação do Relevo"
      className={`my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className}`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
            style={{
              borderColor: `${meta.accent}55`,
              backgroundColor: `${meta.accent}1A`,
              color: "#F2F4F8",
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: meta.accent }}
              aria-hidden="true"
            />
            {meta.badge}
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-text">
            Formação do Relevo em Corte Geológico:{" "}
            <span style={{ color: meta.accent }}>{meta.label}</span>
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-text-soft">
            Compare os estágios de evolução geomorfológica deslizando o tempo geológico ou clique em{" "}
            <strong className="text-text">Animar</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleTogglePlay}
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

      {/* 5 Abas de Relevo */}
      <div
        role="tablist"
        aria-label="Selecionar forma de relevo ou processo geológico"
        className="mt-4 flex flex-wrap gap-2"
      >
        {LANDFORM_TABS.map((tab) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:shadow-focus ${
                selected
                  ? "bg-surface-2 text-text shadow-hair"
                  : "border-line bg-[#0B0D12]/60 text-text-soft hover:border-line-strong hover:text-text"
              }`}
              style={
                selected
                  ? { borderColor: `${tab.accent}99`, color: "#F2F4F8" }
                  : undefined
              }
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: tab.accent }}
                aria-hidden="true"
              />
              {tab.label}
              <span className="font-mono text-[10.5px] opacity-75">({tab.shortTag})</span>
            </button>
          );
        })}
      </div>

      {/* Sub-seletor da aba Tectônica & Dobramentos */}
      {activeTab === "placas" && (
        <div
          role="group"
          aria-label="Selecionar tipo de limite entre placas tectônicas"
          className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-[#0B0D12]/70 p-2.5"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted px-1">
            Limite tectônico:
          </span>
          {TECTONIC_SUBMODES.map((sub) => {
            const active = sub.id === tectonicMode;
            return (
              <button
                key={sub.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTectonicMode(sub.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition focus-visible:shadow-focus ${
                  active
                    ? "border-[#F87171] bg-[#F87171]/15 text-[#FECACA]"
                    : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                }`}
              >
                {sub.label}{" "}
                <span className="text-[11px] opacity-80">— {sub.example}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Controle de Evolução Geológica (Estágio 1 → Estágio 3) */}
      <div className="mt-3 flex flex-col gap-2.5 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 sm:flex-row sm:items-center">
        <div className="flex items-center justify-between gap-2 sm:min-w-[190px]">
          <label
            htmlFor={`${uid}-stage`}
            className="text-xs font-semibold text-text-soft"
          >
            Evolução Geológica
          </label>
          <span className="font-mono text-xs font-semibold text-[#BAE6FD]">
            Estágio {stageIndex + 1}/3
          </span>
        </div>

        <input
          id={`${uid}-stage`}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(evolution * 100)}
          onChange={(e) => {
            setPlaying(false);
            setManualProgress(Number(e.target.value) / 100);
          }}
          aria-valuetext={`${stageInfo.title}, ${Math.round(evolution * 100)} por cento`}
          className="h-2 flex-1 cursor-pointer accent-[#0EA5E9] focus-visible:shadow-focus"
        />

        <div className="flex items-center gap-1.5" role="group" aria-label="Atalhos de estágio">
          {[
            { label: "Estágio 1", val: 0.12, idx: 0 },
            { label: "Estágio 2", val: 0.5, idx: 1 },
            { label: "Estágio 3", val: 0.92, idx: 2 },
          ].map((btn) => {
            const isCurrent = stageIndex === btn.idx;
            return (
              <button
                key={btn.label}
                type="button"
                onClick={() => handleStageSelect(btn.val)}
                aria-pressed={isCurrent}
                className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition focus-visible:shadow-focus ${
                  isCurrent
                    ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#BAE6FD]"
                    : "border-line bg-[#0B0D12]/60 text-text-muted hover:border-line-strong hover:text-text"
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ilustração SVG Científica em Corte */}
      <div className="mt-3.5 overflow-hidden rounded-xl border border-line bg-[#0B0D12] p-2">
        <svg
          viewBox="0 0 680 340"
          role="img"
          aria-label={ariaDescription}
          className="h-auto w-full select-none"
        >
          {activeTab === "fiorde" && (
            <FiordeSvgScene uid={uid} evolution={evolution} timeSec={timeSec} stageIndex={stageIndex} />
          )}
          {activeTab === "falesia" && (
            <FalesiaSvgScene uid={uid} evolution={evolution} timeSec={timeSec} stageIndex={stageIndex} />
          )}
          {activeTab === "canion" && (
            <CanionSvgScene uid={uid} evolution={evolution} timeSec={timeSec} stageIndex={stageIndex} />
          )}
          {activeTab === "carstico" && (
            <CarsticoSvgScene uid={uid} evolution={evolution} timeSec={timeSec} stageIndex={stageIndex} />
          )}
          {activeTab === "placas" && (
            <PlacasSvgScene
              uid={uid}
              mode={tectonicMode}
              evolution={evolution}
              timeSec={timeSec}
            />
          )}
        </svg>
      </div>

      {/* Cartões de síntese geográfica */}
      <div className="mt-3.5 grid gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Agente modelador</div>
          <div className="mt-0.5 text-xs font-semibold text-text">
            {activeTab === "placas" ? tectonicInfo.shortRule : meta.agent}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Processo dominante</div>
          <div className="mt-0.5 text-xs font-semibold text-[#BAE6FD]">
            {meta.process}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2">
          <div className="text-[11px] font-medium text-text-muted">Exemplos clássicos</div>
          <div className="mt-0.5 text-xs font-semibold text-[#FDE68A]">
            {activeTab === "placas" ? tectonicInfo.example : meta.examples}
          </div>
        </div>
      </div>

      {/* Explicação didática do estágio atual */}
      <p className="mt-3 rounded-xl border border-line bg-[#0B0D12]/80 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft">
        <strong className="text-text">{stageInfo.title}:</strong>{" "}
        {activeTab === "placas" ? (
          <>
            {tectonicInfo.detail} <span className="text-text-muted">({stageInfo.summary})</span>
          </>
        ) : (
          stageInfo.summary
        )}
      </p>
    </section>
  );
}

/* ============================================================================
 * CENA 1: FIORDES (Modelagem Glaciar — Vale em U -> Degelo -> Invasão do Mar)
 * ========================================================================== */

function FiordeSvgScene({
  uid,
  evolution,
  timeSec,
  stageIndex,
}: {
  uid: string;
  evolution: number;
  timeSec: number;
  stageIndex: 0 | 1 | 2;
}): ReactNode {
  // Estágio 1 (0..0.38): geleira cheia escavando o vale em U
  // Estágio 2 (0.38..0.68): degelo pós-glacial, gelo recua, água de degelo no fundo
  // Estágio 3 (0.68..1.0): invasão do mar (nível sobe até y=176, formando o fiorde)
  const carveT = clamp01(evolution / 0.35);
  const meltT = clamp01((evolution - 0.32) / 0.36);
  const floodT = clamp01((evolution - 0.56) / 0.36);

  const valleyFloorY = lerp(246, 286, carveT);
  const iceTopY = lerp(112, valleyFloorY, meltT);
  const iceOpacity = 1 - clamp01((evolution - 0.58) / 0.14);
  const waterY = lerp(valleyFloorY - 4, 174, floodT);
  const waveShift = Math.sin(timeSec * 2.4) * 4;

  // Polígono da rocha cristalina com vale em U profundo no centro (x = 180..500)
  const rockPath = `
    M 0 340
    L 0 128
    L 68 78
    L 132 54
    L 174 88
    C 188 152, 198 ${valleyFloorY - 22}, 228 ${valleyFloorY}
    L 452 ${valleyFloorY}
    C 482 ${valleyFloorY - 22}, 492 152, 506 88
    L 548 54
    L 612 78
    L 680 128
    L 680 340
    Z
  `;

  // Massa de gelo preenchendo o vale em U
  const iceLeftX = lerp(179, 214, meltT);
  const iceRightX = lerp(501, 466, meltT);
  const icePath = `
    M ${iceLeftX} ${iceTopY}
    Q 340 ${iceTopY + 14} ${iceRightX} ${iceTopY}
    C ${lerp(488, 468, meltT)} ${lerp(220, valleyFloorY - 12, meltT)}, 474 ${valleyFloorY - 14}, 450 ${valleyFloorY}
    L 230 ${valleyFloorY}
    C 206 ${valleyFloorY - 14}, ${lerp(192, 212, meltT)} ${lerp(220, valleyFloorY - 12, meltT)}, ${iceLeftX} ${iceTopY}
    Z
  `;

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-fjord-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`${uid}-fjord-rock`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="45%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`${uid}-fjord-ice`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#BAE6FD" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.68" />
        </linearGradient>
        <linearGradient id={`${uid}-fjord-sea`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.8" />
          <stop offset="55%" stopColor="#0369A1" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Céu subpolar */}
      <rect x="0" y="0" width="680" height="340" fill={`url(#${uid}-fjord-sky)`} />

      {/* Montanhas de fundo */}
      <polygon points="150,150 245,76 330,136 420,72 525,152 525,295 150,295" fill="#1E293B" opacity="0.72" />
      <polygon points="222,94 245,76 268,96 250,90" fill="#E2E8F0" opacity="0.5" />
      <polygon points="397,92 420,72 444,94 424,88" fill="#E2E8F0" opacity="0.5" />

      {/* Água do mar invadindo o vale em U (atrás das paredes laterais, recortada pelo vale) */}
      {floodT > 0.02 && (
        <g>
          <path
            d={`M 180 ${waterY} Q ${260 + waveShift} ${waterY - 5}, 340 ${waterY} T 500 ${waterY} L 500 ${valleyFloorY + 6} L 180 ${valleyFloorY + 6} Z`}
            fill={`url(#${uid}-fjord-sea)`}
          />
          {/* Linhas de marola */}
          {[0, 1, 2].map((i) => (
            <line
              key={i}
              x1={230 + i * 74 + waveShift}
              y1={waterY + 14 + i * 16}
              x2={278 + i * 74 + waveShift}
              y2={waterY + 14 + i * 16}
              stroke="#7DD3FC"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.45"
            />
          ))}
        </g>
      )}

      {/* Geleira espessa (Estágios 1 e 2) */}
      {iceOpacity > 0.04 && (
        <g opacity={iceOpacity}>
          <path d={icePath} fill={`url(#${uid}-fjord-ice)`} stroke="#E0F2FE" strokeWidth="1.5" />
          {/* Fendas (crevasses) no gelo */}
          <path
            d={`M 255 ${iceTopY + 12} L 268 ${iceTopY + 34} M 340 ${iceTopY + 14} L 332 ${iceTopY + 42} M 415 ${iceTopY + 12} L 404 ${iceTopY + 36}`}
            stroke="#0284C7"
            strokeWidth="1.4"
            opacity="0.55"
          />
          {/* Setas de abrasão glaciar para baixo/laterais */}
          {stageIndex === 0 && (
            <g stroke="#0369A1" strokeWidth="2" fill="none" strokeLinecap="round">
              <path d="M 340 165 L 340 232 M 332 224 L 340 234 L 348 224" />
              <path d="M 248 186 L 216 210 M 224 212 L 214 211 L 219 201" />
              <path d="M 432 186 L 464 210 M 456 212 L 466 211 L 461 201" />
            </g>
          )}
        </g>
      )}

      {/* Maciço rochoso cristalino formando o vale em U */}
      <path d={rockPath} fill={`url(#${uid}-fjord-rock)`} stroke="#94A3B8" strokeWidth="1.6" />

      {/* Neve remanescente nos picos */}
      <polygon points="102,65 132,54 156,74 134,68 118,75" fill="#F1F5F9" opacity="0.88" />
      <polygon points="524,74 548,54 578,65 562,75 546,68" fill="#F1F5F9" opacity="0.88" />

      {/* Estrias glaciares nas paredes rochosas */}
      <g stroke="#94A3B8" strokeWidth="1" opacity="0.35">
        <line x1="184" y1="145" x2="206" y2="150" />
        <line x1="190" y1="185" x2="212" y2="192" />
        <line x1="496" y1="145" x2="474" y2="150" />
        <line x1="490" y1="185" x2="468" y2="192" />
      </g>

      {/* Guia pontilhada evidenciando o perfil em "U" */}
      <path
        d={`M 184 128 C 194 196, 206 ${valleyFloorY - 12}, 232 ${valleyFloorY - 2} L 448 ${valleyFloorY - 2} C 474 ${valleyFloorY - 12}, 486 196, 496 128`}
        fill="none"
        stroke="#FDE68A"
        strokeWidth="2"
        strokeDasharray="6 5"
        opacity="0.82"
      />

      {/* Título da etapa e rótulos de alta legibilidade */}
      <rect x="16" y="14" width="234" height="32" rx="8" fill="#0B0D12" fillOpacity="0.85" stroke="#38BDF8" strokeOpacity="0.55" />
      <text x="133" y="34" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="700">
        {stageIndex === 0
          ? "1. Geleira escavando vale em U"
          : stageIndex === 1
            ? "2. Degelo pós-glacial (recuo)"
            : "3. Invasão marinha = Fiorde"}
      </text>

      {/* Rótulo do perfil em U na base */}
      <rect x="242" y="298" width="196" height="26" rx="7" fill="#0B0D12" fillOpacity="0.88" stroke="#FDE68A" strokeOpacity="0.55" />
      <text x="340" y="315" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">
        Perfil em &quot;U&quot; (abrasão glaciar)
      </text>

      {/* Rótulo dinâmico central (Geleira vs Degelo vs Mar) */}
      {stageIndex === 0 && (
        <g>
          <rect x="260" y="128" width="160" height="28" rx="7" fill="#0B0D12" fillOpacity="0.84" stroke="#7DD3FC" strokeOpacity="0.6" />
          <text x="340" y="146" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="700">
            Espessa Geleira (gelo)
          </text>
        </g>
      )}
      {stageIndex === 1 && (
        <g>
          <rect x="248" y="182" width="184" height="28" rx="7" fill="#0B0D12" fillOpacity="0.85" stroke="#7DD3FC" strokeOpacity="0.6" />
          <text x="340" y="200" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
            Gelo em recuo + água de degelo
          </text>
        </g>
      )}
      {stageIndex === 2 && (
        <g>
          <rect x="234" y="198" width="212" height="44" rx="8" fill="#0B0D12" fillOpacity="0.82" stroke="#38BDF8" strokeOpacity="0.65" />
          <text x="340" y="216" textAnchor="middle" fill="#E0F2FE" fontSize="11.5" fontWeight="700">
            Invasão do Mar (Fiorde Profundo)
          </text>
          <text x="340" y="232" textAnchor="middle" fill="#7DD3FC" fontSize="9.8">
            Paredes íngremes submersas · Noruega / Chile
          </text>
        </g>
      )}

      {/* Chamada lateral: Paredões escarpados */}
      <text x="92" y="188" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontWeight="700">
        Rocha cristalina
      </text>
      <text x="92" y="202" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
        Paredes escarpadas
      </text>
      <text x="590" y="188" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontWeight="700">
        Maciço montanhoso
      </text>
      <text x="590" y="202" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
        Estrias glaciares
      </text>
    </>
  );
}

/* ============================================================================
 * CENA 2: FALÉSIAS (Abrasão Marinha -> Entalhe -> Colapso -> Plataforma)
 * ========================================================================== */

function FalesiaSvgScene({
  uid,
  evolution,
  timeSec,
  stageIndex,
}: {
  uid: string;
  evolution: number;
  timeSec: number;
  stageIndex: 0 | 1 | 2;
}): ReactNode {
  // Posição inicial da face da falésia: x = 310; recua até x = 448 no estágio 3
  const originalCliffX = 310;
  const seaY = 232;
  const platformY = 248;

  // Entalhe cresce nos estágios 1->2, depois colapsa e recua no estágio 3
  const retreatT = clamp01((evolution - 0.52) / 0.44);
  const cliffFaceX = lerp(originalCliffX, 448, retreatT);
  const notchDepth =
    evolution < 0.56
      ? lerp(10, 56, clamp01(evolution / 0.54))
      : lerp(34, 42, retreatT);

  const crackOpacity = clamp01((evolution - 0.28) / 0.25) * (1 - clamp01((evolution - 0.62) / 0.14));
  const debrisOpacity = clamp01((evolution - 0.55) / 0.2);

  // Animação suave das ondas marinhas batendo na base
  const wavePhase = timeSec * 3.2;
  const wavePath = (() => {
    const pts: string[] = [`M 0 ${seaY}`];
    const endX = cliffFaceX + notchDepth * 0.45;
    for (let x = 0; x <= endX; x += 14) {
      const y = seaY + Math.sin(x * 0.065 - wavePhase) * 4.5;
      pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    pts.push(`L ${endX.toFixed(1)} 340 L 0 340 Z`);
    return pts.join(" ");
  })();

  // Contorno do paredão sedimentar com entalhe de abrasão na base
  const cliffPath = `
    M ${cliffFaceX} 86
    L 680 86
    L 680 340
    L 0 340
    L 0 282
    L ${originalCliffX - 40} 262
    L ${cliffFaceX} ${platformY}
    C ${cliffFaceX + notchDepth} ${platformY - 2}, ${cliffFaceX + notchDepth} ${seaY - 20}, ${cliffFaceX + 6} ${seaY - 26}
    L ${cliffFaceX} 86
    Z
  `;

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-cliff-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`${uid}-cliff-sea`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#0C4A6E" stopOpacity="0.95" />
        </linearGradient>
        <clipPath id={`${uid}-cliff-clip`}>
          <path d={cliffPath} />
        </clipPath>
      </defs>

      {/* Céu litorâneo */}
      <rect x="0" y="0" width="680" height="340" fill={`url(#${uid}-cliff-sky)`} />

      {/* Oceano com ondas animadas */}
      <path d={wavePath} fill={`url(#${uid}-cliff-sea)`} />

      {/* Espuma / respingos na base do entalhe */}
      <g opacity="0.85">
        {[0, 1, 2, 3].map((i) => {
          const sx = cliffFaceX - 10 + i * 8 + Math.sin(wavePhase + i) * 3;
          const sy = seaY - 8 - ((i * 7 + Math.abs(Math.sin(wavePhase + i * 1.1)) * 12) % 22);
          return <circle key={i} cx={sx} cy={sy} r={2.4 + (i % 2)} fill="#E0F2FE" opacity="0.75" />;
        })}
      </g>

      {/* Falésia em camadas sedimentares (Formação Barreiras) recortadas */}
      <g clipPath={`url(#${uid}-cliff-clip)`}>
        <rect x="0" y="86" width="680" height="38" fill="#B45309" />
        <rect x="0" y="124" width="680" height="44" fill="#9A3412" />
        <rect x="0" y="168" width="680" height="42" fill="#D97706" />
        <rect x="0" y="210" width="680" height="42" fill="#78350F" />
        <rect x="0" y="252" width="680" height="88" fill="#475569" />
      </g>
      <path d={cliffPath} fill="none" stroke="#FDBA74" strokeWidth="1.6" strokeOpacity="0.65" />

      {/* Vegetação costeira (restinga/tabuleiro) no topo */}
      <rect x={cliffFaceX} y="78" width={680 - cliffFaceX} height="10" rx="3" fill="#15803D" />

      {/* Perfil original tracejado mostrando o recuo da falésia */}
      {retreatT > 0.05 && (
        <g>
          <path
            d={`M ${originalCliffX} 86 L ${cliffFaceX} 86 M ${originalCliffX} 86 L ${originalCliffX} ${platformY}`}
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.8"
            strokeDasharray="5 4"
            opacity="0.8"
          />
          {/* Seta de recuo continente adentro */}
          <line
            x1={originalCliffX + 8}
            y1="62"
            x2={cliffFaceX - 6}
            y2="62"
            stroke="#FDE68A"
            strokeWidth="2.2"
          />
          <path
            d={`M ${cliffFaceX - 13} 56 L ${cliffFaceX - 4} 62 L ${cliffFaceX - 13} 68`}
            fill="none"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <text
            x={(originalCliffX + cliffFaceX) / 2}
            y="52"
            textAnchor="middle"
            fill="#FDE68A"
            fontSize="10.5"
            fontWeight="700"
          >
            Recuo da falésia
          </text>
        </g>
      )}

      {/* Fratura de tensão antes do desmoronamento (Estágio 2) */}
      {crackOpacity > 0.05 && (
        <g opacity={crackOpacity}>
          <path
            d={`M ${cliffFaceX + 34} 84 L ${cliffFaceX + 28} 122 L ${cliffFaceX + 38} 158 L ${cliffFaceX + 29} 196`}
            fill="none"
            stroke="#FCA5A5"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <text x={cliffFaceX + 44} y="138" fill="#FECACA" fontSize="10" fontWeight="700">
            Fratura de colapso
          </text>
        </g>
      )}

      {/* Blocos desmoronados sobre a plataforma de abrasão (Estágio 3) */}
      {debrisOpacity > 0.05 && (
        <g opacity={debrisOpacity}>
          <polygon
            points={`${cliffFaceX - 48},${platformY} ${cliffFaceX - 30},${platformY - 18} ${cliffFaceX - 12},${platformY - 12} ${cliffFaceX - 6},${platformY}`}
            fill="#9A3412"
            stroke="#FDBA74"
            strokeWidth="1.2"
          />
          <polygon
            points={`${cliffFaceX - 88},${platformY + 4} ${cliffFaceX - 72},${platformY - 8} ${cliffFaceX - 54},${platformY + 2}`}
            fill="#B45309"
            stroke="#FDBA74"
            strokeWidth="1.1"
          />
        </g>
      )}

      {/* Setas de impacto das ondas */}
      <g stroke="#BAE6FD" strokeWidth="2.2" fill="none" strokeLinecap="round">
        <line x1="126" y1="216" x2={cliffFaceX - 24} y2="216" />
        <path
          d={`M ${cliffFaceX - 33} 210 L ${cliffFaceX - 23} 216 L ${cliffFaceX - 33} 222`}
        />
      </g>
      <text x="192" y="206" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
        Ação das ondas (abrasão)
      </text>

      {/* Rótulo do Entalhe de Abrasão */}
      <line
        x1={cliffFaceX + notchDepth * 0.6}
        y1={seaY - 6}
        x2={cliffFaceX + notchDepth + 34}
        y2="294"
        stroke="#FDE68A"
        strokeWidth="1.3"
        strokeDasharray="3 3"
      />
      <rect
        x={Math.min(500, cliffFaceX + notchDepth - 10)}
        y="286"
        width="162"
        height="34"
        rx="8"
        fill="#0B0D12"
        fillOpacity="0.88"
        stroke="#F59E0B"
        strokeOpacity="0.6"
      />
      <text
        x={Math.min(581, cliffFaceX + notchDepth + 71)}
        y="301"
        textAnchor="middle"
        fill="#FDE68A"
        fontSize="10.5"
        fontWeight="700"
      >
        Entalhe de abrasão
      </text>
      <text
        x={Math.min(581, cliffFaceX + notchDepth + 71)}
        y="314"
        textAnchor="middle"
        fill="#CBD5E1"
        fontSize="9"
      >
        Solapamento basal
      </text>

      {/* Rótulo da Plataforma de Abrasão */}
      <rect x="192" y="286" width="184" height="34" rx="8" fill="#0B0D12" fillOpacity="0.88" stroke="#38BDF8" strokeOpacity="0.55" />
      <text x="284" y="301" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
        Plataforma de abrasão
      </text>
      <text x="284" y="314" textAnchor="middle" fill="#CBD5E1" fontSize="9">
        Base rochosa exposta pelo recuo
      </text>

      {/* Título superior */}
      <rect x="16" y="14" width="246" height="32" rx="8" fill="#0B0D12" fillOpacity="0.86" stroke="#F59E0B" strokeOpacity="0.55" />
      <text x="139" y="34" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="700">
        {stageIndex === 0
          ? "1. Ondas desgastam a base"
          : stageIndex === 1
            ? "2. Entalhe profundo + fraturas"
            : "3. Colapso e recuo da falésia"}
      </text>
    </>
  );
}

/* ============================================================================
 * CENA 3: CÂNIONS & VALES (Incisão Fluvial + Contraste Vale em V vs Vale em U)
 * ========================================================================== */

function CanionSvgScene({
  uid,
  evolution,
  timeSec,
  stageIndex,
}: {
  uid: string;
  evolution: number;
  timeSec: number;
  stageIndex: 0 | 1 | 2;
}): ReactNode {
  // Profundidade da incisão fluvial no corte principal (x: 16..464)
  const centerX = 240;
  const plateauY = 82;
  const riverY = lerp(114, 278, evolution);
  const topHalfW = lerp(38, 128, evolution);
  const botHalfW = lerp(12, 22, evolution);
  const flowDash = (timeSec * 36) % 20;

  // Polígono das paredes escalonadas do cânion em V
  const leftRim = centerX - topHalfW;
  const rightRim = centerX + topHalfW;
  const midY = lerp(plateauY, riverY, 0.52);
  const leftMid = centerX - lerp(botHalfW, topHalfW, 0.56);
  const rightMid = centerX + lerp(botHalfW, topHalfW, 0.56);

  const rockMaskPath = `
    M 14 ${plateauY}
    L ${leftRim} ${plateauY}
    L ${leftMid - 6} ${midY}
    L ${leftMid + 6} ${midY + 6}
    L ${centerX - botHalfW} ${riverY}
    L ${centerX + botHalfW} ${riverY}
    L ${rightMid - 6} ${midY + 6}
    L ${rightMid + 6} ${midY}
    L ${rightRim} ${plateauY}
    L 466 ${plateauY}
    L 466 326
    L 14 326
    Z
  `;

  const strata = [
    { y: 82, h: 42, fill: "#334155", label: "Basalto (Serra Geral)" },
    { y: 124, h: 48, fill: "#B45309", label: "Arenito Botucatu" },
    { y: 172, h: 46, fill: "#92400E", label: "Siltito / Folhelho" },
    { y: 218, h: 46, fill: "#7C2D12", label: "Arenito Devoniano" },
    { y: 264, h: 62, fill: "#1E293B", label: "Embasamento rochoso" },
  ];

  return (
    <>
      <defs>
        <clipPath id={`${uid}-canion-rock`}>
          <path d={rockMaskPath} />
        </clipPath>
      </defs>

      {/* Fundo escuro */}
      <rect x="0" y="0" width="680" height="340" fill="#0B0D12" />

      {/* === LADO ESQUERDO: CORTE ESTRATIGRÁFICO DO CÂNION === */}
      <rect x="14" y="14" width="452" height="312" rx="12" fill="#12151C" stroke="#262B36" strokeWidth="1.2" />

      {/* Estratos sedimentares recortados pelo entalhamento do cânion */}
      <g clipPath={`url(#${uid}-canion-rock)`}>
        {strata.map((layer) => (
          <rect
            key={layer.label}
            x="14"
            y={layer.y}
            width="452"
            height={layer.h}
            fill={layer.fill}
            stroke="#0B0D12"
            strokeWidth="1"
            strokeOpacity="0.4"
          />
        ))}
      </g>
      <path d={rockMaskPath} fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeOpacity="0.55" />

      {/* Vegetação de campos gerais no topo do planalto */}
      <line x1="16" y1={plateauY} x2={leftRim} y2={plateauY} stroke="#22C55E" strokeWidth="4" />
      <line x1={rightRim} y1={plateauY} x2="464" y2={plateauY} stroke="#22C55E" strokeWidth="4" />

      {/* Rio no fundo do vale em V */}
      <path
        d={`M ${centerX - botHalfW + 2} ${riverY - 8} L ${centerX + botHalfW - 2} ${riverY - 8} L ${centerX + botHalfW - 4} ${riverY + 2} L ${centerX - botHalfW + 4} ${riverY + 2} Z`}
        fill="#0EA5E9"
      />
      <line
        x1={centerX - botHalfW + 6}
        y1={riverY - 4}
        x2={centerX + botHalfW - 6}
        y2={riverY - 4}
        stroke="#BAE6FD"
        strokeWidth="1.6"
        strokeDasharray="4 4"
        strokeDashoffset={-flowDash}
      />

      {/* Seta de incisão vertical do rio */}
      <line
        x1={centerX}
        y1={Math.max(plateauY + 14, riverY - 68)}
        x2={centerX}
        y2={riverY - 16}
        stroke="#FDE68A"
        strokeWidth="2.4"
        strokeDasharray="5 3"
      />
      <path
        d={`M ${centerX - 7} ${riverY - 24} L ${centerX} ${riverY - 14} L ${centerX + 7} ${riverY - 24}`}
        fill="none"
        stroke="#FDE68A"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Rótulos dos estratos à esquerda */}
      <g fontSize="9.2" fontWeight="600" fill="#F1F5F9">
        <text x="24" y="106">Basalto</text>
        <text x="24" y="151">Arenito</text>
        <text x="24" y="198">Folhelho</text>
        <text x="24" y="244">Sedimentar</text>
        <text x="24" y="298" fill="#94A3B8">Embasamento</text>
      </g>

      {/* Cabeçalho do corte */}
      <text x="240" y="36" textAnchor="middle" fill="#F2F4F8" fontSize="12" fontWeight="700">
        Incisão Fluvial em Camadas Sedimentares
      </text>
      <text x="240" y="52" textAnchor="middle" fill="#FDBA74" fontSize="10" fontWeight="600">
        {stageIndex === 0
          ? "Estágio 1 (~0,5 Ma) · Início do entalhamento"
          : stageIndex === 1
            ? "Estágio 2 (~5 Ma) · Aprofundamento do vale em V"
            : "Estágio 3 (>10 Ma) · Cânion profundo (Guartelá / Itaimbezinho)"}
      </text>

      {/* Rótulo do rio no fundo */}
      <rect x={centerX - 66} y={Math.min(290, riverY + 8)} width="132" height="22" rx="6" fill="#0B0D12" fillOpacity="0.88" stroke="#38BDF8" strokeOpacity="0.6" />
      <text x={centerX} y={Math.min(305, riverY + 23)} textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">
        Rio escavando o leito
      </text>

      {/* === LADO DIREITO: COMPARATIVO CLÁSSICO VALE EM V vs. VALE EM U === */}
      <rect x="480" y="14" width="186" height="312" rx="12" fill="#12151C" stroke="#262B36" strokeWidth="1.2" />
      <text x="573" y="36" textAnchor="middle" fill="#F2F4F8" fontSize="11.5" fontWeight="700">
        Contraste: V vs. U
      </text>

      {/* Mini Box 1: Vale Fluvial em V */}
      <rect x="492" y="48" width="162" height="126" rx="10" fill="#171B24" stroke="#FB923C" strokeOpacity="0.55" />
      <text x="573" y="66" textAnchor="middle" fill="#FDBA74" fontSize="10.8" fontWeight="700">
        Vale Fluvial em &quot;V&quot;
      </text>
      <path d="M 504 142 L 504 86 L 528 86 L 573 136 L 618 86 L 642 86 L 642 142 Z" fill="#7C2D12" stroke="#FDBA74" strokeWidth="1.2" />
      <path d="M 528 86 L 573 136 L 618 86" fill="none" stroke="#FDE68A" strokeWidth="2.4" />
      <circle cx="573" cy="132" r="4.5" fill="#38BDF8" />
      <text x="573" y="157" textAnchor="middle" fill="#E2E8F0" fontSize="9.3" fontWeight="600">
        Agente: Rio (erosão vertical)
      </text>
      <text x="573" y="169" textAnchor="middle" fill="#94A3B8" fontSize="8.7">
        Fundo estreito e encaixado
      </text>

      {/* Mini Box 2: Vale Glaciar em U */}
      <rect x="492" y="186" width="162" height="126" rx="10" fill="#171B24" stroke="#38BDF8" strokeOpacity="0.55" />
      <text x="573" y="204" textAnchor="middle" fill="#BAE6FD" fontSize="10.8" fontWeight="700">
        Vale Glaciar em &quot;U&quot;
      </text>
      <path d="M 504 280 L 504 224 L 526 224 C 530 264, 538 272, 554 272 L 592 272 C 608 272, 616 264, 620 224 L 642 224 L 642 280 Z" fill="#334155" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M 526 224 C 530 264, 538 272, 554 272 L 592 272 C 608 272, 616 264, 620 224" fill="none" stroke="#7DD3FC" strokeWidth="2.4" />
      <path d="M 533 248 L 613 248 L 605 270 L 541 270 Z" fill="#38BDF8" fillOpacity="0.4" />
      <text x="573" y="295" textAnchor="middle" fill="#E2E8F0" fontSize="9.3" fontWeight="600">
        Agente: Geleira (peso + abrasão)
      </text>
      <text x="573" y="307" textAnchor="middle" fill="#94A3B8" fontSize="8.7">
        Fundo plano e paredes verticais
      </text>
    </>
  );
}

/* ============================================================================
 * CENA 4: RELEVO CÁRSTICO (Chuva Ácida -> Dolinas -> Caverna -> Espeleotemas)
 * ========================================================================== */

function CarsticoSvgScene({
  uid,
  evolution,
  timeSec,
  stageIndex,
}: {
  uid: string;
  evolution: number;
  timeSec: number;
  stageIndex: 0 | 1 | 2;
}): ReactNode {
  const dolinaDepth = lerp(4, 42, clamp01((evolution - 0.15) / 0.72));
  const caveScale = lerp(0.28, 1.0, evolution);
  const speleoT = clamp01((evolution - 0.45) / 0.5);

  const caveCx = 365;
  const caveCy = 238;
  const caveRx = 165 * caveScale;
  const caveRy = 56 * caveScale;

  // Gotas de chuva ácida animadas
  const rainDrops = [120, 175, 232, 286, 344, 410];

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-karst-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <pattern id={`${uid}-limestone`} width="44" height="22" patternUnits="userSpaceOnUse">
          <rect width="44" height="22" fill="#334155" />
          <path d="M 0 11 L 44 11 M 22 0 L 22 11 M 0 11 L 0 22 M 44 11 L 44 22" stroke="#1E293B" strokeWidth="1.2" />
        </pattern>
      </defs>

      {/* Céu */}
      <rect x="0" y="0" width="680" height="122" fill={`url(#${uid}-karst-sky)`} />

      {/* Nuvem de chuva ácida */}
      <g>
        <ellipse cx="220" cy="36" rx="54" ry="18" fill="#475569" />
        <ellipse cx="268" cy="34" rx="46" ry="20" fill="#64748B" />
        <ellipse cx="318" cy="38" rx="44" ry="16" fill="#475569" />
        <text x="268" y="38" textAnchor="middle" fill="#F1F5F9" fontSize="10.2" fontWeight="700">
          Chuva + CO₂ → H₂CO₃ (ácido carbônico)
        </text>
      </g>

      {/* Gotas de chuva caindo */}
      {rainDrops.map((rx, idx) => {
        const dropP = (timeSec * 0.85 + idx * 0.19) % 1;
        const dy = 56 + dropP * 54;
        return (
          <line
            key={rx}
            x1={rx}
            y1={dy}
            x2={rx - 3}
            y2={dy + 8}
            stroke="#7DD3FC"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.82"
          />
        );
      })}

      {/* Maciço de Rocha Calcária (CaCO₃) com Dolina na superfície */}
      <path
        d={`M 0 116 L 146 116 C 176 116, 190 ${116 + dolinaDepth}, 220 ${116 + dolinaDepth} C 250 ${116 + dolinaDepth}, 264 116, 294 116 L 680 116 L 680 340 L 0 340 Z`}
        fill={`url(#${uid}-limestone)`}
        stroke="#64748B"
        strokeWidth="1.4"
      />

      {/* Solo e cobertura vegetal verde na superfície */}
      <path
        d={`M 0 116 L 146 116 C 176 116, 190 ${116 + dolinaDepth}, 220 ${116 + dolinaDepth} C 250 ${116 + dolinaDepth}, 264 116, 294 116 L 680 116`}
        fill="none"
        stroke="#10B981"
        strokeWidth="5"
      />

      {/* Fraturas verticais de infiltração (água ácida descendo até a caverna) */}
      <g stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" opacity="0.85">
        <path d={`M 220 ${118 + dolinaDepth} L 220 202 L 265 224`} fill="none" />
        <path d="M 355 118 L 355 186" fill="none" />
        <path d="M 432 118 L 432 192" fill="none" />
      </g>

      {/* Caverna subterrânea escavada por dissolução */}
      <ellipse
        cx={caveCx}
        cy={caveCy}
        rx={caveRx}
        ry={caveRy}
        fill="#0B0D12"
        stroke="#64748B"
        strokeWidth="2"
      />
      {/* Galeria de drenagem lateral */}
      <path
        d={`M ${caveCx - caveRx + 14} ${caveCy + caveRy * 0.35} L 70 ${caveCy + 28} L 70 ${caveCy + 46} L ${caveCx - caveRx + 24} ${caveCy + caveRy * 0.72}`}
        fill="#0B0D12"
      />

      {/* Rio subterrâneo no fundo da caverna */}
      <path
        d={`M 70 ${caveCy + 34} L ${caveCx - caveRx + 24} ${caveCy + caveRy * 0.62} Q ${caveCx} ${caveCy + caveRy * 0.78} ${caveCx + caveRx - 16} ${caveCy + caveRy * 0.56} L ${caveCx + caveRx - 22} ${caveCy + caveRy * 0.92} Q ${caveCx} ${caveCy + caveRy + 2} ${caveCx - caveRx + 26} ${caveCy + caveRy * 0.9} L 70 ${caveCy + 46} Z`}
        fill="#0284C7"
        fillOpacity="0.85"
      />
      {/* Correnteza do rio subterrâneo */}
      <line
        x1={caveCx - caveRx * 0.65}
        y1={caveCy + caveRy * 0.72}
        x2={caveCx + caveRx * 0.65}
        y2={caveCy + caveRy * 0.72}
        stroke="#BAE6FD"
        strokeWidth="1.6"
        strokeDasharray="6 6"
        strokeDashoffset={-((timeSec * 30) % 12)}
      />

      {/* Espeleotemas: Estalactites (teto), Estalagmites (chão) e Coluna */}
      {speleoT > 0.04 && (
        <g>
          {/* Estalactites penduradas no teto */}
          {[
            { x: caveCx - 72, len: 30 * speleoT },
            { x: caveCx - 30, len: 38 * speleoT },
            { x: caveCx + 28, len: 34 * speleoT },
            { x: caveCx + 76, len: 26 * speleoT },
          ].map((st, idx) => {
            const topY = caveCy - caveRy + 5;
            return (
              <polygon
                key={`stalactite-${idx}`}
                points={`${st.x - 6},${topY} ${st.x + 6},${topY} ${st.x},${topY + st.len}`}
                fill="#FDE68A"
                stroke="#B45309"
                strokeWidth="0.8"
              />
            );
          })}

          {/* Estalagmites crescendo no piso */}
          {[
            { x: caveCx - 72, len: 24 * speleoT },
            { x: caveCx + 28, len: 30 * speleoT },
            { x: caveCx + 76, len: 20 * speleoT },
          ].map((sg, idx) => {
            const botY = caveCy + caveRy * 0.62;
            return (
              <polygon
                key={`stalagmite-${idx}`}
                points={`${sg.x - 7},${botY} ${sg.x + 7},${botY} ${sg.x},${botY - sg.len}`}
                fill="#F59E0B"
                stroke="#92400E"
                strokeWidth="0.8"
              />
            );
          })}

          {/* Coluna (união de estalactite + estalagmite no estágio 3) */}
          {speleoT > 0.68 && (
            <path
              d={`M ${caveCx - 36} ${caveCy - caveRy + 6} Q ${caveCx - 32} ${caveCy} ${caveCx - 38} ${caveCy + caveRy * 0.62} L ${caveCx - 22} ${caveCy + caveRy * 0.62} Q ${caveCx - 28} ${caveCy} ${caveCx - 24} ${caveCy - caveRy + 6} Z`}
              fill="#FBBF24"
              stroke="#92400E"
              strokeWidth="0.9"
            />
          )}

          {/* Gota pingando da estalactite */}
          <circle
            cx={caveCx + 28}
            cy={caveCy - caveRy + 12 + 34 * speleoT + ((timeSec * 36) % 24)}
            r="2.2"
            fill="#BAE6FD"
          />
        </g>
      )}

      {/* Rótulos limpos e sem sobreposição */}
      {/* Equação química no canto superior direito */}
      <rect x="442" y="14" width="224" height="44" rx="9" fill="#0B0D12" fillOpacity="0.88" stroke="#10B981" strokeOpacity="0.6" />
      <text x="554" y="32" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
        Dissolução do Calcário (PETAR)
      </text>
      <text x="554" y="48" textAnchor="middle" fill="#E2E8F0" fontSize="9.8" fontFamily="monospace">
        CaCO₃ + H₂CO₃ ⇌ Ca(HCO₃)₂
      </text>

      {/* Rótulo Dolina */}
      <rect x="16" y="72" width="122" height="32" rx="7" fill="#0B0D12" fillOpacity="0.88" stroke="#38BDF8" strokeOpacity="0.55" />
      <text x="77" y="86" textAnchor="middle" fill="#BAE6FD" fontSize="10.2" fontWeight="700">
        Dolina (depressão)
      </text>
      <text x="77" y="99" textAnchor="middle" fill="#CBD5E1" fontSize="8.8">
        Abatimento do solo
      </text>
      <line x1="138" y1="90" x2="210" y2={116 + dolinaDepth * 0.6} stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Rótulo Rocha Calcária */}
      <rect x="546" y="132" width="120" height="30" rx="7" fill="#0B0D12" fillOpacity="0.82" stroke="#64748B" />
      <text x="606" y="151" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">
        Rocha Calcária (CaCO₃)
      </text>

      {/* Rótulos internos / externos da caverna */}
      {stageIndex >= 1 && (
        <>
          <rect x="16" y="294" width="150" height="30" rx="7" fill="#0B0D12" fillOpacity="0.88" stroke="#38BDF8" strokeOpacity="0.55" />
          <text x="91" y="313" textAnchor="middle" fill="#BAE6FD" fontSize="10.2" fontWeight="700">
            Rio Subterrâneo
          </text>
        </>
      )}

      {speleoT > 0.25 && (
        <>
          <rect x="524" y="220" width="142" height="44" rx="8" fill="#0B0D12" fillOpacity="0.88" stroke="#F59E0B" strokeOpacity="0.6" />
          <text x="595" y="238" textAnchor="middle" fill="#FDE68A" fontSize="10.2" fontWeight="700">
            Estalactite (teto)
          </text>
          <text x="595" y="253" textAnchor="middle" fill="#FDBA74" fontSize="10.2" fontWeight="700">
            Estalagmite (piso)
          </text>
          <line x1="524" y1="240" x2={caveCx + 84} y2={caveCy - 6} stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="3 3" />
        </>
      )}

      {/* Rodapé de estágio */}
      <rect x="242" y="302" width="248" height="24" rx="7" fill="#0B0D12" fillOpacity="0.88" stroke="#10B981" strokeOpacity="0.55" />
      <text x="366" y="318" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">
        {stageIndex === 0
          ? "1. Infiltração ácida pelas fraturas"
          : stageIndex === 1
            ? "2. Dissolução química abre cavernas"
            : "3. Caverna madura + dolina + espeleotemas"}
      </text>
    </>
  );
}

/* ============================================================================
 * CENA 5: TECTÔNICA & DOBRAMENTOS (Convergente, Divergente, Transformante)
 * ========================================================================== */

function PlacasSvgScene({
  uid,
  mode,
  evolution,
  timeSec,
}: {
  uid: string;
  mode: TectonicBoundaryId;
  evolution: number;
  timeSec: number;
}): ReactNode {
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 4.5);
  const convDash = (timeSec * 24) % 16;

  if (mode === "convergente") {
    const uplift = lerp(10, 56, evolution);
    const plumeH = lerp(24, 96, evolution);

    return (
      <>
        <defs>
          <linearGradient id={`${uid}-mantle-c`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7C2D12" />
            <stop offset="55%" stopColor="#991B1B" />
            <stop offset="100%" stopColor="#450A0A" />
          </linearGradient>
          <linearGradient id={`${uid}-magma-c`} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#FACC15" />
          </linearGradient>
        </defs>

        {/* Céu e oceano */}
        <rect x="0" y="0" width="680" height="148" fill="#0F172A" />
        <rect x="0" y="102" width="334" height="58" fill="#0369A1" fillOpacity="0.82" />

        {/* Astenosfera / Manto */}
        <rect x="0" y="150" width="680" height="190" fill={`url(#${uid}-mantle-c)`} />

        {/* Correntes de convecção convergentes no manto */}
        <g fill="none" stroke="#FDE68A" strokeWidth="2.2" strokeDasharray="8 6" strokeDashoffset={-convDash} opacity="0.72">
          <path d="M 96 296 C 96 226, 224 226, 240 278 C 250 310, 120 326, 96 296" />
          <path d="M 594 296 C 594 226, 466 226, 450 278 C 440 310, 570 326, 594 296" />
        </g>
        <text x="168" y="280" textAnchor="middle" fill="#FDE68A" fontSize="9.8" fontWeight="700">
          Convecção ↻
        </text>
        <text x="522" y="280" textAnchor="middle" fill="#FDE68A" fontSize="9.8" fontWeight="700">
          ↺ Convecção
        </text>

        {/* Placa Oceânica (mais densa) subductando sob a Placa Continental */}
        <path
          d="M 0 144 L 278 144 C 314 146, 344 176, 412 282 L 382 296 C 322 204, 298 176, 266 174 L 0 174 Z"
          fill="#334155"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />

        {/* Placa Continental + Dobramentos Modernos (Cordilheira dos Andes) */}
        <path
          d={`M 304 148 L 352 126 L 398 ${124 - uplift * 0.7} L 444 ${112 - uplift} L 494 ${120 - uplift * 0.65} L 552 126 L 680 124 L 680 198 L 356 198 Z`}
          fill="#475569"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        {/* Neve nos picos da cordilheira */}
        {evolution > 0.35 && (
          <polygon
            points={`428,${118 - uplift * 0.72} 444,${112 - uplift} 462,${118 - uplift * 0.68} 446,${121 - uplift * 0.7}`}
            fill="#F1F5F9"
          />
        )}

        {/* Câmara magmática e conduto vulcânico */}
        <path
          d={`M 412 238 Q 444 ${238 - plumeH} 444 ${112 - uplift + 4} L 452 ${112 - uplift + 4} Q 456 ${238 - plumeH} 436 244 Z`}
          fill={`url(#${uid}-magma-c)`}
          opacity="0.88"
        />
        {/* Pluma vulcânica no topo */}
        {evolution > 0.45 && (
          <g opacity={0.55 + 0.35 * pulse}>
            <ellipse cx="448" cy={96 - uplift} rx="16" ry="7" fill="#94A3B8" />
            <ellipse cx="462" cy={84 - uplift} rx="22" ry="9" fill="#CBD5E1" opacity="0.65" />
          </g>
        )}

        {/* Focos sísmicos ao longo da zona de subducção */}
        {[
          { x: 326, y: 174 },
          { x: 356, y: 212 },
          { x: 386, y: 254 },
        ].map((eq, i) => (
          <g key={i}>
            <circle cx={eq.x} cy={eq.y} r={5 + pulse * 5} fill="none" stroke="#FACC15" strokeWidth="1.4" opacity={0.85 - pulse * 0.45} />
            <circle cx={eq.x} cy={eq.y} r="3" fill="#FEF08A" />
          </g>
        ))}

        {/* Setas de movimento das placas */}
        <g stroke="#BAE6FD" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <line x1="72" y1="158" x2="152" y2="158" />
          <path d="M 143 152 L 153 158 L 143 164" />
        </g>
        <g stroke="#FECACA" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <line x1="612" y1="160" x2="532" y2="160" />
          <path d="M 541 154 L 531 160 L 541 166" />
        </g>

        {/* Rótulos claros */}
        <rect x="14" y="14" width="234" height="32" rx="8" fill="#0B0D12" fillOpacity="0.86" stroke="#F87171" strokeOpacity="0.6" />
        <text x="131" y="34" textAnchor="middle" fill="#FECACA" fontSize="11.2" fontWeight="700">
          Limite Convergente · Subducção
        </text>

        <text x="116" y="128" textAnchor="middle" fill="#E0F2FE" fontSize="10.2" fontWeight="700">
          Placa Oceânica (mais densa)
        </text>
        <text x="582" y="146" textAnchor="middle" fill="#F1F5F9" fontSize="10.2" fontWeight="700">
          Placa Continental
        </text>
        <text x="294" y="96" textAnchor="middle" fill="#BAE6FD" fontSize="9.8" fontWeight="700">
          Fossa oceânica
        </text>
        <line x1="294" y1="102" x2="304" y2="144" stroke="#BAE6FD" strokeWidth="1.2" strokeDasharray="3 3" />

        <rect x="498" y="22" width="168" height="38" rx="8" fill="#0B0D12" fillOpacity="0.86" stroke="#F59E0B" strokeOpacity="0.6" />
        <text x="582" y="38" textAnchor="middle" fill="#FDE68A" fontSize="10.2" fontWeight="700">
          Dobramentos Modernos
        </text>
        <text x="582" y="52" textAnchor="middle" fill="#CBD5E1" fontSize="9">
          Cordilheira + Vulcanismo (Andes)
        </text>

        <rect x="276" y="302" width="176" height="24" rx="7" fill="#0B0D12" fillOpacity="0.86" stroke="#FACC15" strokeOpacity="0.6" />
        <text x="364" y="318" textAnchor="middle" fill="#FEF08A" fontSize="9.8" fontWeight="700">
          Zona sísmica + Subducção
        </text>
      </>
    );
  }

  if (mode === "divergente") {
    const spread = lerp(12, 72, evolution);
    const leftEdge = 340 - spread;
    const rightEdge = 340 + spread;

    return (
      <>
        <defs>
          <linearGradient id={`${uid}-mantle-d`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#9A3412" />
            <stop offset="55%" stopColor="#991B1B" />
            <stop offset="100%" stopColor="#450A0A" />
          </linearGradient>
        </defs>

        {/* Oceano Atlântico */}
        <rect x="0" y="0" width="680" height="58" fill="#0F172A" />
        <rect x="0" y="58" width="680" height="122" fill="#0369A1" fillOpacity="0.8" />
        <text x="340" y="80" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
          Oceano (ex.: Atlântico)
        </text>

        {/* Manto / Astenosfera */}
        <rect x="0" y="168" width="680" height="172" fill={`url(#${uid}-mantle-d)`} />

        {/* Pluma ascendente de magma na Dorsal */}
        <path
          d={`M 294 340 Q 318 228, ${leftEdge + 4} 148 L 340 164 L ${rightEdge - 4} 148 Q 362 228, 386 340 Z`}
          fill="#F97316"
          opacity="0.88"
        />
        <path
          d="M 322 340 Q 332 230, 336 154 L 344 154 Q 348 230, 358 340 Z"
          fill="#FACC15"
          opacity={0.75 + 0.2 * pulse}
        />

        {/* Correntes de convecção divergentes */}
        <g fill="none" stroke="#FDE68A" strokeWidth="2.2" strokeDasharray="8 6" strokeDashoffset={-convDash} opacity="0.78">
          <path d="M 278 298 C 282 224, 152 224, 134 274 C 122 310, 252 324, 278 298" />
          <path d="M 402 298 C 398 224, 528 224, 546 274 C 558 310, 428 324, 402 298" />
        </g>
        <text x="202" y="280" textAnchor="middle" fill="#FDE68A" fontSize="9.8" fontWeight="700">
          ↺ Convecção
        </text>
        <text x="478" y="280" textAnchor="middle" fill="#FDE68A" fontSize="9.8" fontWeight="700">
          Convecção ↻
        </text>

        {/* Placa Esquerda se afastando (←) */}
        <path
          d={`M 0 154 L ${leftEdge - 36} 154 L ${leftEdge} 138 L ${leftEdge} 188 L 0 188 Z`}
          fill="#334155"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
        {/* Placa Direita se afastando (→) */}
        <path
          d={`M ${rightEdge} 138 L ${rightEdge + 36} 154 L 680 154 L 680 188 L ${rightEdge} 188 Z`}
          fill="#334155"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />

        {/* Faixas simétricas de crosta oceânica recém-formada */}
        <rect x={leftEdge} y="148" width={Math.max(8, spread - 6)} height="36" fill="#475569" stroke="#FDBA74" strokeWidth="1" />
        <rect x={346} y="148" width={Math.max(8, spread - 6)} height="36" fill="#475569" stroke="#FDBA74" strokeWidth="1" />

        {/* Setas de afastamento das placas */}
        <g stroke="#BAE6FD" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <line x1="176" y1="171" x2="96" y2="171" />
          <path d="M 105 165 L 95 171 L 105 177" />
          <line x1="504" y1="171" x2="584" y2="171" />
          <path d="M 575 165 L 585 171 L 575 177" />
        </g>

        {/* Rótulos */}
        <rect x="14" y="14" width="246" height="32" rx="8" fill="#0B0D12" fillOpacity="0.88" stroke="#F97316" strokeOpacity="0.6" />
        <text x="137" y="34" textAnchor="middle" fill="#FDBA74" fontSize="11.2" fontWeight="700">
          Limite Divergente · Dorsal Oceânica
        </text>

        <rect x="242" y="96" width="196" height="36" rx="8" fill="#0B0D12" fillOpacity="0.86" stroke="#FACC15" strokeOpacity="0.65" />
        <text x="340" y="112" textAnchor="middle" fill="#FDE68A" fontSize="10.2" fontWeight="700">
          Rift &amp; Dorsal Mesoatlântica
        </text>
        <text x="340" y="125" textAnchor="middle" fill="#CBD5E1" fontSize="9">
          Magma sobe → nova crosta basáltica
        </text>

        <text x="132" y="144" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">
          Placa Sul-Americana ←
        </text>
        <text x="548" y="144" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">
          → Placa Africana
        </text>

        <rect x="234" y="304" width="212" height="24" rx="7" fill="#0B0D12" fillOpacity="0.88" stroke="#F97316" strokeOpacity="0.6" />
        <text x="340" y="320" textAnchor="middle" fill="#FDBA74" fontSize="9.8" fontWeight="700">
          Expansão do assoalho oceânico
        </text>
      </>
    );
  }

  // Modo TRANSFORMANTE (Falha de San Andreas — vista oblíqua em blocos)
  const slip = lerp(-18, 52, evolution);

  return (
    <>
      <rect x="0" y="0" width="680" height="340" fill="#0F172A" />

      {/* Placa Superior / Esquerda (desliza para a direita →) */}
      <g transform={`translate(${slip * 0.5}, 0)`}>
        <polygon points="44,82 612,82 574,174 26,174" fill="#334155" stroke="#94A3B8" strokeWidth="1.6" />
        <polygon points="26,174 574,174 574,218 26,218" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
        {/* Trecho norte do rio deslocado pela falha */}
        <path d="M 294 84 C 304 114, 286 142, 304 174" fill="none" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
        <text x="164" y="132" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">
          Placa do Pacífico →
        </text>
        {/* Seta direcional */}
        <line x1="392" y1="128" x2="492" y2="128" stroke="#BAE6FD" strokeWidth="3" />
        <path d="M 482 121 L 494 128 L 482 135" fill="none" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Placa Inferior / Direita (desliza para a esquerda ←) */}
      <g transform={`translate(${-slip * 0.5}, 0)`}>
        <polygon points="62,184 636,184 606,274 36,274" fill="#475569" stroke="#CBD5E1" strokeWidth="1.6" />
        <polygon points="36,274 606,274 606,314 36,314" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
        {/* Trecho sul do rio deslocado */}
        <path d="M 304 184 C 316 216, 294 246, 308 274" fill="none" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
        <text x="504" y="238" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontWeight="700">
          ← Placa Norte-Americana
        </text>
        {/* Seta direcional */}
        <line x1="252" y1="234" x2="152" y2="234" stroke="#FECACA" strokeWidth="3" />
        <path d="M 162 227 L 150 234 L 162 241" fill="none" stroke="#FECACA" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Linha da Falha Transformante (San Andreas) */}
      <line x1="28" y1="179" x2="646" y2="179" stroke="#F87171" strokeWidth="3" strokeDasharray="8 5" />

      {/* Epicentro e ondas sísmicas rasas na falha */}
      <g>
        <circle cx="338" cy="179" r={10 + pulse * 14} fill="none" stroke="#FACC15" strokeWidth="1.8" opacity={0.9 - pulse * 0.5} />
        <circle cx="338" cy="179" r={22 + pulse * 18} fill="none" stroke="#F87171" strokeWidth="1.4" opacity={0.75 - pulse * 0.45} />
        <circle cx="338" cy="179" r="5" fill="#FEF08A" stroke="#DC2626" strokeWidth="1.5" />
      </g>

      {/* Rótulos */}
      <rect x="14" y="14" width="268" height="32" rx="8" fill="#0B0D12" fillOpacity="0.88" stroke="#F87171" strokeOpacity="0.6" />
      <text x="148" y="34" textAnchor="middle" fill="#FECACA" fontSize="11.2" fontWeight="700">
        Limite Transformante · Falha de San Andreas
      </text>

      <rect x="404" y="14" width="262" height="44" rx="8" fill="#0B0D12" fillOpacity="0.88" stroke="#FACC15" strokeOpacity="0.6" />
      <text x="535" y="31" textAnchor="middle" fill="#FEF08A" fontSize="10.2" fontWeight="700">
        Terremotos rasos e intensos (sem vulcões)
      </text>
      <text x="535" y="47" textAnchor="middle" fill="#CBD5E1" fontSize="9.2">
        Deslocamento lateral do rio: {Math.round(Math.abs(slip))} m (esquemático)
      </text>

      <rect x="220" y="300" width="240" height="26" rx="7" fill="#0B0D12" fillOpacity="0.88" stroke="#38BDF8" strokeOpacity="0.55" />
      <text x="340" y="317" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">
        Limite conservativo (sem criar/destruir crosta)
      </text>
    </>
  );
}
