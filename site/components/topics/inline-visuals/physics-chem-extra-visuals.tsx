"use client";

import { useState, type ReactNode } from "react";
import { Atom, FlaskConical, Radio, Sparkles } from "lucide-react";

const EM_BANDS = [
  { name: "Rádio", lambda: "10³ m – 1 m", freq: "< 10⁹ Hz", use: "Transmissões AM/FM, TV e comunicação espacial.", energy: "Muito baixa (não ionizante)", color: "#64748B" },
  { name: "Micro-ondas", lambda: "1 m – 1 mm", freq: "10⁹ – 10¹¹ Hz", use: "Wi-Fi, 5G, radar e aquecimento de moléculas de água.", energy: "Baixa (não ionizante)", color: "#0EA5E9" },
  { name: "Infravermelho", lambda: "1 mm – 700 nm", freq: "10¹¹ – 4×10¹⁴ Hz", use: "Radiação térmica, controles remotos e câmeras termais.", energy: "Térmica (não ionizante)", color: "#F97316" },
  { name: "Luz Visível", lambda: "700 – 400 nm", freq: "4×10¹⁴ – 7,5×10¹⁴ Hz", use: "Única faixa captada pelo olho humano (Vermelho → Violeta).", energy: "Média (fotossíntese e visão)", color: "#10B981" },
  { name: "Ultravioleta (UV)", lambda: "400 – 10 nm", freq: "10¹⁵ – 10¹⁶ Hz", use: "Síntese de vitamina D; em excesso causa danos ao DNA.", energy: "Alta (parcialmente ionizante)", color: "#8B5CF6" },
  { name: "Raios X", lambda: "10 nm – 0,01 nm", freq: "10¹⁷ – 10¹⁹ Hz", use: "Radiografias médicas e cristalografia.", energy: "Muito alta (ionizante)", color: "#EC4899" },
  { name: "Raios Gama (γ)", lambda: "< 0,01 nm", freq: "> 10¹⁹ Hz", use: "Decaimento nuclear, radioterapia e astrofísica extrema.", energy: "Extrema (altamente ionizante)", color: "#EF4444" },
] as const;

