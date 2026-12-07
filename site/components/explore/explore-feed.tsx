"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookmarkCheck,
  BookmarkPlus,
  Compass,
  Eye,
  Flame,
  Landmark,
  Lightbulb,
  PenTool,
  Shuffle,
  Sigma,
  Sparkles,
  Zap,
} from "lucide-react";

import exploreCardsRaw from "@/lib/explore-cards.json";
import { useFlashcardsStore } from "@/lib/flashcards-sm2";
import { renderFormulaKatex } from "@/lib/katex-formula";
import { recordExploreCardSeen, useStudyProgress } from "@/lib/study-progress";
import { triggerSparkBurst } from "@/components/topics/spark-burst";

export type ExploreCardKind =
  | "conceito"
  | "formula"
  | "pegadinha"
  | "pensador"
  | "repertorio";

export type ExploreAreaId = "humanas" | "exatas" | "naturezas" | "outros";

export type ExploreCard = {
  id: string;
  kind: ExploreCardKind;
  areaId: ExploreAreaId;
  subject: string;
  title: string;
  prompt: string;
  insight: string;
  formula?: string;
  imageUrl?: string;
  initials?: string;
  href: string;
};

const ALL_CARDS = exploreCardsRaw as ExploreCard[];

const AREA_META: Record<
  ExploreAreaId,
  { label: string; dotClass: string; borderClass: string; accentHex: string }
> = {
  humanas: {
    label: "Humanas",
    dotClass: "bg-humanas",
    borderClass: "border-humanas/40",
    accentHex: "#8B5CF6",
  },
  exatas: {
    label: "Exatas",
    dotClass: "bg-exatas",
    borderClass: "border-exatas/40",
    accentHex: "#0EA5E9",
  },
  naturezas: {
    label: "Naturezas",
    dotClass: "bg-naturezas",
    borderClass: "border-naturezas/40",
    accentHex: "#10B981",
  },
  outros: {
    label: "Outros",
    dotClass: "bg-outros",
    borderClass: "border-outros/40",
    accentHex: "#F59E0B",
  },
};

const KIND_LABELS: Record<ExploreCardKind, string> = {
  conceito: "Conceito em 30s",
  formula: "Fórmula Visual",
  pegadinha: "Pegadinha",
  pensador: "Pensador",
  repertorio: "Repertório",
};

function KindIcon({ kind }: { kind: ExploreCardKind }) {
  switch (kind) {
    case "formula":
      return <Sigma size={13} aria-hidden="true" />;
    case "pegadinha":
      return <AlertTriangle size={13} aria-hidden="true" />;
    case "pensador":
      return <Landmark size={13} aria-hidden="true" />;
    case "repertorio":
      return <PenTool size={13} aria-hidden="true" />;
    default:
      return <Lightbulb size={13} aria-hidden="true" />;
  }
}

