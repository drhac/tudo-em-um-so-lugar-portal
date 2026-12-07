"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Play,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";

import { SUBJECT_CATALOG, TOTAL_CATALOG_LESSONS } from "@/lib/catalog-index";
import { totalSubjects } from "@/lib/subjects";
import type { CurriculumAuditStatus } from "@/components/topics/controle-de-logs-view";
import {
  formatBrtFromIso,
  type AdminTabId,
  type GithubWorkflowRun,
  type LogsPayload,
  type PortalManifest,
} from "./admin-types";

const AREA_LABELS: Record<string, { label: string; bar: string; text: string }> = {
  humanas: { label: "Humanas", bar: "bg-humanas", text: "text-[#C4B5FD]" },
  exatas: { label: "Exatas", bar: "bg-exatas", text: "text-[#BAE6FD]" },
  naturezas: { label: "Naturezas", bar: "bg-naturezas", text: "text-[#A7F3D0]" },
  outros: { label: "Outros", bar: "bg-outros", text: "text-[#FDE68A]" },
};

function runStatusBadge(run: GithubWorkflowRun): { label: string; cls: string; icon: ReactNode } {
  if (run.status === "in_progress" || run.status === "queued") {
    return {
      label: run.status === "in_progress" ? "Em execução" : "Na fila",
      cls: "border-exatas/40 bg-exatas/12 text-[#BAE6FD]",
      icon: <Clock size={12} aria-hidden="true" />,
    };
  }
  if (run.conclusion === "success") {
    return {
      label: "Sucesso",
      cls: "border-naturezas/40 bg-naturezas/12 text-[#A7F3D0]",
      icon: <CheckCircle2 size={12} aria-hidden="true" />,
    };
  }
  return {
    label: run.conclusion || run.status,
    cls: "border-rose-500/40 bg-rose-500/12 text-rose-200",
    icon: <XCircle size={12} aria-hidden="true" />,
  };
}

