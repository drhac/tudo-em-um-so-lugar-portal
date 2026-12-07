"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Pause, Play, Zap } from "lucide-react";

export type PhysStructId =
  | "energia"
  | "colisoes"
  | "hidrostatica"
  | "gravitacao"
  | "calor"
  | "eletrostatica"
  | "magnetismo"
  | "luz-prisma";

type PhysSpec = {
  tag: string;
  title: string;
  subtitle: string;
  parts: Array<{ label: string; detail: string }>;
};

const PHYS_SPECS: Record<PhysStructId, PhysSpec> = {
  energia: {
    tag: "Mecânica · Conservação de Energia",
    title: "Montanha-Russa: Conversão Contínua Ep ↔ Ec (Em = Constante)",
    subtitle: "Sem atrito, toda energia potencial gravitacional (m·g·h) perdida na descida transforma-se integralmente em energia cinética (m·v²/2).",
    parts: [
      { label: "Topo (Ep máxima · Ec mínima)", detail: "Maior altura h implica máxima energia potencial gravitacional e menor velocidade." },
      { label: "Vale (Ec máxima · Ep mínima)", detail: "No ponto mais baixo, a velocidade atinge o pico porque toda Ep virou Ec." },
      { label: "Atrito / Sistemas dissipativos", detail: "Quando há atrito, parte da energia mecânica converte-se em calor (Em final < Em inicial)." },
    ],
  },
  colisoes: {
    tag: "Mecânica · Quantidade de Movimento",
    title: "Colisões 1D: Elástica (e = 1) × Inelástica (e = 0)",
    subtitle: "Em sistemas isolados, a quantidade de movimento total (Q = m·v) sempre se conserva — mas a energia cinética só se conserva na colisão elástica!",
    parts: [
      { label: "Colisão Elástica (e = 1)", detail: "Conserva Q total E energia cinética total (bolas de bilhar ideais: trocam velocidade sem deformar)." },
      { label: "Colisão Inelástica (e = 0)", detail: "Conserva Q total, mas os corpos seguem grudados após o choque com máxima perda de Ec em calor/som." },
      { label: "Teorema do Impulso (I = F·Δt = ΔQ)", detail: "Airbags e para-choques aumentam o tempo Δt do impacto para reduzir drasticamente a força média F." },
    ],
  },
  hidrostatica: {
    tag: "Estática & Hidrostática · Fluidos",
    title: "Prensa Hidráulica de Pascal (F₁/A₁ = F₂/A₂) & Empuxo de Arquimedes",
    subtitle: "A pressão aplicada a um fluido incompressível transmite-se integralmente; um corpo imerso recebe empuxo igual ao peso do fluido deslocado.",
    parts: [
      { label: "Princípio de Pascal", detail: "Força pequena no êmbolo estreito (A₁) gera força multiplicada no êmbolo largo (A₂), mantendo o trabalho igual." },
      { label: "Empuxo (E = ρ·V_sub·g)", detail: "Se ρ_corpo < ρ_líquido o corpo flutua (E = P); se ρ_corpo > ρ_líquido ele afunda." },
      { label: "Pressão Hidrostática (Stevin)", detail: "p = p_atm + ρ·g·h: depende apenas da profundidade e da densidade do líquido, não do formato do recipiente." },
    ],
  },
  gravitacao: {
    tag: "Gravitação Universal · Leis de Kepler",
    title: "Órbita Elíptica e 2ª Lei de Kepler (Lei das Áreas)",
    subtitle: "O segmento Sol-planeta varre áreas iguais em tempos iguais: velocidade máxima no periélio (mais perto) e mínima no afélio.",
    parts: [
      { label: "1ª Lei (Órbitas Elípticas)", detail: "Planetas descrevem elipses com o Sol ocupando um dos focos." },
      { label: "2ª Lei (Áreas Iguais)", detail: "No periélio a atração gravitacional é maior e o planeta acelera; no afélio desacelera." },
      { label: "3ª Lei (T² / R³ = constante)", detail: "Quanto maior o raio médio da órbita, mais longo é o período de translação." },
    ],
  },
  calor: {
    tag: "Termologia · Propagação de Calor",
    title: "Condução, Convecção e Irradiação Térmica",
    subtitle: "Calor flui espontaneamente do corpo mais quente para o mais frio por três mecanismos físicos distintos.",
    parts: [
      { label: "Condução (Sólidos / Metais)", detail: "Agitação térmica transmitida molécula a molécula sem transporte de matéria (não ocorre no vácuo)." },
      { label: "Convecção (Fluidos: ar e água)", detail: "Fluido quente menos denso sobe e fluido frio mais denso desce (ex.: brisas marítimas, geladeira, ar-condicionado)." },
      { label: "Irradiação (Ondas Infravermelhas)", detail: "Único processo que se propaga no vácuo (calor do Sol à Terra; garrafa térmica espelhada reduz irradiação)." },
    ],
  },
  eletrostatica: {
    tag: "Eletricidade · Campo Elétrico & Coulomb",
    title: "Linhas de Campo Elétrico (Carga + de Afastamento · Carga − de Aproximação)",
    subtitle: "A força eletrostática varia com o inverso do quadrado da distância (F = k·|q₁q₂|/d²).",
    parts: [
      { label: "Linhas de força (+ → −)", detail: "Saem das cargas positivas e entram nas negativas; nunca se cruzam e são mais densas onde o campo E é mais intenso." },
      { label: "Dipolo elétrico", detail: "Cargas de sinais opostos atraem-se; cargas de mesmo sinal repelem-se." },
      { label: "Blindagem eletrostática", detail: "No interior de um condutor em equilíbrio (Gaiola de Faraday), o campo elétrico é nulo." },
    ],
  },
  magnetismo: {
    tag: "Eletromagnetismo · Campo & Força",
    title: "Campo Magnético (N → S) e Regra da Mão Direita",
    subtitle: "Não existem monopolos magnéticos: ao quebrar um ímã obtêm-se sempre dois novos ímãs; correntes elétricas geram campos magnéticos circulares.",
    parts: [
      { label: "Linhas fechadas (N → S externo)", detail: "Externamente saem do polo Norte e entram no Sul; internamente fecham-se de S para N." },
      { label: "Experimento de Oersted", detail: "Corrente elétrica em fio retilíneo gera campo magnético circular (polegar na corrente I, dedos indicam B)." },
      { label: "Força Magnética (F = q·v·B·senθ)", detail: "Atua perpendicularmente à velocidade, desviando partículas carregadas sem alterar o módulo da velocidade." },
    ],
  },
  "luz-prisma": {
    tag: "Óptica Física · Refração & Dispersão",
    title: "Lei de Snell-Descartes e Dispersão da Luz Branca no Prisma",
    subtitle: "Ao mudar de meio óptico (n₁ → n₂), a velocidade e o comprimento de onda mudam mantendo a frequência constante — cada cor refrata em um ângulo!",
    parts: [
      { label: "Lei de Snell (n₁·senθ₁ = n₂·senθ₂)", detail: "Ao passar para meio mais refringente (ar → vidro), o raio aproxima-se da normal e a velocidade diminui." },
      { label: "Dispersão no Prisma", detail: "Luz violeta tem maior índice de refração (desvia mais) que a luz vermelha (desvia menos)." },
      { label: "Reflexão Interna Total", detail: "Base da fibra óptica: ocorre quando a luz tenta sair de meio mais refringente acima do ângulo limite." },
    ],
  },
};

