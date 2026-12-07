"use client";

import { useState, type ReactNode } from "react";
import { BookOpen, Landmark, Pause, Play } from "lucide-react";

export type PhilosopherId =
  | "socrates"
  | "platao"
  | "aristoteles"
  | "descartes"
  | "kant"
  | "nietzsche"
  | "sartre"
  | "arendt";

interface PhilosopherProfile {
  name: string;
  initials: string;
  lifespan: string;
  origin: string;
  imageUrl: string;
  summary: string;
  concepts: readonly string[];
  flagshipWork: string;
}

export const PHILOSOPHERS: Record<PhilosopherId, PhilosopherProfile> = {
  socrates: {
    name: "Sócrates",
    initials: "SO",
    lifespan: "469–399 a.C.",
    origin: "Atenas · Grécia",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Socrates_Louvre.jpg/330px-Socrates_Louvre.jpg",
    summary:
      "Inaugurou a virada antropológica da filosofia ao deslocar o foco da natureza para a ética e a pólis, investigando a verdade pelo diálogo crítico.",
    concepts: ["Ironia Socrática", "Maiêutica", "Conhece-te a ti mesmo", "Intelectualismo Moral"],
    flagshipWork: "Diálogos de Platão (Apologia de Sócrates)",
  },
  platao: {
    name: "Platão",
    initials: "PL",
    lifespan: "428–348 a.C.",
    origin: "Atenas · Grécia",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Plato_Silanion_Musei_Capitolini_MC1377.png/330px-Plato_Silanion_Musei_Capitolini_MC1377.png",
    summary:
      "Fundador da Academia de Atenas, propôs o dualismo entre o Mundo Sensível (ilusório e mutável) e o Mundo Inteligível das Ideias eternas.",
    concepts: ["Teoria das Ideias", "Alegoria da Caverna", "Rei-Filósofo", "Dialética"],
    flagshipWork: "A República · O Banquete",
  },
  aristoteles: {
    name: "Aristóteles",
    initials: "AR",
    lifespan: "384–322 a.C.",
    origin: "Estagira · Grécia",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Aristotle_Altemps_Inv8575.jpg/330px-Aristotle_Altemps_Inv8575.jpg",
    summary:
      "Fundou o Liceu e sistematizou lógica, metafísica, ética e política. Definiu o ser humano como animal político em busca da felicidade (eudaimonia) pela virtude.",
    concepts: ["Ato e Potência", "Quatro Causas", "Justa Medida", "Eudaimonia e Pólis"],
    flagshipWork: "Ética a Nicômaco · Política",
  },
  descartes: {
    name: "René Descartes",
    initials: "RD",
    lifespan: "1596–1650",
    origin: "França",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg/330px-Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg",
    summary:
      "Pai da filosofia moderna e do racionalismo, aplicou a dúvida metódica para alcançar uma certeza indubitável — o Cogito — e fundar o conhecimento na razão.",
    concepts: ["Dúvida Metódica", "Penso, logo existo", "Ideias Inatas", "Dualismo Mente-Corpo"],
    flagshipWork: "Discurso do Método · Meditações",
  },
  kant: {
    name: "Immanuel Kant",
    initials: "IK",
    lifespan: "1724–1804",
    origin: "Königsberg · Prússia",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Immanuel_Kant_-_Gemaelde_1.jpg/330px-Immanuel_Kant_-_Gemaelde_1.jpg",
    summary:
      "Promoveu a Revolução Copernicana na teoria do conhecimento ao sintetizar razão e experiência, e formulou a ética do dever autônomo pelo imperativo categórico.",
    concepts: ["Criticismo", "Juízo Sintético a Priori", "Imperativo Categórico", "Esclarecimento (Sapere Aude)"],
    flagshipWork: "Crítica da Razão Pura · Fundamentação da Metafísica dos Costumes",
  },
  nietzsche: {
    name: "Friedrich Nietzsche",
    initials: "FN",
    lifespan: "1844–1900",
    origin: "Alemanha",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Nietzsche187a.jpg/330px-Nietzsche187a.jpg",
    summary:
      "Questionou radicalmente os valores morais tradicionais do Ocidente, propondo a genealogia da moral, a crítica ao niilismo passivo e a afirmação trágica da vida.",
    concepts: ["Apolíneo e Dionisíaco", "Vontade de Potência", "Eterno Retorno", "Além-do-Homem"],
    flagshipWork: "Assim Falou Zaratustra · Genealogia da Moral",
  },
  sartre: {
    name: "Jean-Paul Sartre",
    initials: "JS",
    lifespan: "1905–1980",
    origin: "França",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Jean_Paul_Sartre_1965.jpg/330px-Jean_Paul_Sartre_1965.jpg",
    summary:
      "Principal nome do existencialismo ateu: a existência precede a essência, logo somos condenados a ser livres e integralmente responsáveis por nossas escolhas.",
    concepts: ["Existência precede a Essência", "Liberdade Radical", "Angústia", "Má-fé"],
    flagshipWork: "O Ser e o Nada · O Existencialismo é um Humanismo",
  },
  arendt: {
    name: "Hannah Arendt",
    initials: "HA",
    lifespan: "1906–1975",
    origin: "Alemanha · EUA",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Hannah_Arendt_auf_dem_1._Kulturkritikerkongress%2C_Barbara_Niggl_Radloff%2C_FM-2019-1-5-9-16_%28cropped%29.jpg/330px-Hannah_Arendt_auf_dem_1._Kulturkritikerkongress%2C_Barbara_Niggl_Radloff%2C_FM-2019-1-5-9-16_%28cropped%29.jpg",
    summary:
      "Investigou as origens do totalitarismo e formulou o conceito de banalidade do mal para explicar como a ausência de pensamento crítico produz atrocidades burocráticas.",
    concepts: ["Banalidade do Mal", "Totalitarismo", "Vita Activa", "Espaço Público"],
    flagshipWork: "Origens do Totalitarismo · Eichmann em Jerusalém",
  },
};

