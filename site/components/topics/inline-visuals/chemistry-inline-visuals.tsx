"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowRightLeft,
  Atom,
  FlaskConical,
  Pause,
  Play,
  RotateCw,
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

/**
 * Relógio contínuo em segundos controlado por Play/Pause e respeitando
 * `prefers-reduced-motion`. Retorna o tempo acumulado `t` para animações SVG
 * determinísticas e pausáveis.
 */
function useAnimationClock(isPlaying: boolean): number {
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastRef.current !== null) {
        const dt = Math.min((now - lastRef.current) / 1000, 0.08);
        setElapsed((prev) => (prev + dt) % 10000);
      }
      lastRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastRef.current = null;
    };
  }, [isPlaying]);

  return elapsed;
}

function cn(...parts: Array<string | undefined | false>): string {
  return parts.filter(Boolean).join(" ");
}

/* ============================================================================
   1. ESTÚDIO INTERATIVO DE ISOMERIA (PLANA, GEOMÉTRICA E ÓPTICA)
   ============================================================================ */

type IsomerTabKey = "funcao" | "cadeia-posicao" | "geometrica" | "optica";

const ISOMER_TABS: ReadonlyArray<{
  id: IsomerTabKey;
  label: string;
  formula: string;
}> = [
  { id: "funcao", label: "Função (Plana)", formula: "C₂H₆O" },
  { id: "cadeia-posicao", label: "Cadeia & Posição", formula: "C₄H₁₀ · C₃H₈O" },
  { id: "geometrica", label: "Geométrica (Cis / Trans)", formula: "C₂H₂Cl₂" },
  { id: "optica", label: "Óptica (Espelho Quiral)", formula: "C₃H₆O₃" },
];