export function ExploreFeed() {
  const reduceMotion = useReducedMotion();
  const { xpState, streak } = useStudyProgress();
  const { review, cards: savedFlashcards } = useFlashcardsStore();

  const [areaFilter, setAreaFilter] = useState<ExploreAreaId | "todas">("todas");
  const [kindFilter, setKindFilter] = useState<ExploreCardKind | "todos">("todos");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [justEarned, setJustEarned] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const deck = useMemo(() => {
    const filtered = ALL_CARDS.filter((c) => {
      if (areaFilter !== "todas" && c.areaId !== areaFilter) return false;
      if (kindFilter !== "todos" && c.kind !== kindFilter) return false;
      return true;
    });
    if (shuffleSeed === 0) return filtered;
    const copy = [...filtered];
    let s = shuffleSeed * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [areaFilter, kindFilter, shuffleSeed]);

  const safeIdx = deck.length > 0 ? ((index % deck.length) + deck.length) % deck.length : 0;
  const current = deck[safeIdx] ?? null;

  const isAlreadySeen = Boolean(current && xpState.exploreSeenIds.includes(current.id));
  const isSavedInSm2 = Boolean(
    current && savedFlashcards.some((c) => c.id === `explore::${current.id}`),
  );

  const formulaHtml = useMemo(() => {
    if (!current?.formula) return "";
    return renderFormulaKatex(current.formula);
  }, [current?.formula]);

  const handleReveal = useCallback(
    (clientX?: number, clientY?: number) => {
      if (!current) return;
      if (revealed) return;
      setRevealed(true);
      const res = recordExploreCardSeen(current.id);
      if (!res.alreadyDone && res.xpGained > 0) {
        setJustEarned(true);
        triggerSparkBurst(clientX, clientY);
      }
    },
    [current, revealed],
  );

  const goStep = useCallback(
    (delta: number) => {
      if (deck.length === 0) return;
      setIndex((prev) => (prev + delta + deck.length) % deck.length);
      setRevealed(false);
      setJustEarned(false);
      setSavedNotice(false);
    },
    [deck.length],
  );

  const handleShuffle = () => {
    setShuffleSeed((s) => s + 1);
    setIndex(0);
    setRevealed(false);
    setJustEarned(false);
    setSavedNotice(false);
  };

  const handleSaveToSm2 = () => {
    if (!current) return;
    review(
      {
        id: `explore::${current.id}`,
        front: current.prompt,
        back: current.formula ? `${current.formula} — ${current.insight}` : current.insight,
        tag: KIND_LABELS[current.kind],
        lessonKey: current.href.replace(/^\/+|\/+$/g, ""),
        subjectName: current.subject,
        topicTitle: current.title,
        href: current.href,
      },
      3,
    );
    setSavedNotice(true);
  };

  useEffect(() => {
    setIndex(0);
    setRevealed(false);
    setJustEarned(false);
    setSavedNotice(false);
  }, [areaFilter, kindFilter]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goStep(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goStep(-1);
      } else if (e.key === " ") {
        e.preventDefault();
        if (!revealed) handleReveal();
        else goStep(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goStep, handleReveal, revealed]);

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) >= 48) {
      goStep(dx < 0 ? 1 : -1);
    }
  };

  const dailyPct = Math.min(
    100,
    Math.round((xpState.dailyXp / Math.max(1, xpState.dailyGoal)) * 100),
  );

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mx-auto w-full max-w-[46rem]">
        {/* Cabeçalho & telemetria rápida */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-exatas/40 bg-exatas/12 px-3 py-1 text-xs font-semibold text-[#bae6fd]">
              <Compass size={13} aria-hidden="true" />
              Estudo Passivo · 1 Conceito em 30s
            </span>
            <h1 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              Explorar Conhecimento
            </h1>
            <p className="mt-1.5 text-sm text-text-soft">
              Passe cartões curtos de fórmulas, pegadinhas, pensadores e repertórios. Use{" "}
              <kbd className="rounded border border-line-strong bg-surface-2 px-1.5 py-0.5 font-mono text-[11px]">
                Espaço
              </kbd>{" "}
              ou arraste no celular.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outros/40 bg-outros/12 px-3 py-1.5 font-mono text-xs font-semibold tabular-nums text-[#fde68a]">
              <Zap size={13} aria-hidden="true" className="text-outros" />
              {xpState.dailyXp}/{xpState.dailyGoal} XP ({dailyPct}%)
            </span>
            {streak > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums text-text-soft">
                <Flame size={13} aria-hidden="true" className="text-outros" />
                {streak}d
              </span>
            ) : null}
          </div>
        </header>

        {/* Filtros por área e tipo */}
        <div className="mt-5 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por área">
            {(["todas", "humanas", "exatas", "naturezas", "outros"] as const).map((area) => {
              const active = areaFilter === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setAreaFilter(area)}
                  aria-pressed={active}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-line-ui bg-text text-inverse"
                      : "border-line bg-surface text-text-soft hover:border-line-strong hover:text-text"
                  }`}
                >
                  {area !== "todas" ? (
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${AREA_META[area].dotClass}`}
                    />
                  ) : null}
                  <span>{area === "todas" ? "Todas áreas" : AREA_META[area].label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por tipo de cartão">
            {(
              [
                { id: "todos", label: "Tudo" },
                { id: "conceito", label: "Conceitos" },
                { id: "formula", label: "Fórmulas" },
                { id: "pegadinha", label: "Pegadinhas" },
                { id: "pensador", label: "Pensadores" },
                { id: "repertorio", label: "Repertórios" },
              ] as const
            ).map((k) => {
              const active = kindFilter === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKindFilter(k.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-8 items-center rounded-full border px-3 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    active
                      ? "border-exatas/50 bg-exatas/15 text-[#bae6fd]"
                      : "border-line bg-surface-2/80 text-text-muted hover:text-text"
                  }`}
                >
                  {k.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cartão Principal Deslizável */}
        <div
          className="mt-6"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {current ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={current.id}
                data-area={current.areaId}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
                transition={{ duration: 0.18 }}
                className={`relative overflow-hidden rounded-2xl border ${AREA_META[current.areaId].borderClass} bg-surface p-5 shadow-lift sm:p-7`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
                  style={{ backgroundColor: AREA_META[current.areaId].accentHex }}
                />

                {/* Topo do cartão */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-text">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${AREA_META[current.areaId].dotClass}`}
                      />
                      {current.subject}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-text)]">
                      <KindIcon kind={current.kind} />
                      {KIND_LABELS[current.kind]}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-text-muted">
                    <span>
                      {safeIdx + 1} / {deck.length}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        isAlreadySeen || justEarned
                          ? "border-naturezas/40 bg-naturezas/15 text-[#a7f3d0]"
                          : "border-outros/40 bg-outros/12 text-[#fde68a]"
                      }`}
                    >
                      {isAlreadySeen || justEarned ? "✓ +5 XP" : "+5 XP"}
                    </span>
                  </span>
                </div>

                {/* Conteúdo do Pensador (retrato se houver) */}
                {current.kind === "pensador" ? (
                  <div className="mt-5 flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line-strong bg-surface-2">
                      {current.imageUrl && !imgFailed[current.id] ? (
                        <img
                          src={current.imageUrl}
                          alt={current.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgFailed((prev) => ({ ...prev, [current.id]: true }))
                          }
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center font-display text-xl font-semibold text-[var(--accent-text)]">
                          {current.initials || "Φ"}
                        </div>
                      )}
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-semibold text-text sm:text-2xl">
                        {current.title}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-text-soft">
                        {current.prompt}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5">
                    <h2 className="font-display text-xl font-semibold leading-snug text-text sm:text-2xl">
                      {current.prompt}
                    </h2>
                    {current.kind !== "conceito" && current.kind !== "pegadinha" ? (
                      <p className="mt-1.5 text-xs font-medium text-text-muted">
                        {current.title}
                      </p>
                    ) : null}
                  </div>
                )}

                {/* Área Revelável */}
                <div className="mt-6">
                  {!revealed ? (
                    <button
                      type="button"
                      onClick={(e) => handleReveal(e.clientX, e.clientY)}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/50 bg-[var(--accent)]/15 px-5 py-3 text-sm font-semibold text-text transition-all hover:bg-[var(--accent)]/24 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.99]"
                    >
                      <Eye size={16} aria-hidden="true" />
                      <span>Tocar para revelar intuição (+5 XP)</span>
                    </button>
                  ) : (
                    <motion.div
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4 rounded-xl border border-naturezas/35 bg-surface-2/85 p-4 sm:p-5"
                    >
                      {formulaHtml ? (
                        <div
                          className="overflow-x-auto rounded-lg border border-line bg-surface px-4 py-3 text-center text-lg text-text"
                          dangerouslySetInnerHTML={{ __html: formulaHtml }}
                        />
                      ) : null}

                      <p className="text-sm leading-relaxed text-text sm:text-base">
                        {current.insight}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a7f3d0]">
                          <Sparkles size={13} aria-hidden="true" />
                          {justEarned
                            ? "+5 XP adicionados à sua meta!"
                            : "Conceito revisado."}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleSaveToSm2}
                            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                              savedNotice || isSavedInSm2
                                ? "border-naturezas/45 bg-naturezas/15 text-[#a7f3d0]"
                                : "border-line-strong bg-surface text-text-soft hover:text-text"
                            }`}
                          >
                            {savedNotice || isSavedInSm2 ? (
                              <>
                                <BookmarkCheck size={14} aria-hidden="true" />
                                Salvo na Revisão
                              </>
                            ) : (
                              <>
                                <BookmarkPlus size={14} aria-hidden="true" />
                                Salvar na Revisão SM-2
                              </>
                            )}
                          </button>

                          <Link
                            href={current.href}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-text px-3.5 text-xs font-semibold text-inverse transition-colors hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus"
                          >
                            Aprofundar na aula
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.article>
            </AnimatePresence>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <p className="text-sm text-text-soft">
                Nenhum cartão encontrado com essa combinação de filtros.
              </p>
              <button
                type="button"
                onClick={() => {
                  setAreaFilter("todas");
                  setKindFilter("todos");
                }}
                className="mt-4 inline-flex min-h-10 items-center rounded-full bg-text px-4 text-xs font-semibold text-inverse"
              >
                Mostrar todos os cartões
              </button>
            </div>
          )}
        </div>

        {/* Barra de navegação inferior (alvos >= 44px para celular) */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => goStep(-1)}
            disabled={deck.length <= 1}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-ui bg-surface px-4 text-xs font-semibold text-text transition-colors hover:bg-surface-2 disabled:opacity-40 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Anterior
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-xs font-semibold text-text-soft transition-colors hover:border-line-strong hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <Shuffle size={14} aria-hidden="true" />
              Embaralhar
            </button>
            <span className="hidden text-xs tabular-nums text-text-muted sm:inline">
              {xpState.exploreSeenIds.length} descobertos
            </span>
          </div>

          <button
            type="button"
            onClick={() => goStep(1)}
            disabled={deck.length <= 1}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-text px-5 text-xs font-semibold text-inverse shadow-hair transition-colors hover:bg-text/90 disabled:opacity-40 focus-visible:outline-none focus-visible:shadow-focus"
          >
            Próximo
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