export function PhilosopherPortraitInlineVisual({
  id,
  className = "",
}: {
  id: PhilosopherId;
  className?: string;
}): ReactNode {
  const profile = PHILOSOPHERS[id];
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <figure
      className={`overflow-hidden rounded-2xl border border-[#8B5CF6]/35 bg-[#0F1219] p-4 shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-[#8B5CF6]/40 bg-[#171B24] shadow-inner sm:h-32 sm:w-28">
          {!imgFailed ? (
            <img
              src={profile.imageUrl}
              alt={`Retrato histórico de ${profile.name}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#8B5CF6]/25 to-[#12151C] font-display text-2xl font-semibold text-[#C4B5FD]">
              {profile.initials}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C4B5FD]">
              <Landmark size={11} aria-hidden="true" />
              Filosofia · Retrato Histórico
            </span>
            <span className="font-mono text-[11px] text-[#A7AFBF]">
              {profile.lifespan} · {profile.origin}
            </span>
          </div>

          <figcaption className="mt-1.5 font-display text-xl font-semibold text-[#F2F4F8]">
            {profile.name}
          </figcaption>

          <p className="mt-1 text-xs leading-relaxed text-[#A7AFBF]">
            {profile.summary}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {profile.concepts.map((c) => (
              <span
                key={c}
                className="rounded-md border border-[#3A4152] bg-[#171B24] px-2 py-0.5 text-[11px] font-medium text-[#E0E7FF]"
              >
                {c}
              </span>
            ))}
          </div>

          <p className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-[#8A93A6]">
            <BookOpen size={12} aria-hidden="true" className="text-[#A78BFA]" />
            <span>
              Obra-chave: <strong className="font-semibold text-[#F2F4F8]">{profile.flagshipWork}</strong>
            </span>
          </p>
        </div>
      </div>
    </figure>
  );
}

export type PhilosophyDiagramTab = "caverna" | "conhecimento" | "contrato" | "etica";