export function ChemicalIsomerismInlineVisual({
  className = "",
  initialTab = "funcao",
}: {
  className?: string;
  initialTab?: "funcao" | "cadeia-posicao" | "geometrica" | "optica";
}): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [activeTab, setActiveTab] = useState<IsomerTabKey>(initialTab);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Estado da animação de sobreposição (rotação 180° do enantiômero na aba Óptica)
  const [superimposeTarget, setSuperimposeTarget] = useState(false);
  const [superimposeProgress, setSuperimposeProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  const effectivePlaying = isPlaying;
  const t = useAnimationClock(effectivePlaying);

  useEffect(() => {
    if (activeTab !== "optica") {
      setSuperimposeTarget(false);
      setSuperimposeProgress(0);
    }
  }, [activeTab]);

  useEffect(() => {
    const targetVal = superimposeTarget ? 1 : 0;
    if (reducedMotion) {
      setSuperimposeProgress(targetVal);
      return;
    }

    let frameId: number | null = null;
    let lastTime: number | null = null;

    const animate = (now: number) => {
      if (lastTime === null) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      setSuperimposeProgress((prev) => {
        const speed = 1.15;
        if (targetVal > prev) {
          const next = Math.min(1, prev + dt * speed);
          if (next < 1) frameId = requestAnimationFrame(animate);
          return next;
        }
        const next = Math.max(0, prev - dt * speed);
        if (next > 0) frameId = requestAnimationFrame(animate);
        return next;
      });
    };

    frameId = requestAnimationFrame(animate);
    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [superimposeTarget, reducedMotion]);

  const pulse = effectivePlaying ? 0.5 + 0.5 * Math.sin(t * 2.6) : 0.65;

  // Curva suave (easeInOutCubic) para a tentativa de sobreposição óptica
  const ease = (x: number): number =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const pEase = ease(superimposeProgress);

  // Fase 1 (0 -> 0.55): gira 180° em torno do eixo vertical C*—COOH (cos(pi * rotPhase))
  // Fase 2 (0.45 -> 1.0): desliza parcialmente sobre o enantiômero esquerdo para comparar
  const rotPhase = Math.min(1, pEase / 0.6);
  const slidePhase = Math.max(0, (pEase - 0.35) / 0.65);
  const cosAngle = Math.cos(Math.PI * rotPhase); // +1 -> -1
  const rightCenterX = 590 - slidePhase * 285; // 590 -> 305 (bem próximo do esquerdo em 230)
  const rightCenterY = 175;
  const showMismatch = superimposeProgress > 0.88;

  const ariaDescriptions: Record<IsomerTabKey, string> = {
    funcao:
      "Comparação estrutural da isomeria de função para C2H6O: etanol com hidroxila e ponto de ebulição 78 graus Celsius versus éter dimetílico com oxigênio entre carbonos e ponto de ebulição menos 24 graus Celsius.",
    "cadeia-posicao":
      "Comparação de isomeria de cadeia entre butano linear e metilpropano ramificado (C4H10), e de isomeria de posição entre propan-1-ol e propan-2-ol (C3H8O) com numeração de carbonos.",
    geometrica:
      "Comparação da isomeria geométrica cis-1,2-dicloroeteno polar (momento dipolar diferente de zero) e trans-1,2-dicloroeteno apolar (momento dipolar igual a zero) em torno da ligação dupla rígida carbono-carbono.",
    optica:
      "Comparação de enantiômeros do ácido lático com carbono quiral diante de um plano espelho, ilustrando que o dextrogiro e o levogiro não se sobrepõem mesmo girando 180 graus.",
  };

  return (
    <section
      className={cn(
        "rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card my-6",
        className,
      )}
      aria-label="Estúdio Interativo de Isomeria Química"
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-naturezas/30 bg-naturezas/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            Química Orgânica · Estúdio Visual
          </div>
          <h3 className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-text">
            Isomeria: Mesma Fórmula, Estruturas Diferentes
          </h3>
          <p className="mt-0.5 text-sm text-text-soft">
            Compare os átomos lado a lado e veja como a mudança de posição ou geometria altera as propriedades da molécula.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-pressed={effectivePlaying}
          aria-label={effectivePlaying ? "Pausar animação" : "Reproduzir animação"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] transition hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {effectivePlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Pausar
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Animar
            </>
          )}
        </button>
      </div>

      {/* Abas */}
      <div
        role="tablist"
        aria-label="Tipos de isomeria"
        className="flex flex-wrap gap-2 mb-4"
      >
        {ISOMER_TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium transition focus-visible:outline-none focus-visible:shadow-focus",
                selected
                  ? "border-naturezas/60 bg-naturezas/15 text-[#A7F3D0]"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 font-mono text-[11px]",
                  selected
                    ? "bg-naturezas/20 text-[#A7F3D0]"
                    : "bg-bg/70 text-text-muted",
                )}
              >
                {tab.formula}
              </span>
            </button>
          );
        })}
      </div>

      {/* Palco SVG */}
      <div className="rounded-xl border border-line bg-[#0B0D12] p-2 sm:p-3 overflow-hidden">
        {activeTab === "funcao" && (
          <svg
            viewBox="0 0 820 335"
            className="w-full h-auto block"
            role="img"
            aria-label={ariaDescriptions.funcao}
          >
            <defs>
              <radialGradient id={`${uid}-oh-glow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.35 + pulse * 0.2} />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}-ether-glow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.35 + pulse * 0.2} />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Cartão Esquerdo: Etanol */}
            <rect
              x="16"
              y="16"
              width="368"
              height="303"
              rx="16"
              fill="#12151C"
              stroke="#262B36"
            />
            <text x="36" y="44" fill="#A7F3D0" fontSize="14" fontWeight="700">
              ETANOL (Álcool)
            </text>
            <text x="36" y="62" fill="#8A93A6" fontSize="12" fontFamily="monospace">
              CH₃ — CH₂ — OH
            </text>

            {/* Destaque Hidroxila */}
            <ellipse cx="298" cy="156" rx="56" ry="38" fill={`url(#${uid}-oh-glow)`} />
            <rect
              x="252"
              y="128"
              width="94"
              height="56"
              rx="28"
              fill="rgba(16,185,129,0.10)"
              stroke="#10B981"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text x="299" y="117" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="600">
              Grupo Hidroxila (—OH)
            </text>

            {/* Ligações Etanol */}
            <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round">
              {/* C1-C2 */}
              <line x1="115" y1="156" x2="195" y2="156" />
              {/* C1-Hs */}
              <line x1="115" y1="156" x2="115" y2="106" />
              <line x1="115" y1="156" x2="115" y2="206" />
              <line x1="115" y1="156" x2="66" y2="156" />
              {/* C2-Hs */}
              <line x1="195" y1="156" x2="195" y2="106" />
              <line x1="195" y1="156" x2="195" y2="206" />
              {/* C2-O */}
              <line x1="195" y1="156" x2="274" y2="156" stroke="#34D399" />
              {/* O-H */}
              <line x1="274" y1="156" x2="324" y2="156" stroke="#34D399" />
            </g>

            {/* Ligação de Hidrogênio animada (pontilhada) */}
            <g opacity={0.55 + pulse * 0.45}>
              <line
                x1="338"
                y1="156"
                x2="372"
                y2="156"
                stroke="#38BDF8"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                strokeDashoffset={effectivePlaying ? -t * 22 : 0}
              />
              <text x="315" y="203" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="600">
                Faz ligações de H (O—H···O)
              </text>
            </g>

            {/* Átomos Etanol */}
            {[
              { x: 115, y: 156, label: "C", r: 19, fill: "#1E293B", stroke: "#CBD5E1", text: "#F2F4F8" },
              { x: 195, y: 156, label: "C", r: 19, fill: "#1E293B", stroke: "#CBD5E1", text: "#F2F4F8" },
              { x: 274, y: 156, label: "O", r: 19, fill: "#7F1D1D", stroke: "#F87171", text: "#FEE2E2" },
              { x: 324, y: 156, label: "H", r: 14, fill: "#064E3B", stroke: "#34D399", text: "#A7F3D0" },
              { x: 115, y: 104, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 115, y: 208, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 64, y: 156, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 195, y: 104, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 195, y: 208, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
            ].map((a, idx) => (
              <g key={idx}>
                <circle cx={a.x} cy={a.y} r={a.r} fill={a.fill} stroke={a.stroke} strokeWidth="2" />
                <text
                  x={a.x}
                  y={a.y + 4.5}
                  textAnchor="middle"
                  fill={a.text}
                  fontSize={a.r > 15 ? "14" : "11"}
                  fontWeight="700"
                >
                  {a.label}
                </text>
              </g>
            ))}

            {/* Badges Etanol */}
            <rect x="36" y="236" width="328" height="66" rx="10" fill="#171B24" stroke="#262B36" />
            <text x="50" y="258" fill="#A7F3D0" fontSize="12.5" fontWeight="700">
              P.E. = +78 °C · Líquido a 25 °C
            </text>
            <text x="50" y="277" fill="#A7AFBF" fontSize="11.5">
              Interação forte: Ligações de Hidrogênio entre moléculas.
            </text>
            <text x="50" y="293" fill="#8A93A6" fontSize="11">
              Muito solúvel em água (combustível e antisséptico).
            </text>

            {/* Conector Central */}
            <g transform="translate(410, 166)">
              <circle r="24" fill="#171B24" stroke="#3A4152" strokeWidth="1.5" />
              <text y="-2" textAnchor="middle" fill="#F2F4F8" fontSize="12" fontWeight="700">
                C₂H₆O
              </text>
              <text y="13" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="600">
                2C·6H·1O
              </text>
            </g>

            {/* Cartão Direito: Éter Dimetílico */}
            <rect
              x="436"
              y="16"
              width="368"
              height="303"
              rx="16"
              fill="#12151C"
              stroke="#262B36"
            />
            <text x="456" y="44" fill="#FDE68A" fontSize="14" fontWeight="700">
              ÉTER DIMETÍLICO (Metoximetano)
            </text>
            <text x="456" y="62" fill="#8A93A6" fontSize="12" fontFamily="monospace">
              CH₃ — O — CH₃
            </text>

            {/* Destaque Heteroátomo O */}
            <circle cx="620" cy="156" r="38" fill={`url(#${uid}-ether-glow)`} />
            <circle
              cx="620"
              cy="156"
              r="30"
              fill="rgba(245,158,11,0.10)"
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text x="620" y="116" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="600">
              Oxigênio entre C (—O—)
            </text>

            {/* Ligações Éter */}
            <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round">
              <line x1="538" y1="156" x2="620" y2="156" stroke="#F59E0B" />
              <line x1="620" y1="156" x2="702" y2="156" stroke="#F59E0B" />
              {/* Left C-Hs */}
              <line x1="538" y1="156" x2="538" y2="106" />
              <line x1="538" y1="156" x2="538" y2="206" />
              <line x1="538" y1="156" x2="488" y2="156" />
              {/* Right C-Hs */}
              <line x1="702" y1="156" x2="702" y2="106" />
              <line x1="702" y1="156" x2="702" y2="206" />
              <line x1="702" y1="156" x2="752" y2="156" />
            </g>

            {/* Pares de elétrons livres no O */}
            <circle cx="614" cy="132" r="2.2" fill="#FDE68A" />
            <circle cx="626" cy="132" r="2.2" fill="#FDE68A" />
            <text x="620" y="203" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="600">
              Sem H ligado ao O → sem ligação de H
            </text>

            {/* Átomos Éter */}
            {[
              { x: 538, y: 156, label: "C", r: 19, fill: "#1E293B", stroke: "#CBD5E1", text: "#F2F4F8" },
              { x: 620, y: 156, label: "O", r: 19, fill: "#78350F", stroke: "#F59E0B", text: "#FEF3C7" },
              { x: 702, y: 156, label: "C", r: 19, fill: "#1E293B", stroke: "#CBD5E1", text: "#F2F4F8" },
              { x: 538, y: 104, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 538, y: 208, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 486, y: 156, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 702, y: 104, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 702, y: 208, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
              { x: 754, y: 156, label: "H", r: 13, fill: "#171B24", stroke: "#64748B", text: "#CBD5E1" },
            ].map((a, idx) => (
              <g key={idx}>
                <circle cx={a.x} cy={a.y} r={a.r} fill={a.fill} stroke={a.stroke} strokeWidth="2" />
                <text
                  x={a.x}
                  y={a.y + 4.5}
                  textAnchor="middle"
                  fill={a.text}
                  fontSize={a.r > 15 ? "14" : "11"}
                  fontWeight="700"
                >
                  {a.label}
                </text>
              </g>
            ))}

            {/* Badges Éter */}
            <rect x="456" y="236" width="328" height="66" rx="10" fill="#171B24" stroke="#262B36" />
            <text x="470" y="258" fill="#FDE68A" fontSize="12.5" fontWeight="700">
              P.E. = −24 °C · Gás a 25 °C
            </text>
            <text x="470" y="277" fill="#A7AFBF" fontSize="11.5">
              Interação mais fraca: Dipolo permanente entre moléculas.
            </text>
            <text x="470" y="293" fill="#8A93A6" fontSize="11">
              Diferença de 102 °C no P.E. mesmo tendo os mesmos átomos!
            </text>
          </svg>
        )}

        {activeTab === "cadeia-posicao" && (
          <svg
            viewBox="0 0 820 390"
            className="w-full h-auto block"
            role="img"
            aria-label={ariaDescriptions["cadeia-posicao"]}
          >
            {/* LINHA 1: ISOMERIA DE CADEIA (C4H10) */}
            <rect x="14" y="12" width="792" height="176" rx="14" fill="#12151C" stroke="#262B36" />
            <rect x="28" y="24" width="218" height="24" rx="12" fill="rgba(56,189,248,0.14)" stroke="rgba(56,189,248,0.45)" />
            <text x="137" y="40" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="700">
              1. ISOMERIA DE CADEIA · C₄H₁₀
            </text>
            <text x="260" y="40" fill="#8A93A6" fontSize="11.5">
              Mesma função (alcano), mas o esqueleto carbônico muda (normal vs ramificada).
            </text>

            {/* Esquerda: Butano */}
            <text x="40" y="76" fill="#F2F4F8" fontSize="13" fontWeight="700">
              Butano (cadeia normal)
            </text>
            <text x="40" y="168" fill="#8A93A6" fontSize="11">
              4 carbonos em sequência linear · P.E. −0,5 °C
            </text>
            <g stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round">
              <line x1="78" y1="120" x2="162" y2="120" />
              <line x1="162" y1="120" x2="246" y2="120" />
              <line x1="246" y1="120" x2="330" y2="120" />
            </g>
            {[
              { x: 78, lbl: "CH₃", num: "1" },
              { x: 162, lbl: "CH₂", num: "2" },
              { x: 246, lbl: "CH₂", num: "3" },
              { x: 330, lbl: "CH₃", num: "4" },
            ].map((node) => (
              <g key={node.num}>
                <rect x={node.x - 24} y="102" width="48" height="36" rx="10" fill="#171B24" stroke="#38BDF8" strokeWidth="1.8" />
                <text x={node.x} y="125" textAnchor="middle" fill="#F2F4F8" fontSize="13" fontWeight="700">
                  {node.lbl}
                </text>
                <circle cx={node.x} cy="93" r="9.5" fill="#0EA5E9" />
                <text x={node.x} y="97" textAnchor="middle" fill="#0B0D12" fontSize="10.5" fontWeight="800">
                  {node.num}
                </text>
              </g>
            ))}

            {/* Divisor */}
            <line x1="410" y1="62" x2="410" y2="174" stroke="#262B36" strokeDasharray="4 4" />

            {/* Direita: Metilpropano (Isobutano) */}
            <text x="438" y="76" fill="#FDE68A" fontSize="13" fontWeight="700">
              Metilpropano / Isobutano (ramificada)
            </text>
            <text x="438" y="168" fill="#8A93A6" fontSize="11">
              Cadeia principal de 3 C + ramificação metil no C2 · P.E. −11,7 °C
            </text>
            <g stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round">
              <line x1="490" y1="108" x2="590" y2="108" />
              <line x1="590" y1="108" x2="690" y2="108" />
            </g>
            <line x1="590" y1="108" x2="590" y2="148" stroke="#F59E0B" strokeWidth="3.5" />
            {[
              { x: 490, lbl: "CH₃", num: "1" },
              { x: 590, lbl: "CH", num: "2" },
              { x: 690, lbl: "CH₃", num: "3" },
            ].map((node) => (
              <g key={node.num}>
                <rect x={node.x - 24} y="91" width="48" height="34" rx="10" fill="#171B24" stroke="#38BDF8" strokeWidth="1.8" />
                <text x={node.x} y="113" textAnchor="middle" fill="#F2F4F8" fontSize="13" fontWeight="700">
                  {node.lbl}
                </text>
                <circle cx={node.x} cy="83" r="9" fill="#0EA5E9" />
                <text x={node.x} y="87" textAnchor="middle" fill="#0B0D12" fontSize="10" fontWeight="800">
                  {node.num}
                </text>
              </g>
            ))}
            {/* Ramificação metil */}
            <rect
              x="564"
              y="134"
              width="52"
              height="26"
              rx="8"
              fill="rgba(245,158,11,0.20)"
              stroke="#F59E0B"
              strokeWidth={1.6 + pulse * 0.8}
            />
            <text x="590" y="151" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700">
              CH₃
            </text>
            <text x="626" y="150" fill="#FDE68A" fontSize="10.5" fontWeight="600">
              ← ramificação
            </text>

            {/* LINHA 2: ISOMERIA DE POSIÇÃO (C3H8O) */}
            <rect x="14" y="202" width="792" height="176" rx="14" fill="#12151C" stroke="#262B36" />
            <rect x="28" y="214" width="224" height="24" rx="12" fill="rgba(16,185,129,0.14)" stroke="rgba(16,185,129,0.45)" />
            <text x="140" y="230" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
              2. ISOMERIA DE POSIÇÃO · C₃H₈O
            </text>
            <text x="266" y="230" fill="#8A93A6" fontSize="11.5">
              Mesma função (álcool) e mesma cadeia, muda o carbono onde a hidroxila (—OH) se liga.
            </text>

            {/* Esquerda: Propan-1-ol */}
            <text x="40" y="266" fill="#A7F3D0" fontSize="13" fontWeight="700">
              Propan-1-ol
            </text>
            <text x="40" y="360" fill="#8A93A6" fontSize="11">
              Grupo —OH no carbono 1 (álcool primário)
            </text>
            <g stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round">
              <line x1="92" y1="305" x2="188" y2="305" />
              <line x1="188" y1="305" x2="284" y2="305" />
            </g>
            <line x1="92" y1="305" x2="92" y2="342" stroke="#10B981" strokeWidth="3.5" />
            {[
              { x: 92, lbl: "CH₂", num: "1", active: true },
              { x: 188, lbl: "CH₂", num: "2", active: false },
              { x: 284, lbl: "CH₃", num: "3", active: false },
            ].map((node) => (
              <g key={node.num}>
                <rect
                  x={node.x - 24}
                  y="288"
                  width="48"
                  height="34"
                  rx="10"
                  fill="#171B24"
                  stroke={node.active ? "#10B981" : "#475569"}
                  strokeWidth={node.active ? "2.2" : "1.6"}
                />
                <text x={node.x} y="310" textAnchor="middle" fill="#F2F4F8" fontSize="13" fontWeight="700">
                  {node.lbl}
                </text>
                <circle cx={node.x} cy="280" r="9.5" fill={node.active ? "#10B981" : "#334155"} />
                <text
                  x={node.x}
                  y="284"
                  textAnchor="middle"
                  fill={node.active ? "#0B0D12" : "#E2E8F0"}
                  fontSize="10.5"
                  fontWeight="800"
                >
                  {node.num}
                </text>
              </g>
            ))}
            <rect
              x="68"
              y="328"
              width="48"
              height="25"
              rx="8"
              fill="rgba(16,185,129,0.22)"
              stroke="#10B981"
              strokeWidth={1.6 + pulse * 0.8}
            />
            <text x="92" y="345" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="800">
              OH
            </text>
            <text x="125" y="344" fill="#A7F3D0" fontSize="10.5" fontWeight="600">
              ← locante 1
            </text>

            {/* Divisor */}
            <line x1="410" y1="252" x2="410" y2="366" stroke="#262B36" strokeDasharray="4 4" />

            {/* Direita: Propan-2-ol */}
            <text x="438" y="266" fill="#A7F3D0" fontSize="13" fontWeight="700">
              Propan-2-ol (Álcool Isopropílico)
            </text>
            <text x="438" y="360" fill="#8A93A6" fontSize="11">
              Grupo —OH no carbono 2 (álcool secundário)
            </text>
            <g stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round">
              <line x1="490" y1="305" x2="590" y2="305" />
              <line x1="590" y1="305" x2="690" y2="305" />
            </g>
            <line x1="590" y1="305" x2="590" y2="342" stroke="#10B981" strokeWidth="3.5" />
            {[
              { x: 490, lbl: "CH₃", num: "1", active: false },
              { x: 590, lbl: "CH", num: "2", active: true },
              { x: 690, lbl: "CH₃", num: "3", active: false },
            ].map((node) => (
              <g key={node.num}>
                <rect
                  x={node.x - 24}
                  y="288"
                  width="48"
                  height="34"
                  rx="10"
                  fill="#171B24"
                  stroke={node.active ? "#10B981" : "#475569"}
                  strokeWidth={node.active ? "2.2" : "1.6"}
                />
                <text x={node.x} y="310" textAnchor="middle" fill="#F2F4F8" fontSize="13" fontWeight="700">
                  {node.lbl}
                </text>
                <circle cx={node.x} cy="280" r="9.5" fill={node.active ? "#10B981" : "#334155"} />
                <text
                  x={node.x}
                  y="284"
                  textAnchor="middle"
                  fill={node.active ? "#0B0D12" : "#E2E8F0"}
                  fontSize="10.5"
                  fontWeight="800"
                >
                  {node.num}
                </text>
              </g>
            ))}
            <rect
              x="566"
              y="328"
              width="48"
              height="25"
              rx="8"
              fill="rgba(16,185,129,0.22)"
              stroke="#10B981"
              strokeWidth={1.6 + pulse * 0.8}
            />
            <text x="590" y="345" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="800">
              OH
            </text>
            <text x="623" y="344" fill="#A7F3D0" fontSize="10.5" fontWeight="600">
              ← locante 2
            </text>
          </svg>
        )}

        {activeTab === "geometrica" && (
          <svg
            viewBox="0 0 820 345"
            className="w-full h-auto block"
            role="img"
            aria-label={ariaDescriptions.geometrica}
          >
            <defs>
              <marker
                id={`${uid}-arrow-amber`}
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
              </marker>
              <marker
                id={`${uid}-arrow-sky`}
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
              </marker>
            </defs>

            {/* ESQUERDA: CIS-1,2-DICLOROETENO */}
            <rect x="16" y="14" width="382" height="316" rx="16" fill="#12151C" stroke="#262B36" />
            <text x="36" y="42" fill="#A7F3D0" fontSize="14.5" fontWeight="700">
              cis-1,2-dicloroeteno
            </text>
            <text x="36" y="60" fill="#8A93A6" fontSize="11.5">
              Os dois átomos de Cl ficam do MESMO lado do plano da dupla
            </text>

            {/* Plano de referência horizontal */}
            <line x1="48" y1="176" x2="366" y2="176" stroke="#3A4152" strokeWidth="1.2" strokeDasharray="5 5" />

            {/* Trava da ligação pi */}
            <rect
              x="166"
              y="153"
              width="82"
              height="46"
              rx="10"
              fill={`rgba(167,139,250,${0.12 + pulse * 0.12})`}
              stroke="#A78BFA"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <text x="207" y="214" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
              Trava π (sem giro livre)
            </text>

            {/* Dupla ligação C=C */}
            <line x1="162" y1="171" x2="252" y2="171" stroke="#E2E8F0" strokeWidth="3.5" />
            <line x1="162" y1="181" x2="252" y2="181" stroke="#A78BFA" strokeWidth="3.5" />

            {/* Ligações para Cl (acima) e H (abaixo) */}
            <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round">
              <line x1="162" y1="176" x2="112" y2="112" />
              <line x1="252" y1="176" x2="302" y2="112" />
              <line x1="162" y1="176" x2="116" y2="234" />
              <line x1="252" y1="176" x2="298" y2="234" />
            </g>

            {/* Vetores dipolo individuais C -> Cl */}
            <line
              x1="147"
              y1="158"
              x2="126"
              y2="130"
              stroke="#F59E0B"
              strokeWidth="2.4"
              markerEnd={`url(#${uid}-arrow-amber)`}
            />
            <line
              x1="267"
              y1="158"
              x2="288"
              y2="130"
              stroke="#F59E0B"
              strokeWidth="2.4"
              markerEnd={`url(#${uid}-arrow-amber)`}
            />

            {/* Vetor resultante μ ≠ 0 */}
            <g transform={`translate(207, ${138 - pulse * 5})`}>
              <line
                x1="0"
                y1="12"
                x2="0"
                y2="-36"
                stroke="#38BDF8"
                strokeWidth="3.4"
                markerEnd={`url(#${uid}-arrow-sky)`}
              />
              <rect x="-46" y="-62" width="92" height="22" rx="8" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" />
              <text x="0" y="-47" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="800">
                μ ≠ 0 · POLAR
              </text>
            </g>

            {/* Átomos Cis */}
            {[
              { x: 162, y: 176, lbl: "C", r: 17, fill: "#1E293B", stroke: "#CBD5E1", txt: "#F2F4F8" },
              { x: 252, y: 176, lbl: "C", r: 17, fill: "#1E293B", stroke: "#CBD5E1", txt: "#F2F4F8" },
              { x: 110, y: 108, lbl: "Cl", r: 19, fill: "#064E3B", stroke: "#34D399", txt: "#A7F3D0" },
              { x: 304, y: 108, lbl: "Cl", r: 19, fill: "#064E3B", stroke: "#34D399", txt: "#A7F3D0" },
              { x: 116, y: 236, lbl: "H", r: 14, fill: "#171B24", stroke: "#64748B", txt: "#CBD5E1" },
              { x: 298, y: 236, lbl: "H", r: 14, fill: "#171B24", stroke: "#64748B", txt: "#CBD5E1" },
            ].map((a, i) => (
              <g key={i}>
                <circle cx={a.x} cy={a.y} r={a.r} fill={a.fill} stroke={a.stroke} strokeWidth="2" />
                <text x={a.x} y={a.y + 4.5} textAnchor="middle" fill={a.txt} fontSize="13" fontWeight="700">
                  {a.lbl}
                </text>
              </g>
            ))}

            {/* Rodapé Cis */}
            <rect x="34" y="264" width="346" height="52" rx="10" fill="#171B24" stroke="#262B36" />
            <text x="48" y="285" fill="#BAE6FD" fontSize="12" fontWeight="700">
              Dipolos se somam para cima → Molécula POLAR (μ ≠ 0)
            </text>
            <text x="48" y="303" fill="#8A93A6" fontSize="11">
              Maior atração intermolecular → P.E. mais alto (+60 °C).
            </text>

            {/* DIREITA: TRANS-1,2-DICLOROETENO */}
            <rect x="422" y="14" width="382" height="316" rx="16" fill="#12151C" stroke="#262B36" />
            <text x="442" y="42" fill="#FDE68A" fontSize="14.5" fontWeight="700">
              trans-1,2-dicloroeteno
            </text>
            <text x="442" y="60" fill="#8A93A6" fontSize="11.5">
              Os átomos de Cl ficam em lados OPOSTOS (diagonal)
            </text>

            {/* Plano de referência horizontal */}
            <line x1="454" y1="176" x2="772" y2="176" stroke="#3A4152" strokeWidth="1.2" strokeDasharray="5 5" />

            {/* Trava da ligação pi */}
            <rect
              x="572"
              y="153"
              width="82"
              height="46"
              rx="10"
              fill={`rgba(167,139,250,${0.12 + pulse * 0.12})`}
              stroke="#A78BFA"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <text x="613" y="214" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
              Trava π (sem giro livre)
            </text>

            {/* Dupla ligação C=C */}
            <line x1="568" y1="171" x2="658" y2="171" stroke="#E2E8F0" strokeWidth="3.5" />
            <line x1="568" y1="181" x2="658" y2="181" stroke="#A78BFA" strokeWidth="3.5" />

            {/* Ligações diagonais */}
            <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round">
              <line x1="568" y1="176" x2="518" y2="112" />
              <line x1="658" y1="176" x2="708" y2="236" />
              <line x1="568" y1="176" x2="522" y2="234" />
              <line x1="658" y1="176" x2="704" y2="112" />
            </g>

            {/* Vetores dipolo opostos que se anulam */}
            <line
              x1="553"
              y1="158"
              x2="532"
              y2="130"
              stroke="#F59E0B"
              strokeWidth="2.4"
              markerEnd={`url(#${uid}-arrow-amber)`}
            />
            <line
              x1="673"
              y1="194"
              x2="694"
              y2="220"
              stroke="#F59E0B"
              strokeWidth="2.4"
              markerEnd={`url(#${uid}-arrow-amber)`}
            />

            {/* Badge μ = 0 */}
            <rect x="562" y="84" width="102" height="24" rx="8" fill="rgba(245,158,11,0.16)" stroke="#F59E0B" />
            <text x="613" y="100" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="800">
              μ = 0 · APOLAR
            </text>
            <text x="613" y="122" textAnchor="middle" fill="#A7AFBF" fontSize="10">
              Vetores opostos se anulam
            </text>

            {/* Átomos Trans */}
            {[
              { x: 568, y: 176, lbl: "C", r: 17, fill: "#1E293B", stroke: "#CBD5E1", txt: "#F2F4F8" },
              { x: 658, y: 176, lbl: "C", r: 17, fill: "#1E293B", stroke: "#CBD5E1", txt: "#F2F4F8" },
              { x: 516, y: 108, lbl: "Cl", r: 19, fill: "#064E3B", stroke: "#34D399", txt: "#A7F3D0" },
              { x: 710, y: 238, lbl: "Cl", r: 19, fill: "#064E3B", stroke: "#34D399", txt: "#A7F3D0" },
              { x: 522, y: 236, lbl: "H", r: 14, fill: "#171B24", stroke: "#64748B", txt: "#CBD5E1" },
              { x: 704, y: 108, lbl: "H", r: 14, fill: "#171B24", stroke: "#64748B", txt: "#CBD5E1" },
            ].map((a, i) => (
              <g key={i}>
                <circle cx={a.x} cy={a.y} r={a.r} fill={a.fill} stroke={a.stroke} strokeWidth="2" />
                <text x={a.x} y={a.y + 4.5} textAnchor="middle" fill={a.txt} fontSize="13" fontWeight="700">
                  {a.lbl}
                </text>
              </g>
            ))}

            {/* Rodapé Trans */}
            <rect x="440" y="264" width="346" height="52" rx="10" fill="#171B24" stroke="#262B36" />
            <text x="454" y="285" fill="#FDE68A" fontSize="12" fontWeight="700">
              Dipolos se cancelam (simetria) → APOLAR (μ = 0)
            </text>
            <text x="454" y="303" fill="#8A93A6" fontSize="11">
              Menor atração entre moléculas → P.E. mais baixo (+48 °C).
            </text>
          </svg>
        )}

        {activeTab === "optica" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 pt-1">
              <p className="text-xs text-text-soft">
                <strong className="text-text">Ácido Lático (C₃H₆O₃)</strong>: carbono quiral{" "}
                <span className="font-mono text-[#FDE68A]">C*</span> com 4 ligantes distintos (
                <span className="text-[#FDE68A]">—COOH</span>,{" "}
                <span className="text-[#BAE6FD]">—H</span>,{" "}
                <span className="text-[#A7F3D0]">—OH</span>,{" "}
                <span className="text-[#DDD6FE]">—CH₃</span>).
              </p>
              <button
                type="button"
                onClick={() => setSuperimposeTarget((v) => !v)}
                aria-pressed={superimposeTarget}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:shadow-focus",
                  superimposeTarget
                    ? "border-[#F87171]/60 bg-[#F87171]/15 text-[#FECACA]"
                    : "border-naturezas/60 bg-naturezas/15 text-[#A7F3D0] hover:bg-naturezas/25",
                )}
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                {superimposeTarget
                  ? "Voltar ao espelho"
                  : "Tentar sobrepor (girar 180°)"}
              </button>
            </div>

            <svg
              viewBox="0 0 820 345"
              className="w-full h-auto block"
              role="img"
              aria-label={ariaDescriptions.optica}
            >
              {/* Plano Espelho Central */}
              <g opacity={1 - slidePhase * 0.72}>
                <rect x="405" y="24" width="10" height="278" rx="5" fill="rgba(56,189,248,0.10)" />
                <line
                  x1="410"
                  y1="24"
                  x2="410"
                  y2="302"
                  stroke="#38BDF8"
                  strokeWidth="2.4"
                  strokeDasharray="7 6"
                />
                <rect x="352" y="8" width="116" height="22" rx="11" fill="#12151C" stroke="#38BDF8" />
                <text x="410" y="23" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="700">
                  PLANO ESPELHO
                </text>
              </g>

              {/* ENANTIÔMERO ESQUERDO (FIXO — DEXTROGIRO) */}
              <g transform="translate(230, 175)">
                <text x="0" y="-128" textAnchor="middle" fill="#A7F3D0" fontSize="13.5" fontWeight="700">
                  Enantiômero (+) · Dextrogiro
                </text>
                <text x="0" y="-111" textAnchor="middle" fill="#8A93A6" fontSize="11">
                  Desvia luz polarizada para a direita
                </text>

                {/* Ligação topo: —COOH (no plano) */}
                <line x1="0" y1="0" x2="0" y2="-76" stroke="#F59E0B" strokeWidth="3.5" />
                {/* Ligação direita (voltada ao espelho): —H (no plano) */}
                <line x1="0" y1="0" x2="86" y2="12" stroke="#BAE6FD" strokeWidth="3.5" />
                {/* Cunha cheia (frente-esquerda): —OH */}
                <polygon points="0,0 -78,56 -64,72" fill="#10B981" opacity="0.92" />
                {/* Cunha tracejada (fundo-baixo): —CH3 */}
                <g stroke="#A78BFA" strokeWidth="2.6" strokeLinecap="round">
                  <line x1="-2" y1="22" x2="-12" y2="28" />
                  <line x1="-10" y1="36" x2="-24" y2="44" />
                  <line x1="-18" y1="50" x2="-36" y2="60" />
                  <line x1="-26" y1="64" x2="-48" y2="76" />
                </g>

                {/* Carbono Quiral C* */}
                <circle cx="0" cy="0" r="21" fill="#1E293B" stroke="#FDE68A" strokeWidth="2.4" />
                <text x="0" y="5" textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="800">
                  C*
                </text>

                {/* Ligantes Esquerdo */}
                {/* COOH */}
                <rect x="-32" y="-102" width="64" height="28" rx="14" fill="#451A03" stroke="#F59E0B" strokeWidth="2" />
                <text x="0" y="-84" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">
                  COOH
                </text>
                {/* H */}
                <circle cx="96" cy="14" r="16" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
                <text x="96" y="19" textAnchor="middle" fill="#BAE6FD" fontSize="13" fontWeight="800">
                  H
                </text>
                {/* OH (Frente) */}
                <rect x="-112" y="54" width="52" height="28" rx="14" fill="#064E3B" stroke="#10B981" strokeWidth="2" />
                <text x="-86" y="72" textAnchor="middle" fill="#A7F3D0" fontSize="12.5" fontWeight="800">
                  OH
                </text>
                <text x="-86" y="96" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="600">
                  (frente)
                </text>
                {/* CH3 (Fundo) */}
                <rect x="-64" y="82" width="54" height="26" rx="13" fill="#2E1065" stroke="#A78BFA" strokeWidth="2" />
                <text x="-37" y="99" textAnchor="middle" fill="#DDD6FE" fontSize="12" fontWeight="800">
                  CH₃
                </text>
                <text x="-37" y="121" textAnchor="middle" fill="#DDD6FE" fontSize="9.5" fontWeight="600">
                  (fundo)
                </text>
              </g>

              {/* ENANTIÔMERO DIREITO (IMAG. ESPELHAR — LEVOGIRO, ANIMÁVEL EM 180°) */}
              <g transform={`translate(${rightCenterX}, ${rightCenterY})`}>
                <text
                  x="0"
                  y="-128"
                  textAnchor="middle"
                  fill="#DDD6FE"
                  fontSize="13.5"
                  fontWeight="700"
                  opacity={1 - slidePhase * 0.55}
                >
                  Enantiômero (−) · Levogiro
                </text>
                <text
                  x="0"
                  y="-111"
                  textAnchor="middle"
                  fill="#8A93A6"
                  fontSize="11"
                  opacity={1 - slidePhase * 0.55}
                >
                  {superimposeTarget
                    ? "Girado 180° tentando sobrepor..."
                    : "Imagem especular (desvia para a esquerda)"}
                </text>

                {/* Posições projetadas durante rotação 180° em torno do eixo vertical C*—COOH:
                    Inicial (espelho do esquerdo):
                      H está em x = -86 (voltado ao espelho) -> após 180° vai para x = +86 (ALINHA!)
                      OH (frente) está em x = +78 -> após 180° vai para x = -78, MAS agora está no FUNDO (tracejado)!
                      CH3 (fundo) está em x = +37 -> após 180° vai para x = -37, MAS agora está na FRENTE (cunha cheia)! */}
                {/* Ligação topo COOH */}
                <line x1="0" y1="0" x2="0" y2="-76" stroke="#F59E0B" strokeWidth="3.5" />
                {/* Ligação H */}
                <line x1="0" y1="0" x2={-86 * cosAngle} y2="12" stroke="#BAE6FD" strokeWidth="3.5" />

                {/* Ligação OH: frente quando cosAngle > 0, fundo quando cosAngle < 0 */}
                {cosAngle >= 0 ? (
                  <polygon
                    points={`0,0 ${78 * cosAngle},56 ${64 * cosAngle},72`}
                    fill="#10B981"
                    opacity="0.92"
                  />
                ) : (
                  <line
                    x1="0"
                    y1="0"
                    x2={72 * cosAngle}
                    y2="64"
                    stroke="#10B981"
                    strokeWidth="3"
                    strokeDasharray="4 4"
                  />
                )}

                {/* Ligação CH3: fundo quando cosAngle > 0, frente quando cosAngle < 0 */}
                {cosAngle >= 0 ? (
                  <line
                    x1="0"
                    y1="0"
                    x2={37 * cosAngle}
                    y2="82"
                    stroke="#A78BFA"
                    strokeWidth="3"
                    strokeDasharray="4 4"
                  />
                ) : (
                  <polygon
                    points={`0,0 ${46 * cosAngle},78 ${30 * cosAngle},88`}
                    fill="#A78BFA"
                    opacity="0.92"
                  />
                )}

                {/* Carbono Quiral C* */}
                <circle cx="0" cy="0" r="21" fill="#1E293B" stroke="#FDE68A" strokeWidth="2.4" />
                <text x="0" y="5" textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="800">
                  C*
                </text>

                {/* COOH */}
                <rect x="-32" y="-102" width="64" height="28" rx="14" fill="#451A03" stroke="#F59E0B" strokeWidth="2" />
                <text x="0" y="-84" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">
                  COOH
                </text>

                {/* H */}
                <circle cx={-96 * cosAngle} cy="14" r="16" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
                <text x={-96 * cosAngle} y="19" textAnchor="middle" fill="#BAE6FD" fontSize="13" fontWeight="800">
                  H
                </text>

                {/* OH */}
                <g transform={`translate(${86 * cosAngle}, 68)`}>
                  <rect x="-26" y="-14" width="52" height="28" rx="14" fill="#064E3B" stroke="#10B981" strokeWidth="2" />
                  <text x="0" y="4" textAnchor="middle" fill="#A7F3D0" fontSize="12.5" fontWeight="800">
                    OH
                  </text>
                  <text x="0" y="28" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="600">
                    {cosAngle >= 0 ? "(frente)" : "(agora no fundo!)"}
                  </text>
                </g>

                {/* CH3 */}
                <g transform={`translate(${37 * cosAngle}, 95)`}>
                  <rect x="-27" y="-13" width="54" height="26" rx="13" fill="#2E1065" stroke="#A78BFA" strokeWidth="2" />
                  <text x="0" y="4" textAnchor="middle" fill="#DDD6FE" fontSize="12" fontWeight="800">
                    CH₃
                  </text>
                  <text x="0" y="26" textAnchor="middle" fill="#DDD6FE" fontSize="9.5" fontWeight="600">
                    {cosAngle >= 0 ? "(fundo)" : "(agora na frente!)"}
                  </text>
                </g>
              </g>

              {/* Alerta de Não Sobreposição */}
              {showMismatch && (
                <g>
                  <rect
                    x="456"
                    y="108"
                    width="342"
                    height="128"
                    rx="14"
                    fill="rgba(248,113,113,0.12)"
                    stroke="#F87171"
                    strokeWidth="1.8"
                  />
                  <text x="476" y="136" fill="#FECACA" fontSize="14" fontWeight="800">
                    ✕ NÃO SE SOBREPÕEM!
                  </text>
                  <text x="476" y="160" fill="#F2F4F8" fontSize="12">
                    Mesmo alinhando —COOH e —H no plano:
                  </text>
                  <text x="476" y="182" fill="#A7F3D0" fontSize="11.5">
                    • No (+), —OH aponta para FRENTE e —CH₃ para o FUNDO.
                  </text>
                  <text x="476" y="202" fill="#DDD6FE" fontSize="11.5">
                    • No (−) girado, —OH ficou no FUNDO e —CH₃ na FRENTE!
                  </text>
                  <text x="476" y="224" fill="#FDE68A" fontSize="11" fontWeight="600">
                    Igual às suas mãos: imagens no espelho, mas não idênticas.
                  </text>
                </g>
              )}

              {/* Legenda inferior */}
              <rect x="20" y="308" width="780" height="28" rx="8" fill="#12151C" stroke="#262B36" />
              <text x="410" y="326" textAnchor="middle" fill="#A7AFBF" fontSize="10.2">
                Cunha (▲) = frente · Tracejada (---) = fundo · Regra 2ⁿ: 1 carbono quiral → 2 enantiômeros opticamente ativos.
              </text>
            </svg>
          </div>
        )}
      </div>

      {/* Nota pedagógica contextual */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft">
        {activeTab === "funcao" && (
          <p>
            <strong className="text-[#A7F3D0]">Resumo de vestibular:</strong> Etanol e éter dimetílico possuem exatamente{" "}
            <span className="font-mono text-text">C₂H₆O</span>, mas funções distintas. A hidroxila{" "}
            <span className="font-mono text-text">—OH</span> permite ligações de hidrogênio, elevando o ponto de ebulição em mais de 100 °C.
          </p>
        )}
        {activeTab === "cadeia-posicao" && (
          <p>
            <strong className="text-[#BAE6FD]">Como diferenciar rápido:</strong> Na{" "}
            <strong className="text-text">isomeria de cadeia</strong> muda o formato do esqueleto (normal vs ramificada). Na{" "}
            <strong className="text-text">isomeria de posição</strong> a cadeia e a função são iguais — muda apenas o número do carbono (locante) do grupo funcional ou insaturação.
          </p>
        )}
        {activeTab === "geometrica" && (
          <p>
            <strong className="text-[#DDD6FE]">Condição obrigatória da Cis/Trans:</strong> Ligação dupla{" "}
            <span className="font-mono text-text">C=C</span> (ou anel fechado) impedindo rotação + dois ligantes diferentes em cada carbono da dupla (<span className="font-mono text-text">R₁ ≠ R₂</span> e <span className="font-mono text-text">R₃ ≠ R₄</span>).
          </p>
        )}
        {activeTab === "optica" && (
          <p>
            <strong className="text-[#FDE68A]">Por que isso importa em fármacos?</strong> Enantiômeros têm mesmas propriedades físicas (P.F., P.E.), mas interagem de modo diferente com receptores biológicos quirais — um pode curar e o espelho ser inativo ou tóxico.
          </p>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
   2. HIBRIDIZAÇÃO DO CARBONO (sp³ · sp² · sp)
   ============================================================================ */

type HybridModeKey = "sp3" | "sp2" | "sp";

interface HybridSpec {
  id: HybridModeKey;
  label: string;
  molecule: string;
  formula: string;
  geometry: string;
  angle: string;
  orbitalsText: string;
  bondsText: string;
  bondLength: string;
  rotation: string;
  summary: string;
  accentHex: string;
  accentSoft: string;
}

const HYBRID_SPECS: Record<HybridModeKey, HybridSpec> = {
  sp3: {
    id: "sp3",
    label: "sp³",
    molecule: "Metano",
    formula: "CH₄",
    geometry: "Tetraédrica",
    angle: "109,5°",
    orbitalsText: "1 s + 3 p → 4 orbitais híbridos sp³",
    bondsText: "4 ligações σ (simples) · 0 π",
    bondLength: "C—C: 154 pm (mais longa)",
    rotation: "Giro livre em torno do eixo σ",
    summary:
      "Cada carbono saturado faz 4 ligações simples (σ) apontando para os vértices de um tetraedro regular, maximizando a distância entre os pares de elétrons.",
    accentHex: "#10B981",
    accentSoft: "#A7F3D0",
  },
  sp2: {
    id: "sp2",
    label: "sp²",
    molecule: "Eteno (Etileno)",
    formula: "C₂H₄",
    geometry: "Trigonal Plana",
    angle: "120°",
    orbitalsText: "1 s + 2 p → 3 orbitais sp² + 1 p puro",
    bondsText: "3 ligações σ + 1 ligação π (dupla)",
    bondLength: "C=C: 134 pm (intermediária)",
    rotation: "Giro travado pela nuvem π",
    summary:
      "Os 3 orbitais sp² formam um triângulo plano (120°). O orbital p puro perpendicular sobrepõe-se lateralmente formando a ligação π acima e abaixo do plano, travando a rotação.",
    accentHex: "#A78BFA",
    accentSoft: "#DDD6FE",
  },
  sp: {
    id: "sp",
    label: "sp",
    molecule: "Etino (Acetileno)",
    formula: "C₂H₂",
    geometry: "Linear",
    angle: "180°",
    orbitalsText: "1 s + 1 p → 2 orbitais sp + 2 p puros",
    bondsText: "2 ligações σ + 2 ligações π (tripla)",
    bondLength: "C≡C: 120 pm (mais curta e forte)",
    rotation: "Estrutura rígida e linear",
    summary:
      "Os 2 orbitais sp alinham-se a 180°. Os 2 orbitais p puros ortogonais entre si formam duas nuvens π perpendiculares envolvendo a ligação σ central.",
    accentHex: "#38BDF8",
    accentSoft: "#BAE6FD",
  },
};

export function CarbonHybridizationInlineVisual({
  className,
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [mode, setMode] = useState<HybridModeKey>("sp3");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  const effectivePlaying = isPlaying;
  const t = useAnimationClock(effectivePlaying);
  const pulse = effectivePlaying ? 0.5 + 0.5 * Math.sin(t * 2.4) : 0.6;
  const spec = HYBRID_SPECS[mode];

  return (
    <section
      className={cn(
        "rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card my-6",
        className,
      )}
      aria-label="Estúdio Interativo de Hibridização do Carbono"
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-naturezas/30 bg-naturezas/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            <Atom className="h-3.5 w-3.5" aria-hidden="true" />
            Química do Carbono · Geometria Molecular
          </div>
          <h3 className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-text">
            Hibridização do Carbono: sp³, sp² e sp
          </h3>
          <p className="mt-0.5 text-sm text-text-soft">
            Veja como a mistura dos orbitais <span className="font-mono text-text">2s</span> e{" "}
            <span className="font-mono text-text">2p</span> define ângulos, ligações{" "}
            <span className="text-[#A7F3D0] font-semibold">σ</span> /{" "}
            <span className="text-[#DDD6FE] font-semibold">π</span> e liberdade de rotação.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-pressed={effectivePlaying}
          aria-label={effectivePlaying ? "Pausar animação" : "Reproduzir animação"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] transition hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {effectivePlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Pausar
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Animar
            </>
          )}
        </button>
      </div>

      {/* Seletor de 3 modos */}
      <div
        role="tablist"
        aria-label="Modos de hibridização do carbono"
        className="grid grid-cols-3 gap-2 mb-4"
      >
        {(["sp3", "sp2", "sp"] as const).map((key) => {
          const item = HYBRID_SPECS[key];
          const selected = mode === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setMode(key)}
              className={cn(
                "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:shadow-focus",
                selected
                  ? "border-naturezas/60 bg-naturezas/15 text-text"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text",
              )}
            >
              <div>
                <span className="font-mono text-sm sm:text-base font-bold" style={{ color: item.accentSoft }}>
                  {item.label}
                </span>
                <span className="ml-2 text-xs text-text-muted">{item.formula}</span>
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-text-soft">
                {item.angle} · {item.geometry}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ilustração SVG */}
      <div className="rounded-xl border border-line bg-[#0B0D12] p-2 sm:p-3 overflow-hidden">
        <svg
          viewBox="0 0 820 330"
          className="w-full h-auto block"
          role="img"
          aria-label={`Diagrama de hibridização ${spec.label} na molécula de ${spec.molecule} (${spec.formula}): geometria ${spec.geometry}, ângulo ${spec.angle}, ${spec.bondsText}.`}
        >
          <defs>
            <radialGradient id={`${uid}-pi-violet`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.38 + pulse * 0.22} />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.04" />
            </radialGradient>
            <radialGradient id={`${uid}-pi-sky`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.34 + pulse * 0.22} />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.04" />
            </radialGradient>
          </defs>

          {/* Painel Esquerdo: Modelo Molecular & Orbitais */}
          <rect x="14" y="14" width="520" height="302" rx="16" fill="#12151C" stroke="#262B36" />
          <text x="34" y="42" fill={spec.accentSoft} fontSize="14.5" fontWeight="700">
            {spec.molecule} ({spec.formula}) · Geometria {spec.geometry}
          </text>
          <text x="34" y="60" fill="#8A93A6" fontSize="11.5">
            {spec.bondsText} · Ângulo: {spec.angle}
          </text>

          {/* MODO sp³: CH4 Tetraédrico */}
          {mode === "sp3" && (
            <g transform="translate(268, 182)">
              {/* Guias sutis do tetraedro */}
              <polygon
                points="0,-96 -96,46 86,58"
                fill="rgba(16,185,129,0.04)"
                stroke="#262B36"
                strokeDasharray="4 4"
              />
              <line x1="0" y1="-96" x2="70" y2="-22" stroke="#262B36" strokeDasharray="3 4" />
              <line x1="-96" y1="46" x2="70" y2="-22" stroke="#262B36" strokeDasharray="3 4" />
              <line x1="86" y1="58" x2="70" y2="-22" stroke="#262B36" strokeDasharray="3 4" />

              {/* Lóbulos híbridos sp³ translúcidos */}
              <ellipse cx="0" cy="-48" rx="16" ry="38" fill="rgba(16,185,129,0.18)" stroke="#10B981" strokeWidth="1.2" />
              <ellipse
                cx="-48"
                cy="24"
                rx="16"
                ry="38"
                transform="rotate(62 -48 24)"
                fill="rgba(16,185,129,0.18)"
                stroke="#10B981"
                strokeWidth="1.2"
              />
              <ellipse
                cx="42"
                cy="28"
                rx="16"
                ry="38"
                transform="rotate(-56 42 28)"
                fill="rgba(16,185,129,0.22)"
                stroke="#10B981"
                strokeWidth="1.2"
              />

              {/* Ligações: topo (plano), fundo-dir (tracejada), esq-baixo (plano), frente-dir (cunha) */}
              <line x1="0" y1="0" x2="0" y2="-94" stroke="#34D399" strokeWidth="4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="-94" y2="46" stroke="#34D399" strokeWidth="4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="70" y2="-22" stroke="#64748B" strokeWidth="3" strokeDasharray="5 4" />
              <polygon points="0,0 80,64 92,48" fill="#10B981" opacity="0.92" />

              {/* Indicador de giro livre no eixo superior */}
              <g transform="translate(0, -56)">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="24"
                  ry="8"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.8"
                  strokeDasharray="24 12"
                  strokeDashoffset={effectivePlaying ? -t * 36 : 0}
                />
                <text x="32" y="4" fill="#BAE6FD" fontSize="10.5" fontWeight="600">
                  giro livre (σ)
                </text>
              </g>

              {/* Arco de ângulo 109,5° */}
              <path
                d="M 0,-36 A 36,36 0 0,0 -32,16"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.2"
              />
              <text x="-58" y="-22" fill="#FDE68A" fontSize="12.5" fontWeight="800">
                109,5°
              </text>

              {/* Etiquetas σ */}
              <text x="-60" y="16" fill="#A7F3D0" fontSize="11" fontWeight="700">σ</text>
              <text x="54" y="20" fill="#A7F3D0" fontSize="11" fontWeight="700">σ</text>

              {/* Carbono central */}
              <circle cx="0" cy="0" r="22" fill="#1E293B" stroke="#10B981" strokeWidth="2.5" />
              <text x="0" y="5" textAnchor="middle" fill="#F2F4F8" fontSize="16" fontWeight="800">
                C
              </text>

              {/* Hidrogênios */}
              {[
                { x: 0, y: -96, tag: "plano" },
                { x: -96, y: 46, tag: "plano" },
                { x: 86, y: 58, tag: "frente" },
                { x: 70, y: -22, tag: "fundo" },
              ].map((h, idx) => (
                <g key={idx}>
                  <circle
                    cx={h.x}
                    cy={h.y}
                    r={h.tag === "fundo" ? 13 : 16}
                    fill="#171B24"
                    stroke={h.tag === "frente" ? "#A7F3D0" : "#94A3B8"}
                    strokeWidth="2"
                    opacity={h.tag === "fundo" ? 0.8 : 1}
                  />
                  <text
                    x={h.x}
                    y={h.y + 4.5}
                    textAnchor="middle"
                    fill="#F2F4F8"
                    fontSize={h.tag === "fundo" ? "11" : "13"}
                    fontWeight="700"
                  >
                    H
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* MODO sp²: C2H4 Trigonal Plana + Nuvem π */}
          {mode === "sp2" && (
            <g transform="translate(274, 180)">
              {/* Nuvens π acima e abaixo do plano */}
              <ellipse cx="0" cy="-54" rx="96" ry="26" fill={`url(#${uid}-pi-violet)`} stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="4 3" />
              <ellipse cx="0" cy="54" rx="96" ry="26" fill={`url(#${uid}-pi-violet)`} stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="4 3" />

              {/* Orbitais p puros verticais */}
              <ellipse cx="-62" cy="-38" rx="14" ry="34" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" strokeWidth="1.3" />
              <ellipse cx="-62" cy="38" rx="14" ry="34" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" strokeWidth="1.3" />
              <ellipse cx="62" cy="-38" rx="14" ry="34" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" strokeWidth="1.3" />
              <ellipse cx="62" cy="38" rx="14" ry="34" fill="rgba(167,139,250,0.22)" stroke="#A78BFA" strokeWidth="1.3" />

              {/* Ligação σ central (frontal) */}
              <line x1="-62" y1="0" x2="62" y2="0" stroke="#10B981" strokeWidth="5" />
              <rect x="-22" y="-11" width="44" height="22" rx="11" fill="#064E3B" stroke="#10B981" />
              <text x="0" y="4" textAnchor="middle" fill="#A7F3D0" fontSize="11.5" fontWeight="800">
                1 σ
              </text>

              {/* Rótulos nuvem π */}
              <text x="0" y="-86" textAnchor="middle" fill="#DDD6FE" fontSize="11.5" fontWeight="700">
                Nuvem π (sobreposição lateral de p puros) · Trava o giro!
              </text>
              <text x="0" y="-50" textAnchor="middle" fill="#DDD6FE" fontSize="12" fontWeight="800">
                π (acima)
              </text>
              <text x="0" y="59" textAnchor="middle" fill="#DDD6FE" fontSize="12" fontWeight="800">
                π (abaixo)
              </text>

              {/* Ligações C-H (120°) */}
              <g stroke="#34D399" strokeWidth="3.5" strokeLinecap="round">
                <line x1="-62" y1="0" x2="-132" y2="-56" />
                <line x1="-62" y1="0" x2="-132" y2="56" />
                <line x1="62" y1="0" x2="132" y2="-56" />
                <line x1="62" y1="0" x2="132" y2="56" />
              </g>

              {/* Arco 120° */}
              <path
                d="M -94,-26 A 40,40 0 0,0 -94,26"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.2"
              />
              <text x="-136" y="4" textAnchor="middle" fill="#FDE68A" fontSize="12.5" fontWeight="800">
                120°
              </text>

              {/* Carbonos sp² */}
              {[-62, 62].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="0" r="20" fill="#1E293B" stroke="#A78BFA" strokeWidth="2.4" />
                  <text x={cx} y="5" textAnchor="middle" fill="#F2F4F8" fontSize="15" fontWeight="800">
                    C
                  </text>
                </g>
              ))}

              {/* Hidrogênios */}
              {[
                { x: -136, y: -58 },
                { x: -136, y: 58 },
                { x: 136, y: -58 },
                { x: 136, y: 58 },
              ].map((h, i) => (
                <g key={i}>
                  <circle cx={h.x} cy={h.y} r="15" fill="#171B24" stroke="#94A3B8" strokeWidth="2" />
                  <text x={h.x} y={h.y + 4.5} textAnchor="middle" fill="#F2F4F8" fontSize="12.5" fontWeight="700">
                    H
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* MODO sp: C2H2 Linear + 2 Nuvens π */}
          {mode === "sp" && (
            <g transform="translate(274, 180)">
              {/* Nuvem π1 vertical (violeta) */}
              <ellipse cx="0" cy="-50" rx="82" ry="22" fill={`url(#${uid}-pi-violet)`} stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="4 3" />
              <ellipse cx="0" cy="50" rx="82" ry="22" fill={`url(#${uid}-pi-violet)`} stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="4 3" />

              {/* Nuvem π2 horizontal / frontal-traseira (azul-celeste em perspectiva) */}
              <ellipse
                cx="0"
                cy="-18"
                rx="78"
                ry="15"
                fill={`url(#${uid}-pi-sky)`}
                stroke="#38BDF8"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <ellipse
                cx="0"
                cy="18"
                rx="78"
                ry="15"
                fill={`url(#${uid}-pi-sky)`}
                stroke="#38BDF8"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />

              {/* Eixo linear H—C≡C—H */}
              <line x1="-168" y1="0" x2="168" y2="0" stroke="#10B981" strokeWidth="4.5" />

              {/* Rótulos π1, π2 e σ */}
              <text x="0" y="-82" textAnchor="middle" fill="#DDD6FE" fontSize="11.5" fontWeight="700">
                2 nuvens π perpendiculares (π₁ vertical + π₂ horizontal)
              </text>
              <text x="0" y="-46" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="800">
                π₁ (eixo y)
              </text>
              <text x="0" y="54" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="800">
                π₁
              </text>
              <text x="0" y="-14" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="800">
                π₂ (eixo z)
              </text>

              <rect x="-24" y="-10" width="48" height="20" rx="10" fill="#064E3B" stroke="#10B981" />
              <text x="0" y="4" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="800">
                1 σ
              </text>

              {/* Arco 180° */}
              <path
                d="M -112,26 A 48,24 0 0,0 -24,26"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
              />
              <text x="-112" y="54" textAnchor="middle" fill="#FDE68A" fontSize="12.5" fontWeight="800">
                180° (Linear)
              </text>

              {/* Carbonos sp */}
              {[-56, 56].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="0" r="20" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.4" />
                  <text x={cx} y="5" textAnchor="middle" fill="#F2F4F8" fontSize="15" fontWeight="800">
                    C
                  </text>
                </g>
              ))}

              {/* Hidrogênios */}
              {[-168, 168].map((hx) => (
                <g key={hx}>
                  <circle cx={hx} cy="0" r="15" fill="#171B24" stroke="#94A3B8" strokeWidth="2" />
                  <text x={hx} y="4.5" textAnchor="middle" fill="#F2F4F8" fontSize="12.5" fontWeight="700">
                    H
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* Painel Direito: Diagrama de Caixas dos Orbitais Hibridizados */}
          <rect x="548" y="14" width="258" height="302" rx="16" fill="#12151C" stroke="#262B36" />
          <text x="566" y="42" fill="#F2F4F8" fontSize="13.5" fontWeight="700">
            Camada de Valência (C)
          </text>
          <text x="566" y="60" fill="#8A93A6" fontSize="11">
            Estado hibridizado (4 elétrons desemparelhados)
          </text>

          {/* Caixas de orbitais híbridos */}
          <text x="566" y="96" fill="#A7F3D0" fontSize="11.5" fontWeight="700">
            Orbitais Híbridos (fazem ligações σ):
          </text>
          {Array.from({ length: mode === "sp3" ? 4 : mode === "sp2" ? 3 : 2 }).map((_, i) => {
            const x = 566 + i * 56;
            return (
              <g key={`hyb-${i}`}>
                <rect
                  x={x}
                  y="106"
                  width="46"
                  height="46"
                  rx="8"
                  fill="rgba(16,185,129,0.14)"
                  stroke="#10B981"
                  strokeWidth="1.8"
                />
                <text x={x + 23} y="136" textAnchor="middle" fill="#A7F3D0" fontSize="22" fontWeight="700">
                  ↑
                </text>
                <text x={x + 23} y="167" textAnchor="middle" fill="#A7AFBF" fontSize="10.5" fontWeight="600">
                  {spec.label}
                </text>
              </g>
            );
          })}

          {/* Caixas de orbitais p puros */}
          <text x="566" y="200" fill="#DDD6FE" fontSize="11.5" fontWeight="700">
            Orbitais p puros (fazem ligações π):
          </text>
          {mode === "sp3" ? (
            <g>
              <rect x="566" y="210" width="222" height="44" rx="8" fill="#171B24" stroke="#262B36" strokeDasharray="4 3" />
              <text x="677" y="236" textAnchor="middle" fill="#8A93A6" fontSize="11.5">
                Nenhum orbital p puro (0 ligações π)
              </text>
            </g>
          ) : (
            Array.from({ length: mode === "sp2" ? 1 : 2 }).map((_, i) => {
              const x = 566 + i * 64;
              return (
                <g key={`pure-${i}`}>
                  <rect
                    x={x}
                    y="210"
                    width="50"
                    height="46"
                    rx="8"
                    fill="rgba(167,139,250,0.16)"
                    stroke="#A78BFA"
                    strokeWidth="1.8"
                  />
                  <text x={x + 25} y="240" textAnchor="middle" fill="#DDD6FE" fontSize="22" fontWeight="700">
                    ↑
                  </text>
                  <text x={x + 25} y="271" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="600">
                    2p {i === 0 ? "(π₁)" : "(π₂)"}
                  </text>
                </g>
              );
            })
          )}

          {/* Resumo da fórmula de mistura */}
          <rect x="566" y="280" width="222" height="24" rx="8" fill="#171B24" stroke="#262B36" />
          <text x="677" y="296" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="600">
            {spec.orbitalsText}
          </text>
        </svg>
      </div>

      {/* Grade de Propriedades */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="text-text-muted uppercase tracking-wider text-[10px] font-semibold">
            Ligações no Carbono
          </div>
          <div className="mt-1 font-semibold text-text">{spec.bondsText}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="text-text-muted uppercase tracking-wider text-[10px] font-semibold">
            Comprimento da Ligação
          </div>
          <div className="mt-1 font-semibold text-text">{spec.bondLength}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
          <div className="text-text-muted uppercase tracking-wider text-[10px] font-semibold">
            Liberdade de Rotação
          </div>
          <div className="mt-1 font-semibold text-text">{spec.rotation}</div>
        </div>
      </div>

      <p className="mt-3 text-xs sm:text-sm text-text-soft leading-relaxed">
        <strong style={{ color: spec.accentSoft }}>Por que isso importa:</strong> {spec.summary}
      </p>
    </section>
  );
}

/* ============================================================================
   3. EQUILÍBRIO QUÍMICO & PRINCÍPIO DE LE CHATELIER (HABER-BOSCH)
   ============================================================================ */

type PerturbationKey = "inicial" | "n2" | "pressao" | "temperatura" | "catalisador";

interface PerturbationSpec {
  id: PerturbationKey;
  label: string;
  shiftTitle: string;
  shiftDirection: "none" | "right" | "left";
  beamTiltDeg: number; // positivo = inclina para direita (mais NH3)
  vForwardSpeed: number;
  vReverseSpeed: number;
  kcStatus: string;
  nh3Yield: string;
  accentHex: string;
  accentSoft: string;
  explanation: string;
}

const PERTURBATIONS: Record<PerturbationKey, PerturbationSpec> = {
  inicial: {
    id: "inicial",
    label: "Equilíbrio Inicial",
    shiftTitle: "Equilíbrio Dinâmico (v₁ = v₂)",
    shiftDirection: "none",
    beamTiltDeg: 0,
    vForwardSpeed: 1,
    vReverseSpeed: 1,
    kcStatus: "Constante",
    nh3Yield: "Estável",
    accentHex: "#10B981",
    accentSoft: "#A7F3D0",
    explanation:
      "As reações direta e inversa continuam ocorrendo sem parar, porém com velocidades iguais (v₁ = v₂). Por isso as concentrações de N₂, H₂ e NH₃ permanecem constantes.",
  },
  n2: {
    id: "n2",
    label: "+ Concentração de N₂",
    shiftTitle: "Desloca para a DIREITA (→ NH₃)",
    shiftDirection: "right",
    beamTiltDeg: 9,
    vForwardSpeed: 2.1,
    vReverseSpeed: 0.85,
    kcStatus: "Não muda",
    nh3Yield: "Aumenta ↑",
    accentHex: "#38BDF8",
    accentSoft: "#BAE6FD",
    explanation:
      "Ao injetar mais N₂, o sistema reage consumindo o excesso de reagente (v₁ > v₂) até atingir novo equilíbrio com mais NH₃ e menos H₂. Como a temperatura não mudou, Kc permanece igual.",
  },
  pressao: {
    id: "pressao",
    label: "↑ Pressão (↓ Volume)",
    shiftTitle: "Desloca para a DIREITA (4 mol → 2 mol)",
    shiftDirection: "right",
    beamTiltDeg: 10,
    vForwardSpeed: 2.2,
    vReverseSpeed: 0.8,
    kcStatus: "Não muda",
    nh3Yield: "Aumenta ↑",
    accentHex: "#10B981",
    accentSoft: "#A7F3D0",
    explanation:
      "Aumentar a pressão empurra o equilíbrio para o lado com MENOR número de mols de gás (menor volume): 1 N₂ + 3 H₂ = 4 mols nos reagentes contra apenas 2 mols de NH₃ nos produtos!",
  },
  temperatura: {
    id: "temperatura",
    label: "↑ Temperatura (+ Calor)",
    shiftTitle: "Desloca para a ESQUERDA (← Endotérmica)",
    shiftDirection: "left",
    beamTiltDeg: -10,
    vForwardSpeed: 0.75,
    vReverseSpeed: 2.15,
    kcStatus: "DIMINUI ↓",
    nh3Yield: "Diminui ↓",
    accentHex: "#F87171",
    accentSoft: "#FECACA",
    explanation:
      "Como ΔH = −92 kJ/mol, a reação direta libera calor (exotérmica) e a inversa absorve calor (endotérmica). Aquecer favorece o sentido endotérmico (esquerda) e é o ÚNICO fator que altera o valor de Kc!",
  },
  catalisador: {
    id: "catalisador",
    label: "Adicionar Catalisador",
    shiftTitle: "NÃO desloca o equilíbrio! (v₁↑ = v₂↑)",
    shiftDirection: "none",
    beamTiltDeg: 0,
    vForwardSpeed: 2.4,
    vReverseSpeed: 2.4,
    kcStatus: "Não muda",
    nh3Yield: "Igual (mais rápido)",
    accentHex: "#F59E0B",
    accentSoft: "#FDE68A",
    explanation:
      "Pegadinha clássica do ENEM: o catalisador diminui a energia de ativação (Ea) igualmente para os dois sentidos. Logo, v₁ e v₂ aumentam na mesma proporção — o equilíbrio chega mais cedo, mas NÃO muda de posição nem gera mais NH₃!",
  },
};

export function LeChatelierInlineVisual({
  className,
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [stateKey, setStateKey] = useState<PerturbationKey>("inicial");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  const effectivePlaying = isPlaying;
  const t = useAnimationClock(effectivePlaying);
  const spec = PERTURBATIONS[stateKey];

  // Oscilação sutil da balança apenas quando em movimento
  const microOsc = effectivePlaying ? Math.sin(t * 2.2) * 1.1 : 0;
  const tilt = spec.beamTiltDeg + microOsc;

  // Partículas animadas nas setas direta (topo) e inversa (baixo)
  const forwardDots = [0, 0.33, 0.66].map((offset) => {
    const phase = ((effectivePlaying ? t * 0.42 * spec.vForwardSpeed : 0.25) + offset) % 1;
    return 338 + phase * 144;
  });
  const reverseDots = [0, 0.33, 0.66].map((offset) => {
    const phase = ((effectivePlaying ? t * 0.42 * spec.vReverseSpeed : 0.25) + offset) % 1;
    return 482 - phase * 144;
  });

  // Quantidade visual de esferas nos pratos da balança
  const reactantCount =
    stateKey === "temperatura" ? 6 : stateKey === "n2" || stateKey === "pressao" ? 3 : 4;
  const productCount =
    stateKey === "n2" || stateKey === "pressao" ? 5 : stateKey === "temperatura" ? 2 : 3;

  return (
    <section
      className={cn(
        "rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card my-6",
        className,
      )}
      aria-label="Simulador Interativo de Equilíbrio Químico e Princípio de Le Chatelier"
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-naturezas/30 bg-naturezas/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            Físico-Química · Princípio de Le Chatelier
          </div>
          <h3 className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-text">
            Simulador de Deslocamento de Equilíbrio
          </h3>
          <p className="mt-0.5 text-sm text-text-soft font-mono">
            N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g){" "}
            <span className="ml-2 text-[#FECACA] font-sans font-semibold text-xs">
              ΔH = −92 kJ/mol (Direta Exotérmica)
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-pressed={effectivePlaying}
          aria-label={effectivePlaying ? "Pausar animação" : "Reproduzir animação"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] transition hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {effectivePlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Pausar
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Animar
            </>
          )}
        </button>
      </div>

      {/* Botões de Perturbação */}
      <div
        role="group"
        aria-label="Perturbações no equilíbrio químico"
        className="flex flex-wrap gap-2 mb-4"
      >
        {(Object.keys(PERTURBATIONS) as PerturbationKey[]).map((key) => {
          const item = PERTURBATIONS[key];
          const active = stateKey === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setStateKey(key)}
              className={cn(
                "rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium transition focus-visible:outline-none focus-visible:shadow-focus",
                active
                  ? "border-naturezas/60 bg-naturezas/15 text-text"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text",
              )}
              style={
                active
                  ? {
                      borderColor: `${item.accentHex}99`,
                      backgroundColor: `${item.accentHex}22`,
                      color: item.accentSoft,
                    }
                  : undefined
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Palco SVG */}
      <div className="rounded-xl border border-line bg-[#0B0D12] p-2 sm:p-3 overflow-hidden">
        <svg
          viewBox="0 0 820 345"
          className="w-full h-auto block"
          role="img"
          aria-label={`Simulação de Le Chatelier na síntese da amônia para o estado ${spec.label}: ${spec.shiftTitle}. Valor de Kc: ${spec.kcStatus}. Rendimento de NH3: ${spec.nh3Yield}.`}
        >
          <defs>
            <marker
              id={`${uid}-fwd`}
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
            </marker>
            <marker
              id={`${uid}-rev`}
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

          {/* Barra de Status Superior */}
          <rect x="16" y="12" width="788" height="44" rx="12" fill="#12151C" stroke="#262B36" />
          <text x="34" y="39" fill={spec.accentSoft} fontSize="14" fontWeight="800">
            {spec.shiftTitle}
          </text>
          <g transform="translate(520, 21)">
            <rect width="124" height="26" rx="8" fill="#171B24" stroke="#262B36" />
            <text x="62" y="17" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="700">
              Kc:{" "}
              <tspan fill={stateKey === "temperatura" ? "#FECACA" : "#A7F3D0"}>
                {spec.kcStatus}
              </tspan>
            </text>
          </g>
          <g transform="translate(654, 21)">
            <rect width="136" height="26" rx="8" fill="#171B24" stroke="#262B36" />
            <text x="68" y="17" textAnchor="middle" fill="#A7AFBF" fontSize="11" fontWeight="700">
              NH₃:{" "}
              <tspan fill={spec.accentSoft}>{spec.nh3Yield}</tspan>
            </text>
          </g>

          {/* Câmara Esquerda: Reagentes (N2 + 3 H2) */}
          <rect
            x="24"
            y="72"
            width="286"
            height="104"
            rx="14"
            fill="#12151C"
            stroke={
              stateKey === "n2" || stateKey === "temperatura"
                ? spec.accentHex
                : "#262B36"
            }
            strokeWidth={stateKey === "n2" || stateKey === "temperatura" ? "2" : "1.2"}
          />
          <text x="42" y="96" fill="#BAE6FD" fontSize="13.5" fontWeight="700">
            REAGENTES: N₂ + 3 H₂
          </text>
          <text x="42" y="114" fill="#8A93A6" fontSize="11">
            4 mols de gás (maior volume) · Sentido ← Endotérmico
          </text>
          {/* Moléculas N2 e H2 ilustrativas */}
          <g transform="translate(58, 146)">
            <circle cx="0" cy="0" r="10" fill="#0369A1" stroke="#38BDF8" strokeWidth="1.5" />
            <circle cx="15" cy="0" r="10" fill="#0369A1" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="7.5" y="4" textAnchor="middle" fill="#E0F2FE" fontSize="9.5" fontWeight="800">
              N₂
            </text>
          </g>
          {[126, 174, 222].map((hx, idx) => (
            <g key={idx} transform={`translate(${hx}, 146)`}>
              <circle cx="0" cy="0" r="7.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
              <circle cx="11" cy="0" r="7.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
              <text x="5.5" y="3.5" textAnchor="middle" fill="#E2E8F0" fontSize="8.5" fontWeight="700">
                H₂
              </text>
            </g>
          ))}
          {stateKey === "n2" && (
            <g transform="translate(262, 134)">
              <rect x="-24" y="-12" width="48" height="22" rx="8" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" />
              <text x="0" y="3" textAnchor="middle" fill="#BAE6FD" fontSize="10.5" fontWeight="800">
                + N₂!
              </text>
            </g>
          )}
          {stateKey === "temperatura" && (
            <g transform="translate(256, 134)">
              <rect x="-32" y="-12" width="66" height="22" rx="8" fill="rgba(248,113,113,0.22)" stroke="#F87171" />
              <text x="1" y="3" textAnchor="middle" fill="#FECACA" fontSize="10" fontWeight="800">
                Absorve calor
              </text>
            </g>
          )}

          {/* Setas Centrais de Fluxo (Direta v1 / Inversa v2) */}
          <g>
            {/* Seta Direta (v1) */}
            <text x="410" y="96" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
              v₁ (Direta · Exo){" "}
              {spec.vForwardSpeed > 1.5 ? "⚡ RÁPIDA" : ""}
            </text>
            <line
              x1="330"
              y1="110"
              x2="486"
              y2="110"
              stroke="#10B981"
              strokeWidth={spec.vForwardSpeed > 1.5 ? 4.5 : 2.5}
              markerEnd={`url(#${uid}-fwd)`}
            />
            {forwardDots.map((cx, i) => (
              <circle
                key={`f-${i}`}
                cx={cx}
                cy="110"
                r={spec.vForwardSpeed > 1.5 ? 4.5 : 3.2}
                fill="#A7F3D0"
              />
            ))}

            {/* Seta Inversa (v2) */}
            <line
              x1="490"
              y1="142"
              x2="334"
              y2="142"
              stroke="#F59E0B"
              strokeWidth={spec.vReverseSpeed > 1.5 ? 4.5 : 2.5}
              markerEnd={`url(#${uid}-rev)`}
            />
            {reverseDots.map((cx, i) => (
              <circle
                key={`r-${i}`}
                cx={cx}
                cy="142"
                r={spec.vReverseSpeed > 1.5 ? 4.5 : 3.2}
                fill="#FDE68A"
              />
            ))}
            <text x="410" y="164" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">
              v₂ (Inversa · Endo){" "}
              {spec.vReverseSpeed > 1.5 ? "⚡ RÁPIDA" : ""}
            </text>

            {/* Badge especial de Catalisador */}
            {stateKey === "catalisador" && (
              <g transform="translate(342, 174)">
                <rect width="136" height="22" rx="11" fill="rgba(245,158,11,0.18)" stroke="#F59E0B" />
                <text x="68" y="14.5" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="800">
                  ↓ Eₐ nos 2 sentidos!
                </text>
              </g>
            )}
          </g>

          {/* Câmara Direita: Produtos (2 NH3 + calor) */}
          <rect
            x="510"
            y="72"
            width="286"
            height="104"
            rx="14"
            fill="#12151C"
            stroke={
              stateKey === "pressao" || stateKey === "n2"
                ? spec.accentHex
                : "#262B36"
            }
            strokeWidth={stateKey === "pressao" || stateKey === "n2" ? "2" : "1.2"}
          />
          <text x="528" y="96" fill="#A7F3D0" fontSize="13.5" fontWeight="700">
            PRODUTOS: 2 NH₃ + Calor
          </text>
          <text x="528" y="114" fill="#8A93A6" fontSize="11">
            2 mols de gás (menor volume) · Sentido → Exotérmico
          </text>
          {[562, 636].map((nx, idx) => (
            <g key={idx} transform={`translate(${nx}, 148)`}>
              <circle cx="0" cy="-4" r="11" fill="#065F46" stroke="#10B981" strokeWidth="1.6" />
              <circle cx="-13" cy="8" r="5.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.2" />
              <circle cx="0" cy="12" r="5.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.2" />
              <circle cx="13" cy="8" r="5.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.2" />
              <text x="0" y="0" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="800">
                NH₃
              </text>
            </g>
          ))}
          {stateKey === "pressao" && (
            <g transform="translate(734, 146)">
              <rect x="-46" y="-12" width="92" height="24" rx="8" fill="rgba(16,185,129,0.22)" stroke="#10B981" />
              <text x="0" y="4" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="800">
                Menor volume!
              </text>
            </g>
          )}

          {/* BALANÇA DINÂMICA DO EQUILÍBRIO */}
          <g transform="translate(410, 294)">
            {/* Base / Fulcro */}
            <polygon points="0,-32 -26,30 26,30" fill="#171B24" stroke="#3A4152" strokeWidth="2" />
            <rect x="-56" y="30" width="112" height="10" rx="5" fill="#262B36" />
            <circle cx="0" cy="-32" r="7" fill={spec.accentHex} />

            {/* Travessão inclinável */}
            <g
              transform={`translate(0, -32) rotate(${tilt})`}
              style={{ transition: "transform 420ms cubic-bezier(0.2,0,0,1)" }}
            >
              <line x1="-220" y1="0" x2="220" y2="0" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />

              {/* Prato Esquerdo: Reagentes */}
              <g transform={`translate(-205, 0) rotate(${-tilt})`}>
                <line x1="0" y1="0" x2="-30" y2="34" stroke="#64748B" strokeWidth="1.6" />
                <line x1="0" y1="0" x2="30" y2="34" stroke="#64748B" strokeWidth="1.6" />
                <path d="M -54,34 Q 0,48 54,34 Z" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
                {Array.from({ length: reactantCount }).map((_, idx) => (
                  <circle
                    key={idx}
                    cx={-30 + idx * (60 / Math.max(1, reactantCount - 1))}
                    cy={25 - (idx % 2) * 8}
                    r="6"
                    fill="#38BDF8"
                  />
                ))}
                <text x="0" y="56" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
                  [N₂ · H₂]
                </text>
              </g>

              {/* Prato Direito: Produtos */}
              <g transform={`translate(205, 0) rotate(${-tilt})`}>
                <line x1="0" y1="0" x2="-30" y2="34" stroke="#64748B" strokeWidth="1.6" />
                <line x1="0" y1="0" x2="30" y2="34" stroke="#64748B" strokeWidth="1.6" />
                <path d="M -54,34 Q 0,48 54,34 Z" fill="#1E293B" stroke="#10B981" strokeWidth="2" />
                {Array.from({ length: productCount }).map((_, idx) => (
                  <circle
                    key={idx}
                    cx={-26 + idx * (52 / Math.max(1, productCount - 1))}
                    cy={25 - (idx % 2) * 8}
                    r="6.5"
                    fill="#10B981"
                  />
                ))}
                <text x="0" y="56" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
                  [NH₃]
                </text>
              </g>
            </g>
          </g>
        </svg>
      </div>

      {/* Explicação da Perturbação Selecionada */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs sm:text-sm text-text-soft leading-relaxed">
        <span className="font-semibold" style={{ color: spec.accentSoft }}>
          {spec.label}:
        </span>{" "}
        {spec.explanation}
      </div>
    </section>
  );
}

/* ============================================================================
   4. PILHA DE DANIELL ANIMADA (Zn / Zn²⁺ || Cu²⁺ / Cu)
   ============================================================================ */

type DaniellInspectorKey = "geral" | "anodo" | "fio" | "ponte" | "catodo";

const DANIELL_INSPECTOR: Record<
  DaniellInspectorKey,
  {
    label: string;
    title: string;
    equation: string;
    detail: string;
    accentSoft: string;
  }
> = {
  geral: {
    label: "Visão Geral",
    title: "Reação Global Espontânea (ΔE° = +1,10 V)",
    equation: "Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)   |   Notação IUPAC: Zn(s) / Zn²⁺(aq) || Cu²⁺(aq) / Cu(s)",
    detail:
      "Lembre do mnemônico CRAO: Cátodo Reduz (ganha elétrons e engrossa), Ânodo Oxida (perde elétrons e corrói). A energia química vira corrente elétrica espontaneamente.",
    accentSoft: "#A7F3D0",
  },
  anodo: {
    label: "Ânodo (−) Zn",
    title: "Semicélula de Oxidação · Polo Negativo",
    equation: "Zn(s) → Zn²⁺(aq) + 2 e⁻   (E°red = −0,76 V)",
    detail:
      "O zinco tem menor potencial de redução, portanto oxida-se com facilidade. A placa de Zn perde massa (corrói) liberando cátions Zn²⁺ na solução e enviando elétrons pelo fio.",
    accentSoft: "#BAE6FD",
  },
  fio: {
    label: "Fio & Voltímetro",
    title: "Fluxo de Elétrons (e⁻) & Diferença de Potencial",
    equation: "ΔE° = E°(cátodo) − E°(ânodo) = (+0,34 V) − (−0,76 V) = +1,10 V",
    detail:
      "Os elétrons fluem sempre do Ânodo (−) para o Cátodo (+) pelo circuito externo. Como ΔE° > 0, o processo é espontâneo (pilha / célula galvânica).",
    accentSoft: "#FDE68A",
  },
  ponte: {
    label: "Ponte Salina (KCl)",
    title: "Equilíbrio de Cargas Elétricas nas Soluções",
    equation: "Cl⁻ migra → Ânodo (Zn²⁺)   |   K⁺ migra → Cátodo (SO₄²⁻)",
    detail:
      "Sem a ponte salina, o béquer do zinco ficaria carregado positivamente e o do cobre negativamente, interrompendo a pilha em frações de segundo! Os íons do KCl neutralizam esse desbalanço.",
    accentSoft: "#DDD6FE",
  },
  catodo: {
    label: "Cátodo (+) Cu",
    title: "Semicélula de Redução · Polo Positivo",
    equation: "Cu²⁺(aq) + 2 e⁻ → Cu(s)   (E°red = +0,34 V)",
    detail:
      "Os elétrons que chegam pelo fio reduzem os íons Cu²⁺ (que dão a cor azul à solução) a cobre metálico. A placa de Cu ganha massa (engrossa) e o azul da solução vai clareando.",
    accentSoft: "#FDE68A",
  },
};

export function DaniellCellInlineVisual({
  className,
}: InlineVisualProps): ReactNode {
  const uid = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [inspect, setInspect] = useState<DaniellInspectorKey>("geral");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  const effectivePlaying = isPlaying;
  const t = useAnimationClock(effectivePlaying);

  // Calcula posição (x, y) de um elétron ao longo do caminho retangular do fio externo:
  // (178, 170) -> (178, 48) -> (662, 48) -> (662, 170)
  const getElectronPos = (phase: number): { x: number; y: number } => {
    const p = ((phase % 1) + 1) % 1;
    const seg1 = 122; // subir
    const seg2 = 484; // cruzar o topo
    const seg3 = 122; // descer
    const total = seg1 + seg2 + seg3;
    const d = p * total;
    if (d <= seg1) return { x: 178, y: 170 - d };
    if (d <= seg1 + seg2) return { x: 178 + (d - seg1), y: 48 };
    return { x: 662, y: 48 + (d - seg1 - seg2) };
  };

  const electronPhases = [0, 0.16, 0.33, 0.5, 0.66, 0.83].map(
    (offset) => offset + (effectivePlaying ? t * 0.24 : 0.08),
  );

  // Íons na ponte salina (alinhados exatamente ao eixo central do tubo em U: y = 130):
  // Cl⁻ sai do topo central (404, 130) -> esquerda (286, 130) -> desce até (286, 246)
  const getClPos = (phase: number): { x: number; y: number } => {
    const p = ((phase % 1) + 1) % 1;
    if (p < 0.5) return { x: 404 - (p / 0.5) * 98, y: 130 };
    if (p < 0.62) {
      const a = ((p - 0.5) / 0.12) * (Math.PI / 2);
      return { x: 306 - Math.sin(a) * 20, y: 150 - Math.cos(a) * 20 };
    }
    return { x: 286, y: 150 + ((p - 0.62) / 0.38) * 96 };
  };

  // K⁺ sai do topo central (436, 130) -> direita (554, 130) -> desce até (554, 246)
  const getKPos = (phase: number): { x: number; y: number } => {
    const p = ((phase % 1) + 1) % 1;
    if (p < 0.5) return { x: 436 + (p / 0.5) * 98, y: 130 };
    if (p < 0.62) {
      const a = ((p - 0.5) / 0.12) * (Math.PI / 2);
      return { x: 534 + Math.sin(a) * 20, y: 150 - Math.cos(a) * 20 };
    }
    return { x: 554, y: 150 + ((p - 0.62) / 0.38) * 96 };
  };

  const clPhases = [0.1, 0.6].map((o) => o + (effectivePlaying ? t * 0.22 : 0.2));
  const kPhases = [0.25, 0.75].map((o) => o + (effectivePlaying ? t * 0.22 : 0.2));

  // Íons Zn2+ desprendendo-se da placa esquerda e Cu2+ depositando-se na placa direita
  const znDrift = effectivePlaying ? (t * 0.35) % 1 : 0.45;
  const cuDrift = effectivePlaying ? (t * 0.35) % 1 : 0.45;

  const isHighlighted = (zone: Exclude<DaniellInspectorKey, "geral">) =>
    inspect === "geral" || inspect === zone;

  const activeInfo = DANIELL_INSPECTOR[inspect];

  return (
    <section
      className={cn(
        "rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card my-6",
        className,
      )}
      aria-label="Ilustração Animada da Pilha de Daniell"
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-naturezas/30 bg-naturezas/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Eletroquímica · Célula Galvânica
          </div>
          <h3 className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-text">
            Pilha de Daniell: Zn / Zn²⁺ || Cu²⁺ / Cu
          </h3>
          <p className="mt-0.5 text-sm text-text-soft">
            Acompanhe o caminho dos <span className="text-[#FDE68A] font-semibold">elétrons (e⁻)</span> no fio, a corrosão do{" "}
            <span className="text-[#BAE6FD] font-semibold">Zn</span>, o depósito de{" "}
            <span className="text-[#F59E0B] font-semibold">Cu</span> e os íons na{" "}
            <span className="text-[#DDD6FE] font-semibold">ponte salina</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          aria-pressed={effectivePlaying}
          aria-label={effectivePlaying ? "Pausar animação" : "Reproduzir animação"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] transition hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {effectivePlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Pausar
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
              Animar
            </>
          )}
        </button>
      </div>

      {/* Abas Inspetoras de Componentes */}
      <div
        role="tablist"
        aria-label="Inspecionar partes da Pilha de Daniell"
        className="flex flex-wrap gap-2 mb-4"
      >
        {(Object.keys(DANIELL_INSPECTOR) as DaniellInspectorKey[]).map((key) => {
          const item = DANIELL_INSPECTOR[key];
          const selected = inspect === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setInspect(key)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-medium transition focus-visible:outline-none focus-visible:shadow-focus",
                selected
                  ? "border-naturezas/60 bg-naturezas/15 text-[#A7F3D0]"
                  : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Palco SVG da Pilha */}
      <div className="rounded-xl border border-line bg-[#0B0D12] p-2 sm:p-3 overflow-hidden">
        <svg
          viewBox="0 0 840 390"
          className="w-full h-auto block"
          role="img"
          aria-label="Diagrama animado da Pilha de Daniell mostrando o ânodo negativo de zinco sofrendo oxidação à esquerda, fluxo de elétrons pelo fio externo passando por um voltímetro marcando mais 1,10 volt, ponte salina de cloreto de potássio no centro com migração de cloreto para a esquerda e potássio para a direita, e cátodo positivo de cobre recebendo deposição metálica à direita."
        >
          <defs>
            <linearGradient id={`${uid}-zn-metal`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="55%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id={`${uid}-cu-metal`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id={`${uid}-zn-sol`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id={`${uid}-cu-sol`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0284C7" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#0369A1" stopOpacity="0.56" />
            </linearGradient>
          </defs>

          {/* CIRCUITO EXTERNO + VOLTÍMETRO */}
          <g opacity={isHighlighted("fio") ? 1 : 0.32}>
            {/* Fio condutor */}
            <path
              d="M 178,170 L 178,48 L 662,48 L 662,170"
              fill="none"
              stroke="#64748B"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M 178,170 L 178,48 L 662,48 L 662,170"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeDasharray="6 8"
              strokeDashoffset={effectivePlaying ? -t * 38 : 0}
              opacity="0.7"
            />

            {/* Direção dos elétrons */}
            <text x="278" y="34" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="700">
              Fluxo de elétrons (e⁻) →
            </text>
            <text x="562" y="34" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="700">
              → Chegam ao Cátodo
            </text>

            {/* Elétrons animados */}
            {electronPhases.map((ph, idx) => {
              const pos = getElectronPos(ph);
              // Esconde elétron exatamente atrás do visor do voltímetro
              const behindVoltmeter = pos.y < 60 && pos.x > 362 && pos.x < 478;
              if (behindVoltmeter) return null;
              return (
                <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
                  <circle r="9" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.4" />
                  <text y="3.5" textAnchor="middle" fill="#0B0D12" fontSize="9.5" fontWeight="900">
                    e⁻
                  </text>
                </g>
              );
            })}

            {/* Voltímetro Digital Central */}
            <g transform="translate(362, 16)">
              <rect
                width="116"
                height="62"
                rx="12"
                fill="#12151C"
                stroke={inspect === "fio" ? "#F59E0B" : "#3A4152"}
                strokeWidth={inspect === "fio" ? "2.4" : "1.8"}
              />
              <rect x="10" y="10" width="96" height="30" rx="6" fill="#07080C" stroke="#262B36" />
              <text x="58" y="31" textAnchor="middle" fill="#10B981" fontSize="17" fontWeight="800" fontFamily="monospace">
                +1,10 V
              </text>
              <text x="58" y="54" textAnchor="middle" fill="#A7AFBF" fontSize="9.5" fontWeight="700">
                VOLTÍMETRO (ddp)
              </text>
            </g>
          </g>

          {/* BÉQUER ESQUERDO: ÂNODO (−) ZINCO */}
          <g opacity={isHighlighted("anodo") ? 1 : 0.32}>
            {inspect === "anodo" && (
              <rect
                x="72"
                y="148"
                width="270"
                height="226"
                rx="16"
                fill="rgba(56,189,248,0.06)"
                stroke="#38BDF8"
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
            )}

            {/* Solução ZnSO4 */}
            <rect x="96" y="218" width="224" height="114" rx="8" fill={`url(#${uid}-zn-sol)`} />
            <line x1="96" y1="218" x2="320" y2="218" stroke="#38BDF8" strokeWidth="1.4" opacity="0.55" />

            {/* Parede de vidro do béquer */}
            <path
              d="M 92,188 L 92,328 Q 92,336 102,336 L 314,336 Q 324,336 324,328 L 324,188"
              fill="none"
              stroke="#64748B"
              strokeWidth="2.8"
            />

            {/* Placa de Zinco (com borda corroída na parte submersa) */}
            <path
              d="M 156,162 L 200,162 L 200,224 L 193,234 L 198,248 L 191,264 L 197,279 L 192,298 L 196,312 L 160,312 L 164,296 L 158,278 L 164,260 L 158,244 L 163,228 L 156,218 Z"
              fill={`url(#${uid}-zn-metal)`}
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            <text x="178" y="200" textAnchor="middle" fill="#0B0D12" fontSize="13.5" fontWeight="900">
              Zn
            </text>
            <text x="130" y="294" textAnchor="middle" fill="#FECACA" fontSize="9.5" fontWeight="700">
              Corrói
            </text>
            <text x="130" y="306" textAnchor="middle" fill="#FECACA" fontSize="9">
              (perde massa)
            </text>

            {/* Íons Zn²⁺ saindo da placa para a solução */}
            {[0, 0.5].map((off, i) => {
              const p = (znDrift + off) % 1;
              const x = 198 + p * 54;
              const y = 248 + i * 32 + Math.sin(p * Math.PI) * 6;
              return (
                <g key={i} transform={`translate(${x}, ${y})`} opacity={1 - p * 0.35}>
                  <circle r="13" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.5" />
                  <text y="3.5" textAnchor="middle" fill="#E0F2FE" fontSize="9.5" fontWeight="800">
                    Zn²⁺
                  </text>
                </g>
              );
            })}

            {/* Rótulos Ânodo */}
            <rect x="92" y="346" width="232" height="32" rx="8" fill="#12151C" stroke="#262B36" />
            <text x="208" y="360" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="800">
              ÂNODO (−) · Oxidação · Zn → Zn²⁺ + 2e⁻
            </text>
            <text x="208" y="373" textAnchor="middle" fill="#8A93A6" fontSize="9.5">
              Solução ZnSO₄(aq) · E°red = −0,76 V
            </text>
          </g>

          {/* BÉQUER DIREITO: CÁTODO (+) COBRE */}
          <g opacity={isHighlighted("catodo") ? 1 : 0.32}>
            {inspect === "catodo" && (
              <rect
                x="498"
                y="148"
                width="270"
                height="226"
                rx="16"
                fill="rgba(245,158,11,0.06)"
                stroke="#F59E0B"
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
            )}

            {/* Solução azul de CuSO4 */}
            <rect x="520" y="218" width="224" height="114" rx="8" fill={`url(#${uid}-cu-sol)`} />
            <line x1="520" y1="218" x2="744" y2="218" stroke="#38BDF8" strokeWidth="1.6" opacity="0.7" />

            {/* Parede de vidro do béquer */}
            <path
              d="M 516,188 L 516,328 Q 516,336 526,336 L 738,336 Q 748,336 748,328 L 748,188"
              fill="none"
              stroke="#64748B"
              strokeWidth="2.8"
            />

            {/* Placa de Cobre + camada espessa de cobre depositado */}
            <rect
              x="640"
              y="162"
              width="44"
              height="150"
              rx="4"
              fill={`url(#${uid}-cu-metal)`}
              stroke="#FDE68A"
              strokeWidth="1.5"
            />
            {/* Depósito rugoso crescendo na parte submersa */}
            <path
              d="M 634,224 Q 630,248 634,274 Q 630,296 636,315 L 688,315 Q 694,296 690,274 Q 694,248 690,224 Z"
              fill="rgba(245,158,11,0.38)"
              stroke="#F59E0B"
              strokeWidth="1.8"
            />
            <text x="662" y="200" textAnchor="middle" fill="#0B0D12" fontSize="13.5" fontWeight="900">
              Cu
            </text>
            <text x="716" y="294" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="700">
              Engrossa
            </text>
            <text x="716" y="306" textAnchor="middle" fill="#A7F3D0" fontSize="9">
              (ganha massa)
            </text>

            {/* Íons Cu²⁺ migrando da solução e se depositando no eletrodo */}
            {[0, 0.5].map((off, i) => {
              const p = (cuDrift + off) % 1;
              const x = 576 + p * 54;
              const y = 248 + i * 32 - Math.sin(p * Math.PI) * 5;
              return (
                <g key={i} transform={`translate(${x}, ${y})`} opacity={1 - p * 0.2}>
                  <circle r="13" fill="#0369A1" stroke="#7DD3FC" strokeWidth="1.5" />
                  <text y="3.5" textAnchor="middle" fill="#F0F9FF" fontSize="9.5" fontWeight="800">
                    Cu²⁺
                  </text>
                </g>
              );
            })}

            {/* Rótulos Cátodo */}
            <rect x="516" y="346" width="232" height="32" rx="8" fill="#12151C" stroke="#262B36" />
            <text x="632" y="360" textAnchor="middle" fill="#FDE68A" fontSize="11.5" fontWeight="800">
              CÁTODO (+) · Redução · Cu²⁺ + 2e⁻ → Cu
            </text>
            <text x="632" y="373" textAnchor="middle" fill="#8A93A6" fontSize="9.5">
              Solução CuSO₄(aq) azul · E°red = +0,34 V
            </text>
          </g>

          {/* PONTE SALINA CENTRAL (KCl) */}
          <g opacity={isHighlighted("ponte") ? 1 : 0.32}>
            {/* Tubo em U invertido */}
            <path
              d="M 286,262 L 286,156 Q 286,130 312,130 L 528,130 Q 554,130 554,156 L 554,262"
              fill="none"
              stroke={inspect === "ponte" ? "#A78BFA" : "#475569"}
              strokeWidth="34"
              strokeLinecap="round"
            />
            <path
              d="M 286,262 L 286,156 Q 286,130 312,130 L 528,130 Q 554,130 554,156 L 554,262"
              fill="none"
              stroke="#1E232E"
              strokeWidth="26"
              strokeLinecap="round"
            />

            {/* Tampões de algodão nas pontas */}
            <rect x="273" y="254" width="26" height="12" rx="4" fill="#CBD5E1" opacity="0.7" />
            <rect x="541" y="254" width="26" height="12" rx="4" fill="#CBD5E1" opacity="0.7" />

            {/* Etiqueta Ponte Salina */}
            <rect x="348" y="96" width="144" height="24" rx="12" fill="#171B24" stroke="#A78BFA" />
            <text x="420" y="112" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="800">
              PONTE SALINA (KCl)
            </text>

            {/* Setinhas de direção dos íons */}
            <text x="348" y="176" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
              ← Ânions Cl⁻
            </text>
            <text x="492" y="176" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
              Cátions K⁺ →
            </text>

            {/* Cl⁻ migrando para a esquerda (ânodo) */}
            {clPhases.map((ph, idx) => {
              const pos = getClPos(ph);
              return (
                <g key={`cl-${idx}`} transform={`translate(${pos.x}, ${pos.y})`}>
                  <circle r="11" fill="#064E3B" stroke="#34D399" strokeWidth="1.5" />
                  <text y="3.5" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="800">
                    Cl⁻
                  </text>
                </g>
              );
            })}

            {/* K⁺ migrando para a direita (cátodo) */}
            {kPhases.map((ph, idx) => {
              const pos = getKPos(ph);
              return (
                <g key={`k-${idx}`} transform={`translate(${pos.x}, ${pos.y})`}>
                  <circle r="11" fill="#2E1065" stroke="#A78BFA" strokeWidth="1.5" />
                  <text y="3.5" textAnchor="middle" fill="#DDD6FE" fontSize="9.5" fontWeight="800">
                    K⁺
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Cartão Inspetor Inferior */}
      <div className="mt-3 rounded-xl border border-line bg-surface-2 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold" style={{ color: activeInfo.accentSoft }}>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {activeInfo.title}
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-bg/80 border border-line px-2 py-0.5 font-mono text-[11px] text-text-soft">
            <ArrowRightLeft className="h-3 w-3 text-[#A7F3D0]" aria-hidden="true" />
            {activeInfo.equation}
          </span>
        </div>
        <p className="mt-1.5 text-xs sm:text-sm text-text-soft leading-relaxed">
          {activeInfo.detail}
        </p>
      </div>
    </section>
  );
}