export function AdminOverviewTab({
  manifest,
  logsData,
  auditStatus,
  githubRuns,
  githubError,
  onNavigateTab,
}: {
  manifest: PortalManifest | null;
  logsData: LogsPayload | null;
  auditStatus: CurriculumAuditStatus | null;
  githubRuns: GithubWorkflowRun[];
  githubError: string | null;
  onNavigateTab: (tab: AdminTabId) => void;
}): ReactNode {
  const entries = logsData?.entries || [];
  const totalTarget = logsData?.totalQueueTarget || manifest?.automation.totalQueueTarget || 243;

  const phase1Count = entries.filter((e) => (e.phase ?? 1) === 1).length;
  const phase2Count = new Set(entries.filter((e) => e.phase === 2).map((e) => e.href)).size;
  const phase3Count = new Set(entries.filter((e) => e.phase === 3).map((e) => e.href)).size;
  const phase4Count = new Set(entries.filter((e) => e.phase === 4).map((e) => e.href)).size;

  const areaCounts = SUBJECT_CATALOG.reduce<Record<string, { subjects: number; lessons: number }>>(
    (acc, item) => {
      if (!acc[item.areaId]) acc[item.areaId] = { subjects: 0, lessons: 0 };
      acc[item.areaId].subjects += 1;
      acc[item.areaId].lessons += item.lessonHrefs.length;
      return acc;
    },
    {},
  );

  const phases = [
    {
      label: "Fase 1 · Base Didática",
      done: phase1Count,
      target: totalTarget,
      bar: "bg-naturezas",
      text: "text-[#A7F3D0]",
    },
    {
      label: "Fase 2 · Modo Enciclopédia",
      done: phase2Count,
      target: totalTarget,
      bar: "bg-exatas",
      text: "text-[#BAE6FD]",
    },
    {
      label: "Fase 3A · Revisão + Flashcards",
      done: phase3Count,
      target: totalTarget,
      bar: "bg-humanas",
      text: "text-[#C4B5FD]",
    },
    {
      label: "Fase 3B · Caçador de Lacunas MCP",
      done: phase4Count,
      target: Math.max(phase4Count + (auditStatus?.lessonsWithGaps ?? 0), phase4Count, 1),
      bar: "bg-outros",
      text: "text-[#FDE68A]",
    },
  ];

  const coveragePct = auditStatus?.summary.coveragePct ?? manifest?.curriculumSummary?.coveragePct ?? 100;
  const coveredTopics = auditStatus?.summary.covered ?? manifest?.curriculumSummary?.covered ?? 0;
  const totalMicroTopics =
    auditStatus?.summary.totalMicroTopics ?? manifest?.curriculumSummary?.totalMicroTopics ?? 0;

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <section aria-label="Indicadores principais do portal" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Páginas estáticas no ar</span>
            <HardDrive size={15} aria-hidden="true" className="text-exatas" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
            {manifest?.totalHtmlPages?.toLocaleString("pt-BR") ?? "—"}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {manifest ? `${manifest.outSizeMb} MB · ${manifest.totalStaticFiles.toLocaleString("pt-BR")} arquivos` : "Aguardando manifesto"}
          </p>
        </div>

        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Catálogo editorial</span>
            <BookOpen size={15} aria-hidden="true" className="text-humanas" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
            {TOTAL_CATALOG_LESSONS}{" "}
            <span className="text-sm font-normal text-text-muted">aulas</span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {totalSubjects} matérias · {manifest?.flashcardsTotalCards?.toLocaleString("pt-BR") ?? "—"} flashcards SM-2
          </p>
        </div>

        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Cobertura curricular MCP</span>
            <Target size={15} aria-hidden="true" className="text-naturezas" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
            {coveragePct}%
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {totalMicroTopics > 0
              ? `${coveredTopics} / ${totalMicroTopics} micro-tópicos auditados`
              : "Auditoria curricular ativa"}
          </p>
        </div>

        <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Último build / ciclo 24h</span>
            <Clock size={15} aria-hidden="true" className="text-outros" />
          </div>
          <p className="mt-2 text-base font-semibold tabular-nums text-text">
            {formatBrtFromIso(manifest?.builtAt || logsData?.lastRunAt)}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {entries.length.toLocaleString("pt-BR")} registros no histórico
          </p>
        </div>
      </section>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live GitHub Actions Monitor */}
        <section
          aria-labelledby="admin-gh-title"
          className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitBranch size={16} aria-hidden="true" className="text-exatas" />
              <h2 id="admin-gh-title" className="text-sm font-semibold text-text">
                Monitor de Deploys e Automação (GitHub Actions ao vivo)
              </h2>
            </div>
            <a
              href="https://github.com/drhac/tudo-em-um-so-lugar-portal/actions"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-text-soft transition-colors hover:text-text"
            >
              Abrir Actions <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>

          {githubError ? (
            <p className="mt-4 rounded-lg border border-outros/35 bg-outros/10 px-3 py-2 text-xs text-[#FDE68A]">
              {githubError}
            </p>
          ) : null}

          {githubRuns.length === 0 && !githubError ? (
            <p className="mt-4 text-xs text-text-muted">Nenhuma execução recente encontrada.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line/70">
              {githubRuns.slice(0, 7).map((run) => {
                const badge = runStatusBadge(run);
                return (
                  <li key={run.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.cls}`}
                        >
                          {badge.icon}
                          {badge.label}
                        </span>
                        <span className="text-xs font-semibold text-text">{run.name}</span>
                        <span className="font-mono text-[11px] text-text-muted">#{run.runNumber}</span>
                      </div>
                      <p className="mt-1 truncate text-xs text-text-soft">{run.displayTitle}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-[11px] tabular-nums text-text-muted">
                        {formatBrtFromIso(run.updatedAt)}
                      </span>
                      <a
                        href={run.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Ver execução ${run.runNumber} no GitHub`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface-2 text-text-soft transition-colors hover:border-line-ui hover:text-text"
                      >
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right column: Phases + Areas + Quick Actions */}
        <div className="space-y-5 lg:col-span-5">
          {/* Pipeline progress */}
          <section className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity size={16} aria-hidden="true" className="text-naturezas" />
                <h2 className="text-sm font-semibold text-text">Progresso das Fases 24h</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("logs")}
                className="text-xs font-medium text-focus transition-opacity hover:opacity-80"
              >
                Abrir logs →
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {phases.map((p) => {
                const pct = p.target > 0 ? Math.min(100, Math.round((p.done / p.target) * 100)) : 0;
                return (
                  <div key={p.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-text-soft">{p.label}</span>
                      <span className={`font-semibold tabular-nums ${p.text}`}>
                        {p.done}/{p.target} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                      <div
                        className={`h-full rounded-full ${p.bar}`}
                        style={{ width: `${Math.max(p.done > 0 ? 3 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Distribution by area */}
          <section className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card">
            <div className="flex items-center gap-2">
              <Layers size={16} aria-hidden="true" className="text-humanas" />
              <h2 className="text-sm font-semibold text-text">Distribuição por Área</h2>
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              {Object.entries(AREA_LABELS).map(([id, meta]) => {
                const stats = areaCounts[id] || { subjects: 0, lessons: 0 };
                return (
                  <div
                    key={id}
                    className="rounded-xl border border-line bg-surface-2/70 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${meta.bar}`} />
                      <span className="text-xs font-semibold text-text">{meta.label}</span>
                    </div>
                    <p className={`mt-1.5 font-display text-lg font-semibold tabular-nums ${meta.text}`}>
                      {stats.lessons} <span className="font-sans text-xs font-normal text-text-muted">aulas</span>
                    </p>
                    <p className="text-[11px] text-text-muted">{stats.subjects} matérias</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quick Operational Links */}
          <section className="rounded-2xl border border-line-strong bg-surface p-5 shadow-card">
            <div className="flex items-center gap-2">
              <Sparkles size={16} aria-hidden="true" className="text-outros" />
              <h2 className="text-sm font-semibold text-text">Atalhos Operacionais</h2>
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <Link
                href="/?intro=1"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
              >
                <Play size={13} aria-hidden="true" className="text-outros" />
                Testar Intro 3D
              </Link>
              <Link
                href="/"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
              >
                <Globe size={13} aria-hidden="true" className="text-naturezas" />
                Abrir Portal
              </Link>
              <a
                href="https://dash.cloudflare.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
              >
                Cloudflare
                <ExternalLink size={12} aria-hidden="true" />
              </a>
              <a
                href="https://github.com/drhac/tudo-em-um-so-lugar-portal"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line-ui bg-surface-2 px-3 text-xs font-medium text-text-soft transition-colors hover:bg-surface-3 hover:text-text"
              >
                Repositório
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