export function PhilosophyDiagramsInlineVisual({
  initialTab = "caverna",
  className = "",
}: {
  initialTab?: PhilosophyDiagramTab;
  className?: string;
}): ReactNode {
  const [tab, setTab] = useState<PhilosophyDiagramTab>(initialTab);
  const [playing, setPlaying] = useState(false);
  const [cavernStage, setCavernStage] = useState<0 | 1 | 2>(1);

  return (
    <section
      aria-label="Diagrama interativo de Filosofia"
      className={`overflow-hidden rounded-2xl border border-[#8B5CF6]/35 bg-[#0F1219] p-4 text-[#F2F4F8] shadow-card sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C4B5FD]">
          Filosofia · Mapa Visual Interativo
        </span>
        {tab === "caverna" ? (
          <button
            type="button"
            onClick={() => {
              setPlaying((p) => {
                const next = !p;
                if (next) setCavernStage((s) => ((s + 1) % 3) as 0 | 1 | 2);
                return next;
              });
            }}
            className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#3A4152] bg-[#171B24] px-3 text-[11px] font-semibold text-[#C4B5FD] hover:border-[#8B5CF6]/60"
          >
            {playing ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
            {playing ? "Pausar luz" : "Animar ascensão"}
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(
          [
            { id: "caverna", label: "Alegoria da Caverna" },
            { id: "conhecimento", label: "Razão × Experiência" },
            { id: "contrato", label: "Contratualistas" },
            { id: "etica", label: "Ética Comparada" },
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

      {tab === "caverna" ? (
        <div className="mt-4 space-y-3">
          <svg
            viewBox="0 0 640 210"
            className="w-full rounded-xl border border-[#262B36] bg-[#0B0D12]"
            role="img"
            aria-label="Diagrama da Alegoria da Caverna de Platão"
          >
            {/* Fundo caverna -> luz solar */}
            <defs>
              <linearGradient id="caveLight" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#12151C" />
                <stop offset="55%" stopColor="#1D1A2F" />
                <stop offset="100%" stopColor="#3B2F12" />
              </linearGradient>
            </defs>
            <rect width="640" height="210" fill="url(#caveLight)" />

            {/* Etapa 0: Sombras */}
            <g
              onClick={() => setCavernStage(0)}
              className="cursor-pointer"
              opacity={cavernStage === 0 ? 1 : 0.65}
            >
              <rect x="20" y="28" width="175" height="145" rx="12" fill="#141822" stroke={cavernStage === 0 ? "#A78BFA" : "#2D3445"} strokeWidth="2" />
              <text x="108" y="54" textAnchor="middle" fill="#C4B5FD" fontSize="12" fontWeight="700">1. SOMBRAS (DOXA)</text>
              <circle cx="74" cy="105" r="18" fill="#2A3142" />
              <rect x="110" y="92" width="42" height="26" rx="4" fill="#2A3142" />
              <text x="108" y="148" textAnchor="middle" fill="#A7AFBF" fontSize="11">Opinião e ilusão sensorial</text>
            </g>

            {/* Etapa 1: Fogueira / Saída */}
            <g
              onClick={() => setCavernStage(1)}
              className="cursor-pointer"
              opacity={cavernStage === 1 ? 1 : 0.65}
            >
              <rect x="232" y="28" width="175" height="145" rx="12" fill="#181A28" stroke={cavernStage === 1 ? "#38BDF8" : "#2D3445"} strokeWidth="2" />
              <text x="320" y="54" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">2. RUPTURA CRÍTICA</text>
              <polygon points="320,76 300,122 340,122" fill="#F59E0B" opacity={playing ? 0.95 : 0.75} />
              <text x="320" y="148" textAnchor="middle" fill="#A7AFBF" fontSize="11">Estranhamento e dialética</text>
            </g>

            {/* Etapa 2: Sol / Ideia do Bem */}
            <g
              onClick={() => setCavernStage(2)}
              className="cursor-pointer"
              opacity={cavernStage === 2 ? 1 : 0.65}
            >
              <rect x="444" y="28" width="176" height="145" rx="12" fill="#1F1C18" stroke={cavernStage === 2 ? "#FBBF24" : "#2D3445"} strokeWidth="2" />
              <text x="532" y="54" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700">3. SOL (EPISTEME)</text>
              <circle cx="532" cy="98" r="22" fill="#F59E0B" opacity={playing ? 1 : 0.85} />
              <circle cx="532" cy="98" r="30" fill="none" stroke="#FDE68A" strokeDasharray="4 4" strokeWidth="1.5" />
              <text x="532" y="148" textAnchor="middle" fill="#FDE68A" fontSize="11">Mundo Inteligível · Ideia do Bem</text>
            </g>

            <path d="M 198 100 L 228 100" stroke="#8B5CF6" strokeWidth="2.5" />
            <path d="M 410 100 L 440 100" stroke="#FBBF24" strokeWidth="2.5" />
          </svg>
          <p className="text-xs leading-relaxed text-[#A7AFBF]">
            {cavernStage === 0
              ? "Fundo da Caverna: os prisioneiros tomam as sombras projetadas na parede como única realidade (Mundo Sensível / Doxa)."
              : cavernStage === 1
                ? "Caminho de Ascensão: libertar-se das correntes causa desconforto inicial — é o papel da educação filosófica e da dialética."
                : "Exterior (Sol): contemplação das Ideias eternas e da Ideia do Bem (Episteme); o filósofo tem o dever ético de retornar à pólis."}
          </p>
        </div>
      ) : tab === "conhecimento" ? (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            {
              title: "Racionalismo",
              author: "Descartes · Spinoza · Leibniz",
              color: "#8B5CF6",
              text: "A razão é a fonte primária do conhecimento seguro; existem ideias inatas independentes dos sentidos.",
            },
            {
              title: "Empirismo",
              author: "Locke · Berkeley · Hume",
              color: "#0EA5E9",
              text: "A mente nasce como tábula rasa; todo conhecimento deriva da experiência sensorial e da observação.",
            },
            {
              title: "Criticismo (Síntese)",
              author: "Immanuel Kant",
              color: "#10B981",
              text: "Os sentidos fornecem os dados (matéria), mas a razão organiza tudo com espaço, tempo e categorias a priori.",
            },
          ].map((col) => (
            <div
              key={col.title}
              className="rounded-xl border border-[#262B36] bg-[#141822] p-3.5"
              style={{ borderTop: `3px solid ${col.color}` }}
            >
              <p className="text-xs font-bold text-[#F2F4F8]">{col.title}</p>
              <p className="mt-0.5 text-[11px] font-medium text-[#C4B5FD]">{col.author}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#A7AFBF]">{col.text}</p>
            </div>
          ))}
        </div>
      ) : tab === "contrato" ? (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            {
              name: "Thomas Hobbes",
              nature: "Guerra de todos contra todos (“o homem é o lobo do homem”).",
              state: "Estado Absolutista forte (Leviatã) para garantir a vida e a paz.",
              color: "#F87171",
            },
            {
              name: "John Locke",
              nature: "Relativa paz, mas sem juiz imparcial para direitos naturais.",
              state: "Estado Liberal limitado para proteger vida, liberdade e propriedade.",
              color: "#38BDF8",
            },
            {
              name: "Jean-Jacques Rousseau",
              nature: "“Bom selvagem” corrompido pela propriedade privada.",
              state: "Democracia direta guiada pela Vontade Geral soberana do povo.",
              color: "#34D399",
            },
          ].map((c) => (
            <div
              key={c.name}
              className="rounded-xl border border-[#262B36] bg-[#141822] p-3.5"
              style={{ borderTop: `3px solid ${c.color}` }}
            >
              <p className="text-xs font-bold text-[#F2F4F8]">{c.name}</p>
              <p className="mt-1.5 text-[11px] text-[#A7AFBF]">
                <strong className="text-[#F2F4F8]">Estado de natureza:</strong> {c.nature}
              </p>
              <p className="mt-1.5 text-[11px] text-[#A7AFBF]">
                <strong className="text-[#F2F4F8]">Pacto:</strong> {c.state}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            {
              title: "Ética das Virtudes",
              author: "Aristóteles",
              focus: "Caráter e hábito: agir na justa medida entre excesso e falta para alcançar a eudaimonia.",
              color: "#A78BFA",
            },
            {
              title: "Deontologia (Dever)",
              author: "Immanuel Kant",
              focus: "Imperativo Categórico: aja apenas segundo uma máxima que possa valer como lei universal.",
              color: "#38BDF8",
            },
            {
              title: "Utilitarismo",
              author: "Bentham · Stuart Mill",
              focus: "Consequências: a ação correta maximiza o bem-estar para o maior número de pessoas.",
              color: "#FBBF24",
            },
          ].map((e) => (
            <div
              key={e.title}
              className="rounded-xl border border-[#262B36] bg-[#141822] p-3.5"
              style={{ borderTop: `3px solid ${e.color}` }}
            >
              <p className="text-xs font-bold text-[#F2F4F8]">{e.title}</p>
              <p className="mt-0.5 text-[11px] text-[#C4B5FD]">{e.author}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#A7AFBF]">{e.focus}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
