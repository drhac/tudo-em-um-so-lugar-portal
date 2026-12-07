"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  FileCheck2,
  Layers,
  Radar,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";

export type CurriculumAuditDiscipline = {
  subjectSlug: string;
  subjectName: string;
  areaId: "humanas" | "exatas" | "naturezas" | "outros";
  totalTopics: number;
  covered: number;
  shallow: number;
  missing: number;
  coveragePct: number;
};

export type CurriculumGapQueueItem = {
  key: string;
  subjectSlug: string;
  subject: string;
  areaId: "humanas" | "exatas" | "naturezas" | "outros";
  slug: string;
  priorityScore: number;
  missing: Array<{ id: string; label: string; priority: string; exams: string[] }>;
  shallow: Array<{ id: string; label: string; priority: string; exams: string[] }>;
};

export type CurriculumAuditStatus = {
  generatedAt: string;
  summary: {
    generatedAt: string;
    totalDisciplines: number;
    totalMicroTopics: number;
    covered: number;
    shallow: number;
    missing: number;
    coveragePct: number;
  };
  disciplines: CurriculumAuditDiscipline[];
  lessonsWithGaps: number;
  queue: CurriculumGapQueueItem[];
};

export type LogEntry = {
  id: string;
  subject: string;
  areaId: "humanas" | "exatas" | "naturezas" | "outros";
  slug: string;
  href: string;
  beforeChars: number;
  addedChars: number;
  h2Count?: number;
  model: string;
  enrichedAt: string;
  phase?: number;
  chaptersAdded?: number;
  chapterTitles?: string[];
  pagesPolished?: number;
  flashcardsCount?: number;
  robotLabel?: string;
};

type PhaseFilter = "all" | "phase3" | "phase4" | "phase2" | "phase1";

const AREA_DOT: Record<LogEntry["areaId"], string> = {
  humanas: "bg-humanas",
  exatas: "bg-exatas",
  naturezas: "bg-naturezas",
  outros: "bg-outros",
};

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function formatPtBrDate(iso: string | null): string {
  if (!iso) return "Aguardando próxima execução";
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;

    const parts = new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/Sao_Paulo",
    }).formatToParts(date);

    const map = new Map<string, string>();
    for (const part of parts) {
      map.set(part.type, part.value);
    }

    const day = map.get("day") ?? "";
    const month = map.get("month") ?? "";
    const year = map.get("year") ?? "";
    const hour = map.get("hour") ?? "";
    const minute = map.get("minute") ?? "";

    if (day && month && year && hour && minute) {
      return `${day}/${month}/${year}, ${hour}:${minute}`;
    }

    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(date);
  } catch {
    return iso;
  }
}

function formatPhase3CharDelta(delta: number): string {
  if (!Number.isFinite(delta) || delta === 0) {
    return "0 ajustes de tamanho";
  }
  if (delta > 0) {
    return `+${delta.toLocaleString("pt-BR")} caracteres`;
  }
  return `-${Math.abs(delta).toLocaleString("pt-BR")} caracteres`;
}

function formatStandardCharDelta(delta: number): string {
  if (!Number.isFinite(delta) || delta === 0) {
    return "0 caracteres";
  }
  if (delta > 0) {
    return `+${delta.toLocaleString("pt-BR")} caracteres`;
  }
  return `-${Math.abs(delta).toLocaleString("pt-BR")} caracteres`;
}

