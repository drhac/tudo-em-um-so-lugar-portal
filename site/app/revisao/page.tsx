"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Highlighter,
  Layers,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";

import {
  formatIntervalHint,
  useFlashcardsStore,
  type ReviewQuality,
  type StoredFlashcard,
} from "@/lib/flashcards-sm2";
import {
  useUserHighlights,
  type HighlightColor,
} from "@/lib/user-highlights";

const POPULAR_SUBJECTS = [
  {
    name: "Química",
    area: "Naturezas",
    href: "/naturezas/quimica/",
    accent: "#10B981",
    desc: "Estequiometria, funções orgânicas, ligações e tabela periódica.",
  },
  {
    name: "Biologia",
    area: "Naturezas",
    href: "/naturezas/biologia/",
    accent: "#10B981",
    desc: "Citologia, genética, ecologia e fisiologia humana.",
  },
  {
    name: "Física",
    area: "Naturezas",
    href: "/naturezas/fisica/",
    accent: "#10B981",
    desc: "Cinemática, dinâmica, termologia, óptica e eletromagnetismo.",
  },
  {
    name: "História",
    area: "Humanas",
    href: "/humanas/historia/",
    accent: "#8B5CF6",
    desc: "História Geral, Brasil e Paraná sincronizados na linha do tempo.",
  },
  {
    name: "Matemática",
    area: "Exatas",
    href: "/exatas/matematica/",
    accent: "#0EA5E9",
    desc: "Funções, logaritmos, matrizes, trigonometria e combinatória.",
  },
  {
    name: "Geografia",
    area: "Humanas",
    href: "/humanas/geografia/",
    accent: "#8B5CF6",
    desc: "Biomas, cartografia, fusos horários, geopolítica e urbanização.",
  },
];

const RATING_BUTTONS: Array<{
  quality: ReviewQuality;
  label: string;
  className: string;
}> = [
  {
    quality: 0,
    label: "Errei",
    className:
      "border-danger/40 bg-danger/12 text-[#FCA5A5] hover:bg-danger/22 hover:border-danger/60",
  },
  {
    quality: 3,
    label: "Difícil",
    className:
      "border-outros/40 bg-outros/12 text-[#FDE68A] hover:bg-outros/22 hover:border-outros/60",
  },
  {
    quality: 4,
    label: "Bom",
    className:
      "border-exatas/40 bg-exatas/12 text-[#BAE6FD] hover:bg-exatas/22 hover:border-exatas/60",
  },
  {
    quality: 5,
    label: "Fácil",
    className:
      "border-naturezas/40 bg-naturezas/12 text-[#A7F3D0] hover:bg-naturezas/22 hover:border-naturezas/60",
  },
];

