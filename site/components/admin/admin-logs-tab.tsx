"use client";

import type { ReactNode } from "react";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  ShieldCheck,
} from "lucide-react";

import {
  ControleDeLogsView,
  formatPtBrDate,
  type CurriculumAuditStatus,
  type LogEntry,
} from "@/components/topics/controle-de-logs-view";
import { downloadTextFile, type LogsPayload } from "./admin-types";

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

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function AdminLogsTab({
  logsData,
  auditStatus,
}: {
  logsData: LogsPayload | null;
  auditStatus: CurriculumAuditStatus | null;
}): ReactNode {
  if (!logsData) {
    return (
      <div className="rounded-2xl border border-line-strong bg-surface p-8 text-center text-sm text-text-muted">
        Dados de logs indisponíveis no momento. Clique em “Atualizar dados” no topo.
      </div>
    );
  }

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
  const pct = totalTarget > 0 ? Math.min(100, Math.round((totalPhase1 / totalTarget) * 100)) : 0;
  const pctPhase2 = totalTarget > 0 ? Math.min(100, Math.round((totalPhase2 / totalTarget) * 100)) : 0;
  const totalAddedChars = entries.reduce((sum, item) => sum + (item.addedChars || 0), 0);

  const countBySubject = new Map<string, number>();
  for (const item of entries) {
    countBySubject.set(item.subject, (countBySubject.get(item.subject) ?? 0) + 1);
  }

  const handleExportJson = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `logs-automacao-${stamp}.json`,
      JSON.stringify({ exportedAt: new Date().toISOString(), logsData, auditStatus }, null, 2),
    );
  };

  const handleExportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const header = [
      "id",
      "enrichedAt",
      "phase",
      "subject",
      "areaId",
      "slug",
      "href",
      "beforeChars",
      "addedChars",
      "chaptersAdded",
      "flashcardsCount",
      "model",
    ];
    const rows = entries.map((e) =>
      [
        e.id,
        e.enrichedAt,
        e.phase ?? 1,
        e.subject,
        e.areaId,
        e.slug,
        e.href,
        e.beforeChars,
        e.addedChars,
        e.chaptersAdded ?? 0,
        e.flashcardsCount ?? 0,
        e.model,
      ]
        .map(escapeCsv)
        .join(","),
    );
    downloadTextFile(
      `logs-automacao-${stamp}.csv`,
      `\uFEFF${[header.join(","), ...rows].join("\n")}\n`,
      "text/csv;charset=utf-8",
    );
  };

  return (
    <div>
      {/* Top Banner + Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line-strong bg-surface/90 p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-naturezas/40 bg-naturezas/10 px-3 py-1 text-xs font-semibold text-[#A7F3D0]">
            <Activity size={13} aria-hidden="true" className="text-naturezas" />
            Automação 24h ativa · {logsData.schedule}
          </div>
          <span className="text-xs text-text-muted">
            Acesso restrito ao administrador · protegido por sessão D1
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
          >
            <Download size={13} aria-hidden="true" className="text-exatas" />
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
          >
            <FileSpreadsheet size={13} aria-hidden="true" className="text-naturezas" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Cards de Telemetria Geral (Fase 1 + Fase 2 intactas) */}
      <section
        aria-label="Resumo da automação"
        className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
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
              className="h-full rounded-full bg-naturezas"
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
                  className="h-full rounded-full bg-exatas"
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

      {/* Ordem sequencial das matérias */}
      <section
        aria-labelledby="admin-fila-materias-titulo"
        className="mt-6 rounded-2xl border border-line bg-surface/85 p-5 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers size={16} aria-hidden="true" className="text-focus" />
            <h2 id="admin-fila-materias-titulo" className="text-sm font-semibold text-text">
              Ordem sequencial das matérias (1 por vez)
            </h2>
          </div>
          <span className="text-xs text-text-muted">
            Fora da fila: {(logsData.excludedSubjects || []).join(" · ")}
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

      {/* Fase 3A Spotlight + Radar Curricular MCP + Filtros + Histórico */}
      <ControleDeLogsView
        entries={entries}
        totalTarget={totalTarget}
        auditStatus={auditStatus ?? undefined}
      />
    </div>
  );
}
