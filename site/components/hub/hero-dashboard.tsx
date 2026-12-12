"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookMarked,
  Box,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Dices,
  Flame,
  Lock,
  Newspaper,
  PenLine,
  Search,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";

import {
  ALL_CATALOG_LESSONS,
  getCatalogLessonByHref,
  SUBJECT_CATALOG,
  TOTAL_CATALOG_LESSONS,
} from "@/lib/catalog-index";
import { areas, totalSubjects, type AreaId } from "@/lib/subjects";
import {
  getMasteryRank,
  normalizeStudyPath,
  setDailyGoalXp,
  STUDY_ACHIEVEMENTS,
  useStudyProgress,
} from "@/lib/study-progress";
import { openCommandPalette } from "@/components/layout/command-palette";

type HeroTab = "progress" | "roulette" | "highlights";

const AREA_STYLES: Record<
  AreaId,
  { hex: string; softHex: string; textHex: string; glow: string; dotClass: string }
> = {
  humanas: {
    hex: "#8B5CF6",
    softHex: "#A78BFA",
    textHex: "#C4B5FD",
    glow: "rgba(139, 92, 246, 0.28)",
    dotClass: "bg-humanas",
  },
  exatas: {
    hex: "#0EA5E9",
    softHex: "#38BDF8",
    textHex: "#BAE6FD",
    glow: "rgba(14, 165, 233, 0.28)",
    dotClass: "bg-exatas",
  },
  naturezas: {
    hex: "#10B981",
    softHex: "#34D399",
    textHex: "#A7F3D0",
    glow: "rgba(16, 185, 129, 0.26)",
    dotClass: "bg-naturezas",
  },
  outros: {
    hex: "#F59E0B",
    softHex: "#FBBF24",
    textHex: "#FDE68A",
    glow: "rgba(245, 158, 11, 0.26)",
    dotClass: "bg-outros",
  },
};

const CURATED_STARTERS = [
  "/outros/redacao/redacao-uem/",
  "/outros/redacao/banco-de-repertorios/",
  "/outros/literatura/poesia-romantica/",
  "/exatas/geometria/prismas-e-piramides/",
  "/humanas/historia/era-vargas/",
  "/naturezas/biologia/genetica/",
];

const CROWN_HIGHLIGHTS: {
  title: string;
  meta: string;
  href: string;
  area: AreaId;
  icon: "pen" | "book" | "cube" | "calc" | "news";
}[] = [
  {
    title: "Atualidades & Repertório",
    meta: "Fontes oficiais a cada 30 min",
    href: "/atualidades/",
    area: "naturezas",
    icon: "news",
  },
  {
    title: "Redação na UEM",
    meta: "5 mapas mentais individuais",
    href: "/outros/redacao/redacao-uem/",
    area: "outros",
    icon: "pen",
  },
  {
    title: "60+ Repertórios por tema",
    meta: "Citações, filmes e leis",
    href: "/outros/redacao/banco-de-repertorios/",
    area: "outros",
    icon: "book",
  },
  {
    title: "Laboratório 3D de Geometria",
    meta: "Sólidos com Raio-X e rotação",
    href: "/exatas/geometria/prismas-e-piramides/",
    area: "exatas",
    icon: "cube",
  },
  {
    title: "8 Calculadoras Financeiras",
    meta: "Juros, Price, SAC e metas",
    href: "/exatas/matematica-financeira/",
    area: "exatas",
    icon: "calc",
  },
];

const HERO_TABS: { id: HeroTab; label: string }[] = [
  { id: "progress", label: "Domínio" },
  { id: "roulette", label: "Roleta" },
  { id: "highlights", label: "Destaques" },
];

