"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Dna, Microscope, Pause, Play } from "lucide-react";

type BiologyVisualProps = {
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
   1. CÉLULAS E ORGANELAS: CÉLULA INTERATIVA CLICÁVEL
   ============================================================================ */

type CellType = "animal" | "vegetal" | "procarionte";

type OrganelleId =
  | "nucleo"
  | "nucleoide"
  | "mitocondria"
  | "cloroplasto"
  | "reticulo"
  | "golgi"
  | "ribossomos"
  | "lisossomo"
  | "vacuolo"
  | "parede"
  | "membrana";

type OrganelleInfo = {
  id: OrganelleId;
  name: string;
  presentIn: CellType[];
  membrane: string;
  ownDna: string;
  functionText: string;
  trap: string;
};

const ORGANELLES: Record<OrganelleId, OrganelleInfo> = {
  nucleo: {
    id: "nucleo",
    name: "Núcleo Celular",
    presentIn: ["animal", "vegetal"],
    membrane: "Dupla membrana (carioteca com poros nucleares)",
    ownDna: "Sim — abriga o genoma nuclear linear (cromatina)",
    functionText:
      "Comanda o metabolismo celular, protege o DNA e realiza replicação e transcrição de RNA (nucléolo produz subunidades ribossômicas).",
    trap: "Hemácias de mamíferos adultos são anucleadas (perdem o núcleo na maturação), mas continuam sendo células eucariontes!",
  },
  nucleoide: {
    id: "nucleoide",
    name: "Nucleoide (DNA circular)",
    presentIn: ["procarionte"],
    membrane: "Sem membrana envoltória (disperso no citoplasma)",
    ownDna: "Sim — cromossomo único, circular e sem histonas",
    functionText:
      "Região do citoplasma bacteriano onde concentra-se o DNA principal; pode coexistir com plasmídeos extracromossômicos.",
    trap: "Procariontes NÃO têm núcleo nem carioteca, mas têm material genético (DNA) e fazem transcrição e tradução simultâneas!",
  },
  mitocondria: {
    id: "mitocondria",
    name: "Mitocôndria",
    presentIn: ["animal", "vegetal"],
    membrane: "Dupla membrana (externa lisa, interna em cristas)",
    ownDna: "Sim — DNA circular próprio + ribossomos 70S (Teoria Endossimbiótica)",
    functionText:
      "Sede da respiração celular aeróbia (Ciclo de Krebs na matriz e Cadeia Respiratória nas cristas), gerando a maior parte do ATP celular.",
    trap: "Células vegetais TAMBÉM possuem mitocôndrias! Elas fazem fotossíntese nos cloroplastos e respiração celular nas mitocôndrias.",
  },
  cloroplasto: {
    id: "cloroplasto",
    name: "Cloroplasto",
    presentIn: ["vegetal"],
    membrane: "Dupla membrana (contém tilacoides/grana e estroma)",
    ownDna: "Sim — DNA circular próprio + ribossomos 70S (Teoria Endossimbiótica)",
    functionText:
      "Realiza a fotossíntese: etapa fotoquímica nos tilacoides (clorofila) e Ciclo de Calvin (fixação de CO₂) no estroma.",
    trap: "Raízes subterrâneas de plantas são vegetais, porém não têm cloroplastos ativos (têm leucoplastos/amiloplastos para reservar amido).",
  },
  reticulo: {
    id: "reticulo",
    name: "Retículo Endoplasmático (RER & REL)",
    presentIn: ["animal", "vegetal"],
    membrane: "Membrana simples contínua à carioteca",
    ownDna: "Não",
    functionText:
      "RER (com ribossomos) sintetiza proteínas de exportação/membrana; REL sintetiza lipídios (esteroides), armazena Ca²⁺ e desintoxica (álcool/fármacos no fígado).",
    trap: "A síntese de hormônios esteroides (testosterona, estrogênio) ocorre no REL, não no RER — pois são lipídios, não proteínas!",
  },
  golgi: {
    id: "golgi",
    name: "Complexo de Golgi",
    presentIn: ["animal", "vegetal"],
    membrane: "Membrana simples (pilhas de cisternas / dictiossomos)",
    ownDna: "Não",
    functionText:
      "Modifica (glicosilação), empacota e endereça proteínas/lipídios em vesículas; origina lisossomos, acrossomo do espermatozoide e lamela média vegetal.",
    trap: "O Golgi NÃO produz proteínas do zero — ele apenas modifica, empacota e secreta o que veio do Retículo Endoplasmático.",
  },
  ribossomos: {
    id: "ribossomos",
    name: "Ribossomos",
    presentIn: ["animal", "vegetal", "procarionte"],
    membrane: "Não membranosa (rRNA + proteínas)",
    ownDna: "Não (formados por RNA ribossômico + proteínas)",
    functionText:
      "Realizam a síntese proteica (tradução do mRNA em cadeias polipeptídicas). Presentes em TODOS os seres vivos celulares.",
    trap: "É a ÚNICA organela presente em procariontes (70S) e eucariontes (80S no citosol; 70S em mitocôndrias e cloroplastos).",
  },
  lisossomo: {
    id: "lisossomo",
    name: "Lisossomo",
    presentIn: ["animal"],
    membrane: "Membrana simples (meio interno ácido pH ≈ 5)",
    ownDna: "Não",
    functionText:
      "Digestão intracelular de partículas fagocitadas (heterofagia), reciclagem de organelas velhas (autofagia) e apoptose (autólise, ex. regressão da cauda do girino).",
    trap: "Suas enzimas hidrolíticas só funcionam bem em pH ácido; se romper um único lisossomo, o pH neutro do citosol impede destruição imediata.",
  },
  vacuolo: {
    id: "vacuolo",
    name: "Vacúolo Central (Suco Celular)",
    presentIn: ["vegetal"],
    membrane: "Membrana simples (tonoplasto)",
    ownDna: "Não",
    functionText:
      "Regula a pressão de turgor (osmose), armazena água, íons, pigmentos (antocianinas) e atua na digestão intracelular vegetal.",
    trap: "Na célula vegetal, o vacúolo desempenha papel digestivo análogo ao dos lisossomos animais e sustenta a planta herbácea por turgescência.",
  },
  parede: {
    id: "parede",
    name: "Parede Celular",
    presentIn: ["vegetal", "procarionte"],
    membrane: "Envoltório rígido externo à membrana plasmática",
    ownDna: "Não",
    functionText:
      "Confere forma, suporte mecânico e proteção contra lise osmótica em meio hipotônico. Celulose em vegetais; peptidoglicano em bactérias (quitina em fungos).",
    trap: "A parede celular é totalmente permeável (não seleciona solutos): quem faz a permeabilidade seletiva é a membrana plasmática!",
  },
  membrana: {
    id: "membrana",
    name: "Membrana Plasmática",
    presentIn: ["animal", "vegetal", "procarionte"],
    membrane: "Bicamada fosfolipídica (Modelo Mosaico Fluido)",
    ownDna: "Não",
    functionText:
      "Delimita a célula e controla a entrada/saída de substâncias (permeabilidade seletiva: difusão, osmose, transporte ativo e endocitose).",
    trap: "Colesterol regula a fluidez da membrana em células ANIMAIS; vegetais usam fitoesteróis e bactérias geralmente não possuem colesterol.",
  },
};

function CellExplorerLab({ className }: { className: string }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const [cellType, setCellType] = useState<CellType>("animal");
  const [selectedId, setSelectedId] = useState<OrganelleId>("mitocondria");

  const availableOrganelles = (Object.values(ORGANELLES) as OrganelleInfo[]).filter((org) =>
    org.presentIn.includes(cellType)
  );

  const activeOrganelle =
    ORGANELLES[selectedId]?.presentIn.includes(cellType)
      ? ORGANELLES[selectedId]
      : availableOrganelles[0];

  const handleCellTypeChange = (next: CellType) => {
    setCellType(next);
    if (!ORGANELLES[selectedId]?.presentIn.includes(next)) {
      setSelectedId(next === "procarionte" ? "nucleoide" : next === "vegetal" ? "cloroplasto" : "mitocondria");
    }
  };

  const isSel = (id: OrganelleId) => activeOrganelle.id === id;

  const interactiveProps = (id: OrganelleId, label: string) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `Inspecionar ${label}`,
    onClick: () => setSelectedId(id),
    onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setSelectedId(id);
      }
    },
    className: "cursor-pointer transition-opacity focus:outline-none",
  });

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Célula Interativa Clicável"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
            <Microscope size={14} aria-hidden="true" />
            Citologia Interativa
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Clique em uma organela para inspecionar sua estrutura e função
          </h3>
        </div>

        <div role="tablist" aria-label="Tipo de célula" className="inline-flex rounded-xl border border-line bg-surface-2 p-1">
          {(
            [
              ["animal", "Animal"],
              ["vegetal", "Vegetal"],
              ["procarionte", "Procarionte"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={cellType === key}
              onClick={() => handleCellTypeChange(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                cellType === key
                  ? "bg-naturezas/20 text-[#A7F3D0] ring-1 ring-naturezas/45"
                  : "text-text-muted hover:text-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)]">
        <div className="space-y-3">
          <svg
            viewBox="0 0 440 310"
            className="h-auto w-full rounded-xl border border-line bg-deep"
            role="img"
            aria-label={`Diagrama interativo de célula ${cellType}`}
          >
            <defs>
              <radialGradient id={`${uid}-cyto`} cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#172030" />
                <stop offset="100%" stopColor="#0D121B" />
              </radialGradient>
            </defs>

            {/* ANIMAL CELL */}
            {cellType === "animal" && (
              <g>
                {/* Plasma Membrane */}
                <g {...interactiveProps("membrana", "Membrana Plasmática")}>
                  <ellipse
                    cx="220"
                    cy="155"
                    rx="182"
                    ry="130"
                    fill={`url(#${uid}-cyto)`}
                    stroke={isSel("membrana") ? "#FDE68A" : "#38BDF8"}
                    strokeWidth={isSel("membrana") ? 4.5 : 2.5}
                  />
                </g>

                {/* Nucleus */}
                <g {...interactiveProps("nucleo", "Núcleo Celular")}>
                  <circle
                    cx="188"
                    cy="148"
                    r="48"
                    fill="rgba(139,92,246,0.28)"
                    stroke={isSel("nucleo") ? "#FDE68A" : "#A78BFA"}
                    strokeWidth={isSel("nucleo") ? 3.5 : 2}
                  />
                  <circle cx="195" cy="142" r="15" fill="rgba(196,181,253,0.45)" />
                  <text x="188" y="182" textAnchor="middle" fill="#DDD6FE" fontSize="10" fontWeight="700">
                    Núcleo
                  </text>
                </g>

                {/* Endoplasmic Reticulum wrapping nucleus */}
                <g {...interactiveProps("reticulo", "Retículo Endoplasmático")}>
                  <path
                    d="M 134 114 Q 112 148 134 184 M 122 104 Q 95 148 122 194 M 148 94 Q 190 78 232 96"
                    fill="none"
                    stroke={isSel("reticulo") ? "#FDE68A" : "#38BDF8"}
                    strokeWidth={isSel("reticulo") ? 5 : 3.2}
                    strokeLinecap="round"
                  />
                  <text x="108" y="212" textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontWeight="700">
                    Retículo
                  </text>
                </g>

                {/* Golgi Apparatus */}
                <g {...interactiveProps("golgi", "Complexo de Golgi")}>
                  <path
                    d="M 258 188 Q 290 176 322 188 M 252 200 Q 290 186 328 200 M 260 212 Q 290 200 320 212"
                    fill="none"
                    stroke={isSel("golgi") ? "#FDE68A" : "#F59E0B"}
                    strokeWidth={isSel("golgi") ? 5 : 3.4}
                    strokeLinecap="round"
                  />
                  <circle cx="334" cy="192" r="4" fill="#F59E0B" />
                  <text x="290" y="230" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700">
                    Golgi
                  </text>
                </g>

                {/* Mitochondria */}
                <g {...interactiveProps("mitocondria", "Mitocôndria")}>
                  <g transform="rotate(-18 308 112)">
                    <ellipse
                      cx="308"
                      cy="112"
                      rx="36"
                      ry="18"
                      fill="rgba(244,63,94,0.28)"
                      stroke={isSel("mitocondria") ? "#FDE68A" : "#FB7185"}
                      strokeWidth={isSel("mitocondria") ? 3.5 : 2}
                    />
                    <path
                      d="M 282 112 Q 290 100 298 112 T 314 112 T 330 112"
                      fill="none"
                      stroke="#FDA4AF"
                      strokeWidth="1.8"
                    />
                  </g>
                  <text x="312" y="146" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontWeight="700">
                    Mitocôndria
                  </text>
                </g>

                {/* Lysosome */}
                <g {...interactiveProps("lisossomo", "Lisossomo")}>
                  <circle
                    cx="188"
                    cy="236"
                    r="16"
                    fill="rgba(16,185,129,0.28)"
                    stroke={isSel("lisossomo") ? "#FDE68A" : "#34D399"}
                    strokeWidth={isSel("lisossomo") ? 3.2 : 2}
                  />
                  <circle cx="183" cy="233" r="2.2" fill="#A7F3D0" />
                  <circle cx="193" cy="239" r="2.2" fill="#A7F3D0" />
                  <text x="188" y="264" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="700">
                    Lisossomo
                  </text>
                </g>

                {/* Ribosomes */}
                <g {...interactiveProps("ribossomos", "Ribossomos")}>
                  {[
                    [260, 74],
                    [272, 68],
                    [268, 82],
                    [114, 134],
                    [110, 152],
                    [246, 154],
                    [254, 162],
                  ].map(([rx, ry], i) => (
                    <circle
                      key={i}
                      cx={rx}
                      cy={ry}
                      r={isSel("ribossomos") ? 4.2 : 3}
                      fill={isSel("ribossomos") ? "#FDE68A" : "#E2E8F0"}
                    />
                  ))}
                  <text x="274" y="58" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontWeight="700">
                    Ribossomos
                  </text>
                </g>
              </g>
            )}

            {/* PLANT CELL */}
            {cellType === "vegetal" && (
              <g>
                {/* Cell Wall (outer hexagonal/rounded box) */}
                <g {...interactiveProps("parede", "Parede Celular")}>
                  <rect
                    x="36"
                    y="24"
                    width="368"
                    height="262"
                    rx="28"
                    fill="rgba(16,185,129,0.12)"
                    stroke={isSel("parede") ? "#FDE68A" : "#10B981"}
                    strokeWidth={isSel("parede") ? 5 : 4}
                  />
                </g>

                {/* Plasma Membrane (inner) */}
                <g {...interactiveProps("membrana", "Membrana Plasmática")}>
                  <rect
                    x="48"
                    y="36"
                    width="344"
                    height="238"
                    rx="20"
                    fill={`url(#${uid}-cyto)`}
                    stroke={isSel("membrana") ? "#FDE68A" : "#38BDF8"}
                    strokeWidth={isSel("membrana") ? 3.5 : 1.8}
                  />
                </g>

                {/* Central Vacuole */}
                <g {...interactiveProps("vacuolo", "Vacúolo Central")}>
                  <path
                    d="M 196 68 Q 350 56 356 154 Q 362 244 240 242 Q 178 240 184 158 Q 186 96 196 68 Z"
                    fill="rgba(14,165,233,0.22)"
                    stroke={isSel("vacuolo") ? "#FDE68A" : "#38BDF8"}
                    strokeWidth={isSel("vacuolo") ? 3.5 : 2}
                  />
                  <text x="274" y="158" textAnchor="middle" fill="#BAE6FD" fontSize="11.5" fontWeight="700">
                    Vacúolo Central
                  </text>
                </g>

                {/* Nucleus pushed to side */}
                <g {...interactiveProps("nucleo", "Núcleo Celular")}>
                  <circle
                    cx="120"
                    cy="116"
                    r="36"
                    fill="rgba(139,92,246,0.3)"
                    stroke={isSel("nucleo") ? "#FDE68A" : "#A78BFA"}
                    strokeWidth={isSel("nucleo") ? 3.5 : 2}
                  />
                  <circle cx="124" cy="112" r="11" fill="rgba(196,181,253,0.45)" />
                  <text x="120" y="142" textAnchor="middle" fill="#DDD6FE" fontSize="9.5" fontWeight="700">
                    Núcleo
                  </text>
                </g>

                {/* Endoplasmic Reticulum */}
                <g {...interactiveProps("reticulo", "Retículo Endoplasmático")}>
                  <path
                    d="M 74 96 Q 62 118 76 144 M 84 156 Q 112 170 150 154"
                    fill="none"
                    stroke={isSel("reticulo") ? "#FDE68A" : "#38BDF8"}
                    strokeWidth={isSel("reticulo") ? 4.5 : 2.8}
                    strokeLinecap="round"
                  />
                </g>

                {/* Chloroplasts */}
                <g {...interactiveProps("cloroplasto", "Cloroplasto")}>
                  {[
                    [104, 214, -14],
                    [168, 250, 8],
                    [314, 62, 16],
                  ].map(([cx, cy, rot], idx) => (
                    <g key={idx} transform={`rotate(${rot} ${cx} ${cy})`}>
                      <ellipse
                        cx={cx}
                        cy={cy}
                        rx="28"
                        ry="14"
                        fill="rgba(16,185,129,0.42)"
                        stroke={isSel("cloroplasto") ? "#FDE68A" : "#34D399"}
                        strokeWidth={isSel("cloroplasto") ? 3.2 : 1.8}
                      />
                      <line x1={cx - 14} y1={cy - 3} x2={cx + 14} y2={cy - 3} stroke="#A7F3D0" strokeWidth="1.5" />
                      <line x1={cx - 12} y1={cy + 3} x2={cx + 12} y2={cy + 3} stroke="#A7F3D0" strokeWidth="1.5" />
                    </g>
                  ))}
                  <text x="104" y="242" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="700">
                    Cloroplasto
                  </text>
                </g>

                {/* Mitochondria */}
                <g {...interactiveProps("mitocondria", "Mitocôndria")}>
                  <ellipse
                    cx="154"
                    cy="188"
                    rx="24"
                    ry="11"
                    fill="rgba(244,63,94,0.3)"
                    stroke={isSel("mitocondria") ? "#FDE68A" : "#FB7185"}
                    strokeWidth={isSel("mitocondria") ? 3 : 1.8}
                  />
                  <text x="154" y="210" textAnchor="middle" fill="#FDA4AF" fontSize="8.8" fontWeight="700">
                    Mitocôndria
                  </text>
                </g>

                {/* Golgi */}
                <g {...interactiveProps("golgi", "Complexo de Golgi")}>
                  <path
                    d="M 156 64 Q 178 56 196 64 M 154 72 Q 178 64 198 72"
                    fill="none"
                    stroke={isSel("golgi") ? "#FDE68A" : "#F59E0B"}
                    strokeWidth={isSel("golgi") ? 4 : 2.6}
                    strokeLinecap="round"
                  />
                </g>

                {/* Ribosomes */}
                <g {...interactiveProps("ribossomos", "Ribossomos")}>
                  {[
                    [72, 180],
                    [82, 174],
                    [68, 190],
                    [138, 68],
                  ].map(([rx, ry], i) => (
                    <circle
                      key={i}
                      cx={rx}
                      cy={ry}
                      r={isSel("ribossomos") ? 4 : 2.8}
                      fill={isSel("ribossomos") ? "#FDE68A" : "#E2E8F0"}
                    />
                  ))}
                </g>
              </g>
            )}

            {/* PROKARYOTIC CELL */}
            {cellType === "procarionte" && (
              <g>
                {/* Flagellum */}
                <path
                  d="M 358 155 Q 388 122 406 155 T 434 155"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Cell Wall */}
                <g {...interactiveProps("parede", "Parede Celular")}>
                  <rect
                    x="56"
                    y="82"
                    width="304"
                    height="146"
                    rx="73"
                    fill="rgba(245,158,11,0.14)"
                    stroke={isSel("parede") ? "#FDE68A" : "#F59E0B"}
                    strokeWidth={isSel("parede") ? 5 : 4}
                  />
                </g>

                {/* Plasma Membrane */}
                <g {...interactiveProps("membrana", "Membrana Plasmática")}>
                  <rect
                    x="68"
                    y="94"
                    width="280"
                    height="122"
                    rx="61"
                    fill={`url(#${uid}-cyto)`}
                    stroke={isSel("membrana") ? "#FDE68A" : "#38BDF8"}
                    strokeWidth={isSel("membrana") ? 3.5 : 2}
                  />
                </g>

                {/* Nucleoid (tangled circular DNA) */}
                <g {...interactiveProps("nucleoide", "Nucleoide")}>
                  <path
                    d="M 148 150 C 165 112, 215 112, 212 150 C 208 186, 256 190, 266 146 C 276 112, 224 126, 198 164 C 176 190, 134 176, 148 150 Z"
                    fill="rgba(139,92,246,0.16)"
                    stroke={isSel("nucleoide") ? "#FDE68A" : "#A78BFA"}
                    strokeWidth={isSel("nucleoide") ? 3.6 : 2.4}
                  />
                  <text x="208" y="198" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
                    Nucleoide (DNA circular livre)
                  </text>
                </g>

                {/* Ribosomes 70S */}
                <g {...interactiveProps("ribossomos", "Ribossomos 70S")}>
                  {[
                    [102, 138],
                    [114, 166],
                    [126, 126],
                    [292, 134],
                    [308, 162],
                    [286, 174],
                    [318, 142],
                  ].map(([rx, ry], i) => (
                    <circle
                      key={i}
                      cx={rx}
                      cy={ry}
                      r={isSel("ribossomos") ? 4.4 : 3.2}
                      fill={isSel("ribossomos") ? "#FDE68A" : "#A7F3D0"}
                    />
                  ))}
                  <text x="304" y="122" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="700">
                    Ribossomos 70S
                  </text>
                </g>
              </g>
            )}
          </svg>

          {/* Accessible Quick-Select Organelle Pills */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selecionar organela da célula">
            {availableOrganelles.map((org) => {
              const active = org.id === activeOrganelle.id;
              return (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => setSelectedId(org.id)}
                  aria-pressed={active}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-muted hover:text-text"
                  }`}
                >
                  {org.name.split(" (")[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inspection Card */}
        <div className="space-y-3.5 rounded-xl border border-line bg-surface-2/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
            <h4 className="font-display text-base font-semibold text-text">{activeOrganelle.name}</h4>
            <div className="flex gap-1">
              {activeOrganelle.presentIn.map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-naturezas/35 bg-naturezas/15 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#A7F3D0]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="rounded-lg border border-line bg-deep/75 px-3 py-2">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Função principal
              </span>
              <p className="mt-0.5 leading-relaxed text-text-soft">{activeOrganelle.functionText}</p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-deep/75 px-3 py-2">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
                  Tipo de membrana
                </span>
                <p className="mt-0.5 text-text">{activeOrganelle.membrane}</p>
              </div>
              <div className="rounded-lg border border-line bg-deep/75 px-3 py-2">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#DDD6FE]">
                  DNA próprio?
                </span>
                <p className="mt-0.5 text-text">{activeOrganelle.ownDna}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-outros/35 bg-outros/10 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
              <AlertTriangle size={13} aria-hidden="true" />
              Pegadinha clássica de vestibular
            </div>
            <p className="mt-1 text-xs leading-relaxed text-text-soft">{activeOrganelle.trap}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   2. DIVISÃO CELULAR: SIMULADOR MITOSE VS. MEIOSE I/II + GRÁFICO DE DNA
   ============================================================================ */

type DivisionMode = "mitose" | "meiose";

type DivisionPhase = {
  id: string;
  label: string;
  ploidy: string;
  dna: number; // 2 = 2C, 4 = 4C, 1 = C
  dnaLabel: string;
  cells: number;
  summary: string;
  visual: "interfase" | "profase" | "metafase" | "anafase" | "telofase" | "profase1" | "metafase1" | "anafase1" | "telofase1" | "profase2" | "metafase2" | "anafase2" | "telofase2";
};

const MITOSE_PHASES: DivisionPhase[] = [
  {
    id: "m-int",
    label: "Intérfase (S)",
    ploidy: "2n = 4",
    dna: 4,
    dnaLabel: "2C → 4C",
    cells: 1,
    summary: "Na fase S da intérfase, o DNA é duplicado (cromossomos ficam com duas cromátides-irmãs unidas pelo centrômero) e a quantidade de DNA dobra para 4C.",
    visual: "interfase",
  },
  {
    id: "m-pro",
    label: "Prófase",
    ploidy: "2n = 4",
    dna: 4,
    dnaLabel: "4C",
    cells: 1,
    summary: "Cromatina condensa-se em cromossomos visíveis, a carioteca fragmenta-se e os centríolos migram para os polos formando o fuso mitótico.",
    visual: "profase",
  },
  {
    id: "m-met",
    label: "Metáfase",
    ploidy: "2n = 4",
    dna: 4,
    dnaLabel: "4C",
    cells: 1,
    summary: "Condensação máxima! Todos os cromossomos alinham-se individualmente na placa equatorial (melhor fase para cariótipo).",
    visual: "metafase",
  },
  {
    id: "m-ana",
    label: "Anáfase",
    ploidy: "2n = 4",
    dna: 4,
    dnaLabel: "4C",
    cells: 1,
    summary: "O centrômero divide-se e as fibras do fuso puxam as cromátides-irmãs para polos opostos da célula.",
    visual: "anafase",
  },
  {
    id: "m-tel",
    label: "Telófase & Citocinese",
    ploidy: "2n = 4 (×2)",
    dna: 2,
    dnaLabel: "2C",
    cells: 2,
    summary: "Reorganização das cariotecas e divisão do citoplasma, gerando 2 células-filhas diploides (2n) geneticamente idênticas à célula-mãe.",
    visual: "telofase",
  },
];

const MEIOSE_PHASES: DivisionPhase[] = [
  {
    id: "e-int",
    label: "Intérfase (S)",
    ploidy: "2n = 4",
    dna: 4,
    dnaLabel: "2C → 4C",
    cells: 1,
    summary: "Duplicação única do DNA antes da Meiose I (2C → 4C). Não haverá nova duplicação entre Meiose I e Meiose II.",
    visual: "interfase",
  },
  {
    id: "e-pro1",
    label: "Prófase I",
    ploidy: "2n = 4",
    dna: 4,
    dnaLabel: "4C",
    cells: 1,
    summary: "Pareamento dos homólogos (sinapse) e CROSSING-OVER (permutação no paquíteno): troca de segmentos que gera variabilidade genética!",
    visual: "profase1",
  },
  {
    id: "e-met1",
    label: "Metáfase I",
    ploidy: "2n = 4",
    dna: 4,
    dnaLabel: "4C",
    cells: 1,
    summary: "Pares de cromossomos homólogos (tétrades) alinham-se lado a lado na placa equatorial (segregação independente).",
    visual: "metafase1",
  },
  {
    id: "e-ana1",
    label: "Anáfase I",
    ploidy: "2n → n",
    dna: 4,
    dnaLabel: "4C",
    cells: 1,
    summary: "Separação dos CROMOSSOMOS HOMÓLOGOS inteiros (sem romper centrômeros!). Evento que reduz a ploidia pela metade.",
    visual: "anafase1",
  },
  {
    id: "e-tel1",
    label: "Telófase I",
    ploidy: "n = 2 (×2)",
    dna: 2,
    dnaLabel: "2C",
    cells: 2,
    summary: "Formam-se 2 células haploides (n), mas cada cromossomo ainda possui duas cromátides-irmãs (conteúdo de DNA = 2C).",
    visual: "telofase1",
  },
  {
    id: "e-pro2",
    label: "Prófase II",
    ploidy: "n = 2 (×2)",
    dna: 2,
    dnaLabel: "2C",
    cells: 2,
    summary: "Início da Meiose II (equacional) nas duas células haploides, sem nova duplicação de DNA.",
    visual: "profase2",
  },
  {
    id: "e-met2",
    label: "Metáfase II",
    ploidy: "n = 2 (×2)",
    dna: 2,
    dnaLabel: "2C",
    cells: 2,
    summary: "Cromossomos recombinantes alinham-se individualmente no equador de cada célula haploide.",
    visual: "metafase2",
  },
  {
    id: "e-ana2",
    label: "Anáfase II",
    ploidy: "n = 2 (×2)",
    dna: 2,
    dnaLabel: "2C",
    cells: 2,
    summary: "Agora ocorre a separação das CROMÁTIDES-IRMÃS (rompimento dos centrômeros) em direção aos polos opostos.",
    visual: "anafase2",
  },
  {
    id: "e-tel2",
    label: "Telófase II",
    ploidy: "n = 2 (×4)",
    dna: 1,
    dnaLabel: "C",
    cells: 4,
    summary: "Resultado final: 4 células-filhas haploides (n, DNA = C) geneticamente distintas entre si (gametas em animais / esporos em plantas).",
    visual: "telofase2",
  },
];

function ChromosomeX({
  x,
  y,
  color,
  recombColor,
  scale = 1,
}: {
  x: number;
  y: number;
  color: string;
  recombColor?: string;
  scale?: number;
}): ReactNode {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M -7 -16 Q 0 0 -7 16" fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" />
      <path d="M 7 -16 Q 0 0 7 16" fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" />
      {recombColor && (
        <path d="M 3.5 8 Q 5.5 12 7 16" fill="none" stroke={recombColor} strokeWidth="4.4" strokeLinecap="round" />
      )}
      <circle cx="0" cy="0" r="3" fill="#FDE68A" />
    </g>
  );
}

function Chromatid({
  x,
  y,
  color,
  dir = 1,
  recombColor,
}: {
  x: number;
  y: number;
  color: string;
  dir?: 1 | -1;
  recombColor?: string;
}): ReactNode {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M ${dir * 6} -12 Q ${-dir * 4} 0 ${dir * 6} 12`}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {recombColor && (
        <path d={`M ${dir * 2} 6 Q ${dir * 4} 9 ${dir * 6} 12`} fill="none" stroke={recombColor} strokeWidth="4.2" strokeLinecap="round" />
      )}
      <circle cx={-dir * 1} cy="0" r="2.6" fill="#FDE68A" />
    </g>
  );
}

function DivisionStageSvg({ phase }: { phase: DivisionPhase }): ReactNode {
  const v = phase.visual;
  const isTwoCells = v === "telofase" || v === "telofase1" || v === "profase2" || v === "metafase2" || v === "anafase2";
  const isFourCells = v === "telofase2";

  return (
    <svg
      viewBox="0 0 440 245"
      className="h-auto w-full rounded-xl border border-line bg-deep"
      role="img"
      aria-label={`Ilustração da fase ${phase.label} com ploidia ${phase.ploidy}`}
    >
      {/* SINGLE CELL STAGES */}
      {!isTwoCells && !isFourCells && (
        <g>
          <ellipse cx="220" cy="122" rx="156" ry="96" fill="rgba(23,32,48,0.85)" stroke="#38BDF8" strokeWidth="2.4" />

          {/* Spindle fibers for prophase / metaphase / anaphase */}
          {v !== "interfase" && (
            <g stroke="rgba(148,163,184,0.28)" strokeWidth="1.2" strokeDasharray="4 4">
              <circle cx="84" cy="122" r="5" fill="#FDE68A" />
              <circle cx="356" cy="122" r="5" fill="#FDE68A" />
              <line x1="84" y1="122" x2="220" y2="74" />
              <line x1="84" y1="122" x2="220" y2="122" />
              <line x1="84" y1="122" x2="220" y2="170" />
              <line x1="356" y1="122" x2="220" y2="74" />
              <line x1="356" y1="122" x2="220" y2="122" />
              <line x1="356" y1="122" x2="220" y2="170" />
            </g>
          )}

          {v === "interfase" && (
            <g>
              <circle cx="220" cy="122" r="58" fill="rgba(139,92,246,0.16)" stroke="#A78BFA" strokeWidth="2.2" />
              <path
                d="M 188 106 Q 214 82 238 112 T 250 144 Q 210 162 186 134 Z"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeDasharray="6 3"
              />
              <path
                d="M 196 138 Q 222 104 248 128"
                fill="none"
                stroke="#34D399"
                strokeWidth="2.2"
                strokeDasharray="6 3"
              />
              <text x="220" y="196" textAnchor="middle" fill="#DDD6FE" fontSize="10.5" fontWeight="700">
                Carioteca íntegra · DNA duplicado (cromatina)
              </text>
            </g>
          )}

          {v === "profase" && (
            <g>
              <circle cx="220" cy="122" r="64" fill="none" stroke="#A78BFA" strokeWidth="1.6" strokeDasharray="5 5" />
              <ChromosomeX x={188} y={96} color="#38BDF8" />
              <ChromosomeX x={252} y={98} color="#34D399" />
              <ChromosomeX x={196} y={148} color="#38BDF8" scale={0.82} />
              <ChromosomeX x={246} y={146} color="#34D399" scale={0.82} />
            </g>
          )}

          {v === "metafase" && (
            <g>
              <line x1="220" y1="40" x2="220" y2="204" stroke="rgba(253,230,138,0.28)" strokeDasharray="4 4" />
              <ChromosomeX x={220} y={66} color="#38BDF8" scale={0.88} />
              <ChromosomeX x={220} y={104} color="#34D399" scale={0.88} />
              <ChromosomeX x={220} y={142} color="#38BDF8" scale={0.76} />
              <ChromosomeX x={220} y={178} color="#34D399" scale={0.76} />
            </g>
          )}

          {v === "anafase" && (
            <g>
              <Chromatid x={148} y={76} color="#38BDF8" dir={1} />
              <Chromatid x={148} y={110} color="#34D399" dir={1} />
              <Chromatid x={148} y={144} color="#38BDF8" dir={1} />
              <Chromatid x={148} y={174} color="#34D399" dir={1} />
              <Chromatid x={292} y={76} color="#38BDF8" dir={-1} />
              <Chromatid x={292} y={110} color="#34D399" dir={-1} />
              <Chromatid x={292} y={144} color="#38BDF8" dir={-1} />
              <Chromatid x={292} y={174} color="#34D399" dir={-1} />
            </g>
          )}

          {v === "profase1" && (
            <g>
              <circle cx="220" cy="122" r="68" fill="none" stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="5 5" />
              {/* Homologous pair 1 undergoing crossing-over */}
              <ChromosomeX x={208} y={96} color="#38BDF8" recombColor="#34D399" />
              <ChromosomeX x={228} y={96} color="#34D399" recombColor="#38BDF8" />
              {/* Homologous pair 2 */}
              <ChromosomeX x={210} y={150} color="#38BDF8" scale={0.8} />
              <ChromosomeX x={228} y={150} color="#34D399" scale={0.8} />
              <text x="220" y="206" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="700">
                Sinapse &amp; Crossing-over (troca entre homólogos)
              </text>
            </g>
          )}

          {v === "metafase1" && (
            <g>
              <line x1="220" y1="40" x2="220" y2="204" stroke="rgba(253,230,138,0.28)" strokeDasharray="4 4" />
              <ChromosomeX x={204} y={92} color="#38BDF8" recombColor="#34D399" />
              <ChromosomeX x={236} y={92} color="#34D399" recombColor="#38BDF8" />
              <ChromosomeX x={204} y={152} color="#38BDF8" scale={0.82} />
              <ChromosomeX x={236} y={152} color="#34D399" scale={0.82} />
            </g>
          )}

          {v === "anafase1" && (
            <g>
              <ChromosomeX x={144} y={94} color="#38BDF8" recombColor="#34D399" />
              <ChromosomeX x={144} y={150} color="#38BDF8" scale={0.82} />
              <ChromosomeX x={296} y={94} color="#34D399" recombColor="#38BDF8" />
              <ChromosomeX x={296} y={150} color="#34D399" scale={0.82} />
              <text x="220" y="206" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="700">
                Separação dos homólogos (centrômeros intactos!)
              </text>
            </g>
          )}
        </g>
      )}

      {/* TWO-CELL STAGES */}
      {isTwoCells && (
        <g>
          {[122, 318].map((cx, idx) => (
            <g key={cx}>
              <circle cx={cx} cy="122" r="76" fill="rgba(23,32,48,0.85)" stroke="#38BDF8" strokeWidth="2.2" />
              {v === "telofase" && (
                <>
                  <circle cx={cx} cy="122" r="46" fill="rgba(139,92,246,0.14)" stroke="#A78BFA" strokeWidth="1.6" />
                  <Chromatid x={cx - 16} y={106} color="#38BDF8" />
                  <Chromatid x={cx + 14} y={106} color="#34D399" />
                  <Chromatid x={cx - 14} y={138} color="#38BDF8" />
                  <Chromatid x={cx + 14} y={138} color="#34D399" />
                </>
              )}
              {(v === "telofase1" || v === "profase2") && (
                <>
                  <ChromosomeX
                    x={cx - 16}
                    y={104}
                    color={idx === 0 ? "#38BDF8" : "#34D399"}
                    recombColor={idx === 0 ? "#34D399" : "#38BDF8"}
                    scale={0.88}
                  />
                  <ChromosomeX x={cx + 18} y={142} color={idx === 0 ? "#38BDF8" : "#34D399"} scale={0.76} />
                </>
              )}
              {v === "metafase2" && (
                <>
                  <line x1={cx} y1="60" x2={cx} y2="184" stroke="rgba(253,230,138,0.28)" strokeDasharray="4 4" />
                  <ChromosomeX
                    x={cx}
                    y={98}
                    color={idx === 0 ? "#38BDF8" : "#34D399"}
                    recombColor={idx === 0 ? "#34D399" : "#38BDF8"}
                    scale={0.85}
                  />
                  <ChromosomeX x={cx} y={146} color={idx === 0 ? "#38BDF8" : "#34D399"} scale={0.76} />
                </>
              )}
              {v === "anafase2" && (
                <>
                  <Chromatid x={cx - 34} y={100} color={idx === 0 ? "#38BDF8" : "#34D399"} dir={1} />
                  <Chromatid x={cx - 34} y={144} color={idx === 0 ? "#38BDF8" : "#34D399"} dir={1} />
                  <Chromatid
                    x={cx + 34}
                    y={100}
                    color={idx === 0 ? "#38BDF8" : "#34D399"}
                    recombColor={idx === 0 ? "#34D399" : "#38BDF8"}
                    dir={-1}
                  />
                  <Chromatid x={cx + 34} y={144} color={idx === 0 ? "#38BDF8" : "#34D399"} dir={-1} />
                </>
              )}
            </g>
          ))}
        </g>
      )}

      {/* FOUR-CELL STAGE (Telophase II) */}
      {isFourCells && (
        <g>
          {[
            [115, 72, "#38BDF8", undefined],
            [325, 72, "#38BDF8", "#34D399"],
            [115, 174, "#34D399", "#38BDF8"],
            [325, 174, "#34D399", undefined],
          ].map(([cx, cy, c1, rec], idx) => (
            <g key={idx}>
              <circle cx={Number(cx)} cy={Number(cy)} r="44" fill="rgba(23,32,48,0.85)" stroke="#34D399" strokeWidth="2" />
              <Chromatid x={Number(cx) - 12} y={Number(cy)} color={String(c1)} recombColor={rec ? String(rec) : undefined} />
              <Chromatid x={Number(cx) + 12} y={Number(cy)} color={String(c1)} />
              <text x={Number(cx)} y={Number(cy) + 34} textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontWeight="700">
                n (C)
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

function DnaMiniGraph({
  phases,
  activeIndex,
}: {
  phases: DivisionPhase[];
  activeIndex: number;
}): ReactNode {
  const w = 340;
  const h = 112;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  // Map DNA level (1=C, 2=2C, 4=4C) to y
  const toY = (dna: number) => padT + plotH - ((dna - 0.5) / 4) * plotH;
  const toX = (idx: number) => padL + (idx / Math.max(1, phases.length - 1)) * plotW;

  const points = phases.map((ph, idx) => `${idx === 0 ? "M" : "L"} ${toX(idx).toFixed(1)} ${toY(ph.dna).toFixed(1)}`).join(" ");
  const active = phases[activeIndex];
  const ax = toX(activeIndex);
  const ay = toY(active.dna);

  return (
    <div className="rounded-xl border border-line bg-deep/85 p-3">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold uppercase tracking-wider text-text-muted">
          Quantidade de DNA por célula
        </span>
        <span className="font-mono font-bold text-[#FDE68A]">{active.dnaLabel}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="Gráfico de quantidade de DNA ao longo da divisão celular">
        {/* Horizontal reference lines 4C, 2C, C */}
        {[
          [4, "4C"],
          [2, "2C"],
          [1, "C"],
        ].map(([val, lbl]) => (
          <g key={String(lbl)}>
            <line
              x1={padL}
              y1={toY(Number(val))}
              x2={w - padR}
              y2={toY(Number(val))}
              stroke="rgba(148,163,184,0.18)"
              strokeDasharray="3 3"
            />
            <text x="6" y={toY(Number(val)) + 3.5} fill="#8A93A6" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {lbl}
            </text>
          </g>
        ))}

        {/* DNA Curve */}
        <path d={points} fill="none" stroke="#34D399" strokeWidth="2.4" strokeLinejoin="round" />

        {/* Phase dots */}
        {phases.map((ph, idx) => (
          <circle
            key={ph.id}
            cx={toX(idx)}
            cy={toY(ph.dna)}
            r={idx === activeIndex ? 5.2 : 2.8}
            fill={idx === activeIndex ? "#FDE68A" : "#34D399"}
            stroke="#07080C"
            strokeWidth="1.4"
          />
        ))}

        <text x={Math.min(w - 40, Math.max(40, ax))} y={h - 4} textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontWeight="700">
          {active.label}
        </text>
      </svg>
    </div>
  );
}

function CellDivisionLab({ className }: { className: string }): ReactNode {
  const reducedMotion = usePrefersReducedMotion();
  const [mode, setMode] = useState<DivisionMode>("meiose");
  const [phaseIdx, setPhaseIdx] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(false);

  const phases = mode === "mitose" ? MITOSE_PHASES : MEIOSE_PHASES;
  const safeIdx = Math.min(phaseIdx, phases.length - 1);
  const current = phases[safeIdx];

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % phases.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, phases.length]);

  const handleModeChange = (next: DivisionMode) => {
    setMode(next);
    setPhaseIdx(0);
    setPlaying(false);
  };

  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}
      aria-label="Simulador Interativo Mitose vs. Meiose"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A7F3D0]">
            <Dna size={14} aria-hidden="true" />
            Ciclo &amp; Divisão Celular
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">
            Simulador Interativo: Mitose vs. Meiose I &amp; II
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Tipo de divisão celular" className="inline-flex rounded-xl border border-line bg-surface-2 p-1">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "mitose"}
              onClick={() => handleModeChange("mitose")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                mode === "mitose"
                  ? "bg-naturezas/20 text-[#A7F3D0] ring-1 ring-naturezas/45"
                  : "text-text-muted hover:text-text"
              }`}
            >
              Mitose (2n → 2n)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "meiose"}
              onClick={() => handleModeChange("meiose")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                mode === "meiose"
                  ? "bg-naturezas/20 text-[#A7F3D0] ring-1 ring-naturezas/45"
                  : "text-text-muted hover:text-text"
              }`}
            >
              Meiose (2n → n)
            </button>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.18fr)_minmax(16rem,0.82fr)]">
        <div className="space-y-3">
          <DivisionStageSvg phase={current} />

          {/* Stepper Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhaseIdx((i) => Math.max(0, i - 1));
                }}
                disabled={safeIdx === 0}
                aria-label="Fase anterior"
                className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-surface-2 px-2.5 py-1.5 text-xs font-semibold text-text-soft hover:text-text disabled:opacity-40 focus-visible:outline-none focus-visible:shadow-focus"
              >
                <ChevronLeft size={14} /> Anterior
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                disabled={reducedMotion}
                className="inline-flex items-center gap-1 rounded-lg border border-naturezas/50 bg-naturezas/15 px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] hover:bg-naturezas/25 disabled:opacity-50 focus-visible:outline-none focus-visible:shadow-focus"
              >
                {playing && !reducedMotion ? <Pause size={13} /> : <Play size={13} />}
                {playing ? "Pausar" : "Auto"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhaseIdx((i) => Math.min(phases.length - 1, i + 1));
                }}
                disabled={safeIdx === phases.length - 1}
                aria-label="Próxima fase"
                className="inline-flex items-center gap-1 rounded-lg border border-line-strong bg-surface-2 px-2.5 py-1.5 text-xs font-semibold text-text-soft hover:text-text disabled:opacity-40 focus-visible:outline-none focus-visible:shadow-focus"
              >
                Próxima <ChevronRight size={14} />
              </button>
            </div>
            <span className="font-mono text-xs text-text-muted">
              Fase {safeIdx + 1} / {phases.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {phases.map((ph, idx) => (
              <button
                key={ph.id}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPhaseIdx(idx);
                }}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                  idx === safeIdx
                    ? "border-naturezas/60 bg-naturezas/20 text-[#A7F3D0]"
                    : "border-line bg-surface-2 text-text-muted hover:text-text"
                }`}
              >
                {ph.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-exatas/30 bg-exatas/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#BAE6FD]">Ploidia</span>
              <span className="font-mono text-xs font-bold text-text">{current.ploidy}</span>
            </div>
            <div className="rounded-xl border border-outros/30 bg-outros/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#FDE68A]">DNA / célula</span>
              <span className="font-mono text-xs font-bold text-text">{current.dnaLabel}</span>
            </div>
            <div className="rounded-xl border border-naturezas/30 bg-naturezas/10 px-2 py-2 text-center">
              <span className="block text-[10px] font-semibold uppercase text-[#A7F3D0]">Células</span>
              <span className="font-mono text-xs font-bold text-text">{current.cells}</span>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface-2/85 p-3.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
              {current.label}
            </span>
            <p className="mt-1 text-xs leading-relaxed text-text-soft">{current.summary}</p>
          </div>

          <DnaMiniGraph phases={phases} activeIndex={safeIdx} />
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   EXPORT PRINCIPAL
   ============================================================================ */

export function BiologyVisual({ slug, className = "" }: BiologyVisualProps): ReactNode {
  if (slug === "celulas-e-organelas") {
    return <CellExplorerLab className={className} />;
  }
  if (slug === "divisao-celular") {
    return <CellDivisionLab className={className} />;
  }
  return null;
}