export function ElectromagneticSpectrumInlineVisual({
  className = "",
}: {
  className?: string;
}): ReactNode {
  const [idx, setIdx] = useState(3);
  const band = EM_BANDS[idx] ?? EM_BANDS[3];

  return (
    <section
      aria-label="Espectro Eletromagnético interativo"
      className={`overflow-hidden rounded-2xl border border-[#10B981]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
          <Radio size={11} aria-hidden="true" />
          Física · Espectro Eletromagnético (c = λ · f)
        </span>
        <span className="font-mono text-[11px] text-[#A7AFBF]">c = 3×10⁸ m/s no vácuo</span>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {EM_BANDS.map((b, i) => (
          <button
            key={b.name}
            type="button"
            onClick={() => setIdx(i)}
            aria-pressed={idx === i}
            className={`rounded-lg border px-1 py-2 text-center text-[10px] font-bold transition-transform ${
              idx === i ? "scale-[1.04] border-white text-white" : "border-[#262B36] text-[#CBD5E1] opacity-75 hover:opacity-100"
            }`}
            style={{ backgroundColor: `${b.color}33` }}
          >
            {b.name.split(" ")[0]}
          </button>
        ))}
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-[#262B36] bg-[#080d18] p-2">
        <svg viewBox="0 0 560 54" className="h-12 w-full" role="img" aria-label={`Onda eletromagnética ilustrativa de ${band.name}`}>
          <path
            d={(() => {
              const cycles = [2, 3.5, 5.5, 8.5, 13, 19, 26][idx] ?? 8;
              const pts: string[] = [];
              for (let x = 8; x <= 552; x += 4) {
                const u = (x - 8) / 544;
                const y = 27 - Math.sin(u * Math.PI * 2 * cycles) * 18;
                pts.push(`${x === 8 ? "M" : "L"}${x} ${y.toFixed(1)}`);
              }
              return pts.join(" ");
            })()}
            fill="none"
            stroke={band.color}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-[#8A93A6]">
        <span>← Maior λ · Menor energia</span>
        <span>Menor λ · Maior f e Energia (E = h·f) →</span>
      </div>

      <div
        className="mt-3 rounded-xl border border-[#262B36] bg-[#141822] p-3.5"
        style={{ borderLeft: `4px solid ${band.color}` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-[#F2F4F8]">{band.name}</h3>
          <span className="rounded-full border border-[#3A4152] bg-[#171B24] px-2.5 py-0.5 font-mono text-[11px] text-[#E0E7FF]">
            λ: {band.lambda} · f: {band.freq}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-[#A7AFBF]">{band.use}</p>
        <p className="mt-1 text-[11px] font-semibold" style={{ color: band.color }}>
          Energia: {band.energy}
        </p>
      </div>
    </section>
  );
}

export function OpticsMirrorsLensesInlineVisual({
  className = "",
}: {
  className?: string;
}): ReactNode {
  const [dist, setDist] = useState(2.6); // em unidades de foco f (f = 1)
  // 1/p + 1/p' = 1/f => p' = p / (p - 1)
  const atFocus = Math.abs(dist - 1) < 0.08;
  const pPrime = atFocus ? 99 : dist / (dist - 1);
  const mag = atFocus ? 0 : -pPrime / dist;

  const classification = atFocus
    ? "Imagem Imprópria (raios emergem paralelos no infinito)"
    : dist > 2
      ? "Real, Invertida e Menor (ex.: câmera fotográfica / olho humano)"
      : Math.abs(dist - 2) < 0.12
        ? "Real, Invertida e de Mesmo Tamanho (p = 2f)"
        : dist > 1
          ? "Real, Invertida e Maior (ex.: projetor)"
          : "Virtual, Direita e Maior (ex.: lupa / espelho de maquiagem)";

  // Coordenadas SVG: lente em x = 320, escala 1f = 75px
  const lensX = 320;
  const fPx = 75;
  const objX = Math.max(40, lensX - dist * fPx);
  const objH = 44;
  const imgX = atFocus ? 600 : Math.min(600, Math.max(40, lensX + pPrime * fPx));
  const imgH = atFocus ? 0 : Math.max(-72, Math.min(72, mag * objH));

  return (
    <section
      aria-label="Simulador de Lente Convergente e Espelho Côncavo"
      className={`overflow-hidden rounded-2xl border border-[#10B981]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
          <Sparkles size={11} aria-hidden="true" />
          Óptica Geométrica · Equação de Gauss (1/f = 1/p + 1/p&apos;)
        </span>
        <span className="font-mono text-[11px] text-[#FDE68A]">p = {dist.toFixed(2)} f</span>
      </div>

      <div className="mt-3">
        <label className="flex items-center justify-between text-xs text-[#A7AFBF]">
          <span>Arraste a distância do objeto ao foco (p / f):</span>
          <span className="font-mono text-[#E0E7FF]">
            {atFocus ? "p = f (Foco)" : `p' = ${pPrime.toFixed(2)} f`}
          </span>
        </label>
        <input
          type="range"
          min={0.45}
          max={3.2}
          step={0.05}
          value={dist}
          onChange={(e) => setDist(Number(e.target.value))}
          className="mt-1.5 w-full accent-[#10B981]"
        />
      </div>

      <svg
        viewBox="0 0 640 190"
        className="mt-3 w-full rounded-xl border border-[#262B36] bg-[#0B0D12]"
        role="img"
        aria-label="Traçado de raios em lente convergente"
      >
        <line x1="20" y1="95" x2="620" y2="95" stroke="#334155" strokeDasharray="4 4" />
        {/* Lente Biconvexa de vidro translúcido */}
        <path
          d={`M ${lensX} 18 Q ${lensX + 16} 95 ${lensX} 172 Q ${lensX - 16} 95 ${lensX} 18 Z`}
          fill="#38BDF8"
          fillOpacity="0.2"
          stroke="#7DD3FC"
          strokeWidth="2.2"
        />
        <line x1={lensX} y1="18" x2={lensX} y2="172" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />
        {/* Focos */}
        {[lensX - fPx, lensX + fPx, lensX - 2 * fPx, lensX + 2 * fPx].map((fx, i) => (
          <g key={fx}>
            <circle cx={fx} cy="95" r="3" fill="#F59E0B" />
            <text x={fx} y="112" textAnchor="middle" fill="#94A3B8" fontSize="10">
              {i === 0 ? "F" : i === 1 ? "F'" : i === 2 ? "2F" : "2F'"}
            </text>
          </g>
        ))}
        {/* Objeto */}
        <line x1={objX} y1="95" x2={objX} y2={95 - objH} stroke="#10B981" strokeWidth="3.5" />
        <circle cx={objX} cy={95 - objH} r="4" fill="#34D399" />
        <text x={objX} y={95 - objH - 8} textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">
          Objeto
        </text>
        {/* Raios principais */}
        <line x1={objX} y1={95 - objH} x2={lensX} y2={95 - objH} stroke="#FDE68A" strokeWidth="1.5" />
        {!atFocus ? (
          <>
            <line
              x1={lensX}
              y1={95 - objH}
              x2={imgX}
              y2={95 - imgH}
              stroke="#FDE68A"
              strokeWidth="1.5"
              strokeDasharray={pPrime < 0 ? "4 3" : undefined}
            />
            <line
              x1={objX}
              y1={95 - objH}
              x2={imgX}
              y2={95 - imgH}
              stroke="#A78BFA"
              strokeWidth="1.5"
              strokeDasharray={pPrime < 0 ? "4 3" : undefined}
            />
            <line
              x1={imgX}
              y1="95"
              x2={imgX}
              y2={95 - imgH}
              stroke={pPrime < 0 ? "#F59E0B" : "#38BDF8"}
              strokeWidth="3.5"
              strokeDasharray={pPrime < 0 ? "4 3" : undefined}
            />
            <text
              x={imgX}
              y={imgH > 0 ? 95 - imgH - 8 : 95 - imgH + 14}
              textAnchor="middle"
              fill={pPrime < 0 ? "#FDE68A" : "#BAE6FD"}
              fontSize="10"
              fontWeight="700"
            >
              Imagem
            </text>
          </>
        ) : null}
      </svg>

      <p className="mt-2.5 text-xs font-medium text-[#A7F3D0]">{classification}</p>
    </section>
  );
}

const PH_EXAMPLES: Record<number, { sample: string; color: string; nature: string }> = {
  0: { sample: "Ácido de bateria (H₂SO₄ concentrado)", color: "#DC2626", nature: "Ácido forte" },
  1: { sample: "Suco gástrico (HCl no estômago)", color: "#EF4444", nature: "Ácido forte" },
  2: { sample: "Suco de limão / Vinagre", color: "#F97316", nature: "Ácido" },
  3: { sample: "Refrigerante / Laranja", color: "#FB923C", nature: "Ácido" },
  4: { sample: "Chuva ácida / Tomate", color: "#F59E0B", nature: "Ácido moderado" },
  5: { sample: "Café preto / Chuva normal", color: "#EAB308", nature: "Levemente ácido" },
  6: { sample: "Leite / Saliva", color: "#84CC16", nature: "Levemente ácido" },
  7: { sample: "Água pura a 25 °C ([H⁺] = [OH⁻])", color: "#10B981", nature: "Neutro" },
  8: { sample: "Água do mar / Sangue (~7,4)", color: "#14B8A6", nature: "Levemente básico" },
  9: { sample: "Bicarbonato de sódio (NaHCO₃)", color: "#06B6D4", nature: "Básico" },
  10: { sample: "Leite de magnésia (antiácido)", color: "#0EA5E9", nature: "Básico" },
  11: { sample: "Solução de amônia doméstica", color: "#3B82F6", nature: "Básico" },
  12: { sample: "Sabão concentrado / Cal", color: "#6366F1", nature: "Básico forte" },
  13: { sample: "Água sanitária (NaClO)", color: "#8B5CF6", nature: "Básico forte" },
  14: { sample: "Soda cáustica (NaOH 1 mol/L)", color: "#7C3AED", nature: "Base muito forte" },
};

export function PhScaleInlineVisual({
  className = "",
}: {
  className?: string;
}): ReactNode {
  const [ph, setPh] = useState(7);
  const info = PH_EXAMPLES[ph] ?? PH_EXAMPLES[7];
  const poh = 14 - ph;

  return (
    <section
      aria-label="Escala de pH interativa"
      className={`overflow-hidden rounded-2xl border border-[#10B981]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
          <FlaskConical size={11} aria-hidden="true" />
          Química · Escala de pH e pOH (25 °C)
        </span>
        <span className="font-mono text-xs font-bold" style={{ color: info.color }}>
          pH = {ph} · pOH = {poh}
        </span>
      </div>

      <div className="mt-3">
        {/* Barra cromática contínua de pH 0 a 14 com agulha indicadora */}
        <div className="relative mb-2 h-3.5 w-full rounded-full bg-gradient-to-r from-[#DC2626] via-[#10B981] to-[#7C3AED] shadow-inner">
          <span
            aria-hidden="true"
            className="absolute top-1/2 h-5 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#0b1220] shadow transition-[left] duration-150 ease-out"
            style={{ left: `${(ph / 14) * 100}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={14}
          step={1}
          value={ph}
          onChange={(e) => setPh(Number(e.target.value))}
          aria-label="Selecionar valor de pH de 0 a 14"
          className="w-full cursor-pointer accent-[#10B981]"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-[#8A93A6]">
          <span>0 (Ácido)</span>
          <span>7 (Neutro)</span>
          <span>14 (Básico)</span>
        </div>
      </div>

      <div
        className="mt-3 rounded-xl border border-[#262B36] bg-[#141822] p-3.5"
        style={{ borderLeft: `4px solid ${info.color}` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#F2F4F8]">{info.sample}</p>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
            style={{ backgroundColor: `${info.color}55`, border: `1px solid ${info.color}` }}
          >
            {info.nature}
          </span>
        </div>
        <p className="mt-1.5 font-mono text-[11px] text-[#A7AFBF]">
          [H⁺] = 10⁻{ph} mol/L · [OH⁻] = 10⁻{poh} mol/L · Kw = 10⁻¹⁴
        </p>
      </div>
    </section>
  );
}

type PeriodicTrendId = "raio" | "eletronegatividade" | "ionizacao" | "afinidade";

const PERIODIC_TRENDS: Record<
  PeriodicTrendId,
  { title: string; horiz: "left" | "right"; vert: "down" | "up"; maxEl: string; desc: string; color: string }
> = {
  raio: {
    title: "Raio Atômico",
    horiz: "left",
    vert: "down",
    maxEl: "Frâncio (Fr) — canto inferior esquerdo",
    desc: "Cresce para baixo (mais camadas eletrônicas) e para a esquerda (menor carga nuclear efetiva puxando os elétrons).",
    color: "#F59E0B",
  },
  eletronegatividade: {
    title: "Eletronegatividade",
    horiz: "right",
    vert: "up",
    maxEl: "Flúor (F) — fila F O N Cl Br I S C P H (exclui gases nobres)",
    desc: "Tendência de atrair elétrons em uma ligação química. Cresce para cima e para a direita.",
    color: "#10B981",
  },
  ionizacao: {
    title: "Energia de Ionização",
    horiz: "right",
    vert: "up",
    maxEl: "Hélio (He) — canto superior direito",
    desc: "Energia mínima para arrancar um elétron de um átomo gasoso isolado. Átomos menores seguram mais forte.",
    color: "#0EA5E9",
  },
  afinidade: {
    title: "Afinidade Eletrônica",
    horiz: "right",
    vert: "up",
    maxEl: "Cloro (Cl) e Flúor (F) — halogênios (Grupo 17)",
    desc: "Energia liberada quando um átomo neutro gasoso recebe um elétron; máxima nos ametais do Grupo 17.",
    color: "#8B5CF6",
  },
};

export function PeriodicTrendsInlineVisual({
  className = "",
}: {
  className?: string;
}): ReactNode {
  const [trend, setTrend] = useState<PeriodicTrendId>("raio");
  const t = PERIODIC_TRENDS[trend];

  return (
    <section
      aria-label="Mapa de Propriedades Periódicas"
      className={`overflow-hidden rounded-2xl border border-[#10B981]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
          <Atom size={11} aria-hidden="true" />
          Tabela Periódica · Tendências Periódicas
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(Object.keys(PERIODIC_TRENDS) as PeriodicTrendId[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTrend(key)}
            aria-pressed={trend === key}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              trend === key
                ? "border-[#10B981] bg-[#10B981]/20 text-[#A7F3D0]"
                : "border-[#262B36] bg-[#171B24] text-[#A7AFBF] hover:text-[#F2F4F8]"
            }`}
          >
            {PERIODIC_TRENDS[key].title}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1.05fr_1fr] sm:items-center">
        <svg
          viewBox="0 0 320 150"
          className="w-full rounded-xl border border-[#262B36] bg-[#0B0D12]"
          role="img"
          aria-label={`Direção de crescimento de ${t.title} na Tabela Periódica`}
        >
          {/* Silhueta simplificada da Tabela Periódica */}
          <path
            d="M 42 36 H 66 V 52 H 238 V 36 H 264 V 118 H 42 Z"
            fill="#171B24"
            stroke="#334155"
            strokeWidth="1.5"
          />
          {/* Seta horizontal */}
          <line
            x1={t.horiz === "right" ? 56 : 250}
            y1="20"
            x2={t.horiz === "right" ? 250 : 56}
            y2="20"
            stroke={t.color}
            strokeWidth="3"
          />
          <polygon
            points={
              t.horiz === "right"
                ? "256,20 245,14 245,26"
                : "50,20 61,14 61,26"
            }
            fill={t.color}
          />
          {/* Seta vertical */}
          <line
            x1="22"
            y1={t.vert === "down" ? 42 : 114}
            x2="22"
            y2={t.vert === "down" ? 114 : 42}
            stroke={t.color}
            strokeWidth="3"
          />
          <polygon
            points={
              t.vert === "down"
                ? "22,120 16,109 28,109"
                : "22,36 16,47 28,47"
            }
            fill={t.color}
          />
          <text x="153" y="84" textAnchor="middle" fill={t.color} fontSize="13" fontWeight="700">
            {t.title}
          </text>
          <text x="153" y="102" textAnchor="middle" fill="#94A3B8" fontSize="10">
            {t.horiz === "right" ? "Cresce → e ↑" : "Cresce ← e ↓"}
          </text>
        </svg>

        <div className="space-y-2">
          <p className="text-xs leading-relaxed text-[#A7AFBF]">{t.desc}</p>
          <p className="rounded-lg border border-[#262B36] bg-[#141822] px-3 py-2 text-[11px] text-[#E0E7FF]">
            <strong style={{ color: t.color }}>Pico máximo:</strong> {t.maxEl}
          </p>
        </div>
      </div>
    </section>
  );
}
