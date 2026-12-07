"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import {
  formatIntervalHint,
  getDeckForLesson,
  useFlashcardsStore,
  type ReviewQuality,
} from "@/lib/flashcards-sm2";

export type LessonFlashcardsProps = {
  lessonKey: string;
  subjectName: string;
  topicTitle: string;
  href: string;
  pages: readonly string[];
};

const TAG_STYLES: Record<string, string> = {
  Fórmula: "border-exatas/40 bg-exatas/15 text-[#BAE6FD]",
  Tabela: "border-naturezas/40 bg-naturezas/15 text-[#A7F3D0]",
  Exceção: "border-outros/40 bg-outros/15 text-[#FDE68A]",
  Conceito: "border-humanas/40 bg-humanas/15 text-[#C4B5FD]",
  Resumo: "border-line-strong bg-surface-3 text-text-soft",
};

const RATING_OPTIONS: Array<{
  quality: ReviewQuality;
  label: string;
  fallbackHint: string;
  className: string;
}> = [
  {
    quality: 0,
    label: "Errei",
    fallbackHint: "hoje",
    className:
      "border-danger/40 bg-danger/12 text-[#FCA5A5] hover:bg-danger/22 hover:border-danger/60",
  },
  {
    quality: 3,
    label: "Difícil",
    fallbackHint: "1d",
    className:
      "border-outros/40 bg-outros/12 text-[#FDE68A] hover:bg-outros/22 hover:border-outros/60",
  },
  {
    quality: 4,
    label: "Bom",
    fallbackHint: "3–6d",
    className:
      "border-exatas/40 bg-exatas/12 text-[#BAE6FD] hover:bg-exatas/22 hover:border-exatas/60",
  },
  {
    quality: 5,
    label: "Fácil",
    fallbackHint: "4–10d",
    className:
      "border-naturezas/40 bg-naturezas/12 text-[#A7F3D0] hover:bg-naturezas/22 hover:border-naturezas/60",
  },
];