export function HeroDashboard() {
  const reduceMotion = useReducedMotion();
  const {
    totalCompleted,
    lastVisited,
    streak,
    isCompleted,
    xpState,
    unlockedAchievements,
    pageProgressMap,
  } = useStudyProgress();
  const [tab, setTab] = useState<HeroTab>("progress");
  const [activeMood, setActiveMood] = useState<AreaId | null>(null);
  const [rouletteArea, setRouletteArea] = useState<AreaId | "todas">("todas");
  const [pickSeed, setPickSeed] = useState(0);
  const [diceSpin, setDiceSpin] = useState(0);
  const [pointer, setPointer] = useState({ x: 50, y: 38, inside: false });
  const [masteryMapOpen, setMasteryMapOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const lastLesson = useMemo(
    () => (lastVisited ? getCatalogLessonByHref(lastVisited.href) : undefined),
    [lastVisited],
  );

  const lastLessonPageInfo = useMemo(() => {
    if (!lastLesson) return null;
    const info = pageProgressMap[normalizeStudyPath(lastLesson.href)];
    if (!info || info.totalPages <= 1) return null;
    return info;
  }, [lastLesson, pageProgressMap]);

  const subjectMastery = useMemo(() => {
    return SUBJECT_CATALOG.filter((s) => s.kind === "lessons").map((subject) => {
      const total = subject.lessonHrefs.length;
      let done = 0;
      let explored = 0;
      for (const href of subject.lessonHrefs) {
        if (isCompleted(href)) {
          done += 1;
          explored += 1;
        } else {
          const prog = pageProgressMap[normalizeStudyPath(href)];
          if (prog && prog.readPages.length > 0) {
            explored += 1;
          }
        }
      }
      // Mostra progresso real: aulas concluídas valem 100%, aulas exploradas parcialmente valem 35%
      const weightedPct =
        total > 0
          ? Math.min(100, Math.round(((done + (explored - done) * 0.35) / total) * 100))
          : 0;
      return {
        slug: subject.slug,
        name: subject.name,
        href: subject.href,
        areaId: subject.areaId,
        done,
        explored,
        total,
        pct: weightedPct,
      };
    });
  }, [isCompleted, pageProgressMap]);

  const unlockedCount = useMemo(
    () => STUDY_ACHIEVEMENTS.filter((a) => Boolean(unlockedAchievements[a.id])).length,
    [unlockedAchievements],
  );

  const startedSubjectsCount = useMemo(
    () => subjectMastery.filter((s) => s.explored > 0).length,
    [subjectMastery],
  );

  const dailyGoalPct = Math.min(
    100,
    Math.round((xpState.dailyXp / Math.max(1, xpState.dailyGoal)) * 100),
  );

  const areaStats = useMemo(
    () =>
      areas.map((area) => {
        const subjectsInArea = SUBJECT_CATALOG.filter((s) => s.areaId === area.id);
        const lessonHrefs = subjectsInArea.flatMap((s) => s.lessonHrefs);
        const done = lessonHrefs.filter((href) => isCompleted(href)).length;
        const total = lessonHrefs.length;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        return {
          id: area.id,
          label: area.label,
          tagline: area.tagline,
          subjectCount: area.subjects.length,
          done,
          total,
          pct,
        };
      }),
    [isCompleted],
  );

  const suggestedLesson = useMemo(() => {
    const poolBase =
      rouletteArea === "todas"
        ? ALL_CATALOG_LESSONS
        : ALL_CATALOG_LESSONS.filter((item) => item.areaId === rouletteArea);
    if (poolBase.length === 0) return undefined;

    if (pickSeed === 0 && rouletteArea === "todas") {
      for (const href of CURATED_STARTERS) {
        const found = getCatalogLessonByHref(href);
        if (found && !isCompleted(found.href)) return found;
      }
      return poolBase[0];
    }

    const pending = poolBase.filter((item) => !isCompleted(item.href));
    const pool = pending.length > 0 ? pending : poolBase;
    return pool[pickSeed % pool.length];
  }, [pickSeed, rouletteArea, isCompleted]);

  function handleRollTopic() {
    setDiceSpin((prev) => prev + 180);
    setPickSeed((prev) => {
      const len = ALL_CATALOG_LESSONS.length || 1;
      const step = Math.floor(Math.random() * Math.max(1, len - 1)) + 1;
      return (prev + step) % len;
    });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y, inside: true });
  }

  const overallPct =
    TOTAL_CATALOG_LESSONS > 0
      ? Math.round((totalCompleted / TOTAL_CATALOG_LESSONS) * 100)
      : 0;
  const rank = getMasteryRank(totalCompleted, TOTAL_CATALOG_LESSONS);

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference -
    (Math.min(100, Math.max(totalCompleted > 0 ? 4 : 0, overallPct)) / 100) *
      circumference;

  const moodGlow = activeMood
    ? AREA_STYLES[activeMood].glow
    : "rgba(139, 92, 246, 0.18)";
  const moodHex = activeMood ? AREA_STYLES[activeMood].hex : "#C7D2FE";

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer((p) => ({ ...p, inside: false }))}
      className="relative isolate overflow-hidden pb-12 pt-10 md:pb-16 md:pt-16"
    >
      {/* Atmosfera profunda + aurora flutuante + spotlight reativo ao cursor */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid-subtle absolute inset-0 opacity-90" />

        {/* Orbes em camadas com transição dinâmica para a área em foco */}
        <div
          className="hero-aurora-float absolute -left-24 -top-28 h-[24rem] w-[24rem] rounded-full blur-[110px] transition-colors duration-500"
          style={{
            backgroundColor: activeMood ? AREA_STYLES[activeMood].hex : "#8B5CF6",
            opacity: activeMood ? 0.22 : 0.17,
          }}
        />
        <div
          className="hero-aurora-float absolute right-0 top-0 h-[22rem] w-[22rem] rounded-full blur-[110px] transition-colors duration-500"
          style={{
            animationDelay: "-5s",
            backgroundColor: activeMood ? AREA_STYLES[activeMood].softHex : "#0EA5E9",
            opacity: activeMood ? 0.19 : 0.15,
          }}
        />
        <div
          className="absolute -bottom-24 left-1/3 h-[18rem] w-[28rem] rounded-full blur-[115px] transition-colors duration-500"
          style={{
            backgroundColor: activeMood ? AREA_STYLES[activeMood].hex : "#F59E0B",
            opacity: 0.12,
          }}
        />

        {/* Halo luminoso seguindo suavemente o ponteiro */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: pointer.inside ? 1 : 0,
            background: `radial-gradient(520px circle at ${pointer.x}% ${pointer.y}%, ${moodGlow}, transparent 68%)`,
          }}
        />
      </div>

      <div className="container-page relative">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          {/* COLUNA ESQUERDA: Editorial Esculpido + Ações Interativas */}
          <div className="min-w-0">
            <div className="reveal inline-flex flex-wrap items-center gap-2 rounded-full border border-line-strong bg-surface/85 px-3.5 py-1.5 shadow-hair backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full transition-colors duration-300"
                style={{
                  backgroundColor: activeMood ? moodHex : "#10B981",
                  boxShadow: `0 0 10px ${activeMood ? moodHex : "#10B981"}`,
                }}
              />
              <span className="text-label uppercase text-text-soft">
                Ensino Médio · {totalSubjects} matérias · {TOTAL_CATALOG_LESSONS} aulas
              </span>
            </div>

            <h1
              className="reveal mt-5 max-w-[14ch] font-display text-[clamp(2.85rem,2.1rem+3.6vw,4.5rem)] font-semibold leading-[1.01] tracking-[-0.035em] [text-wrap:balance]"
              style={{ animationDelay: "40ms" }}
            >
              <span className="hero-title-ink">
                Tudo em um{" "}
              </span>
              <span className="relative inline-block">
                <em className="hero-shimmer-word bg-clip-text font-normal italic text-transparent">
                  só
                </em>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 inset-x-0 h-[3px] rounded-full opacity-80 transition-all duration-300"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${moodHex}, transparent)`,
                  }}
                />
              </span>
              <span className="hero-title-ink">
                {" "}
                lugar
              </span>
            </h1>

            <p
              className="reveal mt-5 max-w-[48ch] text-lead text-text-soft [text-wrap:pretty]"
              style={{ animationDelay: "75ms" }}
            >
              Profundidade de cursinho em uma interface rápida e sem distrações: teoria completa,
              laboratórios visuais 3D, obras literárias e mapas mentais para ENEM, UFPR, UEM, UEL e
              UNIOESTE.
            </p>

            {/* Botões de ação principal + Command Palette */}
            <div
              className="reveal mt-7 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "110ms" }}
            >
              {lastLesson ? (
                <Link
                  href={lastLesson.href}
                  className="hero-cta-sheen group inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-full bg-text px-6 py-3 text-sm font-semibold text-inverse shadow-lift transition-[background-color,transform] duration-base ease-standard hover:bg-text/95 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
                >
                  <Sparkles size={16} aria-hidden="true" className="shrink-0" />
                  <span className="max-w-[22ch] truncate sm:max-w-[28ch]">
                    Retomar: {lastLesson.title}
                  </span>
                  {lastLessonPageInfo ? (
                    <span className="rounded-full bg-bg/20 px-2 py-0.5 font-mono text-[11px] tabular-nums">
                      P.{lastLessonPageInfo.lastPage + 1}/{lastLessonPageInfo.totalPages}
                    </span>
                  ) : null}
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-base group-hover:translate-x-1"
                  />
                </Link>
              ) : (
                <a
                  href="#materias"
                  className="hero-cta-sheen group inline-flex min-h-12 items-center gap-2 rounded-full bg-text px-6 py-3 text-sm font-semibold text-inverse shadow-lift transition-[background-color,transform] duration-base ease-standard hover:bg-text/95 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
                >
                  Começar a estudar
                  <ArrowDown
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-base group-hover:translate-y-0.5"
                  />
                </a>
              )}

              <button
                type="button"
                onClick={openCommandPalette}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-line-ui bg-surface/85 px-5 py-3 text-sm font-medium text-text backdrop-blur-md transition-[background-color,border-color,transform] duration-base ease-standard hover:border-focus/70 hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
              >
                <Search size={16} aria-hidden="true" className="text-focus" />
                <span>Explorar {TOTAL_CATALOG_LESSONS} aulas</span>
                <kbd className="hidden rounded-xs border border-line-strong bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-text-muted sm:inline-block">
                  Ctrl K
                </kbd>
              </button>
            </div>

            {/* Faixa interativa de Atmosfera das 4 Áreas */}
            <div
              className="reveal mt-7 flex flex-wrap items-center gap-2"
              style={{ animationDelay: "140ms" }}
              aria-label="Atalhos das 4 áreas de conhecimento"
            >
              {areaStats.map((area) => {
                const st = AREA_STYLES[area.id];
                const focused = activeMood === area.id;
                return (
                  <a
                    key={area.id}
                    href={`#${area.id}`}
                    onMouseEnter={() => setActiveMood(area.id)}
                    onMouseLeave={() => setActiveMood(null)}
                    onFocus={() => setActiveMood(area.id)}
                    onBlur={() => setActiveMood(null)}
                    className="group inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-all duration-base focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]"
                    style={{
                      borderColor: focused
                        ? `color-mix(in srgb, ${st.hex} 65%, transparent)`
                        : "var(--line-strong)",
                      backgroundColor: focused
                        ? `color-mix(in srgb, ${st.hex} 16%, var(--surface))`
                        : "color-mix(in srgb, var(--surface) 88%, transparent)",
                      color: focused ? "var(--text)" : "var(--text-soft)",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full transition-transform duration-base group-hover:scale-125 ${st.dotClass}`}
                      style={{ boxShadow: focused ? `0 0 10px ${st.hex}` : "none" }}
                    />
                    <span>{area.label}</span>
                    <span className="font-mono text-[10px] opacity-75">{area.total}</span>
                  </a>
                );
              })}
            </div>
            <p className="sr-only">{totalSubjects} matérias disponíveis.</p>
          </div>

          {/* COLUNA DIREITA: Central Interativa Bento com 3 Abas */}
          <div
            className="reveal relative min-w-0 overflow-hidden rounded-2xl border border-line-strong bg-surface/90 p-5 shadow-lift backdrop-blur-2xl sm:p-6"
            style={{ animationDelay: "90ms" }}
          >
            {/* Borda superior espectral viva */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-all duration-500"
              style={{
                background: activeMood
                  ? `linear-gradient(90deg, transparent, ${AREA_STYLES[activeMood].hex}, transparent)`
                  : "linear-gradient(90deg, #8B5CF6, #0EA5E9, #10B981, #F59E0B)",
              }}
            />
            {/* Brilho interno suave */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-[70px] transition-colors duration-500"
              style={{
                backgroundColor: activeMood ? AREA_STYLES[activeMood].hex : "#0EA5E9",
                opacity: 0.16,
              }}
            />

            {/* Cabeçalho da Central: Abas deslizantes + Streak */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
              <div
                role="tablist"
                aria-label="Modos do painel inicial"
                className="inline-flex items-center gap-1 rounded-full border border-line bg-deep/80 p-1"
              >
                {HERO_TABS.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.id)}
                      className={`relative isolate inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                        active ? "text-text" : "text-text-muted hover:text-text-soft"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="hero-bento-tab"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 rounded-full border border-line-strong bg-surface-3 shadow-hair"
                        />
                      ) : null}
                      {item.id === "progress" ? (
                        <Target size={12} aria-hidden="true" />
                      ) : item.id === "roulette" ? (
                        <Dices size={12} aria-hidden="true" />
                      ) : (
                        <Compass size={12} aria-hidden="true" />
                      )}
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <span
                className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold tabular-nums ${
                  streak > 0
                    ? "border-outros/45 bg-outros/15 text-[#fde68a]"
                    : "border-line bg-surface-2 text-text-muted"
                }`}
              >
                <Flame
                  size={12}
                  aria-hidden="true"
                  className={streak > 0 ? "text-outros" : "text-text-muted"}
                />
                {streak > 0 ? `${streak} ${streak === 1 ? "dia" : "dias"}` : "Pronto"}
              </span>
            </div>

            {/* Conteúdo animado das 3 Abas */}
            <AnimatePresence mode="wait" initial={false}>
              {tab === "progress" ? (
                <motion.div
                  key="tab-progress"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  {/* Anel de Domínio + Patente */}
                  <div className="flex items-center gap-4">
                    <div className="relative grid h-[4.75rem] w-[4.75rem] shrink-0 place-items-center">
                      <svg viewBox="0 0 76 76" aria-hidden="true" className="h-full w-full -rotate-90">
                        <circle
                          cx="38"
                          cy="38"
                          r={radius}
                          fill="none"
                          stroke="#1E232E"
                          strokeWidth="6"
                        />
                        <circle
                          cx="38"
                          cy="38"
                          r={radius}
                          fill="none"
                          stroke="url(#hero-ring-v2)"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          className="transition-[stroke-dashoffset] duration-500 ease-out"
                        />
                        <defs>
                          <linearGradient id="hero-ring-v2" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#8B5CF6" />
                            <stop offset="50%" stopColor="#0EA5E9" />
                            <stop offset="100%" stopColor="#10B981" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="absolute font-mono text-xs font-semibold tabular-nums text-text">
                        {overallPct}%
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-focus">
                        <Award size={12} aria-hidden="true" />
                        {rank.title}
                      </span>
                      <p className="mt-1.5 text-sm font-semibold tabular-nums text-text">
                        {totalCompleted} de {TOTAL_CATALOG_LESSONS} aulas concluídas
                      </p>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {totalCompleted === 0
                          ? "Passe o mouse nas áreas abaixo ou conclua sua primeira aula."
                          : rank.nextAt
                            ? `Faltam ${Math.max(1, rank.nextAt - totalCompleted)} aulas para evoluir.`
                            : "Você completou 100% do painel!"}
                      </p>
                    </div>
                  </div>

                  {/* Barra de Meta Diária de XP + Conquistas */}
                  <div className="mt-4 rounded-xl border border-line bg-deep/75 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
                        <Zap size={13} aria-hidden="true" className="text-outros" />
                        Meta diária: {xpState.dailyXp} / {xpState.dailyGoal} XP
                      </span>
                      <div className="flex items-center gap-1">
                        {[30, 50, 100].map((goalOpt) => (
                          <button
                            key={goalOpt}
                            type="button"
                            onClick={() => setDailyGoalXp(goalOpt)}
                            aria-pressed={xpState.dailyGoal === goalOpt}
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                              xpState.dailyGoal === goalOpt
                                ? "border border-outros/50 bg-outros/15 text-[#FDE68A]"
                                : "border border-line bg-surface-2 text-text-muted hover:text-text"
                            }`}
                          >
                            {goalOpt}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Progresso da meta diária de XP"
                      aria-valuenow={dailyGoalPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-3"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-outros via-[#FBBF24] to-naturezas transition-[width] duration-300"
                        style={{
                          width: `${xpState.dailyXp > 0 ? Math.max(6, dailyGoalPct) : 0}%`,
                        }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums text-text-muted">
                      <span>{xpState.totalXp.toLocaleString("pt-BR")} XP acumulados</span>
                      <button
                        type="button"
                        onClick={() => setMasteryMapOpen(true)}
                        className="inline-flex items-center gap-1 font-medium text-[#FDE68A] hover:underline focus-visible:outline-none focus-visible:shadow-focus"
                      >
                        <Trophy size={11} aria-hidden="true" />
                        {unlockedCount}/{STUDY_ACHIEVEMENTS.length} conquistas
                      </button>
                    </div>
                  </div>

                  {/* 4 Cards Vivos por Área (hover ilumina todo o Hero na cor da área!) */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    {areaStats.map((area) => {
                      const st = AREA_STYLES[area.id];
                      const focused = activeMood === area.id;
                      return (
                        <a
                          key={area.id}
                          href={`#${area.id}`}
                          onMouseEnter={() => setActiveMood(area.id)}
                          onMouseLeave={() => setActiveMood(null)}
                          className="group rounded-xl border bg-surface-2/75 p-3 transition-all duration-base hover:-translate-y-0.5 focus-visible:outline-none focus-visible:shadow-focus"
                          style={{
                            borderColor: focused
                              ? `color-mix(in srgb, ${st.hex} 55%, transparent)`
                              : "var(--line)",
                            boxShadow: focused ? `0 12px 28px -14px ${st.glow}` : "none",
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
                              <span
                                aria-hidden="true"
                                className={`h-2 w-2 rounded-full ${st.dotClass}`}
                                style={{ boxShadow: `0 0 8px ${st.hex}` }}
                              />
                              {area.label}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-text-muted">
                              {area.done}/{area.total}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg/90">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${area.done > 0 ? Math.max(8, area.pct) : focused ? 18 : 0}%`,
                                opacity: area.done > 0 ? 1 : 0.45,
                                backgroundColor: st.hex,
                              }}
                            />
                          </div>
                          <p className="mt-1.5 flex items-center justify-between text-[11px] text-text-muted group-hover:text-text-soft">
                            <span>{area.subjectCount} matérias</span>
                            <ArrowUpRight size={12} aria-hidden="true" />
                          </p>
                        </a>
                      );
                    })}
                  </div>
                </motion.div>
              ) : tab === "roulette" ? (
                <motion.div
                  key="tab-roulette"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-3.5"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["todas", "humanas", "exatas", "naturezas", "outros"] as const).map(
                      (areaKey) => {
                        const active = rouletteArea === areaKey;
                        const label =
                          areaKey === "todas"
                            ? "Todas"
                            : areas.find((a) => a.id === areaKey)?.label ?? areaKey;
                        return (
                          <button
                            key={areaKey}
                            type="button"
                            onClick={() => {
                              setRouletteArea(areaKey);
                              setPickSeed((p) => p + 1);
                            }}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                              active
                                ? "border-focus/60 bg-surface-3 text-text"
                                : "border-line bg-surface-2 text-text-muted hover:text-text"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      },
                    )}
                  </div>

                  {suggestedLesson ? (
                    <div className="rounded-xl border border-line-strong bg-surface-2/95 p-4">
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${AREA_STYLES[suggestedLesson.areaId].dotClass}`}
                        />
                        <span
                          className="font-semibold"
                          style={{ color: AREA_STYLES[suggestedLesson.areaId].textHex }}
                        >
                          {suggestedLesson.subjectName}
                        </span>
                        {suggestedLesson.year ? (
                          <span className="text-text-muted">· {suggestedLesson.year}º ano</span>
                        ) : null}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold text-text">
                        {suggestedLesson.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-soft">
                        {suggestedLesson.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Link
                          href={suggestedLesson.href}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-text px-4 text-xs font-semibold text-inverse transition-transform hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96]"
                        >
                          Estudar agora
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={handleRollTopic}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-ui bg-surface px-3.5 text-xs font-semibold text-text-soft transition-colors hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96]"
                        >
                          <Dices
                            size={14}
                            aria-hidden="true"
                            className="text-focus transition-transform duration-300 ease-snap"
                            style={{ transform: reduceMotion ? undefined : `rotate(${diceSpin}deg)` }}
                          />
                          Sortear outro tema
                        </button>
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              ) : (
                <motion.div
                  key="tab-highlights"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  {CROWN_HIGHLIGHTS.map((item) => {
                    const st = AREA_STYLES[item.area];
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onMouseEnter={() => setActiveMood(item.area)}
                        onMouseLeave={() => setActiveMood(null)}
                        className="group flex flex-col justify-between gap-2 rounded-xl border border-line bg-surface-2/85 p-3.5 transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="grid h-8 w-8 place-items-center rounded-sm"
                            style={{
                              backgroundColor: `color-mix(in srgb, ${st.hex} 16%, transparent)`,
                              color: st.textHex,
                            }}
                          >
                            {item.icon === "news" ? (
                              <Newspaper size={15} aria-hidden="true" />
                            ) : item.icon === "pen" ? (
                              <PenLine size={15} aria-hidden="true" />
                            ) : item.icon === "book" ? (
                              <BookMarked size={15} aria-hidden="true" />
                            ) : item.icon === "cube" ? (
                              <Box size={15} aria-hidden="true" />
                            ) : (
                              <Calculator size={15} aria-hidden="true" />
                            )}
                          </span>
                          <ArrowUpRight
                            size={14}
                            aria-hidden="true"
                            className="text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-text"
                          />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-text">{item.title}</p>
                          <p className="mt-0.5 text-[11px] text-text-muted">{item.meta}</p>
                        </div>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Rodapé rápido da Central (sempre visível na aba Domínio) */}
            {tab === "progress" && suggestedLesson ? (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-deep/75 px-3.5 py-2.5">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.07em] text-text-muted">
                    Sugestão rápida
                  </span>
                  <p className="truncate text-xs font-semibold text-text">
                    {suggestedLesson.subjectName}: {suggestedLesson.title}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleRollTopic}
                    aria-label="Sortear outro tema"
                    title="Sortear outro tema"
                    className="grid h-8 w-8 place-items-center rounded-full border border-line-strong bg-surface-2 text-focus transition-colors hover:border-line-ui hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.95]"
                  >
                    <Dices
                      size={14}
                      aria-hidden="true"
                      className="transition-transform duration-300 ease-snap"
                      style={{ transform: reduceMotion ? undefined : `rotate(${diceSpin}deg)` }}
                    />
                  </button>
                  <Link
                    href={suggestedLesson.href}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-text px-3 text-xs font-semibold text-inverse transition-transform hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96]"
                  >
                    Abrir
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Painel expansível: Mapa de Domínio das 15 Matérias + Conquistas */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-line-strong bg-surface/85 shadow-hair backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setMasteryMapOpen((prev) => !prev)}
            aria-expanded={masteryMapOpen}
            className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2/70 focus-visible:outline-none focus-visible:shadow-focus sm:px-5"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid h-7 w-7 place-items-center rounded-lg border border-outros/35 bg-outros/12 text-[#FDE68A]"
              >
                <Trophy size={14} />
              </span>
              <span className="text-xs font-semibold text-text sm:text-sm">
                Mapa de Domínio das {subjectMastery.length} Matérias &amp; Conquistas
              </span>
              <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-text-soft">
                {startedSubjectsCount}/{subjectMastery.length} iniciadas · {unlockedCount}/{STUDY_ACHIEVEMENTS.length} conquistas · {xpState.totalXp} XP
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-text-muted">
              {masteryMapOpen ? (
                <>
                  Recolher <ChevronUp size={15} aria-hidden="true" />
                </>
              ) : (
                <>
                  Ver mapa completo <ChevronDown size={15} aria-hidden="true" />
                </>
              )}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {masteryMapOpen ? (
              <motion.div
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-line"
              >
                <div className="space-y-6 p-4 sm:p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-text-soft">
                        Progresso por matéria (aulas concluídas e páginas exploradas)
                      </h2>
                      <span className="text-[11px] text-text-muted">
                        Clique em qualquer disciplina para estudar
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                      {subjectMastery.map((item) => {
                        const st = AREA_STYLES[item.areaId];
                        return (
                          <Link
                            key={item.slug}
                            href={item.href}
                            className="group rounded-xl border border-line bg-surface-2/75 p-3 transition-[border-color,background-color,transform] duration-base hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-text">
                                <span
                                  aria-hidden="true"
                                  className={`h-2 w-2 shrink-0 rounded-full ${st.dotClass}`}
                                />
                                <span className="truncate">{item.name}</span>
                              </span>
                              <span className="shrink-0 font-mono text-[11px] tabular-nums text-text-muted">
                                {item.pct}%
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                              <div
                                className="h-full rounded-full transition-[width] duration-300"
                                style={{
                                  width: `${item.pct > 0 ? Math.max(8, item.pct) : 0}%`,
                                  backgroundColor: st.hex,
                                }}
                              />
                            </div>
                            <p className="mt-1.5 flex items-center justify-between text-[10px] tabular-nums text-text-muted">
                              <span>
                                {item.done}/{item.total} concluídas
                              </span>
                              {item.explored > item.done ? (
                                <span style={{ color: st.textHex }}>
                                  +{item.explored - item.done} em curso
                                </span>
                              ) : null}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-line pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-text-soft">
                        Conquistas de Estudo ({unlockedCount}/{STUDY_ACHIEVEMENTS.length})
                      </h2>
                      <span className="text-[11px] text-text-muted">
                        +5 XP por página · +10 XP por intuição · +15 XP por laboratório · +25 XP por aula
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {STUDY_ACHIEVEMENTS.map((ach) => {
                        const isUnlocked = Boolean(unlockedAchievements[ach.id]);
                        const st = AREA_STYLES[ach.accent];
                        return (
                          <div
                            key={ach.id}
                            className={`rounded-xl border p-3 transition-colors ${
                              isUnlocked
                                ? "bg-surface-2/90"
                                : "border-line bg-deep/60 opacity-75"
                            }`}
                            style={{
                              borderColor: isUnlocked
                                ? `color-mix(in srgb, ${st.hex} 45%, var(--line))`
                                : undefined,
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                  isUnlocked ? "text-text" : "text-text-muted"
                                }`}
                              >
                                {isUnlocked ? (
                                  <CheckCircle2
                                    size={13}
                                    aria-hidden="true"
                                    style={{ color: st.hex }}
                                  />
                                ) : (
                                  <Lock size={12} aria-hidden="true" className="text-text-muted" />
                                )}
                                {ach.title}
                              </span>
                              <span
                                className="rounded-full border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
                                style={{
                                  borderColor: isUnlocked
                                    ? `color-mix(in srgb, ${st.hex} 40%, var(--line))`
                                    : "var(--line)",
                                  color: isUnlocked ? st.textHex : "var(--text-muted)",
                                }}
                              >
                                +{ach.xpBonus} XP
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] leading-snug text-text-muted">
                              {ach.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
