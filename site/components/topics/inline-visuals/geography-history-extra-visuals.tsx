"use client";

import { useRef, useState, type ReactNode } from "react";
import { CloudRain, Globe2, Pause, Play, Users } from "lucide-react";
import { useSmoothPhase } from "./use-smooth-animation";

export type GeoExtraTab = "atmosfera" | "hidrologia" | "piramide";

const PYRAMID_STAGES = [
  {
    label: "Jovem (Brasil ~1980)",
    desc: "Base larga (alta natalidade) e topo estreito (menor expectativa de vida). País em rápida expansão demográfica.",
    bars: [92, 82, 68, 52, 36, 22, 10],
    color: "#F59E0B",
  },
  {
    label: "Transição (Brasil ~2025)",
    desc: "Base estreitando pela queda da fecundidade e corpo largo (bônus demográfico — maioria em idade ativa).",
    bars: [48, 58, 72, 78, 66, 46, 24],
    color: "#0EA5E9",
  },
  {
    label: "Envelhecida (Projeção ~2050)",
    desc: "Base estreita e topo alargado: forte envelhecimento populacional e pressão sobre previdência e saúde.",
    bars: [32, 38, 48, 60, 72, 68, 48],
    color: "#8B5CF6",
  },
] as const;

const AGE_GROUPS = ["0–14", "15–24", "25–34", "35–44", "45–59", "60–74", "75+"];