export function PhysicsCompleteVisual({
  kind,
  className = "",
}: {
  kind: PhysStructId;
  className?: string;
}): ReactNode {
  const [playing, setPlaying] = useState(false); // Sempre pausado por padrão!
  const [tick, setTick] = useState(0);
  const [partIdx, setPartIdx] = useState(0);
  const [collisionType, setCollisionType] = useState<"elastica" | "inelastica">("elastica");

  useEffect(() => {
    if (!playing) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => setTick((t) => (t + 1) % 120), 55);
    return () => window.clearInterval(id);
  }, [playing]);

  const spec = PHYS_SPECS[kind];
  const current = spec.parts[partIdx] ?? spec.parts[0];
  const p = (tick % 48) / 48;

  const renderSvg = (): ReactNode => {
    if (kind === "energia") {
      // Carrinho percorrendo curva senoidal de montanha-russa com barras Ep / Ec ao vivo
      const x = 44 + p * 308;
      const u = p; // 0..1
      const y = 114 - Math.cos(u * Math.PI * 2) * 44; // 70 (alto) até 158 (baixo)
      const epNorm = (158 - y) / 88; // 0..1
      const ecNorm = 1 - epNorm;
      return (
        <svg viewBox="0 0 460 215" className="h-auto w-full" role="img" aria-label="Conservação de Energia Mecânica na Montanha-Russa">
          <rect width="460" height="215" rx="14" fill="#0b1220" />
          <text x="230" y="24" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontWeight="700">
            Conservação de Energia Mecânica: Em = Ep + Ec = Constante
          </text>
          {/* Trilho */}
          <path d="M44 70 C105 70 135 158 198 158 C261 158 291 70 352 70" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
          <line x1="36" y1="172" x2="364" y2="172" stroke="#334155" strokeWidth="2" />
          {/* Carrinho */}
          <circle cx={x} cy={y - 7} r="9" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
          {/* Medidores ao vivo de Ep e Ec à direita */}
          <rect x="380" y="52" width="24" height="120" rx="5" fill="#1e293b" stroke="#475569" />
          <rect x="382" y={52 + (1 - epNorm) * 118} width="20" height={Math.max(4, epNorm * 118)} rx="4" fill="#a78bfa" />
          <text x="392" y="188" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="700">Ep</text>

          <rect x="414" y="52" width="24" height="120" rx="5" fill="#1e293b" stroke="#475569" />
          <rect x="416" y={52 + (1 - ecNorm) * 118} width="20" height={Math.max(4, ecNorm * 118)} rx="4" fill="#34d399" />
          <text x="426" y="188" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">Ec</text>

          <text x="198" y="196" textAnchor="middle" fill="#94a3b8" fontSize="10">
            No vale: Ec máxima ({Math.round(ecNorm * 100)}%) · No topo: Ep máxima ({Math.round(epNorm * 100)}%)
          </text>
        </svg>
      );
    }

    if (kind === "colisoes") {
      // Antes da colisão (p < 0.45): esfera A avança até B em x=230
      // Depois (p >= 0.45): elástica -> A para, B sai; inelástica -> A+B seguem juntas com metade da v
      const hitP = 0.45;
      let ax = 82;
      let bx = 230;
      if (p < hitP) {
        ax = 82 + (p / hitP) * 118;
      } else {
        const after = (p - hitP) / (1 - hitP);
        if (collisionType === "elastica") {
          ax = 200;
          bx = 230 + after * 145;
        } else {
          ax = 200 + after * 76;
          bx = 230 + after * 76;
        }
      }
      return (
        <svg viewBox="0 0 460 210" className="h-auto w-full" role="img" aria-label={`Colisão ${collisionType} animada`}>
          <rect width="460" height="210" rx="14" fill="#0b1220" />
          <text x="230" y="26" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontWeight="700">
            {collisionType === "elastica"
              ? "Colisão ELÁSTICA (e = 1) · Conserva Q e Energia Cinética (Ec)"
              : "Colisão INELÁSTICA (e = 0) · Conserva Q, corpos seguem juntos"}
          </text>
          <line x1="40" y1="140" x2="420" y2="140" stroke="#475569" strokeWidth="3" />
          <circle cx={ax} cy="124" r="15" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2.2" />
          <text x={ax} y="128" textAnchor="middle" fill="#0b1220" fontSize="11" fontWeight="800">A</text>
          <circle cx={bx} cy="124" r="15" fill="#f59e0b" stroke="#fde68a" strokeWidth="2.2" />
          <text x={bx} y="128" textAnchor="middle" fill="#0b1220" fontSize="11" fontWeight="800">B</text>
          <text x="230" y="176" textAnchor="middle" fill="#a7f3d0" fontSize="10.5">
            Q_antes = m·v = Q_depois · {collisionType === "elastica" ? "Transferência total de energia (Ec preservada)" : "Velocidade final = v/2 (50% da Ec vira calor/deformação)"}
          </text>
        </svg>
      );
    }

    if (kind === "hidrostatica") {
      const push = Math.sin(p * Math.PI * 2) * 14;
      const lift = push * 0.35; // Área maior sobe menos, multiplicando a força!
      return (
        <svg viewBox="0 0 460 215" className="h-auto w-full" role="img" aria-label="Prensa Hidráulica de Pascal animada">
          <rect width="460" height="215" rx="14" fill="#0b1220" />
          <text x="230" y="24" textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontWeight="700">
            Prensa Hidráulica (Pascal): Δp₁ = Δp₂ → F₁ / A₁ = F₂ / A₂
          </text>
          {/* Vaso comunicante em U */}
          <path d="M96 64 L96 178 L364 178 L364 64 L268 64 L268 142 L138 142 L138 64 Z" fill="#0284c7" fillOpacity="0.34" stroke="#38bdf8" strokeWidth="2.4" />
          {/* Êmbolo pequeno (esquerda) */}
          <rect x="98" y={78 + push} width="38" height="12" rx="3" fill="#fbbf24" />
          <line x1="117" y1={52 + push} x2="117" y2={78 + push} stroke="#fde047" strokeWidth="3.5" />
          <text x="117" y="46" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="700">F₁ (menor)</text>
          {/* Êmbolo grande (direita) */}
          <rect x="270" y={84 - lift} width="92" height="14" rx="3" fill="#34d399" />
          <rect x="292" y={54 - lift} width="48" height="30" rx="6" fill="#8b5cf6" fillOpacity="0.55" stroke="#c4b5fd" strokeWidth="2" />
          <text x="316" y={73 - lift} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">F₂ ↑</text>
          <text x="117" y="198" textAnchor="middle" fill="#94a3b8" fontSize="10">Área A₁ (estreita)</text>
          <text x="316" y="198" textAnchor="middle" fill="#94a3b8" fontSize="10">Área A₂ = 3·A₁ → F₂ = 3·F₁</text>
        </svg>
      );
    }

    if (kind === "luz-prisma") {
      const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#38bdf8", "#8b5cf6"];
      return (
        <svg viewBox="0 0 460 215" className="h-auto w-full" role="img" aria-label="Dispersão da luz branca no prisma">
          <rect width="460" height="215" rx="14" fill="#0b1220" />
          <text x="230" y="24" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="700">
            Refração (Lei de Snell) e Dispersão Cromática no Prisma
          </text>
          {/* Raio branco incidente */}
          <line x1="36" y1="138" x2="188" y2="108" stroke="#ffffff" strokeWidth="4.5" />
          <circle cx={36 + p * 152} cy={138 - p * 30} r="4.5" fill="#fef08a" />
          {/* Prisma de vidro */}
          <polygon points="230,42 152,174 308,174" fill="#38bdf8" fillOpacity="0.16" stroke="#bae6fd" strokeWidth="2.4" />
          {/* Feixes dispersos (Vermelho desvia menos, Violeta desvia mais) */}
          {colors.map((col, idx) => {
            const yOut = 104 + idx * 14;
            const xExit = 266 + idx * 3.5;
            const yExit = 108 + idx * 6.5;
            return (
              <g key={col}>
                <line x1="188" y1="108" x2={xExit} y2={yExit} stroke={col} strokeWidth="2.2" opacity="0.85" />
                <line x1={xExit} y1={yExit} x2="424" y2={yOut} stroke={col} strokeWidth="2.8" />
              </g>
            );
          })}
          <text x="92" y="106" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="600">Luz branca</text>
          <text x="394" y="96" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontWeight="700">Vermelho (menor n)</text>
          <text x="394" y="190" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="700">Violeta (maior n)</text>
        </svg>
      );
    }

    // Visual estrutural interativo em blocos para Gravitação, Calor, Eletrostática e Magnetismo
    const cols = ["#38bdf8", "#fbbf24", "#34d399"];
    const boxW = Math.floor(404 / spec.parts.length) - 10;
    return (
      <svg viewBox="0 0 460 200" className="h-auto w-full" role="img" aria-label={spec.title}>
        <rect width="460" height="200" rx="14" fill="#0b1220" />
        <text x="230" y="28" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontWeight="700">
          {spec.title.slice(0, 62)}
        </text>
        {spec.parts.map((pt, idx) => {
          const x = 28 + idx * (boxW + 14);
          const col = cols[idx % cols.length];
          const sel = idx === partIdx;
          const dy = playing ? Math.sin(p * Math.PI * 2 + idx * 1.2) * 4 : 0;
          return (
            <g key={pt.label} transform={`translate(0, ${dy})`} onClick={() => setPartIdx(idx)} style={{ cursor: "pointer" }}>
              <rect x={x} y="54" width={boxW} height="96" rx="12" fill={col} fillOpacity={sel ? 0.25 : 0.12} stroke={col} strokeWidth={sel ? 2.5 : 1.5} />
              <circle cx={x + boxW / 2} cy="78" r="13" fill={col} fillOpacity="0.3" stroke={col} strokeWidth="1.6" />
              <text x={x + boxW / 2} y="82" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700">{idx + 1}</text>
              <text x={x + boxW / 2} y="112" textAnchor="middle" fill="#f8fafc" fontSize="9.8" fontWeight="700">{pt.label.slice(0, 19)}</text>
              {pt.label.length > 19 ? (
                <text x={x + boxW / 2} y="126" textAnchor="middle" fill="#cbd5e1" fontSize="8.8">{pt.label.slice(19, 38)}</text>
              ) : null}
            </g>
          );
        })}
        <text x="230" y="178" textAnchor="middle" fill="#94a3b8" fontSize="10">Clique em cada bloco para revisar o princípio físico</text>
      </svg>
    );
  };

  return (
    <figure className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border border-line-strong/80 bg-[#0b1220] p-4 shadow-card sm:p-5 ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bae6fd]">
            <Zap size={13} aria-hidden="true" />
            {spec.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{spec.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{spec.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-3 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {playing ? "Pausar" : "Animar"}
        </button>
      </div>

      {kind === "colisoes" ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ["elastica", "Elástica (e = 1)"],
              ["inelastica", "Inelástica (e = 0)"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setCollisionType(m)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                collisionType === m ? "border-sky-400/60 bg-sky-500/20 text-sky-100" : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {renderSvg()}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {spec.parts.map((pt, idx) => (
          <button
            key={pt.label}
            type="button"
            onClick={() => setPartIdx(idx)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              idx === partIdx
                ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {pt.label}
          </button>
        ))}
      </div>

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-sky-300">{current.label}:</strong> {current.detail}
      </figcaption>
    </figure>
  );
}