export function ControleDeLogsView({
  entries,
  totalTarget,
  auditStatus,
}: {
  entries: LogEntry[];
  totalTarget: number;
  auditStatus?: CurriculumAuditStatus;
}): ReactNode {
  const [activeFilter, setActiveFilter] = useState<PhaseFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [queueExpanded, setQueueExpanded] = useState(false);

  const {
    phase1Entries,
    phase2Entries,
    phase3Entries,
    phase4Entries,
    totalPhase3Lessons,
    pctPhase3,
    totalPhase4Lessons,
    totalPhase3BTarget,
    pctPhase4,
    totalPhase3Flashcards,
    totalPhase3Pages,
  } = useMemo(() => {
    const p1: LogEntry[] = [];
    const p2: LogEntry[] = [];
    const p3: LogEntry[] = [];
    const p4: LogEntry[] = [];
    const p3Hrefs = new Set<string>();
    const p4Hrefs = new Set<string>();
    let flashcards = 0;
    let pages = 0;

    for (const item of entries) {
      if (item.phase === 4) {
        p4.push(item);
        p4Hrefs.add(item.href);
      } else if (item.phase === 3) {
        p3.push(item);
        p3Hrefs.add(item.href);
        flashcards += item.flashcardsCount ?? 0;
        pages += item.pagesPolished ?? 0;
      } else if (item.phase === 2) {
        p2.push(item);
      } else {
        p1.push(item);
      }
    }

    const lessonsCount = p3Hrefs.size;
    const pct =
      totalTarget > 0
        ? Math.min(100, Math.round((lessonsCount / totalTarget) * 100))
        : 0;
    const gapsCount = p4Hrefs.size;
    const remainingMcpLessons = auditStatus?.lessonsWithGaps ?? 0;
    const phase3BTotal = Math.max(gapsCount + remainingMcpLessons, gapsCount);
    const pctGaps =
      phase3BTotal > 0
        ? Math.min(100, Math.round((gapsCount / phase3BTotal) * 100))
        : 100;

    return {
      phase1Entries: p1,
      phase2Entries: p2,
      phase3Entries: p3,
      phase4Entries: p4,
      totalPhase3Lessons: lessonsCount,
      pctPhase3: pct,
      totalPhase4Lessons: gapsCount,
      totalPhase3BTarget: phase3BTotal,
      pctPhase4: pctGaps,
      totalPhase3Flashcards: flashcards,
      totalPhase3Pages: pages,
    };
  }, [entries, totalTarget, auditStatus]);

  const filteredEntries = useMemo(() => {
    const baseList =
      activeFilter === "phase4"
        ? phase4Entries
        : activeFilter === "phase3"
          ? phase3Entries
          : activeFilter === "phase2"
            ? phase2Entries
            : activeFilter === "phase1"
              ? phase1Entries
              : entries;

    const normalizedQuery = normalizeSearch(searchQuery);
    if (!normalizedQuery) return baseList;

    return baseList.filter((item) => {
      const haystack = normalizeSearch(
        [
          item.subject,
          item.slug,
          item.href,
          item.model,
          item.robotLabel ?? "",
          ...(item.chapterTitles ?? []),
        ].join(" "),
      );
      return haystack.includes(normalizedQuery);
    });
  }, [
    activeFilter,
    entries,
    phase1Entries,
    phase2Entries,
    phase3Entries,
    phase4Entries,
    searchQuery,
  ]);

  const filterTabs: Array<{
    id: PhaseFilter;
    label: string;
    count: number;
    accentClass: string;
  }> = [
    {
      id: "all",
      label: "Todos",
      count: entries.length,
      accentClass:
        "border-focus/50 bg-focus/15 text-text",
    },
    {
      id: "phase3",
      label: "Fase 3A · Revisão + Flashcards",
      count: phase3Entries.length,
      accentClass:
        "border-humanas/55 bg-gradient-to-r from-humanas/20 to-naturezas/15 text-[#C4B5FD]",
    },
    {
      id: "phase4",
      label: "Fase 3B · Caçador de Lacunas",
      count: phase4Entries.length,
      accentClass:
        "border-outros/55 bg-outros/15 text-[#FDE68A]",
    },
    {
      id: "phase2",
      label: "Fase 2 · Enciclopédia",
      count: phase2Entries.length,
      accentClass:
        "border-exatas/50 bg-exatas/15 text-[#BAE6FD]",
    },
    {
      id: "phase1",
      label: "Fase 1 · Base",
      count: phase1Entries.length,
      accentClass:
        "border-naturezas/50 bg-naturezas/15 text-[#A7F3D0]",
    },
  ];

  const hasActiveFilters =
    activeFilter !== "all" || searchQuery.trim().length > 0;

  return (
    <>
      {/* Spotlight Dashboard: Fase 3A — Revisão Editorial + Flashcards (2× Nemotron Dual) */}
      <section
        aria-labelledby="fase-3a-titulo"
        className="relative mt-8 overflow-hidden rounded-2xl border border-humanas/40 bg-surface p-5 shadow-card sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-humanas via-[#A78BFA] to-naturezas"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-humanas/15 blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-56 rounded-full bg-naturezas/10 blur-[80px]"
        />

        <div className="relative flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-humanas/40 bg-humanas/15 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
              <Sparkles size={13} aria-hidden="true" className="text-humanas" />
              Fase 3A + 3B · 2× Nemotron em Paralelo
            </div>
            <h2
              id="fase-3a-titulo"
              className="mt-3 font-display text-h2 text-text"
            >
              Robôs Nemotron — Revisão Editorial (3A) &amp; Caçador de Lacunas (3B)
            </h2>
            <p className="mt-1.5 max-w-[46rem] text-sm leading-relaxed text-text-soft">
              Dois Nemotrons operam em paralelo a cada 15 min sem colisão de arquivos:{" "}
              <strong className="text-text">Nemotron 1 (Fase 3A)</strong> revisa ortografia/rigor e gera flashcards curados;{" "}
              <strong className="text-text">Nemotron 2 (Fase 3B)</strong> audita lacunas canônicas de Ensino Médio e vestibular em todas as matérias (como fiordes, falésias, conceitos-chave e glossários) e adiciona páginas complementares validadas.
            </p>
          </div>

          <div className="inline-flex max-w-full flex-wrap items-center gap-2 self-start rounded-xl border border-naturezas/35 bg-surface-2/90 px-3.5 py-2 text-xs text-text-soft shadow-hair">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-naturezas motion-safe:animate-pulse"
            />
            <span className="font-semibold text-[#A7F3D0]">
              2× Nemotron em paralelo
            </span>
            <code className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] text-[#C4B5FD]">
              nvidia/nemotron-3.5-super-vl-120b-a12b
            </code>
            <span className="text-text-muted">· Cron a cada 15 min</span>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Nemotron 1 (Fase 3A) */}
          <div className="rounded-xl border border-humanas/30 bg-surface-2/85 p-4 shadow-hair">
            <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
              <span>Nemotron 1 · Fase 3A</span>
              <span className="rounded-full border border-humanas/35 bg-humanas/15 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#C4B5FD]">
                {pctPhase3}%
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
              {totalPhase3Lessons.toLocaleString("pt-BR")}{" "}
              <span className="text-sm font-normal text-text-muted">
                / {totalTarget.toLocaleString("pt-BR")}
              </span>
            </p>
            <div
              role="progressbar"
              aria-label="Progresso da Fase 3A"
              aria-valuenow={pctPhase3}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-3"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-humanas via-[#A78BFA] to-naturezas transition-[width] duration-hero ease-out-expo"
                style={{
                  width: `${totalPhase3Lessons > 0 ? Math.max(4, pctPhase3) : 0}%`,
                }}
              />
            </div>
          </div>

          {/* Card 2: Nemotron 2 (Fase 3B · Caçador de Lacunas MCP) */}
          <div className="rounded-xl border border-outros/35 bg-surface-2/85 p-4 shadow-hair">
            <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
              <span>Fase 3B · Lacunas MCP</span>
              <span className="rounded-full border border-outros/40 bg-outros/15 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#FDE68A]">
                {pctPhase4}%
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#FDE68A]">
              {totalPhase4Lessons.toLocaleString("pt-BR")}{" "}
              <span className="text-sm font-normal text-text-muted">
                / {totalPhase3BTarget.toLocaleString("pt-BR")} aulas
              </span>
            </p>
            <div
              role="progressbar"
              aria-label="Progresso da Fase 3B (Caçador de Lacunas MCP)"
              aria-valuenow={pctPhase4}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-3"
            >
              <div
                className="h-full rounded-full bg-outros transition-[width] duration-hero ease-out-expo"
                style={{
                  width: `${totalPhase4Lessons > 0 ? Math.max(4, pctPhase4) : 0}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-text-muted">
              {auditStatus && auditStatus.lessonsWithGaps > 0
                ? `${auditStatus.lessonsWithGaps} aulas na fila prioritária (3B → 3A)`
                : "Fila cirúrgica do MCP 100% zerada ✓"}
            </p>
          </div>

          {/* Card 3: Flashcards curados */}
          <div className="rounded-xl border border-naturezas/30 bg-surface-2/85 p-4 shadow-hair">
            <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
              <span>Flashcards curados</span>
              <Layers size={15} aria-hidden="true" className="text-naturezas" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#A7F3D0]">
              +{totalPhase3Flashcards.toLocaleString("pt-BR")}{" "}
              <span className="text-sm font-normal text-text-soft">
                {totalPhase3Flashcards === 1 ? "cartão" : "cartões"}
              </span>
            </p>
            <p className="mt-1.5 text-xs text-text-muted">
              Revisão ativa SM-2 gerada pelo Nemotron 1
            </p>
          </div>

          {/* Card 4: Páginas revisadas */}
          <div className="rounded-xl border border-line-strong bg-surface-2/85 p-4 shadow-hair">
            <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
              <span>Páginas revisadas (3A)</span>
              <FileCheck2 size={15} aria-hidden="true" className="text-[#C4B5FD]" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
              {totalPhase3Pages.toLocaleString("pt-BR")}{" "}
              <span className="text-sm font-normal text-text-soft">
                {totalPhase3Pages === 1 ? "pág" : "págs"}
              </span>
            </p>
            <p className="mt-1.5 text-xs text-text-muted">
              {phase3Entries.length + phase4Entries.length > 0
                ? `${phase3Entries.length + phase4Entries.length} execuções registradas`
                : "Aguardando próxima rodada 2× Nemotron"}
            </p>
          </div>
        </div>
      </section>

      {/* Radar Curricular MCP — Progresso da Fase 3B por Matéria */}
      {auditStatus && auditStatus.disciplines.length > 0 ? (
        <section
          aria-labelledby="radar-mcp-titulo"
          className="mt-8 rounded-2xl border border-outros/35 bg-surface p-5 shadow-card sm:p-6"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-outros/40 bg-outros/15 px-3 py-1 text-xs font-semibold text-[#FDE68A]">
                <Radar size={13} aria-hidden="true" className="text-outros" />
                Radar Curricular MCP · Fase 3B (BNCC · ENEM · UFPR · UEM · FUVEST)
              </div>
              <h2
                id="radar-mcp-titulo"
                className="mt-3 font-display text-h2 text-text"
              >
                Cobertura de Microassuntos &amp; Fila Cirúrgica de Lacunas
              </h2>
              <p className="mt-1.5 max-w-[46rem] text-sm leading-relaxed text-text-soft">
                Auditoria automática dos{" "}
                <strong className="text-text">
                  {auditStatus.summary.totalMicroTopics.toLocaleString("pt-BR")} microassuntos
                </strong>{" "}
                canônicos do Ensino Médio e vestibulares. Os 2 Nemotrons fecham primeiro as{" "}
                <strong className="text-[#FDE68A]">
                  {auditStatus.lessonsWithGaps}{" "}
                  {auditStatus.lessonsWithGaps === 1 ? "aula restante" : "aulas restantes"}
                </strong>{" "}
                com lacunas e, ao zerar, retomam automaticamente a revisão + flashcards (Fase 3A).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start rounded-xl border border-line-strong bg-surface-2 px-3.5 py-2.5 text-xs">
              <span className="font-display text-xl font-semibold tabular-nums text-[#A7F3D0]">
                {auditStatus.summary.coveragePct}%
              </span>
              <div className="leading-tight">
                <div className="font-semibold text-text">
                  {auditStatus.summary.covered} / {auditStatus.summary.totalMicroTopics} cobertos
                </div>
                <div className="text-[11px] text-text-muted">
                  {auditStatus.summary.shallow} rasos · {auditStatus.summary.missing} ausentes
                </div>
              </div>
            </div>
          </div>

          {/* Barra global de cobertura MCP */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
              <span>Progresso global de completude curricular (meta: 100%)</span>
              <span className="font-mono text-[11px]">
                Última varredura MCP: {formatPtBrDate(auditStatus.generatedAt)} (BRT)
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Cobertura global de microassuntos do Ensino Médio e vestibulares"
              aria-valuenow={auditStatus.summary.coveragePct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-surface-3"
            >
              <div
                className="h-full bg-naturezas transition-[width] duration-hero ease-out-expo"
                style={{ width: `${auditStatus.summary.coveragePct}%` }}
              />
              {auditStatus.summary.shallow > 0 ? (
                <div
                  className="h-full bg-outros/80"
                  style={{
                    width: `${Math.round(
                      (auditStatus.summary.shallow /
                        Math.max(1, auditStatus.summary.totalMicroTopics)) *
                        100,
                    )}%`,
                  }}
                />
              ) : null}
            </div>
          </div>

          {/* Grade das 15 matérias */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {[...auditStatus.disciplines]
              .sort((a, b) => a.coveragePct - b.coveragePct || a.subjectName.localeCompare(b.subjectName, "pt-BR"))
              .map((disc) => {
                const isFull = disc.coveragePct >= 100;
                const isLow = disc.coveragePct < 90;
                return (
                  <div
                    key={disc.subjectSlug}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isFull
                        ? "border-naturezas/35 bg-naturezas/[0.06]"
                        : isLow
                          ? "border-outros/40 bg-outros/[0.06]"
                          : "border-line bg-surface-2/80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 shrink-0 rounded-full ${AREA_DOT[disc.areaId] ?? "bg-focus"}`}
                        />
                        <span className="truncate text-sm font-semibold text-text">
                          {disc.subjectName}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                          isFull
                            ? "bg-naturezas/20 text-[#A7F3D0]"
                            : isLow
                              ? "bg-outros/20 text-[#FDE68A]"
                              : "bg-surface-3 text-[#BAE6FD]"
                        }`}
                      >
                        {disc.coveragePct}%
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                      <div
                        className={`h-full rounded-full ${
                          isFull ? "bg-naturezas" : isLow ? "bg-outros" : "bg-exatas"
                        }`}
                        style={{ width: `${disc.coveragePct}%` }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums text-text-muted">
                      <span className="inline-flex items-center gap-1 text-[#A7F3D0]">
                        <CheckCircle2 size={11} aria-hidden="true" />
                        {disc.covered}/{disc.totalTopics}
                      </span>
                      {disc.shallow > 0 ? (
                        <span className="text-[#FDE68A]">
                          {disc.shallow} {disc.shallow === 1 ? "raso" : "rasos"}
                        </span>
                      ) : null}
                      {disc.missing > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[#FCA5A5]">
                          <AlertCircle size={11} aria-hidden="true" />
                          {disc.missing} {disc.missing === 1 ? "ausente" : "ausentes"}
                        </span>
                      ) : null}
                      {isFull ? <span className="text-[#A7F3D0]">100% fechado ✓</span> : null}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Fila cirúrgica recolhível */}
          {auditStatus.queue.length > 0 ? (
            <div className="mt-5 rounded-xl border border-line bg-surface-2/75">
              <button
                type="button"
                onClick={() => setQueueExpanded((prev) => !prev)}
                aria-expanded={queueExpanded}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-text transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
              >
                <span className="inline-flex items-center gap-2">
                  <Target size={14} aria-hidden="true" className="text-outros" />
                  Ver fila cirúrgica da Fase 3B ({auditStatus.queue.length} aulas priorizadas pelo MCP)
                </span>
                {queueExpanded ? (
                  <ChevronUp size={15} aria-hidden="true" className="text-text-muted" />
                ) : (
                  <ChevronDown size={15} aria-hidden="true" className="text-text-muted" />
                )}
              </button>

              {queueExpanded ? (
                <ol className="divide-y divide-line border-t border-line px-4 py-2">
                  {auditStatus.queue.slice(0, 15).map((qItem, idx) => (
                    <li key={qItem.key} className="py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono text-[11px] text-text-muted">#{idx + 1}</span>
                          <span className="font-semibold text-text">{qItem.subject}</span>
                          <Link
                            href={`/${qItem.areaId}/${qItem.subjectSlug}/${qItem.slug}/`}
                            className="inline-flex items-center gap-1 font-medium text-[#FDE68A] underline decoration-outros/40 underline-offset-2 hover:text-text"
                          >
                            {qItem.slug}
                            <ArrowUpRight size={12} aria-hidden="true" />
                          </Link>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] tabular-nums">
                          {qItem.missing.length > 0 ? (
                            <span className="rounded-full border border-danger/40 bg-danger/12 px-2 py-0.5 text-[#FCA5A5]">
                              {qItem.missing.length} ausente{qItem.missing.length > 1 ? "s" : ""}
                            </span>
                          ) : null}
                          {qItem.shallow.length > 0 ? (
                            <span className="rounded-full border border-outros/40 bg-outros/12 px-2 py-0.5 text-[#FDE68A]">
                              {qItem.shallow.length} raso{qItem.shallow.length > 1 ? "s" : ""}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <ul className="mt-1.5 flex flex-wrap gap-1.5">
                        {qItem.missing.map((m) => (
                          <li
                            key={m.id}
                            className="rounded-md border border-danger/30 bg-danger/10 px-2 py-0.5 text-[11px] text-[#FCA5A5]"
                          >
                            Ausente: {m.label}
                          </li>
                        ))}
                        {qItem.shallow.map((s) => (
                          <li
                            key={s.id}
                            className="rounded-md border border-outros/30 bg-outros/10 px-2 py-0.5 text-[11px] text-[#FDE68A]"
                          >
                            Raso: {s.label}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                  {auditStatus.queue.length > 15 ? (
                    <li className="py-2.5 text-center text-[11px] text-text-muted">
                      Mostrando as 15 aulas mais prioritárias de {auditStatus.queue.length} na fila
                      — atualizada automaticamente a cada ciclo dos Nemotrons.
                    </li>
                  ) : null}
                </ol>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Histórico cronológico com filtros interativos */}
      <section aria-labelledby="historico-titulo" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Bot size={18} aria-hidden="true" className="text-focus" />
            <h2 id="historico-titulo" className="font-display text-h2 text-text">
              Histórico de atualizações
            </h2>
          </div>
          <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs tabular-nums text-text-muted">
            {hasActiveFilters
              ? `${filteredEntries.length} de ${entries.length} registros`
              : `${entries.length} ${entries.length === 1 ? "registro" : "registros"}`}
          </span>
        </div>

        {/* Barra de abas de filtro + busca rápida por matéria/slug */}
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filtrar registros por fase"
            className="flex flex-wrap items-center gap-2"
          >
            {filterTabs.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors duration-base focus-visible:outline-none focus-visible:shadow-focus ${
                    isSelected
                      ? tab.accentClass
                      : "border-line bg-surface text-text-soft hover:border-line-strong hover:bg-surface-2 hover:text-text"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                      isSelected ? "bg-bg/40 text-current" : "bg-surface-2 text-text-muted"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="logs-search-input" className="sr-only">
              Filtrar logs por matéria ou slug da aula
            </label>
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              id="logs-search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Filtrar por matéria ou slug..."
              className="h-10 w-full rounded-xl border border-line-strong bg-surface pl-9 pr-9 text-sm text-text placeholder:text-text-muted transition-colors duration-base hover:border-line-ui focus-visible:outline-none focus-visible:shadow-focus"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                <X size={14} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Lista de registros */}
        {entries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
            <Bot size={26} aria-hidden="true" className="mx-auto text-text-muted" />
            <p className="mt-3 text-base font-semibold text-text">
              Aguardando a próxima atualização automática
            </p>
            <p className="mt-1 text-sm text-text-muted">
              Assim que o próximo ciclo finalizar o enriquecimento e o build, o registro
              aparecerá listado aqui automaticamente com link direto para a aula.
            </p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
            <Sparkles size={24} aria-hidden="true" className="mx-auto text-humanas" />
            <p className="mt-3 text-base font-semibold text-text">
              Nenhum registro encontrado para este filtro
            </p>
            <p className="mt-1 text-sm text-text-muted">
              {activeFilter === "phase3" && phase3Entries.length === 0
                ? "Os registros da Fase 3A (2× Nemotron em paralelo a cada 15 min) aparecerão aqui automaticamente assim que forem publicados."
                : "Tente limpar o termo de busca ou alternar a fase selecionada."}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("all");
                setSearchQuery("");
              }}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full border border-line-ui bg-surface-2 px-4 text-xs font-semibold text-text transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
            >
              Mostrar todos os registros
            </button>
          </div>
        ) : (
          <ol className="mt-5 space-y-3">
            {filteredEntries.map((entry) => {
              const isPhase4 = entry.phase === 4;
              const isPhase3 = entry.phase === 3;
              const isPhase2 = entry.phase === 2;

              if (isPhase4) {
                return (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-outros/40 bg-surface p-4 shadow-card transition-colors hover:border-outros/65 hover:bg-surface-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${AREA_DOT[entry.areaId] ?? "bg-focus"}`}
                          />
                          <span className="font-semibold text-text">{entry.subject}</span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-outros/45 bg-outros/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FDE68A]">
                            <Sparkles size={11} aria-hidden="true" className="text-outros" />
                            Fase 3B · Caçador de Lacunas (Nemotron 2)
                          </span>
                          <span className="font-mono text-[11px] text-text-muted">
                            {formatPtBrDate(entry.enrichedAt)} (BRT)
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <Link
                            href={entry.href}
                            className="inline-flex items-center gap-1.5 rounded-xs text-base font-semibold text-text hover:text-[#FDE68A] focus-visible:outline-none focus-visible:shadow-focus"
                          >
                            <span>{entry.slug}</span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </Link>
                        </div>

                        {entry.chapterTitles && entry.chapterTitles.length > 0 ? (
                          <ul
                            aria-label="Lacunas canônicas preenchidas"
                            className="mt-2 flex flex-wrap gap-1.5"
                          >
                            {entry.chapterTitles.map((title, idx) => (
                              <li
                                key={`${entry.id}-gap-${idx}`}
                                className="rounded-md border border-outros/30 bg-outros/10 px-2 py-0.5 text-[11px] text-[#FDE68A]"
                              >
                                {title}
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                          <span className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#A7F3D0]">
                            +{entry.addedChars.toLocaleString("pt-BR")} caracteres
                            {typeof entry.h2Count === "number" ? ` (${entry.h2Count} seções)` : ""}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                            <Cpu size={12} aria-hidden="true" />
                            {entry.model}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={entry.href}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-outros/45 bg-outros/15 px-3.5 text-xs font-semibold text-[#FDE68A] transition-colors hover:bg-outros/25 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                      >
                        Ver aula
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                );
              }

              if (isPhase3) {
                const pagesPolished = entry.pagesPolished ?? 0;
                const flashcardsCount = entry.flashcardsCount ?? 0;
                const deltaText = formatPhase3CharDelta(entry.addedChars);
                const deltaColorClass =
                  entry.addedChars > 0
                    ? "text-[#A7F3D0]"
                    : entry.addedChars < 0
                      ? "text-[#FDE68A]"
                      : "text-text-muted";

                return (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-humanas/35 bg-surface p-4 shadow-card transition-colors hover:border-humanas/60 hover:bg-surface-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${AREA_DOT[entry.areaId] ?? "bg-focus"}`}
                          />
                          <span className="font-semibold text-text">{entry.subject}</span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-humanas/45 bg-gradient-to-r from-humanas/20 to-naturezas/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#C4B5FD]">
                            <Sparkles size={11} aria-hidden="true" className="text-naturezas" />
                            Fase 3A · Revisão + Flashcards
                          </span>
                          <span className="font-mono text-[11px] text-text-muted">
                            {formatPtBrDate(entry.enrichedAt)} (BRT)
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <Link
                            href={entry.href}
                            className="inline-flex items-center gap-1.5 rounded-xs text-base font-semibold text-text hover:text-[#C4B5FD] focus-visible:outline-none focus-visible:shadow-focus"
                          >
                            <span>{entry.slug}</span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </Link>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-2 px-2 py-0.5 font-medium tabular-nums text-text-soft">
                            <FileCheck2
                              size={12}
                              aria-hidden="true"
                              className="text-[#C4B5FD]"
                            />
                            {pagesPolished.toLocaleString("pt-BR")}{" "}
                            {pagesPolished === 1 ? "pág revisada" : "págs revisadas"}
                          </span>

                          <span className="inline-flex items-center gap-1 rounded-md border border-naturezas/35 bg-naturezas/10 px-2 py-0.5 font-medium tabular-nums text-[#A7F3D0]">
                            <Layers size={12} aria-hidden="true" className="text-naturezas" />
                            +{flashcardsCount.toLocaleString("pt-BR")}{" "}
                            {flashcardsCount === 1
                              ? "flashcard curado"
                              : "flashcards curados"}
                          </span>

                          <span
                            className={`rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] tabular-nums ${deltaColorClass}`}
                          >
                            {deltaText}
                          </span>

                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
                            <Cpu size={12} aria-hidden="true" />
                            {entry.model}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={entry.href}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-humanas/45 bg-humanas/15 px-3.5 text-xs font-semibold text-[#C4B5FD] transition-colors hover:bg-humanas/25 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                      >
                        Ver aula
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={entry.id}
                  className="rounded-xl border border-line-strong bg-surface p-4 shadow-card transition-colors hover:border-line-ui hover:bg-surface-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${AREA_DOT[entry.areaId] ?? "bg-focus"}`}
                        />
                        <span className="font-semibold text-text">{entry.subject}</span>
                        <span className="rounded-full border border-naturezas/40 bg-naturezas/10 px-2 py-0.5 text-[11px] font-medium text-[#A7F3D0]">
                          Publicado ✓
                        </span>
                        {isPhase2 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-exatas/40 bg-exatas/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#BAE6FD]">
                            <BookOpen size={11} aria-hidden="true" className="text-exatas" />
                            Enciclopédia · +{entry.chaptersAdded || 1} págs
                          </span>
                        ) : null}
                        <span className="font-mono text-[11px] text-text-muted">
                          {formatPtBrDate(entry.enrichedAt)}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Link
                          href={entry.href}
                          className="inline-flex items-center gap-1.5 rounded-xs text-base font-semibold text-text hover:text-focus focus-visible:outline-none focus-visible:shadow-focus"
                        >
                          <span>{entry.slug}</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                      </div>

                      {isPhase2 && entry.chapterTitles && entry.chapterTitles.length > 0 ? (
                        <ul
                          aria-label="Capítulos enciclopédicos adicionados"
                          className="mt-2 flex flex-wrap gap-1.5"
                        >
                          {entry.chapterTitles.map((title, idx) => (
                            <li
                              key={`${entry.id}-chapter-${idx}`}
                              className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[11px] text-text-soft"
                            >
                              {title}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-muted">
                        <span className="tabular-nums text-text-soft">
                          {formatStandardCharDelta(entry.addedChars)}
                          {typeof entry.h2Count === "number"
                            ? ` (${entry.h2Count} seções)`
                            : ""}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <Cpu size={12} aria-hidden="true" />
                          {entry.model}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={entry.href}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line-ui bg-surface-2 px-3.5 text-xs font-semibold text-text transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
                    >
                      Ver aula
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
