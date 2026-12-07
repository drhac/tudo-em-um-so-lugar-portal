import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  ShieldCheck,
} from "lucide-react";

import {
  ControleDeLogsView,
  type CurriculumAuditStatus,
  type LogEntry,
} from "@/components/topics/controle-de-logs-view";
import logsData from "@/lib/auto-enrich-logs.json";
import auditStatusData from "@/lib/curriculum-audit-status.json";

function formatPtBrDate(iso: string | null): string {
  if (!iso) return "Aguardando próxima execução";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const metadata: Metadata = {
  title: "Controle de Logs — Automação 24h",
  description:
    "Histórico transparente de atualizações automáticas de curiosidades, enciclopédia, revisão editorial e flashcards no painel Tudo em um só lugar.",
  alternates: { canonical: "/controle-de-logs/" },
  robots: { index: false, follow: true },
};

const SUBJECT_ORDER = [
  "Biologia",
  "Geografia",
  "História",
  "Sociologia",
  "Química",
  "Física",
  "Filosofia",
  "Artes",
  "Matemática",
  "Geometria",
  "Estatística",
  "Português",
  "Literatura",
  "Redação",
  "Educação Física",
];

function formatNetChars(total: number): string {
  if (!Number.isFinite(total) || total === 0) return "0";
  if (total > 0) return `+${total.toLocaleString("pt-BR")}`;
  return `-${Math.abs(total).toLocaleString("pt-BR")}`;
}

export default function ControleDeLogsPage(): ReactNode {
  const entries = (logsData.entries as LogEntry[]).slice().reverse();
  const phase1Entries = entries.filter((item) => (item.phase ?? 1) === 1);
  const phase2Entries = entries.filter((item) => item.phase === 2);
  const totalPhase1 = phase1Entries.length;
  const totalPhase2 = new Set(phase2Entries.map((item) => item.href)).size;
  const totalEncyclopediaChapters = phase2Entries.reduce(
    (sum, item) => sum + (item.chaptersAdded || item.chapterTitles?.length || 1),
    0,
  );
  const totalTarget = logsData.totalQueueTarget || 243;
  const pct =
    totalTarget > 0 ? Math.min(100, Math.round((totalPhase1 / totalTarget) * 100)) : 0;
  const pctPhase2 =
    totalTarget > 0 ? Math.min(100, Math.round((totalPhase2 / totalTarget) * 100)) : 0;
  const totalAddedChars = entries.reduce((sum, item) => sum + (item.addedChars || 0), 0);

  const countBySubject = new Map<string, number>();
  for (const item of entries) {
    countBySubject.set(item.subject, (countBySubject.get(item.subject) ?? 0) + 1);
  }

  return (
    <div className="relative isolate overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden"
      >
        <div className="bg-grid-subtle absolute inset-0 opacity-70" />
        <div className="mx-auto h-64 w-[38rem] -translate-y-24 rounded-full bg-naturezas/20 blur-[100px]" />
      </div>

      <div className="container-page pb-16 pt-8 md:pt-12">
        <nav aria-label="Você está aqui">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
            <li>
              <Link
                href="/"
                className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                Painel
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-text-soft">
              Controle de Logs
            </li>
          </ol>
        </nav>

        <header className="mt-6 max-w-[52rem]">
          <div className="inline-flex items-center gap-2 rounded-full border border-naturezas/40 bg-naturezas/10 px-3 py-1 text-xs font-semibold text-[#A7F3D0]">
            <Activity size={13} aria-hidden="true" className="text-naturezas" />
            Automação 24h ativa · {logsData.schedule}
          </div>

          <h1 className="mt-4 font-display text-display text-text">Controle de Logs</h1>
          <p className="mt-3 text-lead text-text-soft">
            Registro completo de todas as aulas aprofundadas, expandidas em enciclopédia e
            revisadas automaticamente pela IA — sempre validadas por build antes de publicar.
          </p>
        </header>

        {/* Cards de Telemetria Geral (Fase 1 + Fase 2 intactas) */}
        <section
          aria-label="Resumo da automação"
          className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Aulas atualizadas</span>
              <CheckCircle2 size={15} aria-hidden="true" className="text-naturezas" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
              {totalPhase1}{" "}
              <span className="text-sm font-normal text-text-muted">/ {totalTarget}</span>
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-naturezas transition-all"
                style={{ width: `${Math.max(totalPhase1 > 0 ? 4 : 0, pct)}%` }}
              />
            </div>
            {totalPhase2 > 0 ? (
              <div className="mt-2.5 border-t border-line/70 pt-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-[#BAE6FD]">
                    {totalPhase2} / {totalTarget} enciclopédia
                  </span>
                  <span className="tabular-nums text-text-muted">{pctPhase2}%</span>
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-surface-3">
                  <div
                    className="h-full rounded-full bg-exatas transition-all"
                    style={{ width: `${Math.max(4, pctPhase2)}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Volume adicionado</span>
              <FileText size={15} aria-hidden="true" className="text-exatas" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
              {formatNetChars(totalAddedChars)}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              caracteres validados pelo LessonReader
            </p>
            {totalPhase2 > 0 ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-exatas/35 bg-exatas/10 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[#BAE6FD]">
                <BookOpen size={11} aria-hidden="true" className="text-exatas" />
                +{totalEncyclopediaChapters.toLocaleString("pt-BR")}{" "}
                {totalEncyclopediaChapters === 1
                  ? "capítulo enciclopédico"
                  : "capítulos enciclopédicos"}
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Última execução</span>
              <Clock size={15} aria-hidden="true" className="text-outros" />
            </div>
            <p className="mt-2 text-base font-semibold tabular-nums text-text">
              {formatPtBrDate(logsData.lastRunAt)}
            </p>
            <p className="mt-1 text-xs text-text-muted">Horário de Brasília (BRT)</p>
          </div>

          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Trava de segurança</span>
              <ShieldCheck size={15} aria-hidden="true" className="text-humanas" />
            </div>
            <p className="mt-2 text-base font-semibold text-text">Design 100% protegido</p>
            <p className="mt-1 text-xs text-text-muted">
              Build completo obrigatório antes do deploy
            </p>
          </div>
        </section>

        {/* Ordem da fila por matéria */}
        <section
          aria-labelledby="fila-materias-titulo"
          className="mt-8 rounded-2xl border border-line bg-surface/85 p-5 shadow-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers size={16} aria-hidden="true" className="text-focus" />
              <h2 id="fila-materias-titulo" className="text-sm font-semibold text-text">
                Ordem sequencial das matérias (1 por vez)
              </h2>
            </div>
            <span className="text-xs text-text-muted">
              Fora da fila: {logsData.excludedSubjects.join(" · ")}
            </span>
          </div>

          <ol className="mt-4 flex flex-wrap gap-2">
            {SUBJECT_ORDER.map((subject, idx) => {
              const doneCount = countBySubject.get(subject) ?? 0;
              return (
                <li
                  key={subject}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs tabular-nums ${
                    doneCount > 0
                      ? "border-naturezas/45 bg-naturezas/10 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-soft"
                  }`}
                >
                  <span className="font-mono text-[10px] text-text-muted">#{idx + 1}</span>
                  <span>{subject}</span>
                  {doneCount > 0 ? (
                    <span className="rounded-full bg-naturezas/20 px-1.5 py-0.5 text-[10px] font-semibold">
                      +{doneCount}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Fase 3A Spotlight + Filtros Interativos + Histórico */}
        <ControleDeLogsView
          entries={entries}
          totalTarget={totalTarget}
          auditStatus={auditStatusData as unknown as CurriculumAuditStatus}
        />

        <div className="mt-10 border-t border-line pt-8">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-md border border-line-ui bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Voltar ao painel de estudos
          </Link>
        </div>
      </div>
    </div>
  );
}