export function LessonFlashcards({
  lessonKey,
  subjectName,
  topicTitle,
  href,
  pages,
}: LessonFlashcardsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);

  const { getProgress, review, dueCount } = useFlashcardsStore();

  const deck = useMemo(
    () => getDeckForLesson(lessonKey, subjectName, topicTitle, href, pages),
    [lessonKey, subjectName, topicTitle, href, pages],
  );

  if (deck.length === 0) return null;

  const activeCard = deck[Math.min(currentIndex, deck.length - 1)];
  const activeProgress = getProgress(activeCard.id);
  const tagBadgeStyle =
    TAG_STYLES[activeCard.tag] ?? "border-line-strong bg-surface-3 text-text-soft";

  const handleRate = (quality: ReviewQuality) => {
    const next = review(activeCard, quality);
    setReviewedCount((prev) => prev + 1);
    setLastFeedback(
      next.intervalDays <= 0
        ? "Cartão mantido para revisão hoje."
        : `Agendado pelo SM-2 para daqui a ${next.intervalDays} ${
            next.intervalDays === 1 ? "dia" : "dias"
          }.`,
    );
    setIsFlipped(false);

    if (currentIndex + 1 < deck.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setSessionDone(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionDone(false);
    setLastFeedback(null);
  };

  return (
    <section
      aria-label="Flashcards desta aula com repetição espaçada SM-2"
      className="rounded-xl border border-line bg-surface shadow-card"
    >
      {/* Cabeçalho retrátil (1 clique) */}
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 rounded-xl px-5 py-4 text-left transition-colors duration-fast hover:bg-surface-2/70 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--accent)]/35 bg-[var(--accent)]/15 text-[var(--accent-text)]"
          >
            <Brain className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-text">
                Flashcards desta aula · Repetição Espaçada SM-2
              </span>
              <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-soft">
                {deck.length} {deck.length === 1 ? "cartão" : "cartões"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-text-muted">
              Pratique recordação ativa agora e salve no seu cronograma diário de revisão.
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface-2 px-2.5 py-1.5 text-xs font-medium text-text-soft">
          <span>{isOpen ? "Recolher" : "Praticar"}</span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {/* Painel expansível */}
      {isOpen && (
        <div className="border-t border-line px-5 pb-5 pt-4">
          {/* Barra superior de progresso + link para Central */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-text-soft">
              <Layers className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>
                Cartão{" "}
                <strong className="font-mono text-text">
                  {Math.min(currentIndex + 1, deck.length)} / {deck.length}
                </strong>
              </span>
              {reviewedCount > 0 && (
                <span className="text-text-muted">· {reviewedCount} revisado(s)</span>
              )}
            </div>

            <Link
              href="/revisao/"
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] underline decoration-[var(--accent-soft)]/40 underline-offset-4 transition-colors hover:text-text focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
            >
              <span>
                Abrir Central de Revisão{dueCount > 0 ? ` (${dueCount} pendentes)` : ""}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Barra de progresso */}
          <div
            aria-hidden="true"
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-slow motion-reduce:transition-none"
              style={{
                width: `${
                  sessionDone ? 100 : Math.round(((currentIndex + 1) / deck.length) * 100)
                }%`,
              }}
            />
          </div>

          {lastFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="mt-3 flex items-center gap-2 rounded-md border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-2 text-xs text-[var(--accent-text)]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{lastFeedback}</span>
            </div>
          )}

          {sessionDone ? (
            <div className="mt-4 rounded-lg border border-naturezas/35 bg-naturezas/10 p-5 text-center">
              <CheckCircle2
                className="mx-auto h-8 w-8 text-[#A7F3D0]"
                aria-hidden="true"
              />
              <h3 className="mt-2 font-display text-lg font-semibold text-text">
                Deck concluído!
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-text-soft">
                Seus cartões de <strong className="text-text">{topicTitle}</strong> foram
                salvos no algoritmo SM-2 e aparecerão automaticamente na Central de Revisão
                no dia ideal para fixação.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-3.5 py-2 text-xs font-medium text-text transition-colors hover:border-line-strong hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Revisar deck novamente</span>
                </button>
                <Link
                  href="/revisao/"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)]/50 bg-[var(--accent)]/18 px-3.5 py-2 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/26 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
                >
                  <span>Abrir Central de Revisão</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              {/* Cartão Frente / Verso */}
              <div className="rounded-lg border border-line bg-surface-2 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tagBadgeStyle}`}
                  >
                    {activeCard.tag}
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-muted">
                    {isFlipped ? "Verso · Resposta" : "Frente · Pergunta"}
                  </span>
                </div>

                <div className="mt-4 min-h-[112px] flex flex-col justify-center">
                  {!isFlipped ? (
                    <p className="font-display text-base font-semibold leading-relaxed text-text sm:text-lg">
                      {activeCard.front}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-text-muted">
                        {activeCard.front}
                      </p>
                      <div className="border-t border-line/80 pt-3 text-sm leading-relaxed text-text">
                        {activeCard.back}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => setIsFlipped((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-md border border-[var(--accent)]/50 bg-[var(--accent)]/16 px-4 py-2 text-xs font-semibold text-[var(--accent-text)] transition-colors duration-fast hover:bg-[var(--accent)]/24 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isFlipped ? "Ver frente" : "Virar cartão"}</span>
                  </button>

                  {activeProgress && (
                    <span className="text-[11px] text-text-muted">
                      Intervalo atual:{" "}
                      <strong className="font-mono text-text-soft">
                        {activeProgress.intervalDays}d
                      </strong>{" "}
                      · EF{" "}
                      <strong className="font-mono text-text-soft">
                        {activeProgress.easeFactor.toFixed(2)}
                      </strong>
                    </span>
                  )}
                </div>
              </div>

              {/* Botões de avaliação SM-2 */}
              {isFlipped && (
                <div className="mt-3">
                  <p className="mb-2 text-xs font-medium text-text-soft">
                    Como foi sua recordação? O algoritmo SM-2 ajusta a próxima revisão:
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {RATING_OPTIONS.map((opt) => {
                      const dynamicHint = activeProgress
                        ? formatIntervalHint(activeProgress, opt.quality)
                        : opt.fallbackHint;
                      return (
                        <button
                          key={opt.quality}
                          type="button"
                          onClick={() => handleRate(opt.quality)}
                          className={`flex flex-col items-center justify-center rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${opt.className}`}
                        >
                          <span>{opt.label}</span>
                          <span className="mt-0.5 font-mono text-[11px] opacity-85">
                            ({dynamicHint})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