function formatNextReviewDate(timestamp: number): string {
  const diffDays = Math.ceil((timestamp - Date.now()) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return "Hoje";
  if (diffDays === 1) return "Amanhã";
  return `Em ${diffDays} dias`;
}

export default function RevisaoPage() {
  const {
    cards,
    dueCards,
    dueCount,
    totalReviewed,
    masteredCount,
    hydrated,
    review,
    resetCard,
  } = useFlashcardsStore();

  const {
    highlights,
    hydrated: highlightsHydrated,
    remove: removeHighlight,
    clearAll: clearAllHighlights,
  } = useUserHighlights();

  const [activeTab, setActiveTab] = useState<"flashcards" | "grifos">("flashcards");
  const [hlSubjectFilter, setHlSubjectFilter] = useState<string>("Todas");
  const [hlColorFilter, setHlColorFilter] = useState<HighlightColor | "todas">("todas");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "grifos") {
      setActiveTab("grifos");
    }
  }, []);

  const hlSubjects = useMemo(() => {
    const set = new Set<string>();
    for (const h of highlights) set.add(h.subjectName);
    return ["Todas", ...Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [highlights]);

  const filteredHighlights = useMemo(() => {
    return highlights.filter((h) => {
      if (hlSubjectFilter !== "Todas" && h.subjectName !== hlSubjectFilter) return false;
      if (hlColorFilter !== "todas" && h.color !== hlColorFilter) return false;
      return true;
    });
  }, [highlights, hlSubjectFilter, hlColorFilter]);

  const [subjectFilter, setSubjectFilter] = useState<string>("Todas");
  const [practiceMode, setPracticeMode] = useState<"due" | "free">("due");
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const availableSubjects = useMemo(() => {
    const set = new Set<string>();
    for (const c of cards) set.add(c.subjectName);
    return ["Todas", ...Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [cards]);

  const activeQueue = useMemo<StoredFlashcard[]>(() => {
    const base = practiceMode === "due" ? dueCards : cards;
    if (subjectFilter === "Todas") return base;
    return base.filter((c) => c.subjectName === subjectFilter);
  }, [practiceMode, dueCards, cards, subjectFilter]);

  const currentCard =
    activeQueue.length > 0 ? activeQueue[cardIndex % activeQueue.length] : null;

  const handleRate = (quality: ReviewQuality) => {
    if (!currentCard) return;
    const next = review(currentCard, quality);
    setFeedback(
      next.intervalDays <= 0
        ? "Cartão mantido na fila de hoje para reforço."
        : `Excelente! Próxima revisão agendada para daqui a ${next.intervalDays} ${
            next.intervalDays === 1 ? "dia" : "dias"
          }.`,
    );
    setIsFlipped(false);
    if (practiceMode === "free") {
      setCardIndex((prev) => (prev + 1) % Math.max(1, activeQueue.length));
    } else {
      setCardIndex(0);
    }
  };

  const handleResetCurrent = () => {
    if (!currentCard) return;
    resetCard(currentCard.id);
    setIsFlipped(false);
    setCardIndex(0);
    setFeedback("Cartão removido do seu histórico local.");
  };

  return (
    <div className="container-page py-8 sm:py-12">
      {/* Navegação superior */}
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-soft transition-colors hover:text-text focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Voltar para o início</span>
        </Link>
      </div>

      {/* Cabeçalho Editorial */}
      <header className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/12 px-3 py-1 text-xs font-medium text-[var(--accent-text)]">
          <Brain className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Algoritmo SuperMemo-2 (SM-2)</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
          Central de Revisão Diária
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-soft sm:text-base">
          Revise seus flashcards no momento exato antes da curva do esquecimento ou consulte seu
          caderno de grifos pessoais. Tudo fica salvo localmente no navegador, sem precisar de conta.
        </p>

        {/* Abas principais: Flashcards SM-2 | Meus Grifos */}
        <div
          role="tablist"
          aria-label="Seções da central de revisão"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "flashcards"}
            onClick={() => setActiveTab("flashcards")}
            className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
              activeTab === "flashcards"
                ? "bg-text text-inverse shadow-hair"
                : "text-text-soft hover:bg-surface-2 hover:text-text"
            }`}
          >
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Flashcards SM-2</span>
            {hydrated ? (
              <span className="rounded-full bg-bg/20 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                {dueCount}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "grifos"}
            onClick={() => setActiveTab("grifos")}
            className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
              activeTab === "grifos"
                ? "bg-text text-inverse shadow-hair"
                : "text-text-soft hover:bg-surface-2 hover:text-text"
            }`}
          >
            <Highlighter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Meus Grifos</span>
            {highlightsHydrated ? (
              <span className="rounded-full bg-bg/20 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">
                {highlights.length}
              </span>
            ) : null}
          </button>
        </div>
      </header>

      {activeTab === "grifos" ? (
        <section aria-label="Caderno de grifos pessoais" className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 shadow-hair">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-text-muted">Cor:</span>
              {(
                [
                  { id: "todas", label: "Todas" },
                  { id: "yellow", label: "Amarelo" },
                  { id: "green", label: "Verde" },
                  { id: "purple", label: "Roxo" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setHlColorFilter(c.id)}
                  aria-pressed={hlColorFilter === c.id}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                    hlColorFilter === c.id
                      ? "border-outros/50 bg-outros/15 text-[#fde68a]"
                      : "border-line bg-surface-2 text-text-soft hover:text-text"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hlSubjects.length > 2 ? (
                <select
                  aria-label="Filtrar grifos por matéria"
                  value={hlSubjectFilter}
                  onChange={(e) => setHlSubjectFilter(e.target.value)}
                  className="h-8 rounded-lg border border-line bg-surface-2 px-2.5 text-xs text-text focus-visible:outline-none focus-visible:shadow-focus"
                >
                  {hlSubjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              ) : null}
              {highlights.length > 0 ? (
                <button
                  type="button"
                  onClick={clearAllHighlights}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-danger/35 bg-danger/10 px-3 text-xs font-semibold text-[#fca5a5] transition-colors hover:bg-danger/20 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Limpar todos
                </button>
              ) : null}
            </div>
          </div>

          {!highlightsHydrated ? (
            <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-text-soft">
              Carregando seu caderno de grifos…
            </div>
          ) : filteredHighlights.length === 0 ? (
            <div className="rounded-xl border border-line bg-surface p-8 text-center shadow-card">
              <Highlighter className="mx-auto h-8 w-8 text-outros" aria-hidden="true" />
              <h2 className="mt-3 font-display text-xl font-semibold text-text">
                {highlights.length === 0
                  ? "Nenhum grifo salvo ainda"
                  : "Nenhum grifo corresponde a este filtro"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-text-soft">
                Abra qualquer aula, selecione uma frase importante com o mouse ou dedo e clique em{" "}
                <strong className="text-text">Grifar</strong> para montar seu caderno de revisão
                rápida.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-text px-5 py-2.5 text-xs font-semibold text-inverse transition-colors hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus"
              >
                Explorar aulas <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredHighlights.map((item) => {
                const borderColor =
                  item.color === "green"
                    ? "border-l-emerald-400"
                    : item.color === "purple"
                      ? "border-l-violet-400"
                      : "border-l-amber-400";
                return (
                  <li
                    key={item.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border border-line border-l-4 ${borderColor} bg-surface p-4 shadow-hair`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-text-muted">
                        <span className="font-semibold text-[var(--accent-text)]">
                          {item.subjectName} · {item.topicTitle}
                        </span>
                        <span className="font-mono tabular-nums">Pág. {item.pageIndex + 1}</span>
                      </div>
                      <blockquote className="mt-2 text-sm leading-relaxed text-text">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
                      <Link
                        href={`${item.href}?page=${item.pageIndex}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline"
                      >
                        Abrir na aula <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(item.quote).catch(() => {});
                            setCopiedId(item.id);
                            window.setTimeout(() => setCopiedId(null), 1800);
                          }}
                          aria-label="Copiar grifo"
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-surface-2 px-2 text-[11px] text-text-soft hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3 w-3 text-naturezas" aria-hidden="true" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copiar
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeHighlight(item.id)}
                          aria-label="Excluir grifo"
                          className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface-2 text-text-muted hover:text-danger focus-visible:outline-none focus-visible:shadow-focus"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        <>

      {/* Cards de Telemetria */}
      <section
        aria-label="Resumo do progresso de revisão"
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-text-muted">
            <span>Cartões pendentes hoje</span>
            <Clock className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-text">
            {hydrated ? dueCount : "—"}
          </p>
          <p className="mt-1 text-xs text-text-soft">
            {dueCount > 0 ? "Prontos para revisão agora" : "Tudo em dia por hoje"}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-text-muted">
            <span>Total revisados</span>
            <Layers className="h-4 w-4 text-[#BAE6FD]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-text">
            {hydrated ? totalReviewed : "—"}
          </p>
          <p className="mt-1 text-xs text-text-soft">
            Cartões ativos no seu baralho pessoal
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-text-muted">
            <span>Dominados</span>
            <Flame className="h-4 w-4 text-[#A7F3D0]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-text">
            {hydrated ? masteredCount : "—"}
          </p>
          <p className="mt-1 text-xs text-text-soft">
            Intervalo ≥ 6 dias com retenção consolidada
          </p>
        </div>
      </section>

      {/* Conteúdo Principal */}
      {!hydrated ? (
        <div className="mt-8 rounded-xl border border-line bg-surface p-8 text-center text-sm text-text-soft">
          Carregando seu baralho local…
        </div>
      ) : totalReviewed === 0 ? (
        /* Estado Vazio: Convite com atalhos diretos para matérias populares */
        <section
          aria-labelledby="empty-review-heading"
          className="mt-8 rounded-xl border border-line bg-surface p-6 shadow-card sm:p-8"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-text-soft">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>Comece sua primeira sessão</span>
            </span>
            <h2
              id="empty-review-heading"
              className="mt-3 font-display text-2xl font-semibold text-text"
            >
              Você ainda não revisou nenhum flashcard
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-soft">
              Entre em qualquer aula do portal e abra o painel{" "}
              <strong className="text-text">Flashcards desta aula</strong>. Assim que você
              avaliar o primeiro cartão, ele entra automaticamente na sua fila diária de
              repetição espaçada.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_SUBJECTS.map((subj) => (
              <Link
                key={subj.name}
                href={subj.href}
                className="group flex flex-col justify-between rounded-lg border border-line bg-surface-2 p-4 transition-colors duration-fast hover:border-line-strong hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-text-muted">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: subj.accent }}
                      />
                      {subj.area}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-text motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-text">
                    {subj.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-text-soft">
                    {subj.desc}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Abrir aulas de {subj.name}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Controles: Modo de prática + Filtro por matéria */}
          <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Alternador Pendentes vs Revisão Livre */}
            <div
              role="tablist"
              aria-label="Modo de revisão"
              className="inline-flex rounded-lg border border-line bg-surface-2 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={practiceMode === "due"}
                onClick={() => {
                  setPracticeMode("due");
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${
                  practiceMode === "due"
                    ? "bg-[var(--accent)]/20 text-[var(--accent-text)]"
                    : "text-text-soft hover:text-text"
                }`}
              >
                Pendentes hoje ({dueCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={practiceMode === "free"}
                onClick={() => {
                  setPracticeMode("free");
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${
                  practiceMode === "free"
                    ? "bg-[var(--accent)]/20 text-[var(--accent-text)]"
                    : "text-text-soft hover:text-text"
                }`}
              >
                Revisão livre ({totalReviewed})
              </button>
            </div>

            {/* Filtro por matéria */}
            <div className="flex flex-wrap items-center gap-1.5">
              {availableSubjects.map((subj) => {
                const active = subjectFilter === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSubjectFilter(subj);
                      setCardIndex(0);
                      setIsFlipped(false);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${
                      active
                        ? "border-[var(--accent)]/55 bg-[var(--accent)]/18 text-[var(--accent-text)]"
                        : "border-line bg-surface-2 text-text-soft hover:border-line-strong hover:text-text"
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </div>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-lg border border-[var(--accent)]/35 bg-[var(--accent)]/12 px-4 py-2.5 text-xs text-[var(--accent-text)]"
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          )}

          {/* Palco de Prática */}
          {currentCard ? (
            <section
              aria-label="Área de prática de flashcards"
              className="rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-2.5 py-0.5 font-semibold text-[var(--accent-text)]">
                    {currentCard.subjectName}
                  </span>
                  <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-text-soft">
                    {currentCard.tag}
                  </span>
                  <Link
                    href={currentCard.href}
                    className="inline-flex items-center gap-1 text-text-soft underline decoration-line-strong underline-offset-4 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    <span>{currentCard.topicTitle}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>

                <div className="flex items-center gap-3 text-xs text-text-muted">
                  <span className="font-mono">
                    {(cardIndex % activeQueue.length) + 1} / {activeQueue.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetCurrent}
                    title="Remover este cartão do histórico"
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] text-text-muted transition-colors hover:border-danger/40 hover:text-danger focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Resetar</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 min-h-[150px] rounded-lg border border-line bg-surface-2 p-5 sm:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                  {isFlipped ? "Verso · Resposta" : "Frente · Pergunta"}
                </p>

                {!isFlipped ? (
                  <p className="mt-3 font-display text-lg font-semibold leading-relaxed text-text sm:text-xl">
                    {currentCard.front}
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    <p className="text-xs text-text-muted">{currentCard.front}</p>
                    <div className="border-t border-line pt-3 text-sm leading-relaxed text-text sm:text-base">
                      {currentCard.back}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--accent)]/50 bg-[var(--accent)]/18 px-4 py-2.5 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/26 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isFlipped ? "Voltar para a frente" : "Mostrar resposta"}</span>
                </button>

                <span className="text-xs text-text-muted">
                  Próxima agendada:{" "}
                  <strong className="text-text-soft">
                    {formatNextReviewDate(currentCard.progress.nextReviewAt)}
                  </strong>{" "}
                  · Repetições:{" "}
                  <strong className="font-mono text-text-soft">
                    {currentCard.progress.repetitions}
                  </strong>
                </span>
              </div>

              {isFlipped && (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="mb-2.5 text-xs font-medium text-text-soft">
                    Avalie sua lembrança para reagendar pelo SM-2:
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {RATING_BUTTONS.map((btn) => (
                      <button
                        key={btn.quality}
                        type="button"
                        onClick={() => handleRate(btn.quality)}
                        className={`flex flex-col items-center justify-center rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors duration-fast focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none ${btn.className}`}
                      >
                        <span>{btn.label}</span>
                        <span className="mt-0.5 font-mono text-[11px] opacity-85">
                          ({formatIntervalHint(currentCard.progress, btn.quality)})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ) : (
            /* Nenhum cartão pendente hoje na matéria filtrada */
            <section className="rounded-xl border border-naturezas/35 bg-naturezas/10 p-6 text-center sm:p-8">
              <CheckCircle2
                className="mx-auto h-9 w-9 text-[#A7F3D0]"
                aria-hidden="true"
              />
              <h2 className="mt-3 font-display text-xl font-semibold text-text">
                Revisão diária concluída!
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-text-soft">
                Não há cartões pendentes hoje
                {subjectFilter !== "Todas" ? ` em ${subjectFilter}` : ""}. Você pode
                continuar praticando no modo{" "}
                <strong className="text-text">Revisão livre</strong> ou explorar novas aulas.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPracticeMode("free");
                    setCardIndex(0);
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)]/50 bg-[var(--accent)]/18 px-4 py-2 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent)]/26 focus-visible:outline-none focus-visible:shadow-focus motion-reduce:transition-none"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Abrir revisão livre</span>
                </button>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-2 px-4 py-2 text-xs font-medium text-text hover:border-line-strong focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <span>Explorar mais matérias</span>
                </Link>
              </div>
            </section>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
}