export function AtmosphereClimateInlineVisual({
  initialTab = "atmosfera",
  className = "",
}: {
  initialTab?: GeoExtraTab;
  className?: string;
}): ReactNode {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [tab, setTab] = useState<GeoExtraTab>(initialTab);
  const [stageIdx, setStageIdx] = useState(1);
  const [playingHydro, setPlayingHydro] = useState(false);
  const { phase: hydroPhase } = useSmoothPhase(playingHydro && tab === "hidrologia", 2.8, sectionRef);

  const stage = PYRAMID_STAGES[stageIdx] ?? PYRAMID_STAGES[1];

  return (
    <section
      ref={sectionRef}
      aria-label="Laboratório visual de Geografia Física e Demografia"
      className={`lab-dark-surface overflow-hidden rounded-2xl border border-[#8B5CF6]/35 bg-[#0A0E17] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C4B5FD]">
          <Globe2 size={11} aria-hidden="true" />
          Geografia · Modelo Interativo
        </span>
        {tab === "hidrologia" ? (
          <button
            type="button"
            onClick={() => setPlayingHydro((p) => !p)}
            className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#3A4152] bg-[#171B24] px-3 text-[11px] font-semibold text-[#BAE6FD] hover:border-[#0EA5E9]"
          >
            {playingHydro ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
            {playingHydro ? "Pausar ciclo" : "Animar ciclo"}
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(
          [
            { id: "atmosfera", label: "Camadas da Atmosfera" },
            { id: "hidrologia", label: "Ciclo Hidrológico" },
            { id: "piramide", label: "Pirâmide Etária" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-pressed={tab === item.id}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              tab === item.id
                ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#E0E7FF]"
                : "border-[#262B36] bg-[#171B24] text-[#A7AFBF] hover:text-[#F2F4F8]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "atmosfera" ? (
        <div className="mt-4 space-y-2">
          {[
            { name: "Exosfera (> 500 km)", info: "Transição para o espaço; satélites orbitais.", bg: "#111827", accent: "#C4B5FD" },
            { name: "Termosfera (80–500 km)", info: "Ionosfera, auroras polares e reflexão de ondas de rádio.", bg: "#171C30", accent: "#818CF8" },
            { name: "Mesosfera (50–80 km)", info: "Camada mais fria (−90 °C); desintegração de meteoros.", bg: "#17253B", accent: "#38BDF8" },
            { name: "Estratosfera (12–50 km)", info: "Abriga a Camada de Ozônio (O₃), que absorve radiação UV.", bg: "#142D35", accent: "#34D399" },
            { name: "Troposfera (0–12 km)", info: "Onde vivemos: nuvens, chuvas, ventos e efeito estufa natural.", bg: "#1B2E22", accent: "#FDE68A" },
          ].map((layer) => (
            <div
              key={layer.name}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#262B36] px-3.5 py-2"
              style={{ backgroundColor: layer.bg, borderLeft: `3px solid ${layer.accent}` }}
            >
              <span className="text-xs font-bold" style={{ color: layer.accent }}>
                {layer.name}
              </span>
              <span className="text-[11px] text-[#E0E7FF]">{layer.info}</span>
            </div>
          ))}
        </div>
      ) : tab === "hidrologia" ? (
        <div className="mt-4 space-y-2.5">
          <svg
            viewBox="0 0 640 200"
            className="w-full rounded-xl border border-[#262B36] bg-[#0B0D12]"
            role="img"
            aria-label="Diagrama do Ciclo Hidrológico"
          >
            <circle cx="560" cy="42" r="22" fill="#F59E0B" />
            {/* Nuvem */}
            <g transform="translate(150,24)">
              <rect x="0" y="18" width="140" height="34" rx="17" fill="#334155" />
              <circle cx="42" cy="18" r="20" fill="#475569" />
              <circle cx="88" cy="14" r="24" fill="#475569" />
              <text x="70" y="40" textAnchor="middle" fill="#E0E7FF" fontSize="11" fontWeight="700">
                2. Condensação
              </text>
            </g>
            {/* Relevo e oceano */}
            <polygon points="0,185 110,98 245,148 370,158 370,200 0,200" fill="#1E293B" stroke="#334155" />
            <rect x="360" y="156" width="280" height="44" fill="#0369A1" opacity="0.7" />
            <text x="500" y="183" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">
              Oceanos e Rios (Evaporação)
            </text>
            <text x="120" y="176" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="600">
              4. Infiltração / Aquíferos
            </text>
            {/* Setas 60fps via requestAnimationFrame */}
            <path
              d="M 480 150 Q 465 92 315 54"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              strokeDasharray="7 5"
              strokeDashoffset={-hydroPhase * 36}
            />
            <text x="452" y="96" fill="#BAE6FD" fontSize="11" fontWeight="700">1. Evapotranspiração</text>
            <path
              d="M 190 78 L 170 120 M 220 78 L 200 124 M 250 78 L 230 126"
              stroke="#60A5FA"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="6 4"
              strokeDashoffset={-hydroPhase * 30}
            />
            <text x="95" y="102" fill="#93C5FD" fontSize="11" fontWeight="700">3. Precipitação</text>
          </svg>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#A7AFBF]">
            <CloudRain size={13} aria-hidden="true" className="text-[#38BDF8]" />
            A energia solar move a evaporação; o relevo e a cobertura vegetal controlam infiltração vs. escoamento superficial.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F4F8]">
              <Users size={13} aria-hidden="true" style={{ color: stage.color }} />
              {stage.label}
            </span>
            <div className="flex gap-1.5">
              {PYRAMID_STAGES.map((st, idx) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  aria-pressed={stageIdx === idx}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                    stageIdx === idx
                      ? "border-[#0EA5E9] bg-[#0EA5E9]/20 text-[#BAE6FD]"
                      : "border-[#262B36] bg-[#171B24] text-[#A7AFBF]"
                  }`}
                >
                  {idx === 0 ? "1980" : idx === 1 ? "2025" : "2050"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-[#262B36] bg-[#141822] p-3">
            {[...AGE_GROUPS].reverse().map((ageLabel, rIdx) => {
              const barIdx = AGE_GROUPS.length - 1 - rIdx;
              const widthPct = stage.bars[barIdx] ?? 30;
              return (
                <div key={ageLabel} className="grid grid-cols-[1fr_3.2rem_1fr] items-center gap-2">
                  <div className="flex justify-end">
                    <div
                      className="h-3.5 rounded-l-full transition-[width,background-color] duration-500 ease-out"
                      style={{ width: `${widthPct}%`, backgroundColor: stage.color, opacity: 0.85 }}
                    />
                  </div>
                  <span className="text-center font-mono text-[10px] text-[#A7AFBF]">
                    {ageLabel}
                  </span>
                  <div className="flex justify-start">
                    <div
                      className="h-3.5 rounded-r-full transition-[width,background-color] duration-500 ease-out"
                      style={{ width: `${Math.min(100, widthPct + 3)}%`, backgroundColor: stage.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs leading-relaxed text-[#A7AFBF]">{stage.desc}</p>
        </div>
      )}
    </section>
  );
}

export type HistoryStructureTab = "feudalismo" | "estamental" | "guerra-fria";

export function HistoryStructuresInlineVisual({
  initialTab = "feudalismo",
  className = "",
}: {
  initialTab?: HistoryStructureTab;
  className?: string;
}): ReactNode {
  const [tab, setTab] = useState<HistoryStructureTab>(initialTab);

  return (
    <section
      aria-label="Estruturas históricas comparadas"
      className={`overflow-hidden rounded-2xl border border-[#8B5CF6]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C4B5FD]">
          História · Estrutura Visual
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(
          [
            { id: "feudalismo", label: "Pirâmide Feudal" },
            { id: "estamental", label: "Antigo Regime (3 Estados)" },
            { id: "guerra-fria", label: "Bipolaridade · Guerra Fria" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-pressed={tab === item.id}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              tab === item.id
                ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#E0E7FF]"
                : "border-[#262B36] bg-[#171B24] text-[#A7AFBF] hover:text-[#F2F4F8]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "feudalismo" ? (
        <div className="mt-4 flex flex-col items-center gap-2">
          {[
            { w: "42%", title: "CLERO (Oratores)", sub: "Rezar · Hegemonia ideológica e terras da Igreja", c: "#F59E0B" },
            { w: "66%", title: "NOBREZA (Bellatores)", sub: "Guerrear · Suseranos e vassalos (homenagem + feudo)", c: "#8B5CF6" },
            { w: "94%", title: "SERVOS & VILÕES (Laboratores)", sub: "Trabalhar · Corveia, talha e banalidades presos à terra", c: "#10B981" },
          ].map((tier) => (
            <div
              key={tier.title}
              className="rounded-xl border border-[#262B36] bg-[#141822] px-4 py-2.5 text-center"
              style={{ width: tier.w, minWidth: "240px", borderTop: `3px solid ${tier.c}` }}
            >
              <p className="text-xs font-bold" style={{ color: tier.c }}>{tier.title}</p>
              <p className="mt-0.5 text-[11px] text-[#A7AFBF]">{tier.sub}</p>
            </div>
          ))}
        </div>
      ) : tab === "estamental" ? (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { title: "1º Estado · Clero (~1%)", desc: "Isento de impostos, cobrava o dízimo e detinha grandes propriedades rurais.", c: "#F59E0B" },
            { title: "2º Estado · Nobreza (~2%)", desc: "Privilégios jurídicos, cargos no Estado absolutista e isenção fiscal.", c: "#8B5CF6" },
            { title: "3º Estado · Povo (~97%)", desc: "Burguesia, sans-culottes e camponeses — pagavam praticamente todos os tributos.", c: "#F87171" },
          ].map((st) => (
            <div
              key={st.title}
              className="rounded-xl border border-[#262B36] bg-[#141822] p-3.5"
              style={{ borderTop: `3px solid ${st.c}` }}
            >
              <p className="text-xs font-bold" style={{ color: st.c }}>{st.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A7AFBF]">{st.desc}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#0EA5E9]/40 bg-[#141822] p-3.5">
            <p className="text-xs font-bold text-[#BAE6FD]">Bloco Capitalista (EUA)</p>
            <ul className="mt-2 space-y-1 text-[11px] text-[#A7AFBF]">
              <li>• <strong className="text-[#F2F4F8]">Doutrina Truman (1947):</strong> contenção ao socialismo</li>
              <li>• <strong className="text-[#F2F4F8]">Plano Marshall:</strong> reconstrução da Europa Ocidental</li>
              <li>• <strong className="text-[#F2F4F8]">Aliança Militar:</strong> OTAN (1949)</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[#F87171]/40 bg-[#141822] p-3.5">
            <p className="text-xs font-bold text-[#FCA5A5]">Bloco Socialista (URSS)</p>
            <ul className="mt-2 space-y-1 text-[11px] text-[#A7AFBF]">
              <li>• <strong className="text-[#F2F4F8]">Kominform:</strong> coordenação política do bloco soviético</li>
              <li>• <strong className="text-[#F2F4F8]">COMECON:</strong> integração econômica do Leste Europeu</li>
              <li>• <strong className="text-[#F2F4F8]">Aliança Militar:</strong> Pacto de Varsóvia (1955)</li>
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
